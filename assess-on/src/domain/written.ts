import { Dec, HUNDRED, ZERO } from './decimal';
import type { Boundary, GroupKey, Issue } from './types';
import { BOUNDARY_LABEL, GROUP_KEYS, groupKeyOf, groupLabel } from './types';

/**
 * 지필평가 추정분할점수.
 * C_tl = Σ_g S_g × P_tlg / 100,  C_l = Σ_t C_tl / N
 * 중간 반올림 없음. 빈 집단은 배점 0으로 제외. 빈 E는 0점으로 만들지 않는다.
 */

/** 집단 → 경계 → 예상 정답률(%). null/undefined = 미입력(0%와 구분) */
export type RateTable = Partial<Record<GroupKey, Partial<Record<Boundary, number | null>>>>;

export interface GroupInput {
  key: GroupKey;
  count: number;
  /** 집단 총배점 */
  points: Dec | string | number;
}

export interface TeacherInput {
  id: string;
  name: string;
  rates: RateTable;
}

export type Cuts = Record<Boundary, Dec | null>;

export interface WrittenResult {
  boundaries: readonly Boundary[];
  teachers: { id: string; name: string; cuts: Cuts }[];
  /** 교사별 원시값의 평균(표시값 재평균 아님) */
  mean: Cuts;
  /** 최대-최소 편차 */
  spread: Cuts;
}

function activeGroups(groups: GroupInput[]): GroupInput[] {
  return groups.filter((g) => g.count > 0);
}

export function isValidRate(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 100 && v % 5 === 0;
}

/** 교사 한 명의 정답률 표 검증. */
export function validateRates(groups: GroupInput[], rates: RateTable, boundaries: readonly Boundary[], who = ''): Issue[] {
  const issues: Issue[] = [];
  const prefix = who ? `${who}: ` : '';
  for (const g of activeGroups(groups)) {
    const row = rates[g.key] ?? {};
    for (const b of boundaries) {
      const v = row[b];
      const at = `${g.key}.${b}`;
      if (v === null || v === undefined) {
        issues.push({
          level: 'error',
          code: 'RATE_MISSING',
          message: `${prefix}${groupLabel(g.key)} ${BOUNDARY_LABEL[b]} 정답률이 입력되지 않았습니다.`,
          at,
        });
      } else if (!isValidRate(v)) {
        issues.push({
          level: 'error',
          code: 'RATE_INVALID',
          message: `${prefix}${groupLabel(g.key)} ${BOUNDARY_LABEL[b]} 값(${String(v)})은 0~100%, 5% 단위여야 합니다.`,
          at,
        });
      }
    }
    for (let i = 0; i + 1 < boundaries.length; i++) {
      const hi = row[boundaries[i]!];
      const lo = row[boundaries[i + 1]!];
      if (!isValidRate(hi) || !isValidRate(lo)) continue;
      if (hi < lo)
        issues.push({
          level: 'error',
          code: 'LEVEL_INVERSION',
          message: `${prefix}${groupLabel(g.key)}: ${BOUNDARY_LABEL[boundaries[i]!]}(${hi}%)가 ${BOUNDARY_LABEL[boundaries[i + 1]!]}(${lo}%)보다 낮습니다. 상위 수준의 예상 정답률은 하위 수준 이상이어야 합니다.`,
          at: `${g.key}.${boundaries[i]}`,
        });
      else if (hi === lo)
        issues.push({
          level: 'warning',
          code: 'LEVEL_EQUAL',
          message: `${prefix}${groupLabel(g.key)}: ${BOUNDARY_LABEL[boundaries[i]!]}와 ${BOUNDARY_LABEL[boundaries[i + 1]!]}의 정답률이 같습니다.`,
          at: `${g.key}.${boundaries[i]}`,
        });
    }
  }
  // 같은 유형 안에서 어려움 > 보통 > 쉬움 정답률 역전은 근거 검토 안내만
  for (const t of ['objective', 'subjective'] as const) {
    const seq = (['easy', 'medium', 'hard'] as const)
      .map((d) => groups.find((g) => g.key === groupKeyOf(t, d)))
      .filter((g): g is GroupInput => !!g && g.count > 0);
    for (const b of boundaries) {
      for (let i = 0; i + 1 < seq.length; i++) {
        const easier = rates[seq[i]!.key]?.[b];
        const harder = rates[seq[i + 1]!.key]?.[b];
        if (isValidRate(easier) && isValidRate(harder) && harder > easier)
          issues.push({
            level: 'warning',
            code: 'DIFFICULTY_INVERSION',
            message: `${prefix}${BOUNDARY_LABEL[b]}: ${groupLabel(seq[i + 1]!.key)} 정답률(${harder}%)이 ${groupLabel(seq[i]!.key)}(${easier}%)보다 높습니다. 근거를 검토해 주세요.`,
            at: `${seq[i + 1]!.key}.${b}`,
          });
      }
    }
  }
  return issues;
}

/** 교사 한 명의 분할점수(원시값). 해당 경계에 미입력/형식 오류가 있으면 null. */
export function teacherCuts(groups: GroupInput[], rates: RateTable, boundaries: readonly Boundary[]): Cuts {
  const cuts = { A: null, B: null, C: null, D: null, E: null } as Cuts;
  for (const b of boundaries) {
    let total = ZERO;
    let ok = true;
    for (const g of activeGroups(groups)) {
      const v = rates[g.key]?.[b];
      if (!isValidRate(v)) {
        ok = false;
        break;
      }
      total = total.plus(new Dec(g.points).times(v).div(HUNDRED));
    }
    cuts[b] = ok ? total : null;
  }
  return cuts;
}

export function computeWritten(groups: GroupInput[], teachers: TeacherInput[], boundaries: readonly Boundary[]): WrittenResult {
  const perTeacher = teachers.map((t) => ({ id: t.id, name: t.name, cuts: teacherCuts(groups, t.rates, boundaries) }));
  const mean = { A: null, B: null, C: null, D: null, E: null } as Cuts;
  const spread = { A: null, B: null, C: null, D: null, E: null } as Cuts;
  for (const b of boundaries) {
    const vals = perTeacher.map((t) => t.cuts[b]);
    if (vals.length === 0 || vals.some((v) => v === null)) continue;
    const ds = vals as Dec[];
    mean[b] = ds.reduce((a, x) => a.plus(x), ZERO).div(ds.length);
    spread[b] = Dec.max(...ds).minus(Dec.min(...ds));
  }
  return { boundaries, teachers: perTeacher, mean, spread };
}

/** 산출 가능 여부: 모든 교사의 표가 오류 없이 완전해야 한다. */
export function validateAllTeachers(groups: GroupInput[], teachers: TeacherInput[], boundaries: readonly Boundary[]): Issue[] {
  const issues: Issue[] = [];
  if (teachers.length === 0) issues.push({ level: 'error', code: 'NO_TEACHERS', message: '참여 교사가 없습니다.' });
  if (activeGroups(groups).length === 0)
    issues.push({ level: 'error', code: 'NO_GROUPS', message: '문항이 있는 집단이 없습니다.' });
  for (const t of teachers) issues.push(...validateRates(groups, t.rates, boundaries, t.name));
  return issues;
}

export { GROUP_KEYS };

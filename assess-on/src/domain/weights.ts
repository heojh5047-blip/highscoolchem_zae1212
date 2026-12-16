import { Dec, ZERO } from './decimal';
import type { Difficulty, GroupKey, Issue, ItemType, Level } from './types';
import { GROUP_KEYS, LEVELS, groupKeyOf, groupLabel } from './types';

/** A=5, B=4, C=3, D=2, E=1 (컨설팅단 방식 그대로) */
export const LEVEL_SCORE: Record<Level, number> = { A: 5, B: 4, C: 3, D: 2, E: 1 };

export interface WeightItem {
  key: string;
  type: ItemType;
  no: string;
  difficulty: Difficulty | null;
  points: string | null;
}

/** 문항 key → 대표 교사가 확정한 성취수준 */
export type Targeting = Record<string, Level | null | undefined>;

export interface GroupSummary {
  key: GroupKey;
  count: number;
  itemNos: string[];
  /** 집단 총배점(원시값) */
  points: Dec;
  dist: Record<Level, number>;
  /** 문항 순서대로의 타겟팅 문자열(예: CCDCCCB). 미타겟 문항은 '·' */
  targetString: string;
  targetedCount: number;
  /** 평균 가중치(원시값). 빈 집단 또는 타겟팅 미완료면 null */
  weight: Dec | null;
}

/** 문항 단순 산술평균 W = (5nA+4nB+3nC+2nD+nE)/n. 배점 가중평균이 아니다. */
export function weightOf(levels: Level[]): Dec | null {
  if (levels.length === 0) return null;
  const total = levels.reduce((a, l) => a + LEVEL_SCORE[l], 0);
  return new Dec(total).div(levels.length);
}

export function weightFromString(s: string): Dec | null {
  const levels = [...s.replace(/\s+/g, '').toUpperCase()].filter((c): c is Level =>
    (LEVELS as readonly string[]).includes(c),
  );
  return weightOf(levels);
}

function noOrder(a: string, b: string): number {
  const na = Number(a);
  const nb = Number(b);
  if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
  return a.localeCompare(b, 'ko');
}

export function summarizeGroups(items: WeightItem[], targeting: Targeting): Record<GroupKey, GroupSummary> {
  const out = {} as Record<GroupKey, GroupSummary>;
  for (const g of GROUP_KEYS) {
    out[g] = {
      key: g,
      count: 0,
      itemNos: [],
      points: ZERO,
      dist: { A: 0, B: 0, C: 0, D: 0, E: 0 },
      targetString: '',
      targetedCount: 0,
      weight: null,
    };
  }
  const sorted = [...items].sort((a, b) => (a.type === b.type ? noOrder(a.no, b.no) : a.type === 'objective' ? -1 : 1));
  const levelsByGroup = new Map<GroupKey, Level[]>();
  for (const it of sorted) {
    if (!it.difficulty) continue;
    const g = out[groupKeyOf(it.type, it.difficulty)];
    g.count++;
    g.itemNos.push(it.no);
    if (it.points !== null) g.points = g.points.plus(it.points);
    const lv = targeting[it.key];
    if (lv) {
      g.dist[lv]++;
      g.targetedCount++;
      g.targetString += lv;
      const arr = levelsByGroup.get(g.key) ?? [];
      arr.push(lv);
      levelsByGroup.set(g.key, arr);
    } else {
      g.targetString += '·';
    }
  }
  for (const g of GROUP_KEYS) {
    const s = out[g];
    s.weight = s.count > 0 && s.targetedCount === s.count ? weightOf(levelsByGroup.get(g) ?? []) : null;
  }
  return out;
}

/** 타겟팅 완료 여부와 미입력 문항 */
export function targetingProgress(items: WeightItem[], targeting: Targeting): { done: number; total: number; missing: string[] } {
  const missing = items.filter((i) => !targeting[i.key]).map((i) => i.key);
  return { done: items.length - missing.length, total: items.length, missing };
}

/** 같은 유형에서 난이도 순서(쉬움 ≤ 보통 ≤ 어려움)와 가중치가 역전되면 검토 안내(차단 아님). */
export function weightInversionWarnings(groups: Record<GroupKey, GroupSummary>): Issue[] {
  const issues: Issue[] = [];
  for (const t of ['objective', 'subjective'] as const) {
    const seq = (['easy', 'medium', 'hard'] as const)
      .map((d) => groups[groupKeyOf(t, d)])
      .filter((g) => g.weight !== null);
    for (let i = 0; i + 1 < seq.length; i++) {
      const a = seq[i]!;
      const b = seq[i + 1]!;
      if (a.weight!.gt(b.weight!))
        issues.push({
          level: 'warning',
          code: 'WEIGHT_INVERSION',
          message: `${groupLabel(a.key)} 평균 가중치가 ${groupLabel(b.key)}보다 높습니다. 난이도 판정과 타겟팅 근거를 검토해 주세요.`,
          at: `${a.key}|${b.key}`,
        });
    }
  }
  return issues;
}

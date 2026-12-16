import { Dec, HUNDRED, ZERO, parseDec } from './decimal';
import type { Boundary, Issue } from './types';
import { BOUNDARY_LABEL, boundariesFor } from './types';

/**
 * 학기말 추정분할점수(로그인·저장 없는 단독 계산).
 * W_l = Σ_i C_il × R_i / 100            (지필: 나이스 결재 완료 분할점수, 100점 만점)
 * P_l = Σ_j T_jl × R_j / 100            (수행 영역별 입력, T = 예상 통과율 %)
 *     또는 U_l / 총만점 × R             (전체 통합 입력, U = 예상 총점)
 * F_l = W_l + P_l
 * 입력은 문자열/숫자 그대로 받아 Decimal로만 계산한다.
 */

export type NumIn = string | number | null | undefined;

export interface WrittenExamIn {
  name: string;
  ratio: NumIn;
  cuts: Partial<Record<Boundary, NumIn>>;
}

export interface PerfAreaIn {
  name: string;
  /** 영역 만점(기본 100). 표시용 원점수 계산에만 사용 */
  max?: NumIn;
  ratio: NumIn;
  pass: Partial<Record<Boundary, NumIn>>;
}

export interface PerfIntegratedIn {
  areaCount: number;
  /** 총만점(기본 100 × 영역 수) */
  totalMax?: NumIn;
  ratio: NumIn;
  totals: Partial<Record<Boundary, NumIn>>;
  /** 선택: 영역별 만점/비율 구조 확인용 */
  areaMaxes?: NumIn[];
  areaRatios?: NumIn[];
}

export interface SemesterInput {
  written: WrittenExamIn[];
  perfMode: 'byArea' | 'integrated' | 'none';
  areas?: PerfAreaIn[];
  integrated?: PerfIntegratedIn;
  /** 지필 0회일 때 하한 산출 모드 직접 선택 */
  manualMode?: 'AtoD' | 'AtoE';
}

export type LevelValues = Record<Boundary, Dec | null>;

export interface SemesterResult {
  mode: 'AtoD' | 'AtoE';
  boundaries: readonly Boundary[];
  writtenParts: { name: string; ratio: Dec; values: LevelValues }[];
  writtenSum: LevelValues;
  perfParts: { name: string; ratio: Dec; values: LevelValues; rawScores?: LevelValues }[];
  perfSum: LevelValues;
  final: LevelValues;
}

const emptyLV = (): LevelValues => ({ A: null, B: null, C: null, D: null, E: null });

function isBlank(v: NumIn): boolean {
  return v === null || v === undefined || (typeof v === 'string' && v.trim() === '');
}

/** 지필 E란 자동 판단: 모두 빈칸 → A~D, 모두 수치(0 포함) → A~E, 혼재 → 오류 */
export function detectEMode(written: WrittenExamIn[]): 'AtoD' | 'AtoE' | 'mixed' | 'none' {
  if (written.length === 0) return 'none';
  const filled = written.map((w) => !isBlank(w.cuts.E));
  if (filled.every((f) => f)) return 'AtoE';
  if (filled.every((f) => !f)) return 'AtoD';
  return 'mixed';
}

export function validateSemester(input: SemesterInput): { issues: Issue[]; mode: 'AtoD' | 'AtoE' | null } {
  const issues: Issue[] = [];
  const err = (code: string, message: string, at?: string) => issues.push({ level: 'error', code, message, at });
  const warn = (code: string, message: string, at?: string) => issues.push({ level: 'warning', code, message, at });

  const perfCount =
    input.perfMode === 'byArea' ? (input.areas?.length ?? 0) : input.perfMode === 'integrated' ? (input.integrated?.areaCount ?? 0) : 0;
  if (input.written.length === 0 && perfCount === 0)
    err('NO_EVALUATION', '지필평가와 수행평가가 모두 0개입니다. 하나 이상 입력해 주세요.');

  // 반영 비율
  const ratios: { label: string; v: NumIn; at: string }[] = [
    ...input.written.map((w, i) => ({ label: w.name || `지필 ${i + 1}`, v: w.ratio, at: `written.${i}.ratio` })),
  ];
  if (input.perfMode === 'byArea')
    (input.areas ?? []).forEach((a, j) =>
      ratios.push({ label: a.name || `수행 영역 ${j + 1}`, v: a.ratio, at: `area.${j}.ratio` }),
    );
  if (input.perfMode === 'integrated' && input.integrated)
    ratios.push({ label: '수행평가 전체', v: input.integrated.ratio, at: 'integrated.ratio' });
  let ratioSum = ZERO;
  let ratioOk = true;
  for (const r of ratios) {
    const d = parseDec(r.v);
    if (d === null) {
      err('RATIO_MISSING', `${r.label}의 반영 비율이 없습니다.`, r.at);
      ratioOk = false;
    } else if (d === undefined) {
      err('RATIO_NAN', `${r.label}의 반영 비율이 숫자가 아닙니다.`, r.at);
      ratioOk = false;
    } else if (d.lte(0) || d.gt(100)) {
      err('RATIO_RANGE', `${r.label}의 반영 비율은 0보다 크고 100 이하여야 합니다.`, r.at);
      ratioOk = false;
    } else ratioSum = ratioSum.plus(d);
  }
  if (ratioOk && ratios.length > 0 && !ratioSum.eq(100))
    err('RATIO_SUM', `반영 비율 합계가 ${ratioSum.toFixed()}%입니다. 정확히 100%여야 합니다.`, 'ratioSum');

  // 하한 모드
  let mode: 'AtoD' | 'AtoE' | null = null;
  const det = detectEMode(input.written);
  if (det === 'mixed')
    err('E_MIXED', '일부 지필평가에만 E 하한이 입력되었습니다. 모두 비우거나(A~D) 모두 입력(A~E)해 주세요.', 'written.E');
  else if (det === 'none') {
    if (!input.manualMode) err('MODE_REQUIRED', '지필평가가 없으므로 하한 산출 모드(A~D 또는 A~E)를 직접 선택해 주세요.', 'manualMode');
    else mode = input.manualMode;
  } else mode = det;
  const bs = boundariesFor(mode === 'AtoE');

  // 지필 분할점수
  input.written.forEach((w, i) => {
    const label = w.name || `지필 ${i + 1}`;
    const vals: (Dec | null)[] = [];
    for (const b of bs) {
      const d = parseDec(w.cuts[b]);
      if (d === null) err('CUT_MISSING', `${label} ${BOUNDARY_LABEL[b]} 분할점수가 없습니다.`, `written.${i}.${b}`);
      else if (d === undefined) err('CUT_NAN', `${label} ${BOUNDARY_LABEL[b]} 값이 숫자가 아닙니다.`, `written.${i}.${b}`);
      else if (d.lt(0) || d.gt(100)) err('CUT_RANGE', `${label} ${BOUNDARY_LABEL[b]} 값은 0~100이어야 합니다.`, `written.${i}.${b}`);
      vals.push(d ?? null);
    }
    orderCheck(vals, bs, label, `written.${i}`, err, warn);
  });

  // 수행평가
  if (input.perfMode === 'byArea') {
    (input.areas ?? []).forEach((a, j) => {
      const label = a.name || `수행 영역 ${j + 1}`;
      if (!isBlank(a.max)) {
        const m = parseDec(a.max);
        if (!m || m.lte(0)) err('AREA_MAX', `${label} 만점은 0보다 큰 숫자여야 합니다.`, `area.${j}.max`);
      }
      const vals: (Dec | null)[] = [];
      for (const b of bs) {
        const d = parseDec(a.pass[b]);
        if (d === null) err('PASS_MISSING', `${label} ${BOUNDARY_LABEL[b]} 통과율이 없습니다.`, `area.${j}.${b}`);
        else if (d === undefined || d.lt(0) || d.gt(100) || !d.mod(5).isZero())
          err('PASS_INVALID', `${label} ${BOUNDARY_LABEL[b]} 통과율은 0~100%, 5% 단위여야 합니다.`, `area.${j}.${b}`);
        vals.push(d ?? null);
      }
      orderCheck(vals, bs, label, `area.${j}`, err, warn);
    });
  } else if (input.perfMode === 'integrated' && input.integrated) {
    const it = input.integrated;
    if (!Number.isInteger(it.areaCount) || it.areaCount < 1)
      err('AREA_COUNT', '통합 입력의 영역 수는 1 이상이어야 합니다.', 'integrated.areaCount');
    const tm = isBlank(it.totalMax) ? new Dec(100).times(it.areaCount || 0) : parseDec(it.totalMax);
    if (!tm || tm.lte(0)) err('TOTAL_MAX', '통합 입력의 총만점은 0보다 커야 합니다.', 'integrated.totalMax');
    const vals: (Dec | null)[] = [];
    for (const b of bs) {
      const d = parseDec(it.totals[b]);
      if (d === null) err('TOTAL_MISSING', `수행평가 ${BOUNDARY_LABEL[b]} 예상 총점이 없습니다.`, `integrated.${b}`);
      else if (d === undefined || d.lt(0) || (tm && d.gt(tm)))
        err('TOTAL_RANGE', `수행평가 ${BOUNDARY_LABEL[b]} 예상 총점은 0~총만점 범위여야 합니다.`, `integrated.${b}`);
      vals.push(d ?? null);
    }
    orderCheck(vals, bs, '수행평가 통합', 'integrated', err, warn);
    const maxes = (it.areaMaxes ?? []).map((m) => parseDec(m));
    const rats = (it.areaRatios ?? []).map((m) => parseDec(m));
    const uneven = (xs: (Dec | null | undefined)[]) =>
      xs.length > 1 && xs.every((x) => x) && xs.some((x) => !x!.eq(xs[0]!));
    if (uneven(maxes) || uneven(rats))
      warn(
        'INTEGRATED_UNEVEN',
        '영역별 만점 또는 반영 비율이 서로 달라 총점만으로는 정확한 가중 환산이 불가능합니다. 영역별 입력을 사용해 주세요.',
        'integrated',
      );
  }
  return { issues, mode: issues.some((i) => i.level === 'error') ? null : mode };
}

function orderCheck(
  vals: (Dec | null | undefined)[],
  bs: readonly Boundary[],
  label: string,
  at: string,
  err: (c: string, m: string, a?: string) => void,
  warn: (c: string, m: string, a?: string) => void,
) {
  for (let i = 0; i + 1 < vals.length; i++) {
    const hi = vals[i];
    const lo = vals[i + 1];
    if (!hi || !lo) continue;
    if (hi.lt(lo))
      err('ORDER_INVERSION', `${label}: ${BOUNDARY_LABEL[bs[i]!]} 값이 ${BOUNDARY_LABEL[bs[i + 1]!]}보다 작습니다(역전).`, `${at}.${bs[i]}`);
    else if (hi.eq(lo)) warn('ORDER_EQUAL', `${label}: ${BOUNDARY_LABEL[bs[i]!]}와 ${BOUNDARY_LABEL[bs[i + 1]!]} 값이 같습니다.`, `${at}.${bs[i]}`);
  }
}

/** 검증 통과 후 계산. 오류가 있으면 예외. */
export function computeSemester(input: SemesterInput): SemesterResult {
  const { issues, mode } = validateSemester(input);
  if (!mode) {
    const first = issues.find((i) => i.level === 'error');
    throw new Error(first?.message ?? '입력 오류');
  }
  const bs = boundariesFor(mode === 'AtoE');
  const writtenParts = input.written.map((w) => {
    const ratio = parseDec(w.ratio)!;
    const values = emptyLV();
    for (const b of bs) values[b] = parseDec(w.cuts[b])!.times(ratio).div(HUNDRED);
    return { name: w.name, ratio, values };
  });
  const perfParts: SemesterResult['perfParts'] = [];
  if (input.perfMode === 'byArea') {
    for (const a of input.areas ?? []) {
      const ratio = parseDec(a.ratio)!;
      const max = isBlank(a.max) ? new Dec(100) : parseDec(a.max)!;
      const values = emptyLV();
      const rawScores = emptyLV();
      for (const b of bs) {
        const t = parseDec(a.pass[b])!;
        values[b] = t.times(ratio).div(HUNDRED);
        rawScores[b] = max.times(t).div(HUNDRED);
      }
      perfParts.push({ name: a.name, ratio, values, rawScores });
    }
  } else if (input.perfMode === 'integrated' && input.integrated) {
    const it = input.integrated;
    const ratio = parseDec(it.ratio)!;
    const tm = isBlank(it.totalMax) ? new Dec(100).times(it.areaCount) : parseDec(it.totalMax)!;
    const values = emptyLV();
    const rawScores = emptyLV();
    for (const b of bs) {
      const u = parseDec(it.totals[b])!;
      values[b] = u.div(tm).times(ratio);
      rawScores[b] = u;
    }
    perfParts.push({ name: '수행평가(통합)', ratio, values, rawScores });
  }
  const add = (parts: { values: LevelValues }[]) => {
    const out = emptyLV();
    for (const b of bs) out[b] = parts.reduce((s, p) => s.plus(p.values[b]!), ZERO);
    return out;
  };
  const writtenSum = add(writtenParts);
  const perfSum = add(perfParts);
  const final = emptyLV();
  for (const b of bs) final[b] = writtenSum[b]!.plus(perfSum[b]!);
  return { mode, boundaries: bs, writtenParts, writtenSum, perfParts, perfSum, final };
}

/** 같은 수행평가를 영역별/통합으로 각각 계산했을 때 차이 경고(표시 둘째 자리 기준 차이가 있으면). */
export function compareModes(byArea: LevelValues, integrated: LevelValues, bs: readonly Boundary[]): Issue[] {
  const issues: Issue[] = [];
  for (const b of bs) {
    const x = byArea[b];
    const y = integrated[b];
    if (!x || !y) continue;
    const diff = x.minus(y).abs();
    if (diff.gte(new Dec('0.005')))
      issues.push({
        level: 'warning',
        code: 'MODE_DIFFERENCE',
        message: `${BOUNDARY_LABEL[b]}: 영역별 환산(${x.toDecimalPlaces(2).toFixed(2)})과 통합 환산(${y.toDecimalPlaces(2).toFixed(2)})이 ${diff.toDecimalPlaces(2).toFixed(2)}점 다릅니다. 영역별 입력을 권장합니다.`,
        at: b,
      });
  }
  return issues;
}

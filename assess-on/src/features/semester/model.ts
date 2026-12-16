import { fmt0, fmt2, parseDec, sum } from '../../domain/decimal';
import type { LevelValues, SemesterInput, SemesterResult } from '../../domain/semester';
import { compareModes, computeSemester, detectEMode, validateSemester } from '../../domain/semester';
import type { Boundary, Issue } from '../../domain/types';
import { BOUNDARIES_AE, BOUNDARY_LABEL, boundariesFor } from '../../domain/types';
import type { SheetSpec, WCell } from '../../domain/xlsx/writer';

/** 화면 입력은 모두 문자열로 들고, 계산 때만 Decimal로 바꾼다. */
export type Four = Record<Boundary, string>;
export const blankFour = (): Four => ({ A: '', B: '', C: '', D: '', E: '' });

export interface SemForm {
  written: { name: string; ratio: string; cuts: Four }[];
  perfMode: 'byArea' | 'integrated' | 'none';
  areas: { name: string; max: string; ratio: string; pass: Four }[];
  integrated: { areaCount: string; totalMax: string; ratio: string; totals: Four };
  manualMode: '' | 'AtoD' | 'AtoE';
}

export const MAX_WRITTEN = 4;
export const MAX_AREAS = 8;

export function initialForm(): SemForm {
  return {
    written: [
      { name: '지필 1', ratio: '', cuts: blankFour() },
      { name: '지필 2', ratio: '', cuts: blankFour() },
    ],
    perfMode: 'byArea',
    areas: [
      { name: '수행 영역 1', max: '100', ratio: '', pass: blankFour() },
      { name: '수행 영역 2', max: '100', ratio: '', pass: blankFour() },
      { name: '수행 영역 3', max: '100', ratio: '', pass: blankFour() },
    ],
    integrated: { areaCount: '3', totalMax: '', ratio: '', totals: blankFour() },
    manualMode: '',
  };
}

export function toInput(f: SemForm, perfMode: SemForm['perfMode'] = f.perfMode): SemesterInput {
  const count = Number(f.integrated.areaCount);
  const sameCount = f.areas.length === count;
  return {
    written: f.written.map((w) => ({ name: w.name, ratio: w.ratio, cuts: w.cuts })),
    perfMode,
    areas: f.areas.map((a) => ({ name: a.name, max: a.max, ratio: a.ratio, pass: a.pass })),
    integrated: {
      areaCount: Number.isFinite(count) ? count : 0,
      totalMax: f.integrated.totalMax,
      ratio: f.integrated.ratio,
      totals: f.integrated.totals,
      // 영역별 칸에 같은 수의 영역이 채워져 있으면 만점·비율 차이를 경고하는 데 쓴다.
      areaMaxes: sameCount ? f.areas.map((a) => a.max) : undefined,
      areaRatios: sameCount && f.areas.every((a) => a.ratio.trim() !== '') ? f.areas.map((a) => a.ratio) : undefined,
    },
    manualMode: f.manualMode || undefined,
  };
}

/** 하한(E) 칸을 보여 줄지: 지필 E가 모두 채워졌거나, 지필이 없고 A~E를 고른 경우 */
export function showsE(f: SemForm): boolean {
  const d = detectEMode(toInput(f).written);
  return d === 'AtoE' || (d === 'none' && f.manualMode === 'AtoE');
}

export interface Evaluated {
  issues: Issue[];
  result: SemesterResult | null;
  modeNote: string;
  ratioSum: string | null;
}

export function evaluate(f: SemForm): Evaluated {
  const input = toInput(f);
  const { issues, mode } = validateSemester(input);
  let result: SemesterResult | null = null;
  const extra: Issue[] = [];
  if (mode) {
    result = computeSemester(input);
    // 통합 입력일 때, 영역별 칸도 완전하면 두 방식 차이를 안내한다.
    if (f.perfMode === 'integrated') {
      const alt = toInput(f, 'byArea');
      if (validateSemester(alt).mode) extra.push(...compareModes(computeSemester(alt).perfSum, result.perfSum, result.boundaries));
    }
  }
  const det = detectEMode(input.written);
  const modeNote =
    det === 'AtoE'
      ? '지필평가 E/미도달 값이 모두 입력되어 A~E(하한 포함)로 산출합니다.'
      : det === 'AtoD'
        ? '지필평가 E/미도달 칸이 모두 비어 있어 A~D로 산출합니다.'
        : det === 'mixed'
          ? 'E/미도달 값이 일부 지필평가에만 있습니다.'
          : '지필평가가 없어 산출 범위를 직접 골라야 합니다.';
  let ratioSum: string | null = null;
  const rs = [
    ...f.written.map((w) => w.ratio),
    ...(f.perfMode === 'byArea' ? f.areas.map((a) => a.ratio) : f.perfMode === 'integrated' ? [f.integrated.ratio] : []),
  ].map((r) => parseDec(r));
  const ok = rs.filter((r): r is NonNullable<typeof r> => !!r);
  if (ok.length === rs.length) ratioSum = sum(ok).toFixed();
  return { issues: [...issues, ...extra], result, modeNote, ratioSum };
}

export function isFormDirty(f: SemForm): boolean {
  const blank = initialForm();
  return JSON.stringify(f) !== JSON.stringify(blank);
}

// ---------- 출력 ----------

const lv = (v: LevelValues, b: Boundary) => fmt2(v[b]);

export function resultTsv(r: SemesterResult): string {
  const head = ['구분', ...r.boundaries.map((b) => BOUNDARY_LABEL[b])];
  const line = (name: string, v: LevelValues) => [name, ...r.boundaries.map((b) => lv(v, b))];
  const rows = [
    head,
    ...r.writtenParts.map((p) => line(`${p.name} (${p.ratio.toFixed()}%)`, p.values)),
    line('지필 환산 합', r.writtenSum),
    ...r.perfParts.map((p) => line(`${p.name} (${p.ratio.toFixed()}%)`, p.values)),
    line('수행 환산 합', r.perfSum),
    ['학기말 추정분할점수', ...r.boundaries.map((b) => fmt0(r.final[b]))],
  ];
  return rows.map((x) => x.join('\t')).join('\n');
}

export function semesterSheets(f: SemForm, r: SemesterResult, stamp: string): SheetSpec[] {
  const bs = r.boundaries;
  const H = (v: string): WCell => ({ v, s: 'header' });
  const N = (v: string): WCell => ({ v: v === '' ? null : Number(v), s: 'num2' });
  const T = (v: string): WCell => ({ v, s: 'text' });
  const rows: (WCell | string | number | null)[][] = [
    [{ v: '학기말 추정분할점수(ASSESS-ON)', s: 'title' }],
    [{ v: `작성일 ${stamp} · 브라우저에서 계산한 값이며 서버에 저장되지 않았습니다.`, s: 'note' }],
    [{ v: '계산은 반올림 없이 하고, 중간값은 소수 둘째 자리, 최종 추정분할점수는 반올림 전 값을 소수 첫째 자리에서 반올림한 정수로 표시했습니다.', s: 'note' }],
    [],
    [H('구분'), ...bs.map((b) => H(BOUNDARY_LABEL[b]))],
  ];
  const line = (name: string, v: LevelValues) => [T(name), ...bs.map((b) => N(lv(v, b)))];
  r.writtenParts.forEach((p) => rows.push(line(`${p.name} (${p.ratio.toFixed()}%)`, p.values)));
  rows.push(line('지필 환산 합', r.writtenSum));
  r.perfParts.forEach((p) => rows.push(line(`${p.name} (${p.ratio.toFixed()}%)`, p.values)));
  rows.push(line('수행 환산 합', r.perfSum));
  rows.push([T('학기말 추정분할점수(정수)'), ...bs.map((b): WCell => ({ v: Number(fmt0(r.final[b])), s: 'int' }))]);
  rows.push(line('참고: 반올림 전 계산값', r.final));

  const inRows: (WCell | string | number | null)[][] = [
    [{ v: '입력값', s: 'title' }],
    [],
    [H('지필평가'), H('반영 비율(%)'), ...BOUNDARIES_AE.map((b) => H(`${BOUNDARY_LABEL[b]} 분할점수`))],
    ...f.written.map((w) => [T(w.name), N(w.ratio), ...BOUNDARIES_AE.map((b) => N(w.cuts[b]))]),
    [],
  ];
  if (f.perfMode === 'byArea') {
    inRows.push([H('수행 영역'), H('만점'), H('반영 비율(%)'), ...bs.map((b) => H(`${BOUNDARY_LABEL[b]} 통과율(%)`))]);
    f.areas.forEach((a) => inRows.push([T(a.name), N(a.max || '100'), N(a.ratio), ...bs.map((b) => N(a.pass[b]))]));
  } else if (f.perfMode === 'integrated') {
    inRows.push([H('수행 통합'), H('영역 수'), H('총만점'), H('반영 비율(%)'), ...bs.map((b) => H(`${BOUNDARY_LABEL[b]} 예상 총점`))]);
    inRows.push([
      T('수행평가 전체'),
      N(f.integrated.areaCount),
      N(f.integrated.totalMax || String(100 * Number(f.integrated.areaCount || 0))),
      N(f.integrated.ratio),
      ...bs.map((b) => N(f.integrated.totals[b])),
    ]);
  } else inRows.push([T('수행평가 없음')]);
  return [
    { name: '결과', rows, colWidths: [30, 14, 14, 14, 14, 14], freezeRows: 5 },
    { name: '입력값', rows: inRows, colWidths: [22, 14, 14, 16, 16, 16, 16, 16] },
  ];
}

export { boundariesFor };

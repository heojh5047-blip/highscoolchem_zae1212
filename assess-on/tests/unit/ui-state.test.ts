import { describe, expect, it } from 'vitest';
import { Dec, fmt0, fmt2 } from '../../src/domain/decimal';
import type { ParsedItem, ParseResult } from '../../src/domain/neis/parse';
import type { Difficulty, ItemType } from '../../src/domain/types';
import { BOUNDARIES_AD, boundariesFor } from '../../src/domain/types';
import { computeWritten } from '../../src/domain/written';
import { evaluate, initialForm, resultTsv, semesterSheets, type SemForm } from '../../src/features/semester/model';
import { writtenSheets } from '../../src/features/written/export';
import type { Action, WrittenState } from '../../src/features/written/state';
import { groupInputs, initialState, reducer, stepGate, suggestIncludeE, teacherInputs } from '../../src/features/written/state';
import { writeXlsx } from '../../src/domain/xlsx/writer';
import { readXlsx } from '../../src/domain/xlsx/reader';

const item = (type: ItemType, no: number, difficulty: Difficulty, points: string): ParsedItem => ({
  key: `${type}-${no}`,
  type,
  no: String(no),
  standardsText: '[10통과1-01-01] 성취기준',
  codes: ['[10통과1-01-01]'],
  difficulty,
  marks: [difficulty],
  points,
  pointsRaw: points,
  rows: [no],
});

// MD 13장 집단 구성: 선택형 쉬움 5문항 19.1, 보통 12문항 47.7, 어려움 3문항 13.2, 서답형 보통 3문항 20 (합 100)
const items: ParsedItem[] = [
  ...['3.8', '3.8', '3.8', '3.8', '3.9'].map((p, i) => item('objective', i + 1, 'easy', p)),
  ...[...Array(9).fill('4'), '3.9', '3.9', '3.9'].map((p: string, i) => item('objective', i + 6, 'medium', p)),
  ...['4.4', '4.4', '4.4'].map((p, i) => item('objective', i + 18, 'hard', p)),
  ...['6', '7', '7'].map((p, i) => item('subjective', i + 1, 'medium', p)),
];
const parsed: ParseResult = {
  items,
  meta: { subject: '통합과학1', grade: 1 },
  issues: [],
  stats: { sheetName: 's', pageBreakRows: [], continuationRows: [], ignoredAnswerCells: 0, emptyNumberedRows: [] },
};

const run = (s: WrittenState, ...as: Action[]) => as.reduce(reducer, s);
const r4 = (A: number, B: number, C: number, D: number) => ({ A, B, C, D });
const t1 = {
  'objective-easy': r4(90, 75, 65, 55),
  'objective-medium': r4(75, 65, 55, 45),
  'objective-hard': r4(80, 70, 60, 50),
  'subjective-medium': r4(70, 50, 40, 25),
} as const;
const t2 = { ...t1, 'subjective-medium': r4(60, 50, 40, 30) };
const t3 = { ...t2, 'objective-easy': r4(85, 75, 65, 55) };

function rateActions(id: string, t: Record<string, Record<string, number>>): Action[] {
  return Object.entries(t).flatMap(([g, row]) =>
    Object.entries(row).map(([b, v]) => ({ t: 'rate', id, group: g, boundary: b, value: v }) as Action),
  );
}

function ready(): WrittenState {
  // MD 13장 값은 A~D(4단계) 기준. 통합과학([10…])이라 자동 5단계가 되므로 대표 교사가 4단계로 바꾼 것으로 둔다.
  let s = run(initialState(), { t: 'info', patch: { teacherCount: 3 } }, { t: 'loaded', fileName: 'x.xlsx', result: parsed }, { t: 'info', patch: { includeE: false } });
  s = run(s, { t: 'confirmItems', on: true });
  s = run(s, ...items.map((i) => ({ t: 'target', key: i.key, level: 'C' }) as Action));
  return run(s, { t: 'confirmTargeting', on: true });
}

describe('지필 작업 상태(메모리)', () => {
  it('문항정보표 값으로 빈 기본 정보를 채운다', () => {
    const s = run(initialState(), { t: 'loaded', fileName: 'x.xlsx', result: parsed });
    expect(s.info.subject).toBe('통합과학1');
    expect(s.info.grade).toBe('1');
    expect(stepGate(s).targeting).not.toBeNull();
  });

  it('과목은 업로드 전에는 비워도 되지만 문항 확정 때는 필요하다', () => {
    expect(stepGate(initialState()).items).toBeNull();
    let s = run(initialState(), { t: 'loaded', fileName: 'x.xlsx', result: { ...parsed, meta: {} } });
    s = run(s, { t: 'confirmItems', on: true });
    expect(s.itemsConfirmed).toBe(false);
    s = run(s, { t: 'info', patch: { subject: '통합과학1' } }, { t: 'confirmItems', on: true });
    expect(s.itemsConfirmed).toBe(true);
  });

  it('타겟팅 확정 전에는 정답률 입력이 막힌다', () => {
    let s = run(initialState(), { t: 'loaded', fileName: 'x.xlsx', result: parsed }, { t: 'confirmItems', on: true });
    s = run(s, { t: 'rate', id: 'teacher1', group: 'objective-easy', boundary: 'A', value: 90 });
    expect(s.slots[0]!.rates).toEqual({});
    // 미입력 문항이 있으면 확정 불가
    s = run(s, { t: 'target', key: 'objective-1', level: 'A' }, { t: 'confirmTargeting', on: true });
    expect(s.targetingConfirmed).toBe(false);
  });

  it('세 교사 입력 → MD 13장 평균값', () => {
    let s = ready();
    expect(stepGate(s).rates).toBeNull();
    s = run(s, ...rateActions('teacher1', t1), ...rateActions('teacher2', t2), ...rateActions('teacher3', t3));
    s = run(s, { t: 'submit', id: 'teacher1' }, { t: 'submit', id: 'teacher2' }, { t: 'submit', id: 'teacher3' });
    expect(s.slots.map((x) => x.status)).toEqual(['submitted', 'submitted', 'submitted']);
    expect(stepGate(s).result).toBeNull();
    const r = computeWritten(groupInputs(s.items), teacherInputs(s.slots), boundariesFor(false));
    expect(BOUNDARIES_AD.map((b) => fmt2(r.mean[b]))).toEqual(['75.87', '64.57', '54.57', '44.24']);

    // 근거 엑셀이 만들어지고 다시 읽힌다(정답 열 없음)
    const sheets = readXlsx(writeXlsx(writtenSheets(s, r, '20261216')));
    expect(sheets.map((x) => x.name)).toEqual(['추정분할점수', '문항', '집단', '정답률']);
  });

  it('미입력 칸이 있으면 제출되지 않는다', () => {
    let s = ready();
    s = run(s, ...rateActions('teacher1', t1).slice(1), { t: 'submit', id: 'teacher1' });
    expect(s.slots[0]!.status).toBe('editing');
  });

  it('문항을 고치면 확정과 제출이 풀리고 성취수준은 따라간다', () => {
    let s = ready();
    s = run(s, ...rateActions('teacher1', t1), { t: 'submit', id: 'teacher1' });
    s = run(s, { t: 'confirmTargeting', on: false });
    expect(s.slots[0]!.status).toBe('editing');
    expect(s.flash).toMatch(/타겟팅 확정을 풀어/);
    s = run(s, { t: 'confirmTargeting', on: true }, { t: 'submit', id: 'teacher1' });
    s = run(s, { t: 'editItem', index: 0, patch: { no: '99' } });
    expect(s.itemsConfirmed).toBe(false);
    expect(s.targetingConfirmed).toBe(false);
    expect(s.slots[0]!.status).toBe('editing');
    expect(s.targeting['objective-99']).toBe('C');
    expect(s.targeting['objective-1']).toBeUndefined();
  });

  it('배점 수정은 숫자로 정규화하고, 숫자가 아니면 null', () => {
    let s = run(initialState(), { t: 'loaded', fileName: 'x.xlsx', result: parsed }, { t: 'info', patch: { includeE: false } });
    s = run(s, { t: 'editItem', index: 0, patch: { points: ' 3.80 ' } });
    expect(s.items[0]!.points).toBe('3.8');
    s = run(s, { t: 'editItem', index: 0, patch: { points: '3점' } });
    expect(s.items[0]!.points).toBeNull();
    expect(s.items[0]!.pointsRaw).toBe('3점');
  });

  it('참여 교사 수는 1~10명', () => {
    expect(run(initialState(), { t: 'info', patch: { teacherCount: 50 } }).slots).toHaveLength(10);
    expect(run(initialState(), { t: 'info', patch: { teacherCount: 0 } }).slots).toHaveLength(1);
  });
});

describe('학기말 최종 정수 반올림', () => {
  it('반올림 전 원시값을 HALF_UP으로 정수화한다(표시값 재반올림 아님)', () => {
    expect(fmt0(new Dec('70.5'))).toBe('71');
    expect(fmt0(new Dec('70.495'))).toBe('70'); // 2자리 표시는 70.50이지만 정수는 70
    expect(fmt0(new Dec('48.97'))).toBe('49');
    expect(fmt0(null)).toBe('');
  });
});

describe('학기말 화면 모델', () => {
  const md13 = (): SemForm => {
    const f = initialForm();
    const four = (A: string, B: string, C: string, D: string) => ({ A, B, C, D, E: '' });
    f.written = [
      { name: '지필 1', ratio: '30', cuts: four('78.50', '66.20', '53.40', '41.50') },
      { name: '지필 2', ratio: '30', cuts: four('75.87', '64.57', '54.57', '44.24') },
    ];
    f.areas = [
      { name: '영역 1', max: '100', ratio: '15', pass: four('90', '80', '70', '60') },
      { name: '영역 2', max: '100', ratio: '15', pass: four('85', '75', '65', '55') },
      { name: '영역 3', max: '100', ratio: '10', pass: four('90', '80', '70', '60') },
    ];
    return f;
  };

  it('빈 양식은 결과 없음', () => {
    expect(evaluate(initialForm()).result).toBeNull();
  });

  it('MD 13장 값 81.56/70.48/59.64/48.97, 비율 합 100', () => {
    const ev = evaluate(md13());
    expect(ev.ratioSum).toBe('100');
    expect(BOUNDARIES_AD.map((b) => fmt2(ev.result!.final[b]))).toEqual(['81.56', '70.48', '59.64', '48.97']);
    // 최종값은 정수(반올림 전 값에서 HALF_UP)
    expect(resultTsv(ev.result!).split('\n').at(-1)).toBe('학기말 추정분할점수\t82\t70\t60\t49');
    expect(readXlsx(writeXlsx(semesterSheets(md13(), ev.result!, '20261216'))).map((x) => x.name)).toEqual(['결과', '입력값']);
  });

  it('통합 입력이면 영역별 값과의 차이를 경고한다', () => {
    const f = md13();
    f.perfMode = 'integrated';
    f.integrated = { areaCount: '3', totalMax: '', ratio: '40', totals: { A: '265', B: '235', C: '205', D: '175', E: '' } };
    const ev = evaluate(f);
    expect(fmt2(ev.result!.perfSum.A)).toBe('35.33');
    expect(ev.issues.some((i) => i.code === 'MODE_DIFFERENCE')).toBe(true);
    expect(ev.issues.some((i) => i.code === 'INTEGRATED_UNEVEN')).toBe(true);
  });

  it('비율 합이 100이 아니면 산출하지 않는다', () => {
    const f = md13();
    f.written[0]!.ratio = '31';
    const ev = evaluate(f);
    expect(ev.result).toBeNull();
    expect(ev.ratioSum).toBe('101');
  });
});

describe('가중치 → 65% 기준 수준(참고 표시)', () => {
  it('4.8 → A, 3.0 → C, 3.5 → B(반올림), 빈 집단 null', async () => {
    const { nearestLevel } = await import('../../src/features/written/RatesTable');
    expect(nearestLevel(new Dec('4.8'))).toBe('A');
    expect(nearestLevel(new Dec('3'))).toBe('C');
    expect(nearestLevel(new Dec('3.5'))).toBe('B');
    expect(nearestLevel(new Dec('1.2'))).toBe('E');
    expect(nearestLevel(null)).toBeNull();
  });
});

describe('평가단계 자동 선택', () => {
  it('[10…] 공통과목이면 5단계, 그 외 4단계', () => {
    expect(suggestIncludeE(items)).toBe(true);
    const chem = items.map((i) => ({ ...i, codes: ['[12화학02-01]'] }));
    expect(suggestIncludeE(chem)).toBe(false);
    expect(suggestIncludeE([...items, ...chem])).toBe(false);
    expect(suggestIncludeE([])).toBe(false);
    const s = run(initialState(), { t: 'loaded', fileName: 'x', result: parsed });
    expect(s.info.includeE).toBe(true);
    const s2 = run(s, { t: 'loaded', fileName: 'y', result: { ...parsed, items: chem } });
    expect(s2.info.includeE).toBe(false);
  });
});

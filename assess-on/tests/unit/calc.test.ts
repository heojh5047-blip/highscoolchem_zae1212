import { describe, expect, it } from 'vitest';
import { Dec, fmt2 } from '../../src/domain/decimal';
import { summarizeGroups, weightFromString, weightInversionWarnings, targetingProgress } from '../../src/domain/weights';
import { computeWritten, validateAllTeachers, validateRates, type GroupInput, type RateTable, type TeacherInput } from '../../src/domain/written';
import { BOUNDARIES_AD, BOUNDARIES_AE, type Level } from '../../src/domain/types';

describe('가중치 (MD 13장)', () => {
  it.each([
    ['CCDCCCB', '3', '3.00'],
    ['AABABBBCCCAABACA', '4.1875', '4.19'],
    ['BCCA', '3.75', '3.75'],
    ['CBCA', '3.75', '3.75'],
  ])('%s → %s (표시 %s)', (s, raw, shown) => {
    const w = weightFromString(s)!;
    expect(w.toFixed()).toBe(raw);
    expect(fmt2(w)).toBe(shown);
  });

  it('빈 집단은 null', () => {
    expect(weightFromString('')).toBeNull();
  });

  it('배점 가중평균이 아닌 문항 단순 산술평균', () => {
    const items = [
      { key: 'objective-1', type: 'objective' as const, no: '1', difficulty: 'easy' as const, points: '10' },
      { key: 'objective-2', type: 'objective' as const, no: '2', difficulty: 'easy' as const, points: '1' },
    ];
    const g = summarizeGroups(items, { 'objective-1': 'A', 'objective-2': 'E' });
    expect(g['objective-easy'].weight!.toFixed()).toBe('3');
    expect(g['objective-easy'].targetString).toBe('AE');
    expect(g['objective-easy'].dist).toEqual({ A: 1, B: 0, C: 0, D: 0, E: 1 });
    expect(g['objective-medium'].weight).toBeNull();
  });

  it('타겟팅 미완료 집단은 가중치 null, 진행률 표시', () => {
    const items = ['1', '2', '3'].map((no) => ({ key: `objective-${no}`, type: 'objective' as const, no, difficulty: 'medium' as const, points: '1' }));
    const t = { 'objective-1': 'A' as Level, 'objective-3': 'C' as Level };
    const g = summarizeGroups(items, t);
    expect(g['objective-medium'].weight).toBeNull();
    expect(g['objective-medium'].targetString).toBe('A·C');
    expect(targetingProgress(items, t)).toEqual({ done: 2, total: 3, missing: ['objective-2'] });
  });

  it('난이도와 가중치 역전은 경고만', () => {
    const items = [
      { key: 'objective-1', type: 'objective' as const, no: '1', difficulty: 'easy' as const, points: '50' },
      { key: 'objective-2', type: 'objective' as const, no: '2', difficulty: 'hard' as const, points: '50' },
    ];
    const g = summarizeGroups(items, { 'objective-1': 'A', 'objective-2': 'D' });
    const w = weightInversionWarnings(g);
    expect(w).toHaveLength(1);
    expect(w[0]!.level).toBe('warning');
  });
});

// 컨설팅단 산출 검증 데이터(MD 13장)
const groups: GroupInput[] = [
  { key: 'objective-easy', count: 5, points: '19.1' },
  { key: 'objective-medium', count: 12, points: '47.7' },
  { key: 'objective-hard', count: 3, points: '13.2' },
  { key: 'subjective-easy', count: 0, points: '0' },
  { key: 'subjective-medium', count: 3, points: '20' },
  { key: 'subjective-hard', count: 0, points: '0' },
];
const r4 = (a: number, b: number, c: number, d: number) => ({ A: a, B: b, C: c, D: d });
const t1: RateTable = {
  'objective-easy': r4(90, 75, 65, 55),
  'objective-medium': r4(75, 65, 55, 45),
  'objective-hard': r4(80, 70, 60, 50),
  'subjective-medium': r4(70, 50, 40, 25),
};
const t2: RateTable = { ...t1, 'subjective-medium': r4(60, 50, 40, 30) };
const t3: RateTable = { ...t2, 'objective-easy': r4(85, 75, 65, 55) };
const teachers: TeacherInput[] = [
  { id: 'teacher1', name: '교사 1', rates: t1 },
  { id: 'teacher2', name: '교사 2', rates: t2 },
  { id: 'teacher3', name: '교사 3', rates: t3 },
];

describe('지필 분할점수 (컨설팅단 SUMPRODUCT/100 · AVERAGE)', () => {
  it('교사별 원시값과 최종 표시값', () => {
    expect(validateAllTeachers(groups, teachers, BOUNDARIES_AD).filter((i) => i.level === 'error')).toEqual([]);
    const res = computeWritten(groups, teachers, BOUNDARIES_AD);
    const raw = (i: number) => BOUNDARIES_AD.map((b) => res.teachers[i]!.cuts[b]!.toFixed());
    expect(raw(0)).toEqual(['77.525', '64.57', '54.57', '43.57']);
    expect(raw(1)).toEqual(['75.525', '64.57', '54.57', '44.57']);
    expect(raw(2)).toEqual(['74.57', '64.57', '54.57', '44.57']);
    expect(BOUNDARIES_AD.map((b) => fmt2(res.mean[b]))).toEqual(['75.87', '64.57', '54.57', '44.24']);
    expect(fmt2(res.teachers[0]!.cuts.A)).toBe('77.53');
    // 최종 평균은 원시값 평균(227.62/3), 표시값 재평균이 아님
    expect(res.mean.A!.eq(new Dec('227.62').div(3))).toBe(true);
    expect(fmt2(res.spread.A)).toBe('2.96');
    // 빈 E는 0점 분할점수로 보존하지 않는다
    expect(res.mean.E).toBeNull();
    expect(res.teachers[0]!.cuts.E).toBeNull();
  });

  it('1명·2명 산출', () => {
    expect(fmt2(computeWritten(groups, teachers.slice(0, 1), BOUNDARIES_AD).mean.A)).toBe('77.53');
    expect(fmt2(computeWritten(groups, teachers.slice(0, 2), BOUNDARIES_AD).mean.A)).toBe('76.53');
  });

  it('빈 그룹 값은 무시(배점 0)', () => {
    const withJunk: RateTable = { ...t1, 'subjective-easy': r4(100, 100, 100, 100) };
    const a = computeWritten(groups, [{ id: 'x', name: 'x', rates: withJunk }], BOUNDARIES_AD);
    expect(a.mean.A!.toFixed()).toBe('77.525');
  });

  it('E/미도달 포함 5경계', () => {
    const withE = (t: RateTable): RateTable =>
      Object.fromEntries(Object.entries(t).map(([k, v]) => [k, { ...v, E: 20 }])) as RateTable;
    const res = computeWritten(groups, [{ id: 'a', name: 'a', rates: withE(t1) }], BOUNDARIES_AE);
    // 100점 전체 × 20% = 20
    expect(res.mean.E!.toFixed()).toBe('20');
  });
});

describe('정답률 검증', () => {
  it('빈값(null)과 0%를 구분한다', () => {
    const zero: RateTable = { ...t1, 'objective-easy': r4(90, 75, 65, 0) };
    expect(validateRates(groups, zero, BOUNDARIES_AD).filter((i) => i.level === 'error')).toEqual([]);
    const blank: RateTable = { ...t1, 'objective-easy': { A: 90, B: 75, C: 65, D: null } };
    expect(validateRates(groups, blank, BOUNDARIES_AD).map((i) => i.code)).toContain('RATE_MISSING');
    const res = computeWritten(groups, [{ id: 'z', name: 'z', rates: zero }], BOUNDARIES_AD);
    expect(res.mean.D).not.toBeNull();
    const res2 = computeWritten(groups, [{ id: 'b', name: 'b', rates: blank }], BOUNDARIES_AD);
    expect(res2.mean.D).toBeNull();
    expect(res2.mean.A).not.toBeNull();
  });

  it('5% 단위·범위 위반', () => {
    const bad: RateTable = { ...t1, 'objective-easy': r4(92, 75, 65, 55), 'objective-hard': r4(105, 70, 60, -5) };
    const c = validateRates(groups, bad, BOUNDARIES_AD).filter((i) => i.code === 'RATE_INVALID');
    expect(c).toHaveLength(3);
  });

  it('성취수준 역전(A<B)은 차단, 같으면 경고', () => {
    const inv: RateTable = { ...t1, 'objective-easy': r4(70, 75, 65, 55) };
    expect(validateRates(groups, inv, BOUNDARIES_AD).find((i) => i.code === 'LEVEL_INVERSION')?.level).toBe('error');
    const eq: RateTable = { ...t1, 'objective-easy': r4(75, 75, 65, 55) };
    expect(validateRates(groups, eq, BOUNDARIES_AD).find((i) => i.code === 'LEVEL_EQUAL')?.level).toBe('warning');
  });

  it('어려움 정답률이 보통보다 높으면 경고만', () => {
    const inv: RateTable = { ...t1, 'objective-hard': r4(80, 70, 60, 50), 'objective-medium': r4(75, 65, 55, 45) };
    const w = validateRates(groups, inv, BOUNDARIES_AD).filter((i) => i.code === 'DIFFICULTY_INVERSION');
    expect(w.length).toBeGreaterThan(0);
    expect(w.every((i) => i.level === 'warning')).toBe(true);
  });

  it('접속하지 않은 슬롯도 대표가 대리 입력한 값으로 동일하게 계산', () => {
    const proxy: TeacherInput = { id: 'teacher2', name: '교사 2(대리 입력)', rates: t2 };
    const res = computeWritten(groups, [teachers[0]!, proxy, teachers[2]!], BOUNDARIES_AD);
    expect(fmt2(res.mean.A)).toBe('75.87');
  });
});

describe('표시 반올림 경계', () => {
  it.each([
    ['77.525', '77.53'],
    ['77.524999', '77.52'],
    ['44.2366666', '44.24'],
    ['0.005', '0.01'],
    ['59.641', '59.64'],
  ])('%s → %s', (x, y) => {
    expect(fmt2(new Dec(x))).toBe(y);
  });
  it('부동소수 합 경계(0.1+0.2)에서도 정확', () => {
    expect(new Dec('0.1').plus('0.2').toFixed()).toBe('0.3');
    // 1.005 는 이진 부동소수로 1.00499.. → Number#toFixed는 1.00, Decimal은 1.01
    expect(fmt2(new Dec('1.005'))).toBe('1.01');
  });
});

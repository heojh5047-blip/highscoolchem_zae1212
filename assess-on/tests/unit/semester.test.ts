import { describe, expect, it } from 'vitest';
import { fmt2 } from '../../src/domain/decimal';
import { compareModes, computeSemester, detectEMode, validateSemester, type SemesterInput } from '../../src/domain/semester';
import { BOUNDARIES_AD } from '../../src/domain/types';

const four = (a: number | string, b: number | string, c: number | string, d: number | string) => ({ A: a, B: b, C: c, D: d });

// MD 13장 학기말 검증값
const base: SemesterInput = {
  written: [
    { name: '지필 1', ratio: 30, cuts: four('78.50', '66.20', '53.40', '41.50') },
    { name: '지필 2', ratio: 30, cuts: four('75.87', '64.57', '54.57', '44.24') },
  ],
  perfMode: 'byArea',
  areas: [
    { name: '영역 1', ratio: 15, pass: four(90, 80, 70, 60) },
    { name: '영역 2', ratio: 15, pass: four(85, 75, 65, 55) },
    { name: '영역 3', ratio: 10, pass: four(90, 80, 70, 60) },
  ],
};

const show = (lv: Record<string, unknown>) => BOUNDARIES_AD.map((b) => fmt2(lv[b] as never));

describe('학기말 (MD 13장)', () => {
  it('영역별 입력: 수행 환산과 최종값', () => {
    const r = computeSemester(base);
    expect(r.mode).toBe('AtoD');
    expect(BOUNDARIES_AD.map((b) => r.perfSum[b]!.toFixed())).toEqual(['35.25', '31.25', '27.25', '23.25']);
    expect(show(r.final)).toEqual(['81.56', '70.48', '59.64', '48.97']);
    // 예상 원점수(만점 100 × 통과율) 별도 표시
    expect(r.perfParts[0]!.rawScores!.A!.toFixed()).toBe('90');
  });

  it('통합 모드: 3영역 300점, 40% 반영, A 총점 265 → 35.33, 영역별과 차이 경고', () => {
    const integ: SemesterInput = {
      ...base,
      perfMode: 'integrated',
      integrated: { areaCount: 3, ratio: 40, totals: four(265, 235, 205, 175) },
    };
    const ri = computeSemester(integ);
    expect(fmt2(ri.perfSum.A)).toBe('35.33');
    const rb = computeSemester(base);
    const w = compareModes(rb.perfSum, ri.perfSum, BOUNDARIES_AD);
    expect(w.map((i) => i.at)).toContain('A');
    expect(w.every((i) => i.level === 'warning')).toBe(true);
  });

  it('통합 모드: 영역 만점·비율이 다르면 영역별 입력 권장 경고', () => {
    const v = validateSemester({
      ...base,
      perfMode: 'integrated',
      integrated: { areaCount: 3, ratio: 40, totals: four(265, 235, 205, 175), areaRatios: [15, 15, 10] },
    });
    expect(v.issues.find((i) => i.code === 'INTEGRATED_UNEVEN')?.level).toBe('warning');
  });

  it('통합 모드 총점은 5% 단위를 강제하지 않는다', () => {
    const v = validateSemester({
      ...base,
      perfMode: 'integrated',
      integrated: { areaCount: 3, ratio: 40, totals: four('263.5', 231, 202, 171) },
    });
    expect(v.issues.filter((i) => i.level === 'error')).toEqual([]);
  });

  it('소수 반영 비율 허용, 합계는 정확히 100', () => {
    const ok = validateSemester({
      ...base,
      written: [
        { ...base.written[0]!, ratio: '30.5' },
        { ...base.written[1]!, ratio: '29.5' },
      ],
    });
    expect(ok.issues.filter((i) => i.level === 'error')).toEqual([]);
    const bad = validateSemester({ ...base, written: [{ ...base.written[0]!, ratio: '30.01' }, base.written[1]!] });
    expect(bad.issues.map((i) => i.code)).toContain('RATIO_SUM');
  });

  it('활성 평가에는 양의 비율 필요', () => {
    const v = validateSemester({ ...base, areas: [{ ...base.areas![0]!, ratio: 0 }, ...base.areas!.slice(1)] });
    expect(v.issues.map((i) => i.code)).toContain('RATIO_RANGE');
  });
});

describe('E 하한 자동 판단', () => {
  const withE = (e1: unknown, e2: unknown): SemesterInput => ({
    ...base,
    written: [
      { ...base.written[0]!, cuts: { ...base.written[0]!.cuts, E: e1 as never } },
      { ...base.written[1]!, cuts: { ...base.written[1]!.cuts, E: e2 as never } },
    ],
    areas: base.areas!.map((a) => ({ ...a, pass: { ...a.pass, E: 40 } })),
  });

  it('모두 빈칸 → A~D', () => {
    expect(detectEMode(base.written)).toBe('AtoD');
  });
  it('모두 수치(0 포함) → A~E', () => {
    const inp = withE('20.00', 0);
    expect(detectEMode(inp.written)).toBe('AtoE');
    const r = computeSemester(inp);
    expect(r.mode).toBe('AtoE');
    expect(r.final.E).not.toBeNull();
    // 20×0.3 + 0×0.3 + 40×0.4 = 22
    expect(r.final.E!.toFixed()).toBe('22');
  });
  it('혼재 → 오류로 산출 차단', () => {
    const v = validateSemester(withE('20', ''));
    expect(v.mode).toBeNull();
    expect(v.issues.map((i) => i.code)).toContain('E_MIXED');
    expect(() => computeSemester(withE('20', null))).toThrow(/일부 지필평가/);
  });
  it('지필 없음 → 모드 직접 선택 필요', () => {
    const noWritten: SemesterInput = {
      written: [],
      perfMode: 'byArea',
      areas: [{ name: '영역', ratio: 100, pass: four(90, 80, 70, 60) }],
    };
    expect(validateSemester(noWritten).issues.map((i) => i.code)).toContain('MODE_REQUIRED');
    const r = computeSemester({ ...noWritten, manualMode: 'AtoD' });
    expect(show(r.final)).toEqual(['90.00', '80.00', '70.00', '60.00']);
  });
  it('수행평가 없는 과목(지필만)', () => {
    const r = computeSemester({ ...base, written: base.written.map((w) => ({ ...w, ratio: 50 })), perfMode: 'none' });
    expect(fmt2(r.final.A)).toBe('77.19');
  });
  it('지필·수행 모두 없음은 오류', () => {
    const v = validateSemester({ written: [], perfMode: 'none', manualMode: 'AtoD' });
    expect(v.issues.map((i) => i.code)).toContain('NO_EVALUATION');
  });
});

describe('학기말 입력 검사', () => {
  it('통과율 5% 단위·범위·누락', () => {
    const v = validateSemester({
      ...base,
      areas: [
        { name: 'a', ratio: 15, pass: { A: 92, B: 80, C: 70, D: null } },
        ...base.areas!.slice(1),
      ],
    });
    const c = v.issues.map((i) => i.code);
    expect(c).toEqual(expect.arrayContaining(['PASS_INVALID', 'PASS_MISSING']));
  });
  it('분할점수 역전·범위', () => {
    const v = validateSemester({
      ...base,
      written: [{ ...base.written[0]!, cuts: four('60', '66.2', '53.4', '141') }, base.written[1]!],
    });
    const c = v.issues.map((i) => i.code);
    expect(c).toEqual(expect.arrayContaining(['ORDER_INVERSION', 'CUT_RANGE']));
  });
  it('영역 만점은 수정 가능하고 원점수 표시에 반영', () => {
    const r = computeSemester({ ...base, areas: [{ ...base.areas![0]!, max: 50 }, ...base.areas!.slice(1)] });
    expect(r.perfParts[0]!.rawScores!.A!.toFixed()).toBe('45');
    // 학기말 환산은 R×T/100 이므로 만점과 무관
    expect(show(r.final)).toEqual(['81.56', '70.48', '59.64', '48.97']);
  });
});

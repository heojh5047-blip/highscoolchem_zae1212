import { describe, expect, it } from 'vitest';
import { gridFromRows, readXlsx } from '../../src/domain/xlsx/reader';
import { writeXlsx } from '../../src/domain/xlsx/writer';
import { parseNeisSheets, validateItems } from '../../src/domain/neis/parse';
import { extractCodes, extractStandards } from '../../src/domain/neis/codes';
import { buildNeis, type VItem } from './helpers/neis';

const parse = (rows: ReturnType<typeof buildNeis>) => parseNeisSheets([gridFromRows(rows)]);
const codes = (r: ReturnType<typeof parse>) => r.issues.map((i) => i.code);
const errs = (r: ReturnType<typeof parse>) => r.issues.filter((i) => i.level === 'error').map((i) => i.code);

/** 가상 문항 n개를 만들어 총점 100이 되게 한다. */
function items(n: number, total: number, diff: VItem['diff'] = 'medium', std = '[12가상01-01]가상 성취기준 문장이다.'): VItem[] {
  const each = total / n;
  return Array.from({ length: n }, (_, i) => ({ no: i + 1, std, diff, pts: each }));
}

describe('가상 fixture: 다양한 구조', () => {
  it('선택형만 있는 파일', () => {
    const r = parse(buildNeis({ objective: items(20, 100), totals: true }));
    expect(errs(r)).toEqual([]);
    expect(r.items.every((i) => i.type === 'objective')).toBe(true);
    expect(r.items).toHaveLength(20);
  });

  it('서답형만 있는 파일', () => {
    const r = parse(buildNeis({ subjective: items(4, 100, 'hard') }));
    expect(errs(r)).toEqual([]);
    expect(r.items.map((i) => i.key)).toEqual(['subjective-1', 'subjective-2', 'subjective-3', 'subjective-4']);
  });

  it('다른 교과·문항 수·여러 페이지·복수 성취기준', () => {
    const obj: VItem[] = Array.from({ length: 30 }, (_, i) => ({
      no: i + 1,
      std: i % 3 === 0 ? '[10통과1-01-01]가상 문장.[10통과1-02-03]가상 문장 둘.' : '[12세지03-02]가상 문장.',
      diff: (['easy', 'medium', 'hard'] as const)[i % 3]!,
      pts: 2,
    }));
    const sub: VItem[] = Array.from({ length: 5 }, (_, i) => ({ no: i + 1, std: '[12대수02-01]가상.', diff: 'hard', pts: 8 }));
    const r = parse(buildNeis({ subject: '가상지리', objective: obj, subjective: sub, pageBreakAfter: [9, 19, 29], totals: true }));
    expect(errs(r)).toEqual([]);
    expect(r.items).toHaveLength(35);
    expect(r.stats.pageBreakRows).toHaveLength(3);
    expect(r.items[0]!.codes).toEqual(['[10통과1-01-01]', '[10통과1-02-03]']);
    expect(r.meta.subject).toBe('가상지리');
  });

  it('페이지 구분을 사이에 둔 성취기준을 공백 없이 잇는다(한국어 어절 중간 분리)', () => {
    const obj = items(4, 100);
    obj[1]!.std = '[12가상01-01]가상 문장을 이해하';
    const r = parse(buildNeis({ objective: obj, pageBreakAfter: [1], continuation: { 1: '고, [12가상01-02]다음 문장이다.' } }));
    expect(errs(r)).toEqual([]);
    expect(r.items).toHaveLength(4);
    const q2 = r.items[1]!;
    expect(q2.standardsText).toBe('[12가상01-01]가상 문장을 이해하고, [12가상01-02]다음 문장이다.');
    expect(q2.codes).toEqual(['[12가상01-01]', '[12가상01-02]']);
  });

  it('유형 구분 행이 없으면 유형 확인을 요구한다', () => {
    const rows = buildNeis({ objective: items(2, 100) }).filter((r) => r[0] !== '선택형 문항');
    const r = parse(rows);
    expect(errs(r)).toContain('TYPE_UNKNOWN');
  });
});

describe('가상 fixture: 오류 검출', () => {
  it('난이도 누락·중복 표시', () => {
    const obj = items(4, 100);
    obj[0]!.diff = null;
    obj[1]!.diff = ['easy', 'hard'];
    const r = parse(buildNeis({ objective: obj }));
    expect(errs(r)).toEqual(expect.arrayContaining(['NO_DIFFICULTY', 'MULTI_DIFFICULTY']));
  });

  it('배점 누락·비수치·음수·0점', () => {
    const obj = items(5, 100);
    obj[0]!.pts = null;
    obj[1]!.pts = '세 점';
    obj[2]!.pts = -2;
    obj[3]!.pts = 0;
    const r = parse(buildNeis({ objective: obj }));
    expect(errs(r)).toEqual(expect.arrayContaining(['NO_POINTS', 'POINTS_NAN', 'POINTS_NEG']));
    expect(codes(r)).toContain('POINTS_ZERO');
  });

  it("'3점' 같은 텍스트 배점은 숫자로 인식", () => {
    const obj = items(2, 100);
    obj[0]!.pts = '50점';
    obj[1]!.pts = '50';
    expect(errs(parse(buildNeis({ objective: obj })))).toEqual([]);
  });

  it('배점 합계가 100이 아니면 차단(임의 환산 금지)', () => {
    const r = parse(buildNeis({ objective: items(4, 80) }));
    expect(errs(r)).toContain('TOTAL_NOT_100');
  });

  it('총합계 행과 불일치', () => {
    const rows = buildNeis({ objective: items(4, 100), totals: true });
    const sumRow = rows.find((r) => r[0] === '총합계')!;
    sumRow[6] = 90;
    sumRow[4] = 3;
    const r = parse(rows);
    expect(errs(r)).toEqual(expect.arrayContaining(['SUMMARY_POINTS_MISMATCH', 'SUMMARY_DIFFICULTY_MISMATCH']));
  });

  it('번호 중복·누락', () => {
    const obj = items(4, 100);
    obj[2]!.no = 2;
    const r = parse(buildNeis({ objective: obj }));
    expect(errs(r)).toEqual(expect.arrayContaining(['DUP_NO', 'MISSING_NO']));
  });

  it('성취기준 누락과 코드 미인식', () => {
    const obj = items(2, 100);
    obj[0]!.std = '';
    obj[1]!.std = '코드 없는 성취기준 문장';
    const r = parse(buildNeis({ objective: obj }));
    expect(errs(r)).toContain('NO_STANDARD');
    expect(r.issues.find((i) => i.code === 'NO_CODE')?.level).toBe('warning');
  });

  it('문항번호 없는 데이터 행', () => {
    const obj = items(3, 100);
    obj[1]!.no = null;
    const r = parse(buildNeis({ objective: obj }));
    expect(errs(r)).toContain('ORPHAN_DATA');
  });

  it('머리글이 없는 파일', () => {
    const r = parseNeisSheets([gridFromRows([['아무 표'], [1, 2, 3]])]);
    expect(errs(r)).toEqual(['NO_HEADER']);
  });

  it('인식할 수 없는 난이도 표시는 경고', () => {
    const rows = buildNeis({ objective: items(2, 100) });
    const first = rows.findIndex((r) => r[0] === 1);
    rows[first]![3] = 'X';
    const r = parse(rows);
    expect(codes(r)).toContain('UNKNOWN_MARK');
  });
});

describe('가상 fixture: 악성 문자열', () => {
  it('HTML/스크립트/수식 문자열은 텍스트로만 보존되고 실행 정보가 생기지 않는다', () => {
    const obj = items(2, 100);
    obj[0]!.std = '[12가상01-01]<img src=x onerror=alert(1)><script>alert(2)</script>';
    obj[1]!.std = '=cmd|\' /C calc\'!A0 [12가상01-02]';
    const bytes = writeXlsx([{ name: 'sheet1', rows: buildNeis({ objective: obj }) }]);
    const r = parseNeisSheets(readXlsx(bytes));
    expect(errs(r)).toEqual([]);
    expect(r.items[0]!.standardsText).toContain('<script>alert(2)</script>');
    expect(r.items[0]!.codes).toEqual(['[12가상01-01]']);
    expect(r.items[1]!.codes).toEqual(['[12가상01-02]']);
  });
});

describe('XLSX 왕복으로 만든 가상 파일', () => {
  it('writer로 만든 파일을 같은 결과로 파싱', () => {
    const rows = buildNeis({ objective: items(10, 60, 'easy'), subjective: items(4, 40, 'hard'), pageBreakAfter: [5], totals: true });
    const direct = parse(rows);
    const viaFile = parseNeisSheets(readXlsx(writeXlsx([{ name: '문항정보', rows }])));
    expect(viaFile.items).toEqual(direct.items);
    expect(errs(viaFile)).toEqual([]);
  });
});

describe('validateItems: 교사 수정 후 재검증', () => {
  it('문항을 추가해 누락이 해소되면 오류가 사라진다', () => {
    const r = parse(buildNeis({ objective: items(4, 100) }));
    const removed = r.items.filter((i) => i.no !== '3');
    expect(validateItems(removed).map((i) => i.code)).toEqual(expect.arrayContaining(['MISSING_NO', 'TOTAL_NOT_100']));
    expect(validateItems(r.items).filter((i) => i.level === 'error')).toEqual([]);
  });
});

describe('성취기준 코드 추출', () => {
  it('2단·3단·공백 포함 코드를 정규화하고 중복을 제거한다', () => {
    expect(extractCodes('[12화학02-03]가[12 화학02-04 ]나[10공국1-01-01]다[12화학02-03]')).toEqual([
      '[12화학02-03]',
      '[12화학02-04]',
      '[10공국1-01-01]',
    ]);
    expect(extractCodes('[12미적Ⅰ01-02] 문장')).toEqual(['[12미적Ⅰ01-02]']);
  });
  it('로마 숫자 오기(라틴 I/II, 로마 숫자 뒤 하이픈)를 같은 코드로 본다', () => {
    expect(extractCodes('[12영Ⅱ-01-01]')).toEqual(['[12영Ⅱ01-01]']);
    expect(extractCodes('[12영II-01-01]')).toEqual(['[12영Ⅱ01-01]']);
    expect(extractCodes('[12영I01-02]')).toEqual(['[12영Ⅰ01-02]']);
    expect(extractCodes('[12영Ⅱ01-03]')).toEqual(['[12영Ⅱ01-03]']);
    expect(extractCodes('[10통과1-01-01]')).toEqual(['[10통과1-01-01]']);
  });
  it('코드별 원문 구간', () => {
    const s = extractStandards('[12화학02-02]전기 음성도.[12화학02-04]물질의 성질.');
    expect(s.segments).toEqual([
      { code: '[12화학02-02]', text: '전기 음성도.' },
      { code: '[12화학02-04]', text: '물질의 성질.' },
    ]);
  });
});

describe('번호만 있는 행', () => {
  it('정상 문항 사이에 섞이면 오류', () => {
    const obj = items(3, 100);
    obj.push({ no: 4, std: '', diff: null, pts: null });
    const r = parse(buildNeis({ objective: obj }));
    expect(errs(r)).toContain('EMPTY_ITEM_ROW');
    expect(r.items).toHaveLength(3);
  });
});

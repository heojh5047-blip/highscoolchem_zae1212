import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readXlsx } from '../../src/domain/xlsx/reader';
import { parseNeisSheets } from '../../src/domain/neis/parse';
import { summarizeGroups } from '../../src/domain/weights';
import { Dec } from '../../src/domain/decimal';

const SANITIZED = resolve(__dirname, '../fixtures/neis-sample-sanitized.xlsx');
const BLANK = resolve(__dirname, '../fixtures/neis-blank.xlsx');
// 저장소에 포함하지 않는 원본 샘플(있을 때만 동일 기대값 검증)
const ORIGINAL = resolve(__dirname, '../../reference/나이스_문항정보표_작성샘플.xlsx');

function parseFile(p: string) {
  return parseNeisSheets(readXlsx(readFileSync(p)));
}

function expectSampleValues(path: string) {
  const r = parseFile(path);
  const errors = r.issues.filter((i) => i.level === 'error');
  expect(errors).toEqual([]);

  // 문항 수와 유형
  const obj = r.items.filter((i) => i.type === 'objective');
  const sub = r.items.filter((i) => i.type === 'subjective');
  expect(obj).toHaveLength(22);
  expect(sub).toHaveLength(6);
  expect(r.items.map((i) => i.key)).toContain('subjective-1');
  expect(new Set(r.items.map((i) => i.key)).size).toBe(28);

  // 6집단 문항 수·배점 (MD 13장)
  const g = summarizeGroups(r.items, {});
  const pts = (k: keyof typeof g) => g[k].points.toFixed();
  expect([g['objective-easy'].count, pts('objective-easy')]).toEqual([8, '22.3']);
  expect([g['objective-medium'].count, pts('objective-medium')]).toEqual([10, '32.6']);
  expect([g['objective-hard'].count, pts('objective-hard')]).toEqual([4, '15.1']);
  expect([g['subjective-easy'].count, pts('subjective-easy')]).toEqual([0, '0']);
  expect([g['subjective-medium'].count, pts('subjective-medium')]).toEqual([0, '0']);
  expect([g['subjective-hard'].count, pts('subjective-hard')]).toEqual([6, '30']);
  const objPts = obj.reduce((s, i) => s.plus(i.points!), new Dec(0));
  const subPts = sub.reduce((s, i) => s.plus(i.points!), new Dec(0));
  expect(objPts.toFixed()).toBe('70');
  expect(subPts.toFixed()).toBe('30');

  // 선택형 13번: 페이지 구분 행(23행)을 사이에 둔 성취기준 연결
  const q13 = r.items.find((i) => i.key === 'objective-13')!;
  expect(q13.codes).toEqual(['[12화학01-01]', '[12화학02-02]', '[12화학02-04]']);
  expect(q13.standardsText).toContain('주기적 변화를 이해하고, 결합한 원소들의');
  expect(q13.standardsText).not.toContain('이해하 고');
  expect(q13.rows).toEqual([22, 24]);
  expect(q13.difficulty).toBe('medium');
  expect(q13.points).toBe('3.2');
  expect(r.stats.continuationRows).toEqual([24]);
  expect(r.stats.pageBreakRows).toEqual([23, 39, 45]);

  // 쪽번호 F23=1(쉬움 열)을 난이도 표시로 오인하지 않는다
  expect(r.items.filter((i) => i.difficulty === 'easy')).toHaveLength(8);

  // 정답 0건 저장: 결과 객체 어디에도 정답 관련 필드·값이 없어야 한다
  const json = JSON.stringify(r);
  expect(json).not.toMatch(/answer|정답/);
  expect(json).not.toMatch(/채점기준|가상채점|출제자|고등학교|김가나|김다라/);
  expect(r.stats.ignoredAnswerCells).toBeGreaterThan(0);

  // 화면 확인용 기본 정보(학교·출제자 미수집)
  expect(r.meta).toMatchObject({
    subject: '화학(4)',
    year: 2026,
    semester: 2,
    examRound: 2,
    grade: 2,
    declaredItemCount: 28,
    declaredTotal: '100',
    declaredObjective: '70',
    declaredSubjective: '30',
    summary: { hard: 10, medium: 10, easy: 8, points: '100' },
  });

  // 문항 순서·필드
  expect(r.items[0]).toMatchObject({ key: 'objective-1', points: '2.7', difficulty: 'easy', codes: ['[12화학02-03]'] });
  expect(r.items.find((i) => i.key === 'objective-9')!.codes).toEqual(['[12화학02-02]', '[12화학02-04]']);
  expect(r.items.find((i) => i.key === 'subjective-4')!.rows).toEqual([38]);
  return r;
}

describe('나이스 작성 샘플(비식별 가공본) 파싱 기대값', () => {
  it('MD 13장 기대값을 모두 만족한다', () => {
    expectSampleValues(SANITIZED);
  });
});

describe.skipIf(!existsSync(ORIGINAL))('나이스 작성 샘플(원본, 로컬 전용) 파싱 기대값', () => {
  it('원본 파일에서도 같은 결과', () => {
    expectSampleValues(ORIGINAL);
  });
});

describe('빈 양식', () => {
  it('정상 완료 자료로 승인하지 않는다', () => {
    const r = parseFile(BLANK);
    expect(r.items).toHaveLength(0);
    expect(r.issues.some((i) => i.level === 'error' && i.code === 'NO_ITEMS')).toBe(true);
  });
});

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CurriculumFormatError,
  CurriculumStore,
  codePrefix,
  parseGroupFile,
  parseIndex,
  type FetchJson,
} from '../../src/domain/curriculum';
import { readXlsx } from '../../src/domain/xlsx/reader';
import { parseNeisSheets } from '../../src/domain/neis/parse';

const dir = resolve(__dirname, '../../public/curriculum/2022');
const readJson = (f: string): unknown => JSON.parse(readFileSync(resolve(dir, f), 'utf-8'));

function diskStore() {
  const calls: string[] = [];
  const fetchJson: FetchJson = async (f) => {
    calls.push(f);
    return readJson(f);
  };
  return { store: new CurriculumStore(fetchJson), calls };
}

describe('codePrefix', () => {
  it('2단·3단 코드의 과목 접두어', () => {
    expect(codePrefix('[12화학02-03]')).toBe('12화학');
    expect(codePrefix('[10통과1-01-01]')).toBe('10통과1');
    expect(codePrefix('[12미적Ⅰ01-02]')).toBe('12미적Ⅰ');
    expect(codePrefix('12화학02-03')).toBeNull();
  });
});

describe('탑재 자료 형식', () => {
  it('색인과 과학 자료가 형식 검사를 통과', () => {
    const index = parseIndex(readJson('index.json'));
    expect(index.curriculum).toBe('2022');
    for (const g of index.groups) {
      const data = parseGroupFile(readJson(g.file), g.file);
      expect(data.subjects.map((s) => s.name)).toEqual(g.subjects.map((s) => s.name));
      expect(data.subjects.map((s) => s.standards.length)).toEqual(g.subjects.map((s) => s.count));
    }
  });

  it('등급 미산출 과목은 탑재하지 않고 제외 목록에만 둔다', () => {
    const sci = parseGroupFile(readJson('science.json'));
    const names = sci.subjects.map((s) => s.name);
    for (const ex of ['과학탐구실험1', '과학탐구실험2', '과학의 역사와 문화', '기후변화와 환경생태', '융합과학 탐구']) {
      expect(names).not.toContain(ex);
      expect(sci.excluded.map((e) => e.name)).toContain(ex);
    }
    expect(names).toContain('화학');
  });

  it('모든 성취기준은 A~E 다섯 수준과 출처를 가진다', () => {
    const sci = parseGroupFile(readJson('science.json'));
    for (const s of sci.subjects) {
      expect(s.levelSet).toBe('ABCDE');
      for (const st of s.standards) {
        expect(Object.keys(st.levels).sort().join('')).toBe('ABCDE');
        expect(st.source.standard.page).toBeGreaterThan(0);
      }
    }
  });
});

describe('형식 오류는 자료 전체를 거부', () => {
  const good = () => structuredClone(readJson('science.json')) as {
    subjects: { levelSet: string; standards: { code: string; levels: Record<string, string> }[] }[];
  };

  it('빈 서술문', () => {
    const d = good();
    d.subjects[0]!.standards[0]!.levels.D = ' ';
    expect(() => parseGroupFile(d)).toThrow(CurriculumFormatError);
  });

  it('수준 누락', () => {
    const d = good();
    delete d.subjects[0]!.standards[0]!.levels.E;
    expect(() => parseGroupFile(d)).toThrow(/성취수준 구성/);
  });

  it('다른 과목 코드 섞임', () => {
    const d = good();
    const s0 = d.subjects[0] as unknown as { prefixes: string[]; standards: { code: string }[] };
    s0.standards[0]!.code = s0.prefixes.includes('12화학') ? '[12물리09-09]' : '[12화학09-09]';
    expect(() => parseGroupFile(d)).toThrow(/접두어/);
  });

  it('색인의 파일 이름에 경로가 들어 있으면 거부', () => {
    const idx = structuredClone(readJson('index.json')) as { groups: { file: string }[] };
    idx.groups[0]!.file = '../secret.json';
    expect(() => parseIndex(idx)).toThrow(/파일 이름/);
  });

  it('지원하지 않는 schema', () => {
    expect(() => parseGroupFile({ ...(readJson('science.json') as object), schema: 2 })).toThrow(/schema/);
  });
});

describe('CurriculumStore 조회', () => {
  it('[12화학02-03]: 고시문 원문과 A~E 서술문', async () => {
    const { store } = diskStore();
    const r = await store.lookup('[12화학02-03]');
    expect(r.status).toBe('verified');
    if (r.status !== 'verified') return;
    expect(r.subject.name).toBe('화학');
    expect(r.standard.text).toBe(
      '원자와 분자를 루이스 전자점식으로 표현하고, 전자쌍 반발 이론을 근거로 분자의 구조를 추론하여 모형으로 나타낼 수 있다.',
    );
    expect(r.standard.levels.E).toBe('분자 모형을 보고 분자의 구조를 말할 수 있다.');
    expect(r.standard.source.standard.page).toBe(129);
    expect(r.disclaimer).toMatch(/교사가 하며/);
  });

  it('고시문과 성취수준 문서 표기가 다른 코드에는 안내가 붙는다', async () => {
    const { store } = diskStore();
    const r = await store.lookup('[12화학03-04]');
    expect(r.status === 'verified' && r.note?.levelsDocText).toMatch(/유용성/);
  });

  it('세포와 물질대사 [12세포02-04] D 서술문(셀 안 단 설정 문단)', async () => {
    const { store } = diskStore();
    const r = await store.lookup('[12세포02-04]');
    expect(r.status === 'verified' && r.standard.levels.D).toBe('효소 기질 복합체의 형성 과정을 설명할 수 있다.');
  });

  it('공통과목 3단 코드', async () => {
    const { store } = diskStore();
    const r = await store.lookup('[10통과1-01-01]');
    expect(r.status).toBe('verified');
  });

  it('등급 미산출 과목은 excluded, 미탑재 과목은 notFound', async () => {
    const { store } = diskStore();
    expect((await store.lookup('[10과탐1-01-01]')).status).toBe('excluded');
    expect((await store.lookup('[12대수01-01]')).status).toBe('notFound');
    expect((await store.lookup('[12화학09-09]')).status).toBe('notFound');
    expect((await store.lookup('잘못된 코드')).status).toBe('notFound');
  });

  it('교과군 파일은 한 번만 받는다', async () => {
    const { store, calls } = diskStore();
    await store.lookup('[12화학01-01]');
    await store.lookup('[12화학02-03]');
    await store.lookup('[12물리01-01]');
    expect(calls).toEqual(['index.json', 'science.json']);
  });

  it('문항정보표 샘플의 모든 코드가 검증 자료로 조회된다', async () => {
    const r = parseNeisSheets(readXlsx(readFileSync(resolve(__dirname, '../fixtures/neis-sample-sanitized.xlsx'))));
    const codes = [...new Set(r.items.flatMap((i) => i.codes))];
    expect(codes.length).toBeGreaterThan(0);
    const { store } = diskStore();
    for (const c of codes) expect([c, (await store.lookup(c)).status]).toEqual([c, 'verified']);
  });
});

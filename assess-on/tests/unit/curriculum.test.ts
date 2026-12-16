import { readdirSync, readFileSync } from 'node:fs';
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

  it('병합 수준인데 서술문이 다르면 거부', () => {
    const d = good() as unknown as { subjects: { standards: { levels: Record<string, string>; sharedLevels?: string[] }[] }[] };
    const st = d.subjects[0]!.standards[0]!;
    st.sharedLevels = ['AB'];
    expect(() => parseGroupFile(d)).toThrow(/병합 수준/);
  });

  it('지원하지 않는 schema', () => {
    expect(() => parseGroupFile({ ...(readJson('science.json') as object), schema: 2 })).toThrow(/schema/);
  });
});

describe('CurriculumStore 조회', () => {
  it('과목명 검색: 정확히 같으면 그 과목, 아니면 이름이 들어간 과목들', async () => {
    const { store } = diskStore();
    expect((await store.findSubjects('화학')).map((s) => s.name)).toEqual(['화학']);
    expect((await store.findSubjects(' 통합 과학1 ')).map((s) => s.name)).toEqual(['통합과학1']);
    const part = (await store.findSubjects('통합과학')).map((s) => s.name);
    expect(part).toEqual(expect.arrayContaining(['통합과학1', '통합과학2']));
    expect(await store.findSubjects('없는과목')).toEqual([]);
    expect(await store.findSubjects('  ')).toEqual([]);
    const hit = (await store.findSubjects('화학'))[0]!;
    const r = await store.getSubject(hit.name, hit.file);
    expect(r?.subject.standards.some((x) => x.code === '[12화학02-03]')).toBe(true);
  });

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
    expect(r.status === 'verified' && r.notes[0]?.levelsDocText).toMatch(/유용성/);
  });

  it('세포와 물질대사 [12세포02-04] D 서술문(셀 안 단 설정 문단)', async () => {
    const { store } = diskStore();
    const r = await store.lookup('[12세포02-04]');
    expect(r.status === 'verified' && r.standard.levels.D).toBe('효소 기질 복합체의 형성 과정을 설명할 수 있다.');
  });

  it('병합 칸(A·B 공통 서술)은 두 수준에 같은 문장이 들어간다', async () => {
    const { store } = diskStore();
    const r = await store.lookup('[10통과2-03-01]');
    expect(r.status).toBe('verified');
    if (r.status !== 'verified') return;
    expect(r.standard.sharedLevels).toEqual(['AB', 'CD']);
    expect(r.standard.levels.A).toBe(r.standard.levels.B);
    expect(r.standard.levels.A).toMatch(/필요성에 대해 논증할 수 있다\.$/);
  });

  it('쪽을 넘어간 수준 행이 이어 붙는다([10통과2-01-03] B)', async () => {
    const { store } = diskStore();
    const r = await store.lookup('[10통과2-01-03]');
    expect(r.status === 'verified' && r.standard.levels.B).toMatch(/산화와 환원의 특징으로 설명할 수 있다\.$/);
  });

  it('글자로 옮길 수 없는 문자(글꼴 전용 문자, (cid:n))가 어디에도 없다', () => {
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
      const raw = readFileSync(resolve(dir, f), 'utf-8');
      expect([f, /[\uE000-\uF8FF]|\(cid:\d+\)/.test(raw)]).toEqual([f, false]);
    }
  });

  it('모든 서술문은 문장으로 끝난다', () => {
    for (const g of parseIndex(readJson('index.json')).groups) {
      for (const s of parseGroupFile(readJson(g.file)).subjects) {
        for (const st of s.standards) {
          for (const t of Object.values(st.levels) as string[]) expect([st.code, /(다|음|함)[.,]?$/.test(t.trim())]).toEqual([st.code, true]);
        }
      }
    }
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

  it('같은 코드를 쓰는 두 과목(12심독)은 과목명으로 고르고, 없으면 판단 불가', async () => {
    const { store } = diskStore();
    const amb = await store.lookup('[12심독01-01]');
    expect(amb.status).toBe('ambiguous');
    expect(amb.status === 'ambiguous' && amb.candidates.sort()).toEqual(['심화 독일어', '심화 영어 독해와 작문']);
    const en = await store.lookup('[12심독01-01]', '심화 영어 독해와 작문(4)');
    expect(en.status === 'verified' && en.subject.name).toBe('심화 영어 독해와 작문');
    const de = await store.lookup('[12심독01-01]', '심화독일어');
    expect(de.status === 'verified' && de.subject.name).toBe('심화 독일어');
    expect((await store.lookup('[12심독01-01]', '화학')).status).toBe('ambiguous');
  });

  it('수식이 있는 수학 성취기준은 서술문 없이 출처만 안내', async () => {
    const { store } = diskStore();
    const r = await store.lookup('[10공수2-01-04]');
    expect(r.status).toBe('verified');
    if (r.status !== 'verified') return;
    expect(r.standard.withheld).toMatch(/옮길 수 없는 기호/);
    expect(r.standard.levels).toEqual({});
    expect(r.standard.source.levels.pages?.length).toBeGreaterThan(0);
    const ok = await store.lookup('[10공수1-01-03]');
    expect(ok.status === 'verified' && ok.standard.sharedLevels).toEqual(['AB', 'CD']);
  });

  it('영어Ⅱ 첫 코드는 고시문 표기([12영Ⅱ-01-01])와 무관하게 같은 코드로 조회', async () => {
    const { store } = diskStore();
    expect((await store.lookup('[12영Ⅱ01-01]')).status).toBe('verified');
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

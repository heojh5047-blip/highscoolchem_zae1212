/**
 * 공식 성취기준·성취수준 자료(public/curriculum/<버전>/*.json) 조회.
 *
 * - 자료는 tools/curriculum 의 변환·교차검증을 통과한 과목만 담는다. 통과하지 못했거나
 *   등급 미산출로 제외한 과목은 '미탑재'로 알리고, 교사는 성취수준을 직접 판단(수동 타겟팅)한다.
 * - 받은 파일은 형식을 검사한 뒤에만 쓴다. 형식이 어긋나면 자료 전체를 쓰지 않는다
 *   (일부만 맞는 자료를 공식 자료처럼 보여 주지 않기 위함).
 * - 이 모듈은 성취수준을 판정하지 않는다. 화면에 원문을 보여 주는 용도뿐이다.
 */

export type LevelLetter = 'A' | 'B' | 'C' | 'D' | 'E';
const LETTERS: readonly LevelLetter[] = ['A', 'B', 'C', 'D', 'E'];

export interface StandardEntry {
  code: string;
  area: string | null;
  /** 교육과정 고시문의 성취기준 */
  text: string;
  /** 성취수준 문서의 성취기준별 성취수준 서술문 */
  levels: Partial<Record<LevelLetter, string>>;
  source: {
    standard: { doc: string; page: number };
    levels: { doc: string; pages?: number[]; section?: string | null };
  };
  /** PDF 줄바꿈에서 띄어쓰기를 추정해 복원한 서술문이 있음 */
  spacingInferred?: boolean;
}

export interface SubjectNote {
  code: string;
  note: string;
  levelsDocText: string;
}

export interface SubjectData {
  name: string;
  prefixes: string[];
  group: string;
  levelSet: string;
  levelsDoc: string;
  levelsKind: 'hwp' | 'pdf';
  standards: StandardEntry[];
  notes: SubjectNote[];
}

export interface ExcludedSubject {
  name: string;
  prefixes: string[];
  reason: string;
}

export interface GroupFile {
  schema: 1;
  curriculum: string;
  group: string;
  generatedAt: string;
  disclaimer: string;
  subjects: SubjectData[];
  excluded: ExcludedSubject[];
}

export interface CurriculumIndex {
  schema: 1;
  curriculum: string;
  groups: {
    group: string;
    file: string;
    generatedAt: string;
    subjects: { name: string; prefixes: string[]; count: number }[];
    excluded: ExcludedSubject[];
  }[];
}

export class CurriculumFormatError extends Error {
  constructor(where: string, what: string) {
    super(`성취기준 자료 형식 오류(${where}): ${what}`);
    this.name = 'CurriculumFormatError';
  }
}

/** [12화학02-03] → 12화학, [10통과1-01-01] → 10통과1 (tools/curriculum/build_dataset.py 의 code_prefix 와 같은 규칙) */
export function codePrefix(code: string): string | null {
  const m = /^\[(.+?)-?(\d{2})-(\d{2})\]$/.exec(code);
  return m ? m[1]! : null;
}

// ---------- 형식 검사 ----------

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every(isStr);

function need(cond: unknown, where: string, what: string): asserts cond {
  if (!cond) throw new CurriculumFormatError(where, what);
}

function checkExcluded(v: unknown, where: string): ExcludedSubject {
  need(isObj(v) && isStr(v.name) && isStrArr(v.prefixes) && isStr(v.reason), where, '제외 과목 항목');
  return { name: v.name, prefixes: v.prefixes, reason: v.reason };
}

function checkStandard(v: unknown, where: string, levelSet: string): StandardEntry {
  need(isObj(v), where, '성취기준 항목이 객체가 아님');
  need(isStr(v.code) && codePrefix(v.code), where, '코드');
  const at = `${where} ${v.code}`;
  need(isStr(v.text) && v.text.trim(), at, '성취기준 원문');
  need(v.area === null || v.area === undefined || isStr(v.area), at, '영역');
  need(isObj(v.levels), at, '성취수준');
  const levels: Partial<Record<LevelLetter, string>> = {};
  const keys = Object.keys(v.levels).sort().join('');
  need(keys === levelSet, at, `성취수준 구성 ${keys} ≠ ${levelSet}`);
  for (const L of LETTERS) {
    const t = v.levels[L];
    if (t === undefined) continue;
    need(isStr(t) && t.trim(), at, `${L} 서술문`);
    levels[L] = t;
  }
  const src = v.source;
  need(isObj(src) && isObj(src.standard) && isObj(src.levels), at, '출처');
  need(isStr(src.standard.doc) && typeof src.standard.page === 'number', at, '성취기준 출처');
  need(isStr(src.levels.doc), at, '성취수준 출처');
  const pages = src.levels.pages;
  const section = src.levels.section;
  need(pages === undefined || (Array.isArray(pages) && pages.every((p) => typeof p === 'number')), at, '쪽 번호');
  need(section === undefined || section === null || isStr(section), at, '절');
  need(v.spacingInferred === undefined || typeof v.spacingInferred === 'boolean', at, 'spacingInferred');
  return {
    code: v.code,
    area: isStr(v.area) ? v.area : null,
    text: v.text,
    levels,
    source: {
      standard: { doc: src.standard.doc, page: src.standard.page },
      levels: {
        doc: src.levels.doc,
        ...(pages !== undefined ? { pages: pages as number[] } : {}),
        ...(section !== undefined ? { section: section as string | null } : {}),
      },
    },
    ...(v.spacingInferred ? { spacingInferred: true } : {}),
  };
}

export function parseGroupFile(raw: unknown, where = 'group'): GroupFile {
  need(isObj(raw), where, '최상위가 객체가 아님');
  need(raw.schema === 1, where, `지원하지 않는 schema ${String(raw.schema)}`);
  need(isStr(raw.curriculum) && isStr(raw.group) && isStr(raw.generatedAt) && isStr(raw.disclaimer), where, '머리 정보');
  need(Array.isArray(raw.subjects), where, 'subjects');
  const subjects = raw.subjects.map((s, i): SubjectData => {
    const at = `${where} subjects[${i}]`;
    need(isObj(s) && isStr(s.name) && isStrArr(s.prefixes) && s.prefixes.length > 0, at, '과목 머리 정보');
    need(isStr(s.group) && isStr(s.levelsDoc) && (s.levelsKind === 'hwp' || s.levelsKind === 'pdf'), at, '과목 출처');
    need(isStr(s.levelSet) && /^A(B(C(D(E)?)?)?)?$/.test(s.levelSet) && s.levelSet.length >= 3, at, `levelSet ${String(s.levelSet)}`);
    need(Array.isArray(s.standards) && s.standards.length > 0, at, 'standards');
    const standards = s.standards.map((x) => checkStandard(x, at, s.levelSet as string));
    for (const st of standards) need(s.prefixes.includes(codePrefix(st.code)!), at, `${st.code} 접두어가 과목과 다름`);
    need(Array.isArray(s.notes), at, 'notes');
    const notes = s.notes.map((n): SubjectNote => {
      need(isObj(n) && isStr(n.code) && isStr(n.note) && isStr(n.levelsDocText), at, 'notes 항목');
      return { code: n.code, note: n.note, levelsDocText: n.levelsDocText };
    });
    return {
      name: s.name, prefixes: s.prefixes, group: s.group, levelSet: s.levelSet, levelsDoc: s.levelsDoc,
      levelsKind: s.levelsKind, standards, notes,
    };
  });
  const excluded = raw.excluded === undefined ? [] : (need(Array.isArray(raw.excluded), where, 'excluded'), raw.excluded.map((e) => checkExcluded(e, where)));
  return {
    schema: 1, curriculum: raw.curriculum, group: raw.group, generatedAt: raw.generatedAt,
    disclaimer: raw.disclaimer, subjects, excluded,
  };
}

export function parseIndex(raw: unknown): CurriculumIndex {
  const where = 'index';
  need(isObj(raw) && raw.schema === 1 && isStr(raw.curriculum) && Array.isArray(raw.groups), where, '머리 정보');
  const seen = new Set<string>();
  const groups = raw.groups.map((g, i) => {
    const at = `${where} groups[${i}]`;
    need(isObj(g) && isStr(g.group) && isStr(g.generatedAt), at, '머리 정보');
    // 파일 이름은 같은 폴더의 단순 이름만 허용(경로 조작 방지)
    need(isStr(g.file) && /^[a-z0-9-]+\.json$/.test(g.file), at, '파일 이름');
    need(Array.isArray(g.subjects) && Array.isArray(g.excluded), at, '과목 목록');
    const subjects = g.subjects.map((s) => {
      need(isObj(s) && isStr(s.name) && isStrArr(s.prefixes) && typeof s.count === 'number', at, '과목 항목');
      return { name: s.name, prefixes: s.prefixes, count: s.count };
    });
    const excluded = g.excluded.map((e) => checkExcluded(e, at));
    for (const p of [...subjects, ...excluded].flatMap((s) => s.prefixes)) {
      need(!seen.has(p), at, `접두어 ${p} 중복`);
      seen.add(p);
    }
    return { group: g.group, file: g.file, generatedAt: g.generatedAt, subjects, excluded };
  });
  return { schema: 1, curriculum: raw.curriculum, groups };
}

// ---------- 조회 ----------

export type LookupResult =
  | { status: 'verified'; standard: StandardEntry; subject: SubjectData; disclaimer: string; note?: SubjectNote }
  | { status: 'excluded'; subjectName: string; reason: string }
  | { status: 'notFound'; reason: string };

export type FetchJson = (path: string) => Promise<unknown>;

/**
 * 색인을 한 번 받고, 필요한 교과군 파일만 내려받아 기억한다.
 * fetchJson 은 기준 경로(예: /curriculum/2022/)에 대한 상대 파일 이름을 받는다.
 */
export class CurriculumStore {
  private index: CurriculumIndex | null = null;
  private files = new Map<string, Promise<GroupFile>>();

  constructor(private readonly fetchJson: FetchJson) {}

  async getIndex(): Promise<CurriculumIndex> {
    if (!this.index) this.index = parseIndex(await this.fetchJson('index.json'));
    return this.index;
  }

  private loadFile(file: string): Promise<GroupFile> {
    let p = this.files.get(file);
    if (!p) {
      p = this.fetchJson(file).then((raw) => parseGroupFile(raw, file));
      // 실패한 요청은 기억하지 않아 다시 시도할 수 있게 한다.
      p.catch(() => this.files.delete(file));
      this.files.set(file, p);
    }
    return p;
  }

  async lookup(code: string): Promise<LookupResult> {
    const prefix = codePrefix(code);
    if (!prefix) return { status: 'notFound', reason: '성취기준 코드 형식이 아님' };
    const index = await this.getIndex();
    for (const g of index.groups) {
      const ex = g.excluded.find((e) => e.prefixes.includes(prefix));
      if (ex) return { status: 'excluded', subjectName: ex.name, reason: ex.reason };
      if (!g.subjects.some((s) => s.prefixes.includes(prefix))) continue;
      const data = await this.loadFile(g.file);
      const subject = data.subjects.find((s) => s.prefixes.includes(prefix));
      const standard = subject?.standards.find((s) => s.code === code);
      if (!subject || !standard) return { status: 'notFound', reason: `${subject?.name ?? g.group} 자료에 없는 코드` };
      const note = subject.notes.find((n) => n.code === code);
      return { status: 'verified', standard, subject, disclaimer: data.disclaimer, ...(note ? { note } : {}) };
    }
    return { status: 'notFound', reason: '검증된 공식 자료가 아직 탑재되지 않은 과목' };
  }
}

/** 브라우저용: 같은 출처의 정적 파일만 받는다. */
export function browserFetchJson(base: string): FetchJson {
  return async (file) => {
    const res = await fetch(`${base}${file}`, { credentials: 'omit', cache: 'no-cache' });
    if (!res.ok) throw new Error(`성취기준 자료를 받지 못했습니다(${res.status})`);
    return res.json();
  };
}

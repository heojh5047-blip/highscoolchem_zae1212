import { parseDec } from '../../domain/decimal';
import { extractCodes } from '../../domain/neis/codes';
import type { ParsedItem, ParsedMeta, ParseResult } from '../../domain/neis/parse';
import { validateItems } from '../../domain/neis/parse';
import type { Boundary, Difficulty, GroupKey, Issue, ItemType, Level } from '../../domain/types';
import { GROUP_KEYS, boundariesFor, hasErrors } from '../../domain/types';
import type { GroupSummary, Targeting } from '../../domain/weights';
import { summarizeGroups, targetingProgress } from '../../domain/weights';
import type { GroupInput, RateTable, TeacherInput } from '../../domain/written';
import { validateRates } from '../../domain/written';

/**
 * 지필평가 작업 상태(3단계: 이 브라우저 메모리에만 있음).
 * 서버·localStorage·IndexedDB 어디에도 저장하지 않는다. 탭을 닫으면 사라진다.
 * 4단계에서 같은 모양을 Realtime Database 경로로 옮긴다.
 */

export const MAX_TEACHERS = 10;

export interface BasicInfo {
  year: string;
  semester: string;
  grade: string;
  subject: string;
  examRound: string;
  teacherCount: number;
  includeE: boolean;
}

export type SlotStatus = 'empty' | 'editing' | 'submitted';
export interface Slot {
  id: string;
  name: string;
  rates: RateTable;
  status: SlotStatus;
}

export interface WrittenState {
  info: BasicInfo;
  fileName: string | null;
  items: ParsedItem[];
  meta: ParsedMeta;
  /** 업로드 때 읽기 과정에서만 나온 안내(문항 검증과 별개) */
  parseNotes: Issue[];
  itemsConfirmed: boolean;
  targeting: Targeting;
  targetingConfirmed: boolean;
  slots: Slot[];
  /** 기존 확정이 풀릴 때 사용자에게 알리는 한 줄 */
  flash: string | null;
}

export function slotId(i: number): string {
  return `teacher${i + 1}`;
}

function makeSlots(n: number, prev: Slot[] = []): Slot[] {
  return Array.from({ length: n }, (_, i) => prev[i] ?? { id: slotId(i), name: i === 0 ? '대표 교사' : `교사 ${i + 1}`, rates: {}, status: 'empty' });
}

export function initialState(): WrittenState {
  return {
    info: { year: String(new Date().getFullYear()), semester: '1', grade: '', subject: '', examRound: '1', teacherCount: 2, includeE: false },
    fileName: null,
    items: [],
    meta: {},
    parseNotes: [],
    itemsConfirmed: false,
    targeting: {},
    targetingConfirmed: false,
    slots: makeSlots(2),
    flash: null,
  };
}

export type ItemPatch = Partial<{ type: ItemType; no: string; standardsText: string; difficulty: Difficulty | null; points: string }>;

export type Action =
  | { t: 'info'; patch: Partial<BasicInfo> }
  | { t: 'loaded'; fileName: string; result: ParseResult }
  | { t: 'clearFile' }
  | { t: 'editItem'; index: number; patch: ItemPatch }
  | { t: 'addItem'; type: ItemType }
  | { t: 'removeItem'; index: number }
  | { t: 'confirmItems'; on: boolean }
  | { t: 'target'; key: string; level: Level | null }
  | { t: 'confirmTargeting'; on: boolean }
  | { t: 'slotName'; id: string; name: string }
  | { t: 'rate'; id: string; group: GroupKey; boundary: Boundary; value: number | null }
  | { t: 'submit'; id: string }
  | { t: 'reopen'; id: string }
  | { t: 'dismissFlash' }
  | { t: 'reset' };

const sameIssue = (a: Issue, b: Issue) => a.code === b.code && a.at === b.at && a.message === b.message;

/** 학년도·학기·학년 등 비어 있는 기본 정보만 문항정보표 값으로 채운다. */
function fillInfo(info: BasicInfo, meta: ParsedMeta): BasicInfo {
  const pick = (cur: string, v: number | string | undefined) => (cur.trim() === '' && v !== undefined ? String(v) : cur);
  return {
    ...info,
    subject: pick(info.subject, meta.subject),
    grade: pick(info.grade, meta.grade),
  };
}

/** 문항 구성이 바뀌면 이후 단계 확정을 푼다(정답률 값은 남기고 제출만 되돌림). */
function invalidateAfterItems(s: WrittenState, why: string): WrittenState {
  const had = s.itemsConfirmed || s.targetingConfirmed || s.slots.some((x) => x.status === 'submitted');
  return {
    ...s,
    itemsConfirmed: false,
    targetingConfirmed: false,
    slots: s.slots.map((x) => (x.status === 'submitted' ? { ...x, status: 'editing' } : x)),
    flash: had ? why : s.flash,
  };
}

function normalizePoints(raw: string): { points: string | null; pointsRaw: string | null } {
  const t = raw.trim();
  if (t === '') return { points: null, pointsRaw: null };
  const d = parseDec(t);
  return { points: d ? d.toFixed() : null, pointsRaw: t };
}

/** 모든 성취기준 코드가 [10…](1학년 공통과목)이면 5단계(E/미도달 포함)를 기본으로 */
export function suggestIncludeE(items: ParsedItem[]): boolean {
  const codes = items.flatMap((i) => i.codes);
  return codes.length > 0 && codes.every((c) => /^\[10/.test(c));
}

export function reducer(s: WrittenState, a: Action): WrittenState {
  switch (a.t) {
    case 'info': {
      const info = { ...s.info, ...a.patch };
      info.teacherCount = Math.min(MAX_TEACHERS, Math.max(1, Math.trunc(info.teacherCount) || 1));
      let next: WrittenState = { ...s, info, slots: makeSlots(info.teacherCount, s.slots) };
      // 4단계→5단계: E 입력이 새로 필요하므로 제출을 푼다. 5단계→4단계는 A~D가 그대로라 제출 유지.
      // 어느 쪽이든 입력해 둔 정답률(E 포함)은 지우지 않는다.
      if (a.patch.includeE === true && !s.info.includeE)
        next = {
          ...next,
          slots: next.slots.map((x) => (x.status === 'submitted' ? { ...x, status: 'editing' } : x)),
          flash: s.slots.some((x) => x.status === 'submitted') ? '5단계로 바꿔 제출된 칸이 수정 중으로 바뀌었습니다. E 정답률을 확인해 다시 제출해 주세요(입력해 둔 값은 그대로입니다).' : s.flash,
        };
      return next;
    }
    case 'loaded': {
      const { result } = a;
      // 문항 검증 결과는 화면에서 다시 계산하므로, 읽기 과정 안내만 따로 둔다.
      const itemIssues = validateItems(result.items, result.meta);
      const parseNotes = result.issues.filter((i) => !itemIssues.some((j) => sameIssue(i, j)));
      return {
        ...s,
        // 평가단계 기본값: 공통과목([10…] 성취기준)이면 5단계(A~E), 그 외 4단계(A~D). 대표 교사가 바꿀 수 있다.
        info: { ...fillInfo(s.info, result.meta), includeE: suggestIncludeE(result.items) },
        fileName: a.fileName,
        items: result.items,
        meta: result.meta,
        parseNotes,
        itemsConfirmed: false,
        targeting: {},
        targetingConfirmed: false,
        slots: s.slots.map((x) => ({ ...x, rates: {}, status: 'empty' })),
        flash: null,
      };
    }
    case 'clearFile':
      return { ...initialState(), info: s.info, slots: makeSlots(s.info.teacherCount, s.slots).map((x) => ({ ...x, rates: {}, status: 'empty' })) };
    case 'editItem': {
      const idx = a.index;
      const old = s.items[idx];
      if (!old) return s;
      const it: ParsedItem = { ...old };
      const p = a.patch;
      if (p.type !== undefined) {
        it.type = p.type;
        it.typeAssumed = false;
      }
      if (p.no !== undefined) it.no = p.no.trim();
      if (p.standardsText !== undefined) {
        it.standardsText = p.standardsText;
        it.codes = extractCodes(p.standardsText);
      }
      if (p.difficulty !== undefined) {
        it.difficulty = p.difficulty;
        it.marks = p.difficulty ? [p.difficulty] : [];
      }
      if (p.points !== undefined) Object.assign(it, normalizePoints(p.points));
      it.key = `${it.type}-${it.no}`;
      const items = s.items.slice();
      items[idx] = it;
      const targeting = { ...s.targeting };
      if (it.key !== old.key) {
        // 키가 바뀌어도(번호·유형 수정) 이미 고른 성취수준은 따라간다. 중복 키는 검증에서 잡는다.
        if (targeting[old.key] !== undefined && !items.some((x) => x !== it && x.key === old.key)) {
          targeting[it.key] = targeting[old.key];
          delete targeting[old.key];
        }
      }
      return invalidateAfterItems({ ...s, items, targeting }, '문항 정보를 고쳐 문항 확정과 타겟팅 확정이 풀렸습니다. 다시 확인해 주세요.');
    }
    case 'addItem': {
      const nums = s.items.filter((i) => i.type === a.type).map((i) => Number(i.no)).filter(Number.isFinite);
      const no = String((nums.length ? Math.max(...nums) : 0) + 1);
      const item: ParsedItem = {
        key: `${a.type}-${no}`,
        type: a.type,
        no,
        standardsText: '',
        codes: [],
        difficulty: null,
        marks: [],
        points: null,
        pointsRaw: null,
        rows: [],
      };
      return invalidateAfterItems({ ...s, items: [...s.items, item] }, '문항을 추가해 이후 단계 확정이 풀렸습니다.');
    }
    case 'removeItem': {
      const gone = s.items[a.index];
      if (!gone) return s;
      const items = s.items.filter((_, k) => k !== a.index);
      const targeting = { ...s.targeting };
      if (!items.some((i) => i.key === gone.key)) delete targeting[gone.key];
      return invalidateAfterItems(
        { ...s, items, targeting },
        '문항을 삭제해 이후 단계 확정이 풀렸습니다.',
      );
    }
    case 'confirmItems':
      if (!a.on) return invalidateAfterItems(s, '문항 확정을 풀었습니다. 타겟팅과 제출도 다시 확인해 주세요.');
      return hasErrors(validateItems(s.items, s.meta)) || hasErrors(infoIssues(s.info)) ? s : { ...s, itemsConfirmed: true, flash: null };
    case 'target':
      if (s.targetingConfirmed || !s.itemsConfirmed) return s;
      return { ...s, targeting: { ...s.targeting, [a.key]: a.level } };
    case 'confirmTargeting': {
      if (!a.on) {
        const had = s.slots.some((x) => x.status === 'submitted');
        return {
          ...s,
          targetingConfirmed: false,
          slots: s.slots.map((x) => (x.status === 'submitted' ? { ...x, status: 'editing' } : x)),
          flash: had ? '타겟팅 확정을 풀어 제출된 정답률이 다시 수정 중으로 바뀌었습니다.' : null,
        };
      }
      if (!s.itemsConfirmed || targetingProgress(weightItems(s.items), s.targeting).missing.length > 0) return s;
      return { ...s, targetingConfirmed: true, flash: null };
    }
    case 'slotName':
      return { ...s, slots: s.slots.map((x) => (x.id === a.id ? { ...x, name: a.name } : x)) };
    case 'rate': {
      if (!s.targetingConfirmed) return s; // 타겟팅 확정 전에는 입력 차단(명세)
      return {
        ...s,
        slots: s.slots.map((x) => {
          if (x.id !== a.id || x.status === 'submitted') return x;
          const row = { ...(x.rates[a.group] ?? {}), [a.boundary]: a.value };
          return { ...x, status: 'editing', rates: { ...x.rates, [a.group]: row } };
        }),
      };
    }
    case 'submit': {
      const slot = s.slots.find((x) => x.id === a.id);
      if (!slot || !s.targetingConfirmed) return s;
      if (hasErrors(validateRates(groupInputs(s.items), slot.rates, boundariesFor(s.info.includeE)))) return s;
      return { ...s, slots: s.slots.map((x) => (x.id === a.id ? { ...x, status: 'submitted' } : x)) };
    }
    case 'reopen':
      return { ...s, slots: s.slots.map((x) => (x.id === a.id && x.status === 'submitted' ? { ...x, status: 'editing' } : x)) };
    case 'dismissFlash':
      return { ...s, flash: null };
    case 'reset':
      return initialState();
  }
}

// ---------- 파생 값 ----------

export function weightItems(items: ParsedItem[]) {
  return items.map((i) => ({ key: i.key, type: i.type, no: i.no, difficulty: i.difficulty, points: i.points }));
}

export function groupSummaries(items: ParsedItem[], targeting: Targeting): Record<GroupKey, GroupSummary> {
  return summarizeGroups(weightItems(items), targeting);
}

export function groupInputs(items: ParsedItem[]): GroupInput[] {
  const g = summarizeGroups(weightItems(items), {});
  return GROUP_KEYS.map((k) => ({ key: k, count: g[k].count, points: g[k].points }));
}

export function teacherInputs(slots: Slot[]): TeacherInput[] {
  return slots.map((x) => ({ id: x.id, name: x.name.trim() || x.id, rates: x.rates }));
}

export function infoIssues(info: BasicInfo): Issue[] {
  const out: Issue[] = [];
  const need = (v: string, at: string, label: string) => {
    if (v.trim() === '') out.push({ level: 'error', code: 'INFO_MISSING', message: `${label}을(를) 입력해 주세요.`, at });
  };
  need(info.year, 'year', '학년도');
  need(info.subject, 'subject', '기본 정보의 과목');
  need(info.examRound, 'examRound', '고사 차수');
  if (info.year.trim() !== '' && !/^20\d{2}$/.test(info.year.trim()))
    out.push({ level: 'error', code: 'INFO_YEAR', message: '학년도는 2026처럼 네 자리 숫자로 입력해 주세요.', at: 'year' });
  return out;
}

export function itemIssues(s: WrittenState): Issue[] {
  if (s.items.length === 0) return [];
  const out = [...infoIssues(s.info), ...validateItems(s.items, s.meta)];
  const subj = s.meta.subject?.trim();
  if (subj && s.info.subject.trim() && subj !== s.info.subject.trim())
    out.push({
      level: 'warning',
      code: 'SUBJECT_DIFF',
      message: `문항정보표의 과목(${subj})과 기본 정보의 과목(${s.info.subject.trim()})이 다릅니다.`,
      at: 'subject',
    });
  return out;
}

export function projectTitle(info: BasicInfo): string {
  const parts = [
    info.year.trim() && `${info.year.trim()}학년도`,
    info.semester && `${info.semester}학기`,
    info.grade.trim() && `${info.grade.trim()}학년`,
    info.subject.trim(),
    info.examRound.trim() && `${info.examRound.trim()}회 지필`,
  ].filter(Boolean);
  return parts.join(' ');
}

export type StepId = 'info' | 'items' | 'targeting' | 'rates' | 'result' | 'output';
export const STEPS: { id: StepId; label: string }[] = [
  { id: 'info', label: '1 기본 정보' },
  { id: 'items', label: '2 문항정보표' },
  { id: 'targeting', label: '3 타겟팅' },
  { id: 'rates', label: '4 정답률 입력' },
  { id: 'result', label: '5 잠정 산출' },
  { id: 'output', label: '6 출력·마감' },
];

/** 각 단계를 열 수 있는지와, 막혔다면 그 이유 */
/** 과목은 문항정보표에서 채울 수 있으므로 업로드 전에는 요구하지 않는다(문항 확정 때 요구). */
export function preUploadIssues(info: BasicInfo): Issue[] {
  return infoIssues(info).filter((i) => i.at !== 'subject');
}

export function stepGate(s: WrittenState): Record<StepId, string | null> {
  const infoOk = !hasErrors(infoIssues(s.info));
  const preOk = !hasErrors(preUploadIssues(s.info));
  const allSubmitted = s.slots.every((x) => x.status === 'submitted');
  return {
    info: null,
    items: preOk ? null : '기본 정보를 먼저 입력해 주세요.',
    targeting: !infoOk ? '기본 정보를 먼저 입력해 주세요.' : s.itemsConfirmed ? null : '문항 목록을 확정해야 합니다.',
    rates: !s.itemsConfirmed ? '문항 목록을 확정해야 합니다.' : s.targetingConfirmed ? null : '대표 교사가 타겟팅을 확정해야 정답률을 입력할 수 있습니다.',
    result: !s.targetingConfirmed ? '타겟팅 확정이 필요합니다.' : allSubmitted ? null : '모든 교사 칸의 정답률이 제출되어야 산출합니다.',
    output: !s.targetingConfirmed || !allSubmitted ? '잠정 산출이 가능해야 출력할 수 있습니다.' : null,
  };
}

export function isDirty(s: WrittenState): boolean {
  return s.items.length > 0 || s.info.subject.trim() !== '';
}

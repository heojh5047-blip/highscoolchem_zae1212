import type { ParsedItem, ParsedMeta } from '../../domain/neis/parse';
import type { Boundary, GroupKey, Issue, Level } from '../../domain/types';
import { GROUP_KEYS } from '../../domain/types';
import type { RateTable, WrittenResult } from '../../domain/written';
import type { BasicInfo, Slot, WrittenState } from './state';
import { groupInputs, slotId } from './state';

/**
 * 지필 공동 프로젝트의 Realtime Database 모양과 화면 상태(WrittenState) 사이 변환.
 * 화면 동작은 기존 리듀서를 그대로 쓰고, 바뀐 부분만 다중 경로 업데이트로 기록한다.
 * Firebase를 직접 부르지 않는 순수 함수(단위 테스트 대상).
 */

export type Status = 'draft' | 'targeting' | 'collecting' | 'reviewing' | 'closed';
export const SERVER_TS = { '.sv': 'timestamp' } as const;

export interface DbInfo {
  year: string;
  semester: string;
  grade: string;
  subject: string;
  examRound: string;
  includeE: boolean;
}
export interface DbMeta {
  ownerUid: string;
  status: Status;
  teacherCount: number;
  revision: number;
  createdAt: number;
  updatedAt: number;
  closedAt?: number;
  schemaVersion: 1;
  info: DbInfo;
}
export type DbItem = Partial<Omit<ParsedItem, 'codes' | 'marks' | 'rows'>> & {
  codes?: string[] | Record<string, string>;
  marks?: string[] | Record<string, string>;
  rows?: number[] | Record<string, number>;
  level?: Level;
};
export interface DbWorking {
  items?: DbItem[] | Record<string, DbItem>;
  groups?: Partial<Record<GroupKey, { count: number; points: string }>>;
  parsedMeta?: ParsedMeta;
  parseNotes?: Issue[] | Record<string, Issue>;
  uploaded?: boolean;
}
export interface DbSlot {
  name: string;
  uid?: string;
  rates?: RateTable;
  submitted?: boolean;
  submittedRev?: number;
  rev: number;
  editedBy?: string;
  editedAt?: number;
}
export interface DbJoinRequest {
  name: string;
  code: string;
  at: number;
}
export interface DbResult {
  revision: number;
  teacherCount: number;
  closedAt: number;
  boundaries: Boundary[];
  teachers: Record<string, { cuts: Partial<Record<Boundary, string>> }>;
  mean: Partial<Record<Boundary, string>>;
  spread: Partial<Record<Boundary, string>>;
}
export interface ProjectSnap {
  meta: DbMeta | null;
  working: DbWorking | null;
  slots: Record<string, DbSlot> | null;
  membership: Record<string, string> | null;
  joinRequests: Record<string, DbJoinRequest> | null;
  invite: { code: string; expiresAt: number } | null;
  result: DbResult | null;
}
export const EMPTY_SNAP: ProjectSnap = { meta: null, working: null, slots: null, membership: null, joinRequests: null, invite: null, result: null };

/** RTDB는 배열을 객체로 돌려주기도 한다(중간이 빈 경우). 순서를 지켜 배열로. */
export function listOf<T>(v: T[] | Record<string, T> | null | undefined): T[] {
  if (!v) return [];
  if (Array.isArray(v)) return v.filter((x) => x !== null && x !== undefined);
  return Object.keys(v)
    .sort((a, b) => Number(a) - Number(b))
    .map((k) => v[k]!)
    .filter((x) => x !== null && x !== undefined);
}

/** undefined·null·빈 배열·빈 객체 필드를 없앤다(RTDB는 undefined를 거부하고 null은 삭제를 뜻함). */
export function clean<T>(v: T): T {
  if (Array.isArray(v)) return v.map(clean).filter((x) => x !== undefined && x !== null) as T;
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) {
      if (x === undefined || x === null) continue;
      const c = clean(x);
      if (Array.isArray(c) && c.length === 0) continue;
      if (c && typeof c === 'object' && !Array.isArray(c) && Object.keys(c).length === 0) continue;
      out[k] = c;
    }
    return out as T;
  }
  return v;
}

function normItem(d: DbItem): ParsedItem {
  const type = d.type === 'subjective' ? 'subjective' : 'objective';
  const no = d.no ?? '';
  return {
    key: d.key ?? `${type}-${no}`,
    type,
    no,
    standardsText: d.standardsText ?? '',
    codes: listOf(d.codes as string[]),
    difficulty: d.difficulty ?? null,
    marks: listOf(d.marks as ParsedItem['marks']),
    points: d.points ?? null,
    pointsRaw: d.pointsRaw ?? null,
    ...(d.typeAssumed ? { typeAssumed: true } : {}),
    rows: listOf(d.rows as number[]),
  };
}

export function slotStatusOf(s: DbSlot | undefined, revision: number): Slot['status'] {
  if (!s) return 'empty';
  if (s.submitted === true && s.submittedRev === revision) return 'submitted';
  const has = Object.values(s.rates ?? {}).some((row) => Object.values(row ?? {}).some((v) => typeof v === 'number'));
  return has ? 'editing' : 'empty';
}

/** 서버 자료 → 화면 상태 */
export function toState(snap: ProjectSnap): WrittenState {
  const m = snap.meta;
  const info: BasicInfo = {
    year: m?.info.year ?? '',
    semester: m?.info.semester ?? '1',
    grade: m?.info.grade ?? '',
    subject: m?.info.subject ?? '',
    examRound: m?.info.examRound ?? '1',
    teacherCount: m?.teacherCount ?? 1,
    includeE: m?.info.includeE ?? false,
  };
  const dbItems = listOf(snap.working?.items);
  const items = dbItems.map(normItem);
  const targeting: Record<string, Level> = {};
  dbItems.forEach((d, i) => {
    if (d.level) targeting[items[i]!.key] = d.level;
  });
  const status = m?.status ?? 'draft';
  const revision = m?.revision ?? 0;
  const slots: Slot[] = Array.from({ length: info.teacherCount }, (_, i) => {
    const id = slotId(i);
    const d = snap.slots?.[id];
    return { id, name: d?.name ?? `교사 ${i + 1}`, rates: d?.rates ?? {}, status: slotStatusOf(d, revision) };
  });
  return {
    info,
    fileName: snap.working?.uploaded ? '문항정보표(업로드됨)' : null,
    items,
    meta: snap.working?.parsedMeta ?? {},
    parseNotes: listOf(snap.working?.parseNotes),
    itemsConfirmed: status !== 'draft',
    targeting,
    targetingConfirmed: status === 'collecting' || status === 'reviewing' || status === 'closed',
    slots,
    flash: null,
  };
}

/** 화면 상태 → working 노드(정답·내용영역은 애초에 없음) */
export function workingOf(s: WrittenState): DbWorking | null {
  if (s.items.length === 0 && !s.fileName) return null;
  const groups: DbWorking['groups'] = {};
  for (const g of groupInputs(s.items)) if (g.count > 0) groups[g.key] = { count: g.count, points: String(g.points.toString()) };
  return clean({
    items: s.items.map((it) => ({
      key: it.key,
      type: it.type,
      no: it.no,
      standardsText: it.standardsText.slice(0, 3000),
      codes: it.codes,
      difficulty: it.difficulty ?? undefined,
      marks: it.marks,
      points: it.points ?? undefined,
      pointsRaw: it.pointsRaw?.slice(0, 40) ?? undefined,
      typeAssumed: it.typeAssumed || undefined,
      rows: it.rows,
      level: s.targeting[it.key] ?? undefined,
    })),
    groups,
    parsedMeta: s.meta,
    parseNotes: s.parseNotes.map((n) => ({ level: n.level, code: n.code.slice(0, 40), message: n.message.slice(0, 300), at: n.at?.slice(0, 60) })),
    uploaded: true,
  });
}

export function nextStatusOf(next: WrittenState, current: Status): Status {
  if (current === 'closed') return 'closed';
  if (!next.itemsConfirmed) return 'draft';
  if (!next.targetingConfirmed) return 'targeting';
  return current === 'collecting' || current === 'reviewing' ? current : 'collecting';
}

/** 저장할 정답률만(숫자). E는 4단계일 때도 보관한다. */
export function cleanRates(r: RateTable): RateTable | null {
  const out: RateTable = {};
  for (const g of GROUP_KEYS) {
    const row = r[g];
    if (!row) continue;
    const kept = Object.fromEntries(Object.entries(row).filter(([, v]) => typeof v === 'number' && Number.isFinite(v)));
    if (Object.keys(kept).length) out[g] = kept;
  }
  return Object.keys(out).length ? out : null;
}

/**
 * 리듀서 전후 상태의 차이를 RTDB 다중 경로 업데이트로 만든다.
 * 칸을 바꿀 때는 규칙이 요구하는 대로 rev를 정확히 1 올리고 수정자·시각을 남긴다.
 */
export function diffUpdate(prev: WrittenState, next: WrittenState, snap: ProjectSnap, pid: string, uid: string): Record<string, unknown> {
  const meta = snap.meta;
  if (!meta || meta.status === 'closed') return {};
  const base = `projects/${pid}`;
  const u: Record<string, unknown> = {};

  for (const k of ['year', 'semester', 'grade', 'subject', 'examRound', 'includeE'] as const)
    if (prev.info[k] !== next.info[k]) u[`${base}/meta/info/${k}`] = k === 'includeE' ? next.info[k] : String(next.info[k]).slice(0, k === 'subject' ? 60 : 10);

  if (prev.info.teacherCount !== next.info.teacherCount) {
    const n = next.info.teacherCount;
    u[`${base}/meta/teacherCount`] = n;
    u[`projectIndex/${pid}/teacherCount`] = n;
    for (let i = prev.info.teacherCount; i < n; i++) if (!snap.slots?.[slotId(i)]) u[`${base}/slots/${slotId(i)}`] = { name: `교사 ${i + 1}`, rev: 0 };
    for (let i = n; i < prev.info.teacherCount; i++) {
      const id = slotId(i);
      u[`${base}/slots/${id}`] = null;
      const who = snap.slots?.[id]?.uid;
      if (who) u[`${base}/membership/${who}`] = null;
    }
  }

  const wPrev = workingOf(prev);
  const wNext = workingOf(next);
  if (JSON.stringify(wPrev) !== JSON.stringify(wNext)) {
    const pi = listOf(wPrev?.items);
    const ni = listOf(wNext?.items);
    if (wPrev && wNext && pi.length === ni.length && Array.isArray(wPrev.items)) {
      // 같은 문항 수: 바뀐 문항·항목만 기록(빠른 연속 입력끼리 덮어쓰지 않도록)
      ni.forEach((it, i) => {
        if (JSON.stringify(it) !== JSON.stringify(pi[i])) u[`${base}/working/items/${i}`] = it;
      });
      for (const k of ['groups', 'parsedMeta', 'parseNotes', 'uploaded'] as const)
        if (JSON.stringify(wPrev[k]) !== JSON.stringify(wNext[k])) u[`${base}/working/${k}`] = wNext[k] ?? null;
    } else u[`${base}/working`] = wNext;
  }

  const eOn = next.info.includeE;
  const eChanged = prev.info.includeE !== eOn;
  const cr = (r: RateTable) => JSON.stringify(cleanRates(r));
  let status = nextStatusOf(next, meta.status);
  // 검토(reviewing) 중에 칸을 고치면 입력 단계로 돌아간다(산출은 다시 해야 함)
  const slotsChanged = next.slots.some((ns) => {
    const ps = prev.slots.find((x) => x.id === ns.id);
    return ps && (ps.name !== ns.name || ps.status !== ns.status || cr(ps.rates) !== cr(ns.rates));
  });
  if (status === 'reviewing' && (slotsChanged || eChanged)) status = 'collecting';
  let revision = meta.revision;
  // 타겟팅 (재)확정, 또는 입력 중 4단계→5단계 변경(E 입력이 새로 필요) → revision을 올려 이전 제출을 모두 무효로
  if ((status === 'collecting' && meta.status !== 'collecting' && meta.status !== 'reviewing') || (eChanged && eOn && (status === 'collecting' || status === 'reviewing'))) {
    revision = meta.revision + 1;
    u[`${base}/meta/revision`] = revision;
  }
  const bumped = revision !== meta.revision;
  if (status !== meta.status) {
    u[`${base}/meta/status`] = status;
    u[`projectIndex/${pid}/status`] = status;
  }

  for (const ns of next.slots) {
    const ps = prev.slots.find((x) => x.id === ns.id);
    const d = snap.slots?.[ns.id];
    if (!ps || !d) continue;
    const ratesChanged = cr(ps.rates) !== cr(ns.rates);
    // revision이 오르면 남아 있는 제출 표시를 모두 내린다(참여 교사가 다시 입력·제출할 수 있도록)
    const staleSubmit = bumped && d.submitted === true;
    const changed = ps.name !== ns.name || ratesChanged || ps.status !== ns.status || staleSubmit;
    if (!changed) continue;
    const p = `${base}/slots/${ns.id}`;
    if (ps.name !== ns.name) u[`${p}/name`] = ns.name.trim().slice(0, 20) || d.name;
    if (ratesChanged) u[`${p}/rates`] = cleanRates(ns.rates);
    if (ns.status === 'submitted' && ps.status !== 'submitted' && !bumped) {
      u[`${p}/submitted`] = true;
      u[`${p}/submittedRev`] = revision;
    } else if (d.submitted && (ns.status !== 'submitted' || bumped)) u[`${p}/submitted`] = false;
    u[`${p}/rev`] = d.rev + 1;
    u[`${p}/editedBy`] = uid;
    u[`${p}/editedAt`] = SERVER_TS;
  }

  if (Object.keys(u).length > 0) {
    u[`${base}/meta/updatedAt`] = SERVER_TS;
    u[`projectIndex/${pid}/updatedAt`] = SERVER_TS;
  }
  return u;
}

/** 새 프로젝트(메타·색인·내 목록) — 칸은 규칙상 메타가 생긴 뒤 두 번째 쓰기로 만든다. */
export function createUpdates(pid: string, uid: string, info: BasicInfo): [Record<string, unknown>, Record<string, unknown>] {
  const first = {
    [`projects/${pid}/meta`]: {
      ownerUid: uid,
      status: 'draft',
      teacherCount: info.teacherCount,
      revision: 0,
      createdAt: SERVER_TS,
      updatedAt: SERVER_TS,
      schemaVersion: 1,
      info: {
        year: info.year.slice(0, 10),
        semester: info.semester.slice(0, 10),
        grade: info.grade.slice(0, 10),
        subject: info.subject.slice(0, 60),
        examRound: info.examRound.slice(0, 10),
        includeE: info.includeE,
      },
    },
    [`projectIndex/${pid}`]: { ownerUid: uid, status: 'draft', createdAt: SERVER_TS, updatedAt: SERVER_TS, teacherCount: info.teacherCount },
    [`userProjects/${uid}/${pid}`]: 'owner',
  };
  const second = Object.fromEntries(
    Array.from({ length: info.teacherCount }, (_, i) => [`projects/${pid}/slots/${slotId(i)}`, { name: i === 0 ? '대표 교사' : `교사 ${i + 1}`, rev: 0 }]),
  );
  return [first, second];
}

/** 추측하기 어려운 128비트 URL-safe 초대 코드(22자) */
export function newInviteCode(bytes: Uint8Array = crypto.getRandomValues(new Uint8Array(16))): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export const INVITE_DAYS = 7;

/** 초대 코드 발급/재발급(이전 코드 폐기)을 한 번에 */
export function inviteUpdate(pid: string, code: string, oldCode: string | null, now = Date.now()): Record<string, unknown> {
  const expiresAt = now + INVITE_DAYS * 86400000;
  const u: Record<string, unknown> = {
    [`invitations/${code}`]: { pid, expiresAt },
    [`projects/${pid}/invite`]: { code, expiresAt },
  };
  if (oldCode && oldCode !== code) u[`invitations/${oldCode}`] = null;
  return u;
}

export function revokeUpdate(pid: string, code: string): Record<string, unknown> {
  return { [`invitations/${code}`]: null, [`projects/${pid}/invite`]: null };
}

/** 참여 요청 승인: 칸 배정 + 배정 색인 + 요청 삭제를 한 번에 */
export function approveUpdate(pid: string, snap: ProjectSnap, guestUid: string, slot: string, ownerUid: string): Record<string, unknown> {
  const d = snap.slots?.[slot];
  const req = snap.joinRequests?.[guestUid];
  if (!d || !req) throw new Error('칸 또는 요청이 없습니다.');
  if (d.uid) throw new Error('이미 다른 교사가 배정된 칸입니다.');
  return {
    [`projects/${pid}/slots/${slot}/uid`]: guestUid,
    [`projects/${pid}/slots/${slot}/name`]: req.name.slice(0, 20),
    [`projects/${pid}/slots/${slot}/rev`]: d.rev + 1,
    [`projects/${pid}/slots/${slot}/editedBy`]: ownerUid,
    [`projects/${pid}/slots/${slot}/editedAt`]: SERVER_TS,
    [`projects/${pid}/membership/${guestUid}`]: slot,
    [`projects/${pid}/joinRequests/${guestUid}`]: null,
  };
}

/** 칸 연결 해제(다른 기기에서 다시 들어온 교사를 새로 배정하기 전 등) */
export function unassignUpdate(pid: string, snap: ProjectSnap, slot: string, ownerUid: string): Record<string, unknown> {
  const d = snap.slots?.[slot];
  if (!d?.uid) return {};
  return {
    [`projects/${pid}/slots/${slot}/uid`]: null,
    [`projects/${pid}/slots/${slot}/rev`]: d.rev + 1,
    [`projects/${pid}/slots/${slot}/editedBy`]: ownerUid,
    [`projects/${pid}/slots/${slot}/editedAt`]: SERVER_TS,
    [`projects/${pid}/membership/${d.uid}`]: null,
  };
}

export function statusUpdate(pid: string, status: Status): Record<string, unknown> {
  return {
    [`projects/${pid}/meta/status`]: status,
    [`projectIndex/${pid}/status`]: status,
    [`projects/${pid}/meta/updatedAt`]: SERVER_TS,
    [`projectIndex/${pid}/updatedAt`]: SERVER_TS,
  };
}

/** 최종 마감: 결과 저장 + 원자료·초대 삭제를 하나의 다중 경로 업데이트로(규칙이 원자성 검사) */
export function closeUpdate(pid: string, snap: ProjectSnap, r: WrittenResult): Record<string, unknown> {
  const meta = snap.meta;
  if (!meta || meta.status !== 'reviewing') throw new Error('산출(검토) 상태에서만 마감할 수 있습니다.');
  const cut = (c: Partial<Record<Boundary, { toString(): string } | null>>) =>
    Object.fromEntries(r.boundaries.filter((b) => c[b]).map((b) => [b, c[b]!.toString()]));
  const u: Record<string, unknown> = {
    ...statusUpdate(pid, 'closed'),
    [`projects/${pid}/meta/closedAt`]: SERVER_TS,
    [`projectIndex/${pid}/closedAt`]: SERVER_TS,
    [`projects/${pid}/result`]: {
      revision: meta.revision,
      teacherCount: meta.teacherCount,
      closedAt: SERVER_TS,
      boundaries: [...r.boundaries],
      // 교사 번호별 결과만(이름·UID 없이)
      teachers: Object.fromEntries(r.teachers.map((t, i) => [`t${i + 1}`, { cuts: cut(t.cuts) }])),
      mean: cut(r.mean),
      spread: cut(r.spread),
    },
    [`projects/${pid}/working`]: null,
    [`projects/${pid}/slots`]: null,
    [`projects/${pid}/membership`]: null,
    [`projects/${pid}/joinRequests`]: null,
    [`projects/${pid}/invite`]: null,
  };
  if (snap.invite?.code) u[`invitations/${snap.invite.code}`] = null;
  return u;
}

/** 프로젝트 삭제(대표): 원자료·결과·색인·초대 코드 */
export function deleteUpdate(pid: string, uid: string, inviteCode: string | null): Record<string, unknown> {
  const u: Record<string, unknown> = { [`projects/${pid}`]: null, [`projectIndex/${pid}`]: null, [`userProjects/${uid}/${pid}`]: null };
  if (inviteCode) u[`invitations/${inviteCode}`] = null;
  return u;
}

/** 관리자: 평가 통째 삭제(원자료를 읽지 않음). 대표 교사의 목록 색인은 본인만 지울 수 있어 남는다(‘삭제된 평가’로 표시). */
export function adminDeleteUpdate(pid: string, inviteCode: string | null): Record<string, unknown> {
  const u: Record<string, unknown> = { [`projects/${pid}`]: null, [`projectIndex/${pid}`]: null };
  if (inviteCode) u[`invitations/${inviteCode}`] = null;
  return u;
}

/** 관리자: 교사 계정 자료 삭제(프로필·목록 색인·그 교사가 만든 평가 전부). 로그인 계정 자체는 콘솔에서만 지울 수 있다. */
export function adminDeleteTeacherUpdate(uid: string, owned: { pid: string; inviteCode: string | null }[]): Record<string, unknown> {
  const u: Record<string, unknown> = { [`users/${uid}`]: null, [`userProjects/${uid}`]: null };
  for (const o of owned) Object.assign(u, adminDeleteUpdate(o.pid, o.inviteCode));
  return u;
}

/** 회원 탈퇴: 본인이 만든 평가 전부와 목록 색인·프로필 */
export function withdrawUpdate(uid: string, entries: { pid: string; role: 'owner' | 'guest'; inviteCode: string | null }[]): Record<string, unknown> {
  const u: Record<string, unknown> = { [`users/${uid}`]: null };
  for (const e of entries) {
    if (e.role === 'owner') Object.assign(u, deleteUpdate(e.pid, uid, e.inviteCode));
    else u[`userProjects/${uid}/${e.pid}`] = null;
  }
  return u;
}

/** 참여 교사: 자기 칸 정답률 저장(이름·uid는 바꾸지 않음) */
export function guestRatesUpdate(pid: string, sid: string, d: DbSlot, rates: RateTable, uid: string): Record<string, unknown> {
  const p = `projects/${pid}/slots/${sid}`;
  return { [`${p}/rates`]: cleanRates(rates), [`${p}/rev`]: d.rev + 1, [`${p}/editedBy`]: uid, [`${p}/editedAt`]: SERVER_TS };
}

/** 참여 교사: 제출(제출 취소는 대표 교사만) */
export function guestSubmitUpdate(pid: string, sid: string, d: DbSlot, revision: number, uid: string): Record<string, unknown> {
  const p = `projects/${pid}/slots/${sid}`;
  return { [`${p}/submitted`]: true, [`${p}/submittedRev`]: revision, [`${p}/rev`]: d.rev + 1, [`${p}/editedBy`]: uid, [`${p}/editedAt`]: SERVER_TS };
}

/** 참여 요청(익명 로그인 뒤) */
export function joinUpdate(pid: string, uid: string, name: string, code: string): Record<string, unknown> {
  return {
    [`projects/${pid}/joinRequests/${uid}`]: { name: name.trim().slice(0, 20), code, at: SERVER_TS },
    [`userProjects/${uid}/${pid}`]: 'guest',
  };
}

/** 초대 링크·코드 입력값에서 코드만 꺼낸다 */
export function extractCode(input: string): string | null {
  const t = input.trim();
  const m = /[?&]code=([A-Za-z0-9_-]{22,64})/.exec(t) ?? /^([A-Za-z0-9_-]{22,64})$/.exec(t);
  return m ? m[1]! : null;
}

export function infoTitle(info: Partial<DbInfo> | undefined): string {
  if (!info) return '';
  const parts = [info.year ? `${info.year}학년도` : '', info.semester ? `${info.semester}학기` : '', info.grade ? `${info.grade}학년` : '', info.subject ?? '', info.examRound ? `${info.examRound}회 지필` : ''];
  return parts.filter(Boolean).join(' ');
}

export const STATUS_LABEL: Record<Status, { label: string; cls: string }> = {
  draft: { label: '문항 준비', cls: 'gray' },
  targeting: { label: '타겟팅', cls: 'teal' },
  collecting: { label: '정답률 입력', cls: 'warn' },
  reviewing: { label: '산출·검토', cls: '' },
  closed: { label: '최종 마감', cls: 'ok' },
};

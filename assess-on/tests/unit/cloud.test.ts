import { describe, expect, it } from 'vitest';
import type { ParsedItem } from '../../src/domain/neis/parse';
import { boundariesFor } from '../../src/domain/types';
import { computeWritten } from '../../src/domain/written';
import type { DbMeta, ProjectSnap } from '../../src/features/written/cloud';
import {
  adminDeleteTeacherUpdate,
  adminDeleteUpdate,
  withdrawUpdate,
  EMPTY_SNAP,
  approveUpdate,
  closeUpdate,
  createUpdates,
  diffUpdate,
  extractCode,
  inviteUpdate,
  listOf,
  newInviteCode,
  toState,
  workingOf,
} from '../../src/features/written/cloud';
import type { Action, WrittenState } from '../../src/features/written/state';
import { groupInputs, initialState, reducer, teacherInputs } from '../../src/features/written/state';

const item = (no: number, difficulty: 'easy' | 'hard', points: string): ParsedItem => ({
  key: `objective-${no}`,
  type: 'objective',
  no: String(no),
  standardsText: '[12화학01-01] 성취기준',
  codes: ['[12화학01-01]'],
  difficulty,
  marks: [difficulty],
  points,
  pointsRaw: points,
  rows: [no],
});

const meta = (over: Partial<DbMeta> = {}): DbMeta => ({
  ownerUid: 'own',
  status: 'draft',
  teacherCount: 2,
  revision: 0,
  createdAt: 1,
  updatedAt: 1,
  schemaVersion: 1,
  info: { year: '2026', semester: '1', grade: '1', subject: '통합과학1', examRound: '1', includeE: false },
  ...over,
});

/** 서버에 반영된 것처럼 스냅숏에 업데이트를 적용(테스트용, 경로 단위) */
function apply(snap: ProjectSnap, u: Record<string, unknown>, pid: string): ProjectSnap {
  const root: Record<string, unknown> = JSON.parse(JSON.stringify({ projects: { [pid]: snap } }));
  for (const [path, v] of Object.entries(u)) {
    const parts = path.split('/');
    let cur = root as Record<string, unknown>;
    for (const p of parts.slice(0, -1)) {
      if (typeof cur[p] !== 'object' || cur[p] === null) cur[p] = {};
      cur = cur[p] as Record<string, unknown>;
    }
    const last = parts[parts.length - 1]!;
    const val = v && typeof v === 'object' && '.sv' in (v as object) ? 99 : v;
    if (val === null) delete cur[last];
    else cur[last] = JSON.parse(JSON.stringify(val));
  }
  const p = (root.projects as Record<string, Record<string, unknown>>)[pid]!;
  return { ...EMPTY_SNAP, ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v ?? null])) } as ProjectSnap;
}

const PID = 'p1';
function step(snap: ProjectSnap, a: Action, uid = 'own'): ProjectSnap {
  const cur = toState(snap);
  const next = reducer(cur, a);
  return apply(snap, diffUpdate(cur, next, snap, PID, uid), PID);
}

function base(): ProjectSnap {
  return {
    ...EMPTY_SNAP,
    meta: meta(),
    slots: { teacher1: { name: '대표 교사', rev: 0 }, teacher2: { name: '교사 2', rev: 0 } },
  };
}

describe('cloud 매핑', () => {
  it('listOf는 RTDB가 객체로 돌려준 배열도 순서대로', () => {
    expect(listOf({ '10': 'c', '2': 'b', '0': 'a' })).toEqual(['a', 'b', 'c']);
    expect(listOf(null)).toEqual([]);
  });

  it('createUpdates: 메타·색인·내 목록 후 칸', () => {
    const info = { ...initialState().info, teacherCount: 3 };
    const [a, b] = createUpdates('p9', 'u1', info);
    expect(Object.keys(a).sort()).toEqual(['projectIndex/p9', 'projects/p9/meta', 'userProjects/u1/p9']);
    expect(Object.keys(b)).toEqual(['projects/p9/slots/teacher1', 'projects/p9/slots/teacher2', 'projects/p9/slots/teacher3']);
  });

  it('초대 코드는 22자 URL-safe, 재발급은 이전 코드 삭제', () => {
    const c = newInviteCode(new Uint8Array(16).fill(255));
    expect(c).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(newInviteCode()).not.toBe(newInviteCode());
    const u = inviteUpdate('p', 'new', 'old', 0);
    expect(u['invitations/old']).toBeNull();
    expect(u['projects/p/invite']).toEqual({ code: 'new', expiresAt: 7 * 86400000 });
    expect(extractCode(`https://x.web.app/#/join?code=${c}`)).toBe(c);
    expect(extractCode('abc')).toBeNull();
  });

  it('문항 업로드→확정→타겟팅→정답률→제출 흐름이 규칙이 요구하는 쓰기로 바뀐다', () => {
    let snap = base();
    const items = [item(1, 'easy', '50'), item(2, 'hard', '50')];
    snap = step(snap, { t: 'loaded', fileName: 'a.xls', result: { items, meta: {}, issues: [], stats: { sheetName: 's', pageBreakRows: [], continuationRows: [], ignoredAnswerCells: 0, emptyNumberedRows: [] } } });
    expect(listOf(snap.working?.items)).toHaveLength(2);
    // 정답 같은 필드는 working에 없다
    expect(JSON.stringify(snap.working)).not.toMatch(/answer|정답/);
    snap = step(snap, { t: 'confirmItems', on: true });
    expect(snap.meta!.status).toBe('targeting');
    snap = step(snap, { t: 'target', key: 'objective-1', level: 'C' });
    snap = step(snap, { t: 'target', key: 'objective-2', level: 'A' });
    expect(listOf(snap.working?.items).map((i) => i.level)).toEqual(['C', 'A']);
    snap = step(snap, { t: 'confirmTargeting', on: true });
    expect(snap.meta!.status).toBe('collecting');
    expect(snap.meta!.revision).toBe(1);

    for (const id of ['teacher1', 'teacher2'])
      for (const g of ['objective-easy', 'objective-hard'] as const)
        for (const [b, v] of [['A', 90], ['B', 75], ['C', 65], ['D', 50]] as const) snap = step(snap, { t: 'rate', id, group: g, boundary: b, value: v });
    expect(snap.slots!.teacher1!.rev).toBe(8);
    expect(snap.slots!.teacher1!.editedBy).toBe('own');
    snap = step(snap, { t: 'submit', id: 'teacher1' });
    snap = step(snap, { t: 'submit', id: 'teacher2' });
    expect(snap.slots!.teacher2!.submittedRev).toBe(1);
    const st = toState(snap);
    expect(st.slots.map((x) => x.status)).toEqual(['submitted', 'submitted']);

    // 검토 상태에서 고치면 입력 단계로 돌아간다
    snap = { ...snap, meta: { ...snap.meta!, status: 'reviewing' } };
    const reopened = step(snap, { t: 'reopen', id: 'teacher2' });
    expect(reopened.meta!.status).toBe('collecting');
    expect(reopened.slots!.teacher2!.submitted).toBe(false);

    // 타겟팅 확정 해제 → 제출 해제, 다시 확정 시 revision 증가
    let s2 = step(snap, { t: 'confirmTargeting', on: false });
    expect(s2.meta!.status).toBe('targeting');
    expect(s2.slots!.teacher1!.submitted).toBe(false);
    s2 = step(s2, { t: 'confirmTargeting', on: true });
    expect(s2.meta!.revision).toBe(2);

    // 마감: 결과 저장 + 원자료 삭제
    const r = computeWritten(groupInputs(st.items), teacherInputs(st.slots), boundariesFor(false));
    const u = closeUpdate(PID, { ...snap, invite: { code: 'c'.repeat(22), expiresAt: 1 } }, r);
    for (const k of ['working', 'slots', 'membership', 'joinRequests', 'invite']) expect(u[`projects/${PID}/${k}`]).toBeNull();
    expect(u[`invitations/${'c'.repeat(22)}`]).toBeNull();
    const res = u[`projects/${PID}/result`] as { teachers: Record<string, unknown>; mean: Record<string, string> };
    expect(Object.keys(res.teachers)).toEqual(['t1', 't2']);
    expect(JSON.stringify(res)).not.toMatch(/대표 교사|교사 2/);
    expect(res.mean.A).toBe('90');
    expect(() => closeUpdate(PID, { ...snap, meta: { ...snap.meta!, status: 'collecting' } }, r)).toThrow();
  });

  it('입력 중 평가단계 변경: 입력값(E 포함)은 지우지 않고, 4단계→5단계만 제출을 푼다', () => {
    const rates = { 'objective-easy': { A: 90, B: 75, C: 65, D: 50, E: 30 } };
    const mk = (includeE: boolean, status: DbMeta['status']): ProjectSnap => ({
      ...base(),
      meta: meta({ status, revision: 3, info: { ...meta().info, includeE } }),
      working: { items: [{ ...item(1, 'easy', '100'), level: 'C' }], groups: { 'objective-easy': { count: 1, points: '100' } }, uploaded: true },
      slots: {
        teacher1: { name: '대표 교사', rev: 4, rates, submitted: true, submittedRev: 3 },
        teacher2: { name: '김', rev: 2, uid: 'g1', rates, submitted: true, submittedRev: 3 },
      },
    });
    // 5단계 → 4단계(입력 중): revision 그대로, 제출 유지, 칸 쓰기 없음
    const on = mk(true, 'collecting');
    const c1 = toState(on);
    const u1 = diffUpdate(c1, reducer(c1, { t: 'info', patch: { includeE: false } }), on, PID, 'own');
    expect(u1[`projects/${PID}/meta/info/includeE`]).toBe(false);
    expect(u1[`projects/${PID}/meta/revision`]).toBeUndefined();
    expect(Object.keys(u1).some((k) => k.includes('/slots/'))).toBe(false);
    // 검토 중이었다면 입력 단계로(결과가 바뀌므로 다시 산출 확정)
    const rv = mk(true, 'reviewing');
    const c2 = toState(rv);
    expect(diffUpdate(c2, reducer(c2, { t: 'info', patch: { includeE: false } }), rv, PID, 'own')[`projects/${PID}/meta/status`]).toBe('collecting');
    // 4단계 → 5단계: revision 증가, 제출 해제, 입력값은 그대로(쓰지 않음)
    const off = mk(false, 'collecting');
    const c3 = toState(off);
    const u3 = diffUpdate(c3, reducer(c3, { t: 'info', patch: { includeE: true } }), off, PID, 'own');
    expect(u3[`projects/${PID}/meta/revision`]).toBe(4);
    for (const id of ['teacher1', 'teacher2']) {
      expect(u3[`projects/${PID}/slots/${id}/submitted`]).toBe(false);
      expect(u3[`projects/${PID}/slots/${id}/rates`]).toBeUndefined();
    }
    // 타겟팅 전에는 revision을 올리지 않는다
    const draft: ProjectSnap = { ...base() };
    const c4 = toState(draft);
    expect(diffUpdate(c4, reducer(c4, { t: 'info', patch: { includeE: true } }), draft, PID, 'own')[`projects/${PID}/meta/revision`]).toBeUndefined();
  });

  it('인원 줄이기는 칸과 배정 색인을 함께 지운다', () => {
    const snap: ProjectSnap = { ...base(), slots: { ...base().slots, teacher2: { name: '김', rev: 1, uid: 'g1' } }, membership: { g1: 'teacher2' } };
    const cur = toState(snap);
    const u = diffUpdate(cur, reducer(cur, { t: 'info', patch: { teacherCount: 1 } }), snap, PID, 'own');
    expect(u[`projects/${PID}/slots/teacher2`]).toBeNull();
    expect(u[`projects/${PID}/membership/g1`]).toBeNull();
    expect(u[`projects/${PID}/meta/teacherCount`]).toBe(1);
  });

  it('승인: 칸 배정 + 색인 + 요청 삭제, 이미 배정된 칸은 거부', () => {
    const snap: ProjectSnap = { ...base(), joinRequests: { g1: { name: '박', code: 'x', at: 1 } } };
    const u = approveUpdate(PID, snap, 'g1', 'teacher2', 'own');
    expect(u[`projects/${PID}/membership/g1`]).toBe('teacher2');
    expect(u[`projects/${PID}/slots/teacher2/rev`]).toBe(1);
    expect(u[`projects/${PID}/joinRequests/g1`]).toBeNull();
    const taken = { ...snap, slots: { ...snap.slots, teacher2: { name: '김', rev: 1, uid: 'g0' } } };
    expect(() => approveUpdate(PID, taken, 'g1', 'teacher2', 'own')).toThrow();
  });

  it('workingOf: 빈 상태는 null', () => {
    const s: WrittenState = initialState();
    expect(workingOf(s)).toBeNull();
  });
});

describe('삭제 업데이트', () => {
  it('관리자 평가 삭제: 원자료·색인·초대 코드', () => {
    expect(adminDeleteUpdate('p1', 'ABC')).toEqual({ 'projects/p1': null, 'projectIndex/p1': null, 'invitations/ABC': null });
    expect(adminDeleteUpdate('p1', null)).toEqual({ 'projects/p1': null, 'projectIndex/p1': null });
  });
  it('관리자 교사 계정 삭제: 프로필·목록 색인·만든 평가 전부', () => {
    expect(adminDeleteTeacherUpdate('u1', [{ pid: 'p1', inviteCode: null }, { pid: 'p2', inviteCode: 'X' }])).toEqual({
      'users/u1': null,
      'userProjects/u1': null,
      'projects/p1': null,
      'projectIndex/p1': null,
      'projects/p2': null,
      'projectIndex/p2': null,
      'invitations/X': null,
    });
  });
  it('회원 탈퇴: 만든 평가는 삭제, 참여 기록은 색인만', () => {
    expect(withdrawUpdate('u1', [{ pid: 'p1', role: 'owner', inviteCode: 'X' }, { pid: 'p2', role: 'guest', inviteCode: null }])).toEqual({
      'users/u1': null,
      'projects/p1': null,
      'projectIndex/p1': null,
      'userProjects/u1/p1': null,
      'invitations/X': null,
      'userProjects/u1/p2': null,
    });
  });
});

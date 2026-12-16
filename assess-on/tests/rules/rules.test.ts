/**
 * Realtime Database Security Rules 권한 테스트(에뮬레이터, 직접 DB 요청).
 * 화면을 거치지 않고 SDK로 바로 읽고 쓰는 경우를 검사한다.
 * 실행: npm run test:rules
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

const TS = { '.sv': 'timestamp' };
const PID = 'p1';
const CODE = 'AbCdEfGhIjKlMnOpQrStUv'; // 22자 URL-safe
const DAY = 86400000;

let env: RulesTestEnvironment;

const pw = (uid: string, verified = true) =>
  env.authenticatedContext(uid, { email_verified: verified, firebase: { sign_in_provider: 'password' } } as never).database();
const anon = (uid: string) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } } as never).database();
const google = (uid: string) => env.authenticatedContext(uid, { email_verified: true, firebase: { sign_in_provider: 'google.com' } } as never).database();
const nobody = () => env.unauthenticatedContext().database();
type Db = ReturnType<typeof nobody>;

const info = { year: '2026', semester: '1', grade: '2', subject: '화학', examRound: '1', includeE: false };

function createUpdate(uid: string, pid = PID, teacherCount = 3) {
  return {
    [`projects/${pid}/meta`]: { ownerUid: uid, status: 'draft', teacherCount, revision: 0, createdAt: TS, updatedAt: TS, schemaVersion: 1, info },
    [`projectIndex/${pid}`]: { ownerUid: uid, status: 'draft', createdAt: TS, updatedAt: TS, teacherCount },
    [`userProjects/${uid}/${pid}`]: 'owner',
  };
}
const slotsUpdate = (n: number, pid = PID) =>
  Object.fromEntries(Array.from({ length: n }, (_, i) => [`projects/${pid}/slots/teacher${i + 1}`, { name: i === 0 ? '대표' : `교사 ${i + 1}`, rev: 0 }]));

const working = {
  items: [
    { key: 'objective-1', type: 'objective', no: '1', standardsText: '[12화학01-01] x', codes: ['[12화학01-01]'], difficulty: 'easy', marks: ['easy'], points: '5', pointsRaw: '5', rows: [5], level: 'B' },
    { key: 'objective-2', type: 'objective', no: '2', standardsText: '[12화학01-01] x', codes: ['[12화학01-01]'], difficulty: 'easy', marks: ['easy'], points: '5', pointsRaw: '5', rows: [6], level: 'C' },
    { key: 'subjective-1', type: 'subjective', no: '1', standardsText: '[12화학01-02] y', codes: ['[12화학01-02]'], difficulty: 'hard', marks: ['hard'], points: '10', pointsRaw: '10', rows: [9], level: 'A' },
  ],
  groups: { 'objective-easy': { count: 2, points: '10' }, 'subjective-hard': { count: 1, points: '10' } },
  uploaded: true,
};
const setStatus = (status: string, extra: Record<string, unknown> = {}, pid = PID) => ({
  [`projects/${pid}/meta/status`]: status,
  [`projectIndex/${pid}/status`]: status,
  ...extra,
});
const full = (a: number, b: number, c: number, d: number) => ({ A: a, B: b, C: c, D: d });
const completeRates = { 'objective-easy': full(85, 70, 55, 40), 'subjective-hard': full(70, 55, 40, 25) };

/** 대표 alice가 3인 프로젝트를 만들고 타겟팅까지 확정(collecting, revision 1), 초대 코드 발급 */
async function setupCollecting() {
  const a = pw('alice');
  await assertSucceeds(a.ref().update(createUpdate('alice')));
  await assertSucceeds(a.ref().update(slotsUpdate(3)));
  await assertSucceeds(a.ref().update(setStatus('targeting', { [`projects/${PID}/working`]: working })));
  await assertSucceeds(a.ref().update(setStatus('collecting', { [`projects/${PID}/meta/revision`]: 1 })));
  await assertSucceeds(
    a.ref().update({
      [`invitations/${CODE}`]: { pid: PID, expiresAt: Date.now() + DAY },
      [`projects/${PID}/invite`]: { code: CODE, expiresAt: Date.now() + DAY },
    }),
  );
  return a;
}

async function join(db: Db, uid: string, name = '참여 교사', code = CODE) {
  return db.ref(`projects/${PID}/joinRequests/${uid}`).set({ name, code, at: TS });
}
function approve(a: Db, uid: string, slot: string, rev: number, name = '참여 교사') {
  return a.ref().update({
    [`projects/${PID}/slots/${slot}/uid`]: uid,
    [`projects/${PID}/slots/${slot}/name`]: name,
    [`projects/${PID}/slots/${slot}/rev`]: rev,
    [`projects/${PID}/slots/${slot}/editedBy`]: 'alice',
    [`projects/${PID}/slots/${slot}/editedAt`]: TS,
    [`projects/${PID}/membership/${uid}`]: slot,
    [`projects/${PID}/joinRequests/${uid}`]: null,
  });
}
async function slotRev(slot: string) {
  let rev = -1;
  await env.withSecurityRulesDisabled(async (c) => {
    rev = (await c.database().ref(`projects/${PID}/slots/${slot}/rev`).once('value')).val();
  });
  return rev;
}
async function writeRates(db: Db, slot: string, by: string, rates: Record<string, Record<string, number | null>>) {
  const rev = await slotRev(slot);
  const upd: Record<string, unknown> = { rev: rev + 1, editedBy: by, editedAt: TS };
  for (const [g, row] of Object.entries(rates)) for (const [b, v] of Object.entries(row)) upd[`rates/${g}/${b}`] = v;
  return db.ref(`projects/${PID}/slots/${slot}`).update(upd);
}
async function submit(db: Db, slot: string, by: string, revision = 1) {
  const rev = await slotRev(slot);
  return db.ref(`projects/${PID}/slots/${slot}`).update({ submitted: true, submittedRev: revision, rev: rev + 1, editedBy: by, editedAt: TS });
}

beforeAll(async () => {
  const [host, port] = (process.env.FIREBASE_DATABASE_EMULATOR_HOST ?? '127.0.0.1:9000').split(':');
  env = await initializeTestEnvironment({
    projectId: 'demo-assess-on',
    database: { host, port: Number(port), rules: readFileSync(resolve(__dirname, '../../database.rules.json'), 'utf8') },
  });
});
afterAll(async () => env?.cleanup());
beforeEach(async () => {
  await env.clearDatabase();
  await env.withSecurityRulesDisabled(async (c) => {
    await c.database().ref('admins/adm').set(true);
    await c.database().ref('admins/pwadm').set(true);
  });
});

describe('기본 거부·공지', () => {
  it('비인증 사용자는 프로젝트·색인을 읽지 못하고 공지는 읽는다', async () => {
    await setupCollecting();
    await assertFails(nobody().ref(`projects/${PID}/meta`).once('value'));
    await assertFails(nobody().ref('projects').once('value'));
    await assertFails(nobody().ref('projectIndex').once('value'));
    await assertSucceeds(nobody().ref('notices').once('value'));
    await assertFails(nobody().ref('notices/n1').set({ title: 't', body: 'b', createdAt: TS }));
  });

  it('로그인만으로 모든 프로젝트를 읽지 못한다', async () => {
    await setupCollecting();
    await assertFails(pw('eve').ref('projects').once('value'));
    await assertFails(anon('g9').ref(`projects/${PID}`).once('value'));
  });
});

describe('프로젝트 생성', () => {
  it('이메일 인증한 비밀번호 계정과 등록된 관리자만 생성', async () => {
    await assertFails(pw('bob', false).ref().update(createUpdate('bob', 'pb')));
    await assertFails(anon('g1').ref().update(createUpdate('g1', 'pg')));
    await assertFails(google('gg').ref().update(createUpdate('gg', 'pgg'))); // 등록 안 된 Google 계정
    await assertSucceeds(pw('alice').ref().update(createUpdate('alice')));
    // 등록된 관리자(Google)는 대표 교사로도 평가를 만들고 자기 평가를 읽는다
    const adm = google('adm');
    await assertSucceeds(adm.ref().update(createUpdate('adm', 'pa')));
    await assertSucceeds(adm.ref().update(slotsUpdate(2, 'pa')));
    await assertSucceeds(adm.ref('projects/pa/slots').once('value'));
    // 관리자여도 남의 평가 원자료는 못 읽는다
    await assertFails(adm.ref(`projects/${PID}/slots`).once('value'));
  });

  it('다른 사람을 대표로 지정하거나 남의 프로젝트를 덮어쓸 수 없다', async () => {
    await assertFails(pw('eve').ref().update(createUpdate('alice', 'px')));
    await assertSucceeds(pw('alice').ref().update(createUpdate('alice')));
    await assertFails(pw('eve').ref().update(createUpdate('eve')));
  });

  it('상태는 운영 색인과 함께 바뀌어야 한다', async () => {
    const a = pw('alice');
    await a.ref().update(createUpdate('alice'));
    await assertFails(a.ref(`projects/${PID}/meta/status`).set('targeting'));
  });

  it('차단된 사용자는 생성 불가', async () => {
    await env.withSecurityRulesDisabled(async (c) => {
      await c.database().ref('users/alice').set({ name: 'A', createdAt: Date.now() - 1000, blocked: true });
    });
    await assertFails(pw('alice').ref().update(createUpdate('alice')));
  });

  it('문항에 허용되지 않은 필드(정답 등)는 저장할 수 없다', async () => {
    const a = pw('alice');
    await a.ref().update(createUpdate('alice'));
    const bad = { ...working, items: [{ ...working.items[0], answer: '③' }] };
    await assertFails(a.ref().update(setStatus('targeting', { [`projects/${PID}/working`]: bad })));
  });
});

describe('타 학교·관리자 접근 차단', () => {
  it('다른 대표는 읽기·쓰기 불가', async () => {
    await setupCollecting();
    const e = pw('eve');
    for (const p of ['meta', 'working', 'slots', 'slots/teacher1', 'membership', 'joinRequests', 'invite'])
      await assertFails(e.ref(`projects/${PID}/${p}`).once('value'));
    await assertFails(e.ref(`projects/${PID}/meta/info/subject`).set('x'));
    await assertFails(e.ref(`projects/${PID}`).remove());
  });

  it('관리자는 운영 색인만 읽고 원자료는 읽지 못한다', async () => {
    await setupCollecting();
    const adm = google('adm');
    await assertSucceeds(adm.ref('projectIndex').once('value'));
    await assertSucceeds(adm.ref('users').once('value'));
    for (const p of ['meta', 'working', 'slots', 'slots/teacher1', 'membership', 'joinRequests', 'result'])
      await assertFails(adm.ref(`projects/${PID}/${p}`).once('value'));
    await assertFails(adm.ref('admins').once('value'));
  });

  it('등록되지 않은 Google 계정, 비밀번호 로그인 계정은 관리자가 아니다', async () => {
    await setupCollecting();
    await assertFails(google('fake').ref('projectIndex').once('value'));
    await assertFails(pw('pwadm').ref('projectIndex').once('value'));
  });

  it('누구도 관리자 목록에 쓸 수 없고 본인 여부만 확인', async () => {
    await assertFails(google('adm').ref('admins/x').set(true));
    await assertFails(pw('alice').ref('admins/alice').set(true));
    await assertSucceeds(google('adm').ref('admins/adm').once('value'));
    await assertFails(google('adm').ref('admins/pwadm').once('value'));
  });
});

describe('초대·참여', () => {
  it('코드 한 건은 읽고, 코드 목록은 읽지 못한다', async () => {
    await setupCollecting();
    await assertSucceeds(anon('g1').ref(`invitations/${CODE}`).once('value'));
    await assertFails(anon('g1').ref('invitations').once('value'));
    await assertFails(nobody().ref(`invitations/${CODE}`).once('value'));
  });

  it('짧은 코드·남의 프로젝트 코드는 만들 수 없다', async () => {
    const a = await setupCollecting();
    await assertFails(a.ref().update({ 'invitations/short': { pid: PID, expiresAt: Date.now() + DAY }, [`projects/${PID}/invite`]: { code: 'short', expiresAt: Date.now() + DAY } }));
    await env.withSecurityRulesDisabled(async (c) => {
      await c.database().ref('projects/pe/meta').set({ ownerUid: 'eve', status: 'draft' });
    });
    await assertFails(a.ref(`invitations/ZZZZZZZZZZZZZZZZZZZZZZ`).set({ pid: 'pe', expiresAt: Date.now() + DAY }));
  });

  it('유효한 코드로 참여 요청, 중복·잘못된 코드·만료 코드는 거부', async () => {
    await setupCollecting();
    await assertSucceeds(join(anon('g1'), 'g1'));
    await assertFails(join(anon('g1'), 'g1')); // 중복 요청
    await assertFails(join(anon('g2'), 'g2', '이름', 'WrongCodeWrongCode1234'));
    await assertFails(join(anon('g3'), 'g2')); // 남의 UID 경로
    await env.withSecurityRulesDisabled(async (c) => {
      await c.database().ref(`invitations/${CODE}/expiresAt`).set(Date.now() - 1000);
    });
    await assertFails(join(anon('g4'), 'g4'));
  });

  it('폐기한 코드로는 참여할 수 없다', async () => {
    const a = await setupCollecting();
    await assertSucceeds(a.ref().update({ [`invitations/${CODE}`]: null, [`projects/${PID}/invite`]: null }));
    await assertFails(join(anon('g1'), 'g1'));
  });

  it('승인 전에는 프로젝트 내용을 읽거나 쓸 수 없다', async () => {
    await setupCollecting();
    const g = anon('g1');
    await join(g, 'g1');
    await assertSucceeds(g.ref(`projects/${PID}/joinRequests/g1`).once('value'));
    for (const p of ['meta', 'working', 'slots/teacher2']) await assertFails(g.ref(`projects/${PID}/${p}`).once('value'));
    await assertFails(g.ref(`projects/${PID}/membership/g1`).set('teacher2'));
    await assertFails(g.ref(`projects/${PID}/joinRequests`).once('value'));
  });

  it('대표만 승인, 배정 색인과 칸이 일치해야 하며 같은 UID 중복 배정 불가', async () => {
    const a = await setupCollecting();
    await join(anon('g1'), 'g1');
    await assertFails(approve(anon('g1'), 'g1', 'teacher2', 1));
    await assertFails(a.ref(`projects/${PID}/membership/g1`).set('teacher2')); // 칸 uid 없이
    await assertSucceeds(approve(a, 'g1', 'teacher2', 1));
    // 같은 UID를 다른 칸에도 배정(기존 칸은 그대로) → 거부
    await assertFails(
      a.ref().update({
        [`projects/${PID}/slots/teacher3/uid`]: 'g1',
        [`projects/${PID}/slots/teacher3/rev`]: 1,
        [`projects/${PID}/membership/g1`]: 'teacher3',
      }),
    );
    // 기존 칸을 비우면서 옮기는 재연결은 허용
    await assertSucceeds(
      a.ref().update({
        [`projects/${PID}/slots/teacher2/uid`]: null,
        [`projects/${PID}/slots/teacher2/rev`]: 2,
        [`projects/${PID}/slots/teacher3/uid`]: 'g1',
        [`projects/${PID}/slots/teacher3/rev`]: 1,
        [`projects/${PID}/membership/g1`]: 'teacher3',
      }),
    );
    // 정원 밖 칸(teacher4)은 만들 수 없다
    await assertFails(a.ref(`projects/${PID}/slots/teacher4`).set({ name: 'x', rev: 0 }));
    await assertFails(join(anon('g1'), 'g1')); // 이미 배정된 사람은 재요청 불가
  });

  it('승인된 교사는 자기 칸만 읽고 공통 자료는 읽기 전용', async () => {
    const a = await setupCollecting();
    await join(anon('g1'), 'g1');
    await approve(a, 'g1', 'teacher2', 1);
    const g = anon('g1');
    await assertSucceeds(g.ref(`projects/${PID}/meta`).once('value'));
    await assertSucceeds(g.ref(`projects/${PID}/working`).once('value'));
    await assertSucceeds(g.ref(`projects/${PID}/slots/teacher2`).once('value'));
    await assertFails(g.ref(`projects/${PID}/slots/teacher1`).once('value'));
    await assertFails(g.ref(`projects/${PID}/slots`).once('value'));
    await assertFails(g.ref(`projects/${PID}/invite`).once('value'));
    await assertFails(g.ref(`projects/${PID}/working/items/0/level`).set('A'));
    await assertFails(g.ref(`projects/${PID}/meta/status`).set('reviewing'));
  });
});

describe('정답률 입력·제출', () => {
  async function withGuest() {
    const a = await setupCollecting();
    await join(anon('g1'), 'g1');
    await approve(a, 'g1', 'teacher2', 1);
    return { a, g: anon('g1') };
  }

  it('타겟팅 확정 전(targeting)에는 초대 교사가 쓸 수 없다', async () => {
    const { a, g } = await withGuest();
    await assertSucceeds(a.ref().update(setStatus('targeting')));
    await assertFails(writeRates(g, 'teacher2', 'g1', { 'objective-easy': { A: 80 } }));
    // 재확정(revision 증가) 후 가능
    await assertFails(a.ref().update(setStatus('collecting'))); // revision 그대로면 거부
    await assertSucceeds(a.ref().update(setStatus('collecting', { [`projects/${PID}/meta/revision`]: 2 })));
    await assertSucceeds(writeRates(g, 'teacher2', 'g1', { 'objective-easy': { A: 80 } }));
  });

  it('값 검증: 0~100, 5% 단위, 숫자, 정의된 집단·경계만. 빈칸(삭제) 허용', async () => {
    const { g } = await withGuest();
    await assertSucceeds(writeRates(g, 'teacher2', 'g1', { 'objective-easy': { A: 0 } }));
    for (const v of [73, 105, -5, 2.5]) await assertFails(writeRates(g, 'teacher2', 'g1', { 'objective-easy': { A: v } }));
    await assertFails(writeRates(g, 'teacher2', 'g1', { 'objective-easy': { A: '80' as never } }));
    await assertSucceeds(writeRates(g, 'teacher2', 'g1', { 'objective-easy': { E: 20 } })); // 4단계에서도 E 값은 보관(계산·제출 조건에서만 제외)
    await assertFails(writeRates(g, 'teacher2', 'g1', { 'objective-easy': { F: 20 } }));
    await assertFails(writeRates(g, 'teacher2', 'g1', { 'objective-hard': { A: 80 } })); // 문항 없는 집단
    await assertFails(writeRates(g, 'teacher2', 'g1', { 'objective-weird': { A: 80 } }));
    await assertSucceeds(writeRates(g, 'teacher2', 'g1', { 'objective-easy': { A: null } }));
  });

  it('동시 수정 방지: revision이 맞지 않으면 거부', async () => {
    const { g } = await withGuest();
    const rev = await slotRev('teacher2');
    await assertFails(g.ref(`projects/${PID}/slots/teacher2`).update({ 'rates/objective-easy/A': 80, rev, editedBy: 'g1', editedAt: TS }));
    await assertFails(g.ref(`projects/${PID}/slots/teacher2`).update({ 'rates/objective-easy/A': 80, rev: rev + 2, editedBy: 'g1', editedAt: TS }));
    await assertFails(g.ref(`projects/${PID}/slots/teacher2`).update({ 'rates/objective-easy/A': 80, rev: rev + 1, editedBy: 'alice', editedAt: TS }));
  });

  it('자기 칸 외 쓰기, 이름·UID 변경 불가', async () => {
    const { g } = await withGuest();
    await assertFails(writeRates(g, 'teacher3', 'g1', { 'objective-easy': { A: 80 } }));
    const rev = await slotRev('teacher2');
    await assertFails(g.ref(`projects/${PID}/slots/teacher2`).update({ name: '바꾼 이름', rev: rev + 1, editedBy: 'g1', editedAt: TS }));
    await assertFails(g.ref(`projects/${PID}/slots/teacher2`).update({ uid: 'g9', rev: rev + 1, editedBy: 'g1', editedAt: TS }));
    await assertFails(g.ref(`projects/${PID}/slots/teacher2`).remove());
  });

  it('미완성 제출 거부, 완성 제출 후 잠금, 대표만 재개', async () => {
    const { a, g } = await withGuest();
    await writeRates(g, 'teacher2', 'g1', { 'objective-easy': full(85, 70, 55, 40) });
    await assertFails(submit(g, 'teacher2', 'g1'));
    await writeRates(g, 'teacher2', 'g1', { 'subjective-hard': full(70, 55, 40, 25) });
    await assertFails(submit(g, 'teacher2', 'g1', 0)); // 이전 revision으로 제출
    await assertSucceeds(submit(g, 'teacher2', 'g1'));
    await assertFails(writeRates(g, 'teacher2', 'g1', { 'objective-easy': { A: 90 } }));
    const rev = await slotRev('teacher2');
    await assertFails(g.ref(`projects/${PID}/slots/teacher2`).update({ submitted: false, rev: rev + 1, editedBy: 'g1', editedAt: TS }));
    await assertSucceeds(a.ref(`projects/${PID}/slots/teacher2`).update({ submitted: false, rev: rev + 1, editedBy: 'alice', editedAt: TS }));
    await assertSucceeds(writeRates(g, 'teacher2', 'g1', { 'objective-easy': { A: 90 } }));
  });

  it('평가단계 변경(4단계↔5단계): 입력 중에는 revision을 올려야 하고, 5단계면 E까지 채워야 제출', async () => {
    const { a, g } = await withGuest();
    await writeRates(g, 'teacher2', 'g1', completeRates);
    await assertSucceeds(submit(g, 'teacher2', 'g1'));
    const eOn = { [`projects/${PID}/meta/info/includeE`]: true };
    await assertFails(a.ref().update(eOn)); // revision 그대로면 거부
    await assertFails(pw('bob').ref().update({ ...eOn, [`projects/${PID}/meta/revision`]: 2 })); // 다른 대표
    const rev = await slotRev('teacher2');
    await assertSucceeds(
      a.ref().update({
        ...eOn,
        [`projects/${PID}/meta/revision`]: 2,
        [`projects/${PID}/slots/teacher2/submitted`]: false,
        [`projects/${PID}/slots/teacher2/rev`]: rev + 1,
        [`projects/${PID}/slots/teacher2/editedBy`]: 'alice',
        [`projects/${PID}/slots/teacher2/editedAt`]: TS,
      }),
    );
    // A~D만으로는 제출 불가, E까지 채우면 새 revision으로 제출
    await assertFails(submit(g, 'teacher2', 'g1', 2));
    await assertFails(writeRates(g, 'teacher2', 'g1', { 'objective-easy': { E: 23 } }));
    await assertSucceeds(writeRates(g, 'teacher2', 'g1', { 'objective-easy': { E: 25 }, 'subjective-hard': { E: 10 } }));
    await assertFails(submit(g, 'teacher2', 'g1', 1)); // 이전 revision 제출 불가
    await assertSucceeds(submit(g, 'teacher2', 'g1', 2));
    // 다시 4단계로: revision을 올리지 않아도 되고, 제출과 E 값이 그대로 남는다
    await assertFails(g.ref().update({ [`projects/${PID}/meta/info/includeE`]: false })); // 참여 교사는 못 바꿈
    await assertSucceeds(a.ref().update({ [`projects/${PID}/meta/info/includeE`]: false }));
    await env.withSecurityRulesDisabled(async (c) => {
      const slot = (await c.database().ref(`projects/${PID}/slots/teacher2`).once('value')).val();
      expect(slot.submitted).toBe(true);
      expect(slot.submittedRev).toBe(2);
      expect(slot.rates['objective-easy'].E).toBe(25);
    });
    // 4단계 → 5단계는 다시 revision 증가가 필요
    await assertFails(a.ref().update({ [`projects/${PID}/meta/info/includeE`]: true }));
  });

  it('대표는 접속하지 않은 칸을 대리 입력·제출한다', async () => {
    const { a } = await withGuest();
    await assertSucceeds(writeRates(a, 'teacher3', 'alice', completeRates));
    await assertSucceeds(submit(a, 'teacher3', 'alice'));
    await assertSucceeds(writeRates(a, 'teacher2', 'alice', { 'objective-easy': { A: 60 } })); // 배정된 칸도 대표는 수정 가능
  });
});

describe('산출·마감', () => {
  async function allSubmittedProject() {
    const a = await setupCollecting();
    await join(anon('g1'), 'g1');
    await approve(a, 'g1', 'teacher2', 1);
    const g = anon('g1');
    await writeRates(g, 'teacher2', 'g1', completeRates);
    await writeRates(a, 'teacher1', 'alice', completeRates);
    await submit(a, 'teacher1', 'alice');
    await submit(g, 'teacher2', 'g1');
    return { a, g };
  }
  const result = {
    revision: 1,
    teacherCount: 3,
    closedAt: TS,
    boundaries: ['A', 'B', 'C', 'D'],
    teachers: { t1: { cuts: { A: '77.5', B: '62.5', C: '47.5', D: '32.5' } } },
    mean: { A: '77.5', B: '62.5', C: '47.5', D: '32.5' },
    spread: { A: '0', B: '0', C: '0', D: '0' },
  };
  const closeUpdate = (extra: Record<string, unknown> = {}) => ({
    ...setStatus('closed'),
    [`projects/${PID}/meta/closedAt`]: TS,
    [`projects/${PID}/meta/updatedAt`]: TS,
    [`projectIndex/${PID}/closedAt`]: TS,
    [`projects/${PID}/result`]: result,
    [`projects/${PID}/working`]: null,
    [`projects/${PID}/slots`]: null,
    [`projects/${PID}/membership`]: null,
    [`projects/${PID}/joinRequests`]: null,
    [`projects/${PID}/invite`]: null,
    [`invitations/${CODE}`]: null,
    ...extra,
  });

  it('모든 칸이 현재 revision으로 제출되어야 산출(reviewing) 가능', async () => {
    const { a } = await allSubmittedProject();
    await assertFails(a.ref().update(setStatus('reviewing'))); // teacher3 미제출
    await writeRates(a, 'teacher3', 'alice', completeRates);
    await submit(a, 'teacher3', 'alice');
    await assertSucceeds(a.ref().update(setStatus('reviewing')));
  });

  it('검토(reviewing) 중에는 초대 교사가 쓸 수 없고, 대표는 collecting으로 되돌릴 수 있다', async () => {
    const { a, g } = await allSubmittedProject();
    await writeRates(a, 'teacher3', 'alice', completeRates);
    await submit(a, 'teacher3', 'alice');
    await a.ref().update(setStatus('reviewing'));
    const rev = await slotRev('teacher2');
    await assertSucceeds(a.ref(`projects/${PID}/slots/teacher2`).update({ submitted: false, rev: rev + 1, editedBy: 'alice', editedAt: TS }));
    await assertFails(writeRates(g, 'teacher2', 'g1', { 'objective-easy': { A: 90 } }));
    await assertSucceeds(a.ref().update(setStatus('collecting')));
    await assertSucceeds(writeRates(g, 'teacher2', 'g1', { 'objective-easy': { A: 90 } }));
  });

  it('타겟팅을 다시 확정하면 이전 revision 제출로는 산출할 수 없다', async () => {
    const { a } = await allSubmittedProject();
    await writeRates(a, 'teacher3', 'alice', completeRates);
    await submit(a, 'teacher3', 'alice');
    await a.ref().update(setStatus('targeting'));
    await a.ref().update(setStatus('collecting', { [`projects/${PID}/meta/revision`]: 2 }));
    await assertFails(a.ref().update(setStatus('reviewing')));
  });

  it('최종 마감은 결과 저장과 원자료 삭제를 한 번에. 일부만 하면 거부', async () => {
    const { a } = await allSubmittedProject();
    await writeRates(a, 'teacher3', 'alice', completeRates);
    await submit(a, 'teacher3', 'alice');
    await assertFails(a.ref().update(closeUpdate())); // reviewing 아님
    await a.ref().update(setStatus('reviewing'));
    await assertFails(a.ref().update(closeUpdate({ [`projects/${PID}/working`]: working }))); // 원자료 남김
    await assertFails(a.ref().update(closeUpdate({ [`invitations/${CODE}`]: { pid: PID, expiresAt: Date.now() + DAY } })));
    await assertFails(a.ref().update(closeUpdate({ [`projects/${PID}/result`]: { ...result, revision: 0 } }))); // revision 불일치
    await assertFails(a.ref().update(closeUpdate({ [`projects/${PID}/result`]: null })));
    await assertFails(anon('g1').ref().update(closeUpdate()));
    await assertSucceeds(a.ref().update(closeUpdate()));

    // 마감 후: 재개·재생성·수정 불가
    await assertFails(a.ref().update(setStatus('reviewing')));
    await assertFails(a.ref(`projects/${PID}/meta/info/subject`).set('x'));
    await assertFails(a.ref(`projects/${PID}/result`).set(result));
    await assertFails(a.ref(`projects/${PID}/working`).set(working));
    await assertFails(a.ref(`projects/${PID}/slots/teacher1`).set({ name: 'x', rev: 0 }));
    await assertFails(join(anon('g5'), 'g5'));
    await assertSucceeds(a.ref(`projects/${PID}/result`).once('value'));
    await assertFails(anon('g1').ref(`projects/${PID}/result`).once('value'));
    let left: unknown = 'x';
    await env.withSecurityRulesDisabled(async (c) => {
      left = (await c.database().ref(`projects/${PID}`).once('value')).val();
    });
    expect(Object.keys(left as object).sort()).toEqual(['meta', 'result']);
  });

  it('관리자는 진행 중·마감된 평가 모두 원자료를 읽지 않고 삭제, 대표도 자기 평가를 삭제', async () => {
    await setupCollecting();
    const adm = google('adm');
    await assertFails(google('fake').ref(`projects/${PID}`).remove());
    await assertSucceeds(adm.ref().update({ [`projects/${PID}`]: null, [`projectIndex/${PID}`]: null, [`invitations/${CODE}`]: null }));
    await env.clearDatabase();
    await env.withSecurityRulesDisabled(async (c) => {
      await c.database().ref('admins/adm').set(true);
    });
    const { a } = await allSubmittedProject();
    await writeRates(a, 'teacher3', 'alice', completeRates);
    await submit(a, 'teacher3', 'alice');
    await a.ref().update(setStatus('reviewing'));
    await a.ref().update(closeUpdate());
    await assertFails(google('adm').ref(`projects/${PID}/result`).once('value'));
    await assertFails(pw('eve').ref().update({ [`projects/${PID}`]: null, [`projectIndex/${PID}`]: null }));
    await assertSucceeds(google('adm').ref().update({ [`projects/${PID}`]: null, [`projectIndex/${PID}`]: null }));
  });

  it('대표 교사는 마감된 자기 평가도 삭제', async () => {
    const { a } = await allSubmittedProject();
    await writeRates(a, 'teacher3', 'alice', completeRates);
    await submit(a, 'teacher3', 'alice');
    await a.ref().update(setStatus('reviewing'));
    await a.ref().update(closeUpdate());
    await assertSucceeds(a.ref().update({ [`projects/${PID}`]: null, [`projectIndex/${PID}`]: null, [`userProjects/alice/${PID}`]: null }));
  });

  it('관리자는 초대 코드만 읽고 교사 계정 자료(프로필·목록 색인)를 지운다', async () => {
    await setupCollecting();
    const adm = google('adm');
    await assertSucceeds(adm.ref(`projects/${PID}/invite`).once('value'));
    await assertFails(pw('eve').ref(`projects/${PID}/invite`).once('value'));
    await env.withSecurityRulesDisabled(async (c) => {
      await c.database().ref('users/alice').set({ name: '김교사', createdAt: TS });
    });
    await assertFails(pw('eve').ref().update({ 'users/alice': null, 'userProjects/alice': null }));
    await assertFails(google('fake').ref('userProjects/alice').remove());
    await assertSucceeds(adm.ref().update({ 'users/alice': null, 'userProjects/alice': null, [`projects/${PID}`]: null, [`projectIndex/${PID}`]: null, [`invitations/${CODE}`]: null }));
    await assertFails(adm.ref('userProjects/alice/x').set('owner')); // 지우기만
  });
});

describe('사용자 프로필', () => {
  it('본인은 프로필을 쓰되 차단 여부는 못 바꾸고, 관리자는 차단할 수 있다', async () => {
    const a = pw('alice');
    await assertSucceeds(a.ref('users/alice').set({ name: '김교사', school: '가나고', createdAt: TS }));
    await assertFails(a.ref('users/alice/blocked').set(false));
    await assertFails(a.ref('users/alice').set({ name: '김교사', createdAt: TS, blocked: false }));
    await assertFails(pw('eve').ref('users/alice').once('value'));
    await assertFails(anon('g1').ref('users/g1').set({ name: 'x', createdAt: TS }));
    await assertSucceeds(google('adm').ref('users/alice/blocked').set(true));
    await assertFails(a.ref('users/alice/name').set('바꿈')); // 차단 후 스스로 수정 불가
    await assertFails(a.ref('users/alice').remove()); // 차단된 계정은 스스로 탈퇴로 기록을 지우지 못함
  });

  it('본인은 회원 탈퇴로 자기 프로필을 지우고, 남의 프로필은 못 지운다', async () => {
    const a = pw('alice');
    await a.ref('users/alice').set({ name: '김교사', createdAt: TS });
    await assertFails(pw('eve').ref('users/alice').remove());
    await assertSucceeds(a.ref().update({ 'users/alice': null }));
  });
});

describe('공지', () => {
  it('등록된 관리자만 공지를 쓴다', async () => {
    await assertSucceeds(google('adm').ref('notices/n1').set({ title: '점검 안내', body: '내용', createdAt: TS }));
    await assertFails(google('fake').ref('notices/n2').set({ title: 't', body: 'b', createdAt: TS }));
    await assertFails(pw('alice').ref('notices/n3').set({ title: 't', body: 'b', createdAt: TS }));
  });
});

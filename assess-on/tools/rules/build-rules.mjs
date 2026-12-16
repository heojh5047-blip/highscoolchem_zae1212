// database.rules.json 생성기. 규칙 식이 길고 반복이 많아(교사 칸 1~10, 6개 집단 × 5개 경계)
// 사람이 읽을 수 있는 이 파일에서 만든다. 수정 후: npm run rules:build
// 원칙: 기본 거부, 부모 경로에 넓은 읽기/쓰기를 주지 않음(하위에서 취소 불가),
//       삭제(null)에는 .validate가 적용되지 않으므로 .write에서 삭제 조건을 따로 강제.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const MAX_TEACHERS = 10;
const GROUPS = ['objective-easy', 'objective-medium', 'objective-hard', 'subjective-easy', 'subjective-medium', 'subjective-hard'];
const LEVELS = ['A', 'B', 'C', 'D', 'E'];
const CODE_RE = '/^[A-Za-z0-9_-]{22,64}$/';
const DAY = 86400000;

// ---------- 공통 식 ----------
const AUTH = 'auth != null';
const NOT_BLOCKED = "root.child('users').child(auth.uid).child('blocked').val() !== true";
const ADMIN = `(${AUTH} && auth.token.firebase.sign_in_provider === 'google.com' && root.child('admins').child(auth.uid).val() === true)`;
const VERIFIED_PW = "auth.token.firebase.sign_in_provider === 'password' && auth.token.email_verified === true";

const P = "root.child('projects').child($pid)"; // 쓰기 전 프로젝트
const OWNER = `(${AUTH} && ${P}.child('meta/ownerUid').val() === auth.uid && ${NOT_BLOCKED})`;
const MEMBER = `(${AUTH} && ${P}.child('membership').child(auth.uid).exists())`;
const STATUS = `${P}.child('meta/status').val()`;
const str = (max, min = 0) => `newData.isString() && newData.val().length >= ${min} && newData.val().length <= ${max}`;
const num = 'newData.isNumber()';
const pastTime = 'newData.isNumber() && newData.val() <= now';
const strict = (fields) => ({ ...fields, $other: { '.validate': false } });
const up = (n) => 'newData' + '.parent()'.repeat(n);

/** 교사 칸 $s(teacher1..10)가 지정 인원 안에 있는지. PN = 쓰기 후 프로젝트 */
const slotInRange = (PN) =>
  '(' +
  Array.from({ length: MAX_TEACHERS }, (_, i) =>
    i === 0 ? "$s === 'teacher1'" : `($s === 'teacher${i + 1}' && ${PN}.child('meta/teacherCount').val() >= ${i + 1})`,
  ).join(' || ') +
  ')';

/** 제출하려면 문항이 있는 모든 집단 × 산출 경계에 값이 있어야 한다. S = 쓰기 후 칸, PN = 쓰기 후 프로젝트 */
const slotComplete = (S, PN) =>
  GROUPS.flatMap((g) =>
    LEVELS.map((b) => {
      // 문항 없는 집단은 count가 없다. 규칙 언어에서 null > 0은 오류(거부)이므로 isNumber()로 먼저 거른다.
      const active = `(${PN}.child('working/groups/${g}/count').isNumber() && ${PN}.child('working/groups/${g}/count').val() > 0)`;
      const needed = b === 'E' ? `${active} && ${PN}.child('meta/info/includeE').val() === true` : active;
      return `(!(${needed}) || ${S}.child('rates/${g}/${b}').isNumber())`;
    }),
  ).join(' && ');

/** reviewing 전환: 지정 인원의 모든 칸이 현재 revision으로 제출됨. PN = 쓰기 후 프로젝트 */
const allSubmitted = (PN) =>
  Array.from({ length: MAX_TEACHERS }, (_, i) => {
    const s = `${PN}.child('slots/teacher${i + 1}')`;
    const cond = `${s}.child('submitted').val() === true && ${s}.child('submittedRev').val() === ${PN}.child('meta/revision').val()`;
    return i === 0 ? `(${cond})` : `(${PN}.child('meta/teacherCount').val() < ${i + 1} || (${cond}))`;
  }).join(' && ');

// ---------- 프로젝트 ----------
const PN_META_STATUS = up(2); // meta/status 기준 프로젝트
const ROOT_FROM_STATUS = up(4);
const CLOSE_OK = [
  // 쓰기 직전 상태에서 모든 지정 칸이 현재 revision으로 제출되어 있어야 한다
  `(${allSubmitted(P)})`,
  `${PN_META_STATUS}.child('result').exists()`,
  `${PN_META_STATUS}.child('result/revision').val() === newData.parent().child('revision').val()`,
  ...['working', 'slots', 'membership', 'joinRequests', 'invite'].map((k) => `!${PN_META_STATUS}.child('${k}').exists()`),
  // 초대 코드도 같은 쓰기에서 폐기
  `(!${P}.child('invite/code').exists() || !${ROOT_FROM_STATUS}.child('invitations').child(${P}.child('invite/code').val()).exists())`,
].join(' && ');

const statusValidate = [
  "newData.val().matches(/^(draft|targeting|collecting|reviewing|closed)$/)",
  // 상태는 운영 색인과 항상 같이 바뀐다
  `${ROOT_FROM_STATUS}.child('projectIndex').child($pid).child('status').val() === newData.val()`,
  "(!data.exists() ? newData.val() === 'draft' : true)",
  // 타겟팅을 (다시) 확정해 collecting으로 갈 때는 revision이 올라가야 한다(검토 중에서 돌아올 때 제외)
  "(newData.val() !== 'collecting' || data.val() === 'collecting' || data.val() === 'reviewing' || newData.parent().child('revision').val() > data.parent().child('revision').val())",
  // 산출(reviewing)은 모든 지정 칸이 현재 revision으로 제출된 경우만
  `(newData.val() !== 'reviewing' || data.val() === 'reviewing' || (${allSubmitted(PN_META_STATUS)}))`,
  // 마감은 reviewing에서만, 결과 저장과 원자료 삭제가 한 번에
  `(newData.val() !== 'closed' || (data.val() === 'reviewing' && ${CLOSE_OK}))`,
].join(' && ');

const meta = {
  '.read': `${OWNER} || ${MEMBER}`,
  '.write': [
    // 생성: 이메일 인증을 마친 비밀번호 계정 또는 등록된 관리자(Google+admins), 차단되지 않은 사용자, 본인이 대표
    `(!data.exists() && newData.exists() && ${AUTH} && ((${VERIFIED_PW}) || ${ADMIN}) && ${NOT_BLOCKED} && newData.child('ownerUid').val() === auth.uid && newData.child('revision').val() === 0)`,
    // 수정: 대표, 마감 전
    `(${OWNER} && data.exists() && newData.exists() && data.child('status').val() !== 'closed')`,
  ].join(' || '),
  '.validate': "newData.hasChildren(['ownerUid', 'status', 'teacherCount', 'revision', 'createdAt', 'updatedAt', 'schemaVersion', 'info'])",
  ...strict({
    ownerUid: { '.validate': '!data.exists() || newData.val() === data.val()' },
    status: { '.validate': statusValidate },
    revision: { '.validate': `${num} && newData.val() % 1 === 0 && (!data.exists() || newData.val() >= data.val())` },
    teacherCount: {
      '.validate': `${num} && newData.val() % 1 === 0 && newData.val() >= 1 && newData.val() <= ${MAX_TEACHERS} && (!data.exists() || newData.val() === data.val() || newData.parent().child('status').val().matches(/^(draft|targeting)$/))`,
    },
    schemaVersion: { '.validate': 'newData.val() === 1' },
    createdAt: { '.validate': `${pastTime} && (!data.exists() || newData.val() === data.val())` },
    updatedAt: { '.validate': pastTime },
    closedAt: { '.validate': pastTime },
    info: strict({
      year: { '.validate': str(10) },
      semester: { '.validate': str(10) },
      grade: { '.validate': str(10) },
      subject: { '.validate': str(60) },
      examRound: { '.validate': str(10) },
      // 평가단계(4단계 A~D / 5단계 A~E): 타겟팅 전에는 자유. 입력·검토 중 5단계→4단계는 A~D 제출이 그대로 유효하므로 허용,
      // 4단계→5단계는 E 입력이 새로 필요하므로 같은 쓰기에서 revision을 올려 이전 제출을 무효로 할 때만
      includeE: {
        '.validate': `newData.isBoolean() && (!data.exists() || newData.val() === data.val() || newData.val() === false || newData.parent().parent().child('status').val().matches(/^(draft|targeting)$/) || newData.parent().parent().child('revision').val() > data.parent().parent().child('revision').val())`,
      },
    }),
  }),
};

// 문항 원자료: 정답·내용영역 같은 필드는 저장할 수 없도록 허용 필드만 둔다.
const item = strict({
  key: { '.validate': str(40, 1) },
  type: { '.validate': "newData.val() === 'objective' || newData.val() === 'subjective'" },
  no: { '.validate': str(10) },
  standardsText: { '.validate': str(3000) },
  codes: { $i: { '.validate': str(40, 1) } },
  difficulty: { '.validate': "newData.val().matches(/^(easy|medium|hard)$/)" },
  marks: { $i: { '.validate': "newData.val().matches(/^(easy|medium|hard)$/)" } },
  points: { '.validate': str(20, 1) },
  pointsRaw: { '.validate': str(40) },
  typeAssumed: { '.validate': 'newData.isBoolean()' },
  rows: { $i: { '.validate': num } },
  // 공통 타겟팅(문항 번호에 '.' 등이 있어도 안전하도록 키 대신 문항에 둔다)
  level: { '.validate': "newData.val().matches(/^[A-E]$/)" },
});

const working = {
  '.read': `${OWNER} || ${MEMBER}`,
  '.write': [
    // 문항·타겟팅은 draft/targeting 상태에서만 바뀐다(collecting 중 수정하려면 같은 쓰기에서 targeting으로 되돌림)
    `(${OWNER} && ${STATUS} !== 'closed' && newData.parent().child('meta/status').val().matches(/^(draft|targeting)$/))`,
    `(${OWNER} && !newData.exists() && newData.parent().child('meta/status').val() === 'closed')`,
  ].join(' || '),
  ...strict({
    items: { $i: item },
    groups: {
      $g: {
        '.validate': `$g.matches(/^(objective|subjective)-(easy|medium|hard)$/) && newData.hasChildren(['count', 'points'])`,
        count: { '.validate': `${num} && newData.val() % 1 === 0 && newData.val() >= 0 && newData.val() <= 300` },
        points: { '.validate': str(20, 1) },
        $other: { '.validate': false },
      },
    },
    parsedMeta: {
      $k: { '.validate': '$k.matches(/^(subject|year|semester|examRound|grade|declaredItemCount|declaredTotal|declaredObjective|declaredSubjective|summary)$/)' },
    },
    parseNotes: {
      $i: strict({
        level: { '.validate': "newData.val() === 'error' || newData.val() === 'warning'" },
        code: { '.validate': str(40) },
        message: { '.validate': str(300) },
        at: { '.validate': str(60) },
      }),
    },
    uploaded: { '.validate': 'newData.isBoolean()' },
  }),
};

// 칸 경로 기준 쓰기 후 프로젝트: slots/$s → up(2)
const S_PN = up(2);
const guestSlotWrite = [
  AUTH,
  "data.child('uid').val() === auth.uid",
  "newData.child('uid').val() === auth.uid",
  "newData.child('name').val() === data.child('name').val()",
  `${STATUS} === 'collecting'`,
  `${S_PN}.child('meta/status').val() === 'collecting'`,
  // 제출 뒤에는 잠김(대표만 다시 열 수 있음)
  "data.child('submitted').val() !== true",
].join(' && ');

const rateCell = (gDepth) => ({
  // rates/$g/$b: 쓰기 후 프로젝트는 up(gDepth)
  '.validate': [
    // E는 4단계(A~D)일 때도 보관한다(다시 5단계로 바꾸면 그대로 쓰도록). 계산·제출 조건에서만 빠진다.
    `$b.matches(/^[A-E]$/)`,
  ]
    .map((x) => `(${x})`)
    .concat([
      `${up(gDepth)}.child('working/groups').child($g).child('count').val() > 0`,
      `${num} && newData.val() >= 0 && newData.val() <= 100 && newData.val() % 5 === 0`,
    ])
    .join(' && '),
});

const slot = {
  '.read': `${OWNER} || (${AUTH} && data.child('uid').val() === auth.uid)`,
  '.write': `(${OWNER} && ${STATUS} !== 'closed') || (${guestSlotWrite})`,
  '.validate': [
    `${slotInRange(S_PN)}`,
    "newData.hasChildren(['name', 'rev'])",
    // 동시 수정 방지: 모든 쓰기는 revision을 정확히 1 올린다
    "(!data.exists() ? newData.child('rev').val() === 0 : newData.child('rev').val() === data.child('rev').val() + 1)",
    `(newData.child('submitted').val() !== true || (${slotComplete('newData', S_PN)}))`,
  ].join(' && '),
  ...strict({
    name: { '.validate': str(20, 1) },
    uid: {
      // 배정 색인과 일치하고, 같은 사람이 다른 칸에 이미 배정되어 있지 않다(1인 1칸)
      '.validate': `newData.isString() && ${up(3)}.child('membership').child(newData.val()).val() === $s && ${Array.from(
        { length: MAX_TEACHERS },
        (_, i) => `($s === 'teacher${i + 1}' || ${up(2)}.child('teacher${i + 1}/uid').val() !== newData.val())`,
      ).join(' && ')}`,
    },
    rates: {
      $g: {
        '.validate': '$g.matches(/^(objective|subjective)-(easy|medium|hard)$/)',
        $b: rateCell(5),
      },
    },
    submitted: {
      '.validate': `newData.isBoolean() && (newData.val() === false || newData.parent().child('submittedRev').val() === ${up(3)}.child('meta/revision').val())`,
    },
    submittedRev: { '.validate': num },
    rev: { '.validate': `${num} && newData.val() % 1 === 0` },
    editedBy: { '.validate': 'newData.val() === auth.uid' },
    editedAt: { '.validate': pastTime },
  }),
};

const JOIN_OK = [
  "newData.child('code').isString()",
  `newData.child('code').val().matches(${CODE_RE})`,
  "root.child('invitations').child(newData.child('code').val()).child('pid').val() === $pid",
  "root.child('invitations').child(newData.child('code').val()).child('expiresAt').val() > now",
  `${P}.child('meta').exists()`,
  `${STATUS} !== 'closed'`,
  `!${P}.child('membership').child(auth.uid).exists()`,
  `${P}.child('meta/ownerUid').val() !== auth.uid`,
].join(' && ');

const closingDelete = (k) => `${OWNER} && !newData.exists() && newData.parent().child('meta/status').val() === 'closed' && ${STATUS} === 'reviewing'`;

const project = {
  // 프로젝트 전체 삭제: 대표(언제든), 관리자(언제든, 원자료를 읽지 않고 통째로)
  '.write': `!newData.exists() && (${OWNER} || ${ADMIN})`,
  meta,
  working,
  slots: { '.read': OWNER, '.write': closingDelete('slots'), $s: slot },
  membership: {
    '.read': OWNER,
    '.write': closingDelete('membership'),
    $uid: {
      '.read': `${OWNER} || (${AUTH} && auth.uid === $uid)`,
      '.write': `${OWNER} && ${STATUS} !== 'closed'`,
      // 배정 색인과 실제 칸이 항상 같다
      '.validate': `newData.isString() && newData.val().matches(/^teacher([1-9]|10)$/) && ${up(2)}.child('slots').child(newData.val()).child('uid').val() === $uid`,
    },
  },
  joinRequests: {
    '.read': OWNER,
    '.write': closingDelete('joinRequests'),
    $uid: {
      '.read': `${OWNER} || (${AUTH} && auth.uid === $uid)`,
      '.write': `(${AUTH} && auth.uid === $uid && ((!data.exists() && newData.exists() && ${JOIN_OK}) || !newData.exists())) || (${OWNER} && !newData.exists())`,
      '.validate': "newData.hasChildren(['name', 'code', 'at'])",
      ...strict({
        name: { '.validate': str(20, 1) },
        code: { '.validate': 'newData.isString()' },
        at: { '.validate': pastTime },
      }),
    },
  },
  invite: {
    // 관리자는 삭제할 때 초대 코드 색인도 함께 지우려고 코드만 읽는다(원자료 아님)
    '.read': `${OWNER} || ${ADMIN}`,
    '.write': `${OWNER} && ${STATUS} !== 'closed'`,
    '.validate': "newData.hasChildren(['code', 'expiresAt'])",
    ...strict({
      code: { '.validate': `newData.isString() && newData.val().matches(${CODE_RE}) && ${up(4)}.child('invitations').child(newData.val()).child('pid').val() === $pid` },
      expiresAt: { '.validate': num },
    }),
  },
  result: {
    '.read': OWNER,
    '.write': `${OWNER} && !data.exists() && newData.exists() && ${STATUS} === 'reviewing' && newData.parent().child('meta/status').val() === 'closed'`,
    '.validate': "newData.hasChildren(['revision', 'boundaries', 'teachers', 'mean', 'spread', 'closedAt', 'teacherCount'])",
    ...strict({
      revision: { '.validate': num },
      teacherCount: { '.validate': num },
      closedAt: { '.validate': pastTime },
      boundaries: { $i: { '.validate': "newData.val().matches(/^[A-E]$/)" } },
      // 교사 번호별 결과(이름·UID 없이)
      teachers: { $t: strict({ cuts: { $b: { '.validate': `$b.matches(/^[A-E]$/) && ${str(40, 1)}` } } }) },
      mean: { $b: { '.validate': `$b.matches(/^[A-E]$/) && ${str(40, 1)}` } },
      spread: { $b: { '.validate': `$b.matches(/^[A-E]$/) && ${str(40, 1)}` } },
    }),
  },
  $other: { '.validate': false },
};

// ---------- 최상위 ----------
const rules = {
  rules: {
    '.read': false,
    '.write': false,
    admins: {
      // 콘솔에서만 등록. 본인 여부 확인만 가능, 목록 조회 불가
      $uid: { '.read': `${AUTH} && auth.uid === $uid` },
    },
    users: {
      '.read': ADMIN,
      $uid: {
        '.read': `(${AUTH} && auth.uid === $uid) || ${ADMIN}`,
        '.write': [
          `(${AUTH} && auth.uid === $uid && (auth.token.firebase.sign_in_provider === 'password' || auth.token.firebase.sign_in_provider === 'google.com') && data.child('blocked').val() !== true && newData.exists() && newData.child('blocked').val() === data.child('blocked').val())`,
          `(${ADMIN} && newData.exists())`,
          // 계정 삭제: 관리자, 또는 사용 제한되지 않은 본인(회원 탈퇴)
          `(!newData.exists() && (${ADMIN} || (${AUTH} && auth.uid === $uid && data.child('blocked').val() !== true)))`,
        ].join(' || '),
        '.validate': "newData.hasChildren(['name', 'createdAt'])",
        ...strict({
          name: { '.validate': str(40, 1) },
          school: { '.validate': str(60) },
          createdAt: { '.validate': pastTime },
          blocked: { '.validate': 'newData.isBoolean()' },
        }),
      },
    },
    userProjects: {
      // 본인 목록용 색인(권한 근거로 쓰지 않음)
      $uid: {
        '.read': `${AUTH} && auth.uid === $uid`,
        // 관리자가 교사 계정을 지울 때 목록 색인도 통째로 지운다
        '.write': `${ADMIN} && !newData.exists()`,
        $pid: {
          '.write': `${AUTH} && auth.uid === $uid`,
          '.validate': "newData.val() === 'owner' || newData.val() === 'guest'",
        },
      },
    },
    invitations: {
      // 코드 한 건만 조회 가능(목록 조회 불가)
      $code: {
        '.read': AUTH,
        '.write': [
          `(${AUTH} && !data.exists() && newData.exists() && $code.matches(${CODE_RE}) && root.child('projects').child(newData.child('pid').val()).child('meta/ownerUid').val() === auth.uid && ${NOT_BLOCKED})`,
          `(${AUTH} && data.exists() && !newData.exists() && (root.child('projects').child(data.child('pid').val()).child('meta/ownerUid').val() === auth.uid || ${ADMIN}))`,
        ].join(' || '),
        '.validate': "newData.hasChildren(['pid', 'expiresAt'])",
        ...strict({
          pid: { '.validate': `newData.isString() && ${up(3)}.child('projects').child(newData.val()).child('invite/code').val() === $code` },
          expiresAt: { '.validate': `${num} && newData.val() > now && newData.val() <= now + ${31 * DAY}` },
        }),
      },
    },
    projectIndex: {
      // 운영 메타데이터(원자료 없음). 관리자 통계·정리용
      '.read': ADMIN,
      $pid: {
        '.write': [
          `(${AUTH} && newData.exists() && newData.child('ownerUid').val() === auth.uid && (!data.exists() || data.child('ownerUid').val() === auth.uid))`,
          `(${AUTH} && !newData.exists() && data.child('ownerUid').val() === auth.uid)`,
          `(${ADMIN} && !newData.exists())`,
        ].join(' || '),
        '.validate': `newData.hasChildren(['ownerUid', 'status', 'createdAt', 'updatedAt']) && ${up(2)}.child('projects').child($pid).child('meta/status').val() === newData.child('status').val() && ${up(2)}.child('projects').child($pid).child('meta/ownerUid').val() === newData.child('ownerUid').val()`,
        ...strict({
          ownerUid: { '.validate': 'newData.isString()' },
          status: { '.validate': 'newData.isString()' },
          createdAt: { '.validate': pastTime },
          updatedAt: { '.validate': pastTime },
          closedAt: { '.validate': pastTime },
          teacherCount: { '.validate': num },
        }),
      },
    },
    notices: {
      '.read': true,
      $id: {
        '.write': ADMIN,
        '.validate': "newData.hasChildren(['title', 'body', 'createdAt'])",
        ...strict({
          title: { '.validate': str(100, 1) },
          body: { '.validate': str(2000) },
          createdAt: { '.validate': pastTime },
        }),
      },
    },
    projects: { $pid: project },
  },
};

const out = fileURLToPath(new URL('../../database.rules.json', import.meta.url));
export const RULES_JSON = JSON.stringify(rules, null, 2) + '\n';
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(out, RULES_JSON);
  console.log(`database.rules.json 작성 (${RULES_JSON.length} bytes)`);
}

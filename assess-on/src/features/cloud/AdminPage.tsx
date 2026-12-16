import { useCallback, useEffect, useMemo, useState } from 'react';
import { authErrorMessage, useAuth } from '../../app/auth';
import { copyText } from '../../app/files';
import { fb } from '../../lib/fb';
import { STATUS_LABEL, SERVER_TS, adminDeleteTeacherUpdate, adminDeleteUpdate } from '../written/cloud';
import type { Status } from '../written/cloud';
import { useNotices } from './notices';

interface IndexRow {
  ownerUid: string;
  status: Status;
  createdAt: number;
  updatedAt: number;
  closedAt?: number;
  teacherCount?: number;
}
interface UserRow {
  name: string;
  school?: string;
  createdAt: number;
  blocked?: boolean;
}

const STALE_DAYS = 60;

async function googleSignIn() {
  const { auth } = await fb();
  const { GoogleAuthProvider, signInWithPopup, browserPopupRedirectResolver } = await import('firebase/auth');
  await signInWithPopup(auth, new GoogleAuthProvider(), browserPopupRedirectResolver);
}

function CopyUid({ uid }: { uid: string }) {
  const [done, setDone] = useState<boolean | null>(null);
  return (
    <button className="btn small" onClick={async () => setDone(await copyText(uid))}>
      {done === null ? 'UID 복사' : done ? '복사됨' : '복사 실패 — 직접 선택해 복사'}
    </button>
  );
}

/** 관리자: 운영 메타데이터·공지·정리만. 평가 원자료(문항·정답률)는 읽지 않는다(규칙으로도 막힘). */
export function AdminPage() {
  const a = useAuth();
  const [err, setErr] = useState<string | null>(null);

  if (!a.ready) return <p className="muted">불러오는 중…</p>;
  if (!a.user || a.user.provider !== 'google.com')
    return (
      <div className="page" style={{ maxWidth: 640 }}>
        <h1>관리자</h1>
        <p className="lead">관리자는 콘솔에 등록된 Google 계정으로만 들어옵니다. Google 로그인만으로 관리자 권한이 생기지 않습니다.</p>
        {a.user && <div className="notice warn small">지금 로그인된 계정({a.user.provider === 'anonymous' ? '참여 교사' : '대표 교사'})은 Google 로그인 시 로그아웃됩니다.</div>}
        {err && <div className="notice err small">{err}</div>}
        <button
          className="btn primary"
          onClick={() => {
            setErr(null);
            googleSignIn().catch((e: unknown) => setErr(authErrorMessage(e)));
          }}
        >
          Google로 관리자 로그인
        </button>
      </div>
    );
  if (!a.isAdmin)
    return (
      <div className="page" style={{ maxWidth: 640 }}>
        <h1>관리자</h1>
        <div className="notice warn">
          이 Google 계정은 관리자로 등록되어 있지 않습니다. 운영자가 Firebase 콘솔의 Realtime Database에 <code>admins/{'{UID}'}: true</code>를 등록해야 합니다.
        </div>
        <p className="small row">
          이 계정의 UID: <code>{a.user.uid}</code>
          <CopyUid uid={a.user.uid} />
        </p>
        <p className="small muted">등록 뒤 ‘다시 확인’을 누르세요.</p>
        <button className="btn" onClick={() => void a.refresh()}>
          다시 확인
        </button>
      </div>
    );
  return <AdminConsole myUid={a.user.uid} />;
}

function AdminConsole({ myUid }: { myUid: string }) {
  const [index, setIndex] = useState<Record<string, IndexRow> | null>(null);
  const [users, setUsers] = useState<Record<string, UserRow> | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState(0);
  const notices = useNotices(50);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [showClosed, setShowClosed] = useState(false);
  const [deleted, setDeleted] = useState<{ uid: string; name: string } | null>(null);

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const { db } = await fb();
        const { ref, get } = await import('firebase/database');
        const [i, u] = await Promise.all([get(ref(db, 'projectIndex')), get(ref(db, 'users'))]);
        if (!alive) return;
        setNow(Date.now());
        setIndex((i.val() ?? {}) as Record<string, IndexRow>);
        setUsers((u.val() ?? {}) as Record<string, UserRow>);
      } catch (e) {
        if (alive) setErr(authErrorMessage(e));
      }
    })();
    return () => {
      alive = false;
    };
  }, [tick]);

  const run = useCallback(async (u: Record<string, unknown>) => {
    setErr(null);
    try {
      const { db } = await fb();
      const { ref, update } = await import('firebase/database');
      await update(ref(db), u);
      setTick((t) => t + 1);
      return true;
    } catch (e) {
      setErr(authErrorMessage(e));
      return false;
    }
  }, []);

  const stats = useMemo(() => {
    const rows = Object.values(index ?? {});
    const us = Object.values(users ?? {});
    const monthly: Record<string, number> = {};
    for (const r of rows)
      if (r.status === 'closed' && r.closedAt) {
        const d = new Date(r.closedAt);
        const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        monthly[k] = (monthly[k] ?? 0) + 1;
      }
    return {
      users: us.length,
      schools: new Set(us.map((u) => (u.school ?? '').trim()).filter(Boolean)).size,
      active: rows.filter((r) => r.status !== 'closed').length,
      closed: rows.filter((r) => r.status === 'closed').length,
      monthly: Object.entries(monthly).sort((x, y) => y[0].localeCompare(x[0])).slice(0, 12),
    };
  }, [index, users]);

  const open = Object.entries(index ?? {})
    .filter(([, r]) => showClosed || r.status !== 'closed')
    .sort((x, y) => x[1].updatedAt - y[1].updatedAt);

  /** 초대 코드는 색인(invitations)도 함께 지우려고 읽는다. 원자료는 읽지 않는다. */
  const inviteCodeOf = async (pid: string) => {
    const { db } = await fb();
    const { ref, get } = await import('firebase/database');
    return ((await get(ref(db, `projects/${pid}/invite/code`)).catch(() => null))?.val() as string | null) ?? null;
  };
  const ownerName = (uid: string) => users?.[uid]?.name ?? '(프로필 없음)';
  const deleteProject = async (pid: string, r: IndexRow) => {
    const msg =
      r.status === 'closed'
        ? `${ownerName(r.ownerUid)} 교사의 마감된 결과를 삭제할까요? 되돌릴 수 없습니다.`
        : `${ownerName(r.ownerUid)} 교사의 진행 중인 평가를 삭제할까요? 문항·정답률·참여 교사 연결이 모두 지워지고 되돌릴 수 없습니다.`;
    if (!window.confirm(msg)) return;
    await run(adminDeleteUpdate(pid, await inviteCodeOf(pid)));
  };
  const deleteTeacher = async (uid: string, u: UserRow) => {
    const owned = Object.entries(index ?? {}).filter(([, r]) => r.ownerUid === uid);
    if (
      !window.confirm(
        `${u.name} 교사의 계정 자료를 삭제할까요?\n\n· 프로필(이름·학교)\n· 이 교사가 만든 평가 ${owned.length}건(진행 중·마감 결과 모두)\n\n되돌릴 수 없습니다.`,
      )
    )
      return;
    const list = await Promise.all(owned.map(async ([pid]) => ({ pid, inviteCode: await inviteCodeOf(pid) })));
    if (await run(adminDeleteTeacherUpdate(uid, list))) setDeleted({ uid, name: u.name });
  };

  return (
    <div className="page" style={{ maxWidth: 1200 }}>
      <div className="page-head">
        <div>
          <h1>관리자</h1>
          <p className="lead">운영 메타데이터(상태·시각·인원)만 봅니다. 평가의 문항·정답률·결과 원자료는 관리자도 읽을 수 없습니다(삭제는 가능).</p>
        </div>
        <button className="btn small spacer" onClick={() => setTick((t) => t + 1)}>
          새로 고침
        </button>
      </div>
      {err && <div className="notice err">{err}</div>}
      <div className="notice info small row">
        <span>관리자 계정으로 대표 교사 기능(공동 평가 만들기·문항정보표·초대)도 쓸 수 있습니다. 관리자로서 남의 평가 원자료는 볼 수 없고, 삭제만 할 수 있습니다.</span>
        <a className="btn small primary spacer" href="#/written">
          지필평가로
        </a>
      </div>
      <div className="row">
        {[
          ['가입 교사', stats.users],
          ['학교 수(입력 기준)', stats.schools],
          ['진행 중 평가', stats.active],
          ['마감된 평가', stats.closed],
        ].map(([k, v]) => (
          <div className="stat" key={k}>
            <div className="k">{k}</div>
            <div className="v">{index === null ? '…' : v}</div>
          </div>
        ))}
        <div className="stat">
          <div className="k">학기말 계산</div>
          <div className="v small">통계 없음</div>
        </div>
      </div>
      <p className="small muted">학기말 계산은 서버에 아무것도 저장하지 않으므로 사용 통계가 없습니다.</p>
      <div className="grid2">
        <section className="card">
          <h2>월별 마감 건수</h2>
          {stats.monthly.length === 0 ? (
            <p className="muted small">없음</p>
          ) : (
            <table className="tbl tight">
              <tbody>
                {stats.monthly.map(([m, n]) => (
                  <tr key={m}>
                    <td>{m}</td>
                    <td className="r">{n}건</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <section className="card">
          <h2>공지</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!title.trim()) return;
              const { db } = await fb();
              const { ref, push } = await import('firebase/database');
              const id = push(ref(db, 'notices')).key!;
              if (await run({ [`notices/${id}`]: { title: title.trim().slice(0, 100), body: body.slice(0, 2000), createdAt: SERVER_TS } })) {
                setTitle('');
                setBody('');
              }
            }}
          >
            <label className="f">
              제목
              <input className="inp" value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label className="f">
              내용
              <textarea className="inp" rows={3} value={body} maxLength={2000} onChange={(e) => setBody(e.target.value)} />
            </label>
            <button className="btn small primary" type="submit" disabled={!title.trim()}>
              공지 등록
            </button>
          </form>
          <ul className="small">
            {(notices ?? []).map((n) => (
              <li key={n.id} className="row">
                <span>
                  <strong>{n.title}</strong> <span className="muted">{new Date(n.createdAt).toLocaleDateString('ko-KR')}</span>
                </span>
                <button className="btn small danger" onClick={() => window.confirm('이 공지를 삭제할까요?') && void run({ [`notices/${n.id}`]: null })}>
                  삭제
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className="card">
        <div className="row">
          <h2>평가 관리</h2>
          <label className="row small spacer">
            <input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} /> 마감된 평가도 보기
          </label>
        </div>
        <p className="small muted">
          진행 중이든 마감되었든 평가를 삭제할 수 있습니다. 원자료는 열어 보지 않고 통째로 지웁니다. {STALE_DAYS}일 넘게 수정이 없는 평가에는 ‘방치’를 표시합니다.
        </p>
        {open.length === 0 ? (
          <p className="muted small">없음</p>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl tight">
              <thead>
                <tr>
                  <th>대표 교사</th>
                  <th>ID</th>
                  <th>상태</th>
                  <th>교사 수</th>
                  <th>만든 날</th>
                  <th>최근 수정</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {open.map(([pid, r]) => {
                  const stale = r.status !== 'closed' && now - r.updatedAt > STALE_DAYS * 86400000;
                  return (
                    <tr key={pid}>
                      <td>{ownerName(r.ownerUid)}</td>
                      <td className="mono small">{pid.slice(0, 10)}…</td>
                      <td>
                        <span className={`chip ${STATUS_LABEL[r.status]?.cls ?? 'gray'}`}>{STATUS_LABEL[r.status]?.label ?? r.status}</span>
                      </td>
                      <td>{r.teacherCount ?? ''}</td>
                      <td className="small">{new Date(r.createdAt).toLocaleDateString('ko-KR')}</td>
                      <td className="small">
                        {new Date(r.updatedAt).toLocaleDateString('ko-KR')} {stale && <span className="chip warn">방치</span>}
                      </td>
                      <td>
                        <button className="btn small danger" onClick={() => void deleteProject(pid, r)}>
                          삭제
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="card">
        <h2>가입 교사</h2>
        <p className="small muted">
          ‘계정 삭제’는 프로필과 그 교사가 만든 평가를 모두 지웁니다. 로그인 계정(이메일·비밀번호)은 이 화면에서 지울 수 없어, 같은 이메일로 다시 로그인하면 빈 계정으로 처음부터 쓰게 됩니다. 같은 이메일로
          새로 <strong>회원가입</strong>하게 하려면 Firebase 콘솔 → Authentication → 사용자에서 UID로 찾아 삭제해 주세요. 교사 본인은 ‘계정’ 화면의 회원 탈퇴로 로그인 계정까지 지울 수 있습니다.
        </p>
        {deleted && (
          <div className="notice ok small row">
            <span>
              {deleted.name} 교사의 계정 자료를 삭제했습니다. 로그인 계정까지 지우려면 콘솔 Authentication에서 UID <code>{deleted.uid}</code>를 찾아 삭제하세요.
            </span>
            <CopyUid uid={deleted.uid} />
            <button className="btn small spacer" onClick={() => setDeleted(null)}>
              닫기
            </button>
          </div>
        )}
        {users && Object.keys(users).filter((k) => k !== myUid).length === 0 && (
          <div className="notice info small">아직 이메일로 가입한 다른 교사가 없습니다. 지금 목록에는 관리자 본인 계정만 있습니다.</div>
        )}
        <div className="tbl-wrap">
          <table className="tbl tight">
            <thead>
              <tr>
                <th>이름</th>
                <th>학교</th>
                <th>가입일</th>
                <th>만든 평가</th>
                <th>상태</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {Object.entries(users ?? {})
                .sort((x, y) => y[1].createdAt - x[1].createdAt)
                .map(([uid, u]) => (
                  <tr key={uid}>
                    <td>
                      {u.name} {uid === myUid && <span className="chip info">나(지금 로그인한 관리자)</span>}
                    </td>
                    <td>{u.school ?? ''}</td>
                    <td className="small">{new Date(u.createdAt).toLocaleDateString('ko-KR')}</td>
                    <td>{Object.values(index ?? {}).filter((r) => r.ownerUid === uid).length}</td>
                    <td>{u.blocked ? <span className="chip err">사용 제한</span> : <span className="chip ok">정상</span>}</td>
                    <td>
                      {uid === myUid ? (
                        <span className="small muted">본인 계정은 여기서 제한·삭제할 수 없습니다</span>
                      ) : (
                        <>
                      <button
                        className="btn small"
                        onClick={() =>
                          window.confirm(u.blocked ? '사용 제한을 풀까요?' : '이 교사의 사용을 제한할까요? 새 평가를 만들거나 기존 평가를 고칠 수 없게 됩니다.') &&
                          void run({ [`users/${uid}/blocked`]: !u.blocked })
                        }
                      >
                        {u.blocked ? '제한 해제' : '사용 제한'}
                      </button>{' '}
                      <button className="btn small danger" onClick={() => void deleteTeacher(uid, u)}>
                        계정 삭제
                      </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

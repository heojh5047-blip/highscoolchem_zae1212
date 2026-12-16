import { useState } from 'react';
import { authErrorMessage, canOwn, roleLabel, useAuth } from '../../app/auth';
import { fb } from '../../lib/fb';

type Tab = 'login' | 'signup' | 'reset';

async function authApi() {
  const [{ auth, db }, a, d] = await Promise.all([fb(), import('firebase/auth'), import('firebase/database')]);
  return { auth, db, a, d };
}

export function AccountPage() {
  const st = useAuth();
  const [tab, setTab] = useState<Tab>('login');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [name, setName] = useState('');
  const [school, setSchool] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const run = async (fn: () => Promise<string | void>) => {
    setBusy(true);
    setMsg(null);
    try {
      const t = await fn();
      if (t) setMsg({ ok: true, text: t });
    } catch (e) {
      setMsg({ ok: false, text: authErrorMessage(e) });
    } finally {
      setBusy(false);
    }
  };

  const signUp = () =>
    run(async () => {
      if (name.trim() === '') throw Object.assign(new Error(), { code: 'name' });
      if (pw.length < 8) throw Object.assign(new Error(), { code: 'auth/weak-password' });
      const { auth, db, a, d } = await authApi();
      const cred = await a.createUserWithEmailAndPassword(auth, email.trim(), pw);
      await d.set(d.ref(db, `users/${cred.user.uid}`), { name: name.trim(), school: school.trim(), createdAt: d.serverTimestamp() });
      await a.sendEmailVerification(cred.user);
      return '가입했습니다. 받은편지함의 인증 메일에서 링크를 누른 뒤 “인증 확인”을 눌러 주세요.';
    });
  const signIn = () =>
    run(async () => {
      const { auth, a } = await authApi();
      const cred = await a.signInWithEmailAndPassword(auth, email.trim(), pw);
      // 인증을 마친 대표 교사는 바로 지필평가(공동 평가 목록)로
      if (cred.user.emailVerified) window.location.hash = '#/written';
    });
  const reset = () =>
    run(async () => {
      const { auth, a } = await authApi();
      await a.sendPasswordResetEmail(auth, email.trim()).catch((e: { code?: string }) => {
        // 가입 여부를 드러내지 않는다
        if (e.code !== 'auth/user-not-found') throw e;
      });
      return '가입된 이메일이면 비밀번호 재설정 메일을 보냈습니다.';
    });
  const signOut = () =>
    run(async () => {
      if (st.user?.provider === 'anonymous' && !window.confirm('참여 교사(익명) 로그아웃을 하면 이 브라우저에서 같은 칸으로 다시 들어올 수 없습니다. 대표 교사가 다시 연결해 주어야 합니다. 로그아웃할까요?'))
        return;
      const { auth, a } = await authApi();
      await a.signOut(auth);
      window.location.hash = '#/';
    });
  const resend = () =>
    run(async () => {
      const { auth, a } = await authApi();
      if (auth.currentUser) await a.sendEmailVerification(auth.currentUser);
      return '인증 메일을 다시 보냈습니다.';
    });
  const saveProfile = () =>
    run(async () => {
      const { db, d } = await authApi();
      if (!st.user) return;
      await d.update(d.ref(db, `users/${st.user.uid}`), { name: name.trim() || st.profile?.name || '교사', school: school.trim() });
      return '프로필을 저장했습니다.';
    });
  const createProfile = () =>
    run(async () => {
      const { db, d } = await authApi();
      if (!st.user) return;
      await d.set(d.ref(db, `users/${st.user.uid}`), { name: name.trim() || '교사', school: school.trim(), createdAt: d.serverTimestamp() });
      return '프로필을 만들었습니다.';
    });

  const msgEl = msg ? <div className={`notice ${msg.ok ? 'ok' : 'err'}`}>{msg.text}</div> : null;

  if (!st.ready) return <p className="muted">불러오는 중…</p>;

  if (st.user) {
    const u = st.user;
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <h1>계정</h1>
            <p className="lead">{roleLabel(st)}</p>
          </div>
        </div>
        <section className="card">
          {u.provider === 'anonymous' ? (
            <p>
              초대 코드로 참여한 <strong>참여 교사(익명)</strong>입니다. 같은 브라우저에서는 다시 들어와 이어서 입력할 수 있습니다. 다른 기기·브라우저를 쓰거나 사이트 데이터를 지우면
              같은 칸으로 돌아올 수 없으니, 대표 교사에게 다시 연결이나 대리 입력을 요청하세요.
            </p>
          ) : (
            <>
              <p>
                이메일: <strong>{u.email}</strong>{' '}
                {u.provider === 'password' && (u.emailVerified ? <span className="chip ok">인증됨</span> : <span className="chip warn">인증 전</span>)}
              </p>
              {u.provider === 'password' && !u.emailVerified && (
                <div className="notice warn">
                  이메일 인증을 마쳐야 공동 평가 프로젝트를 만들 수 있습니다. 메일의 링크를 누른 뒤 아래 “인증 확인”을 눌러 주세요.
                  <div className="row" style={{ marginTop: 8 }}>
                    <button className="btn small primary" disabled={busy} onClick={() => run(async () => {
                      await st.refresh();
                      return '인증 상태를 다시 확인했습니다.';
                    })}>
                      인증 확인
                    </button>
                    <button className="btn small" disabled={busy} onClick={resend}>
                      인증 메일 다시 보내기
                    </button>
                  </div>
                </div>
              )}
              {st.profile?.blocked && <div className="notice err">운영자가 이 계정의 서비스 이용을 제한했습니다. 문의처로 연락해 주세요.</div>}
              <h2>프로필</h2>
              <p className="small muted">이름과 소속 학교만 저장합니다(이메일은 로그인 정보에만 있음).</p>
              <div className="form-grid">
                <label className="f">
                  이름
                  <input className="inp" maxLength={40} placeholder={st.profile?.name ?? ''} value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <label className="f">
                  소속 학교(선택)
                  <input className="inp" maxLength={60} placeholder={st.profile?.school ?? ''} value={school} onChange={(e) => setSchool(e.target.value)} />
                </label>
              </div>
              <div>
                {st.profile ? (
                  <button className="btn small" disabled={busy || st.profile.blocked} onClick={saveProfile}>
                    프로필 저장
                  </button>
                ) : (
                  <button className="btn small" disabled={busy} onClick={createProfile}>
                    프로필 만들기
                  </button>
                )}
              </div>
            </>
          )}
          {msgEl}
          <div className="row">
            {canOwn(st) && (
              <>
                <a className="btn small primary" href="#/written">
                  지필평가(공동 평가 만들기·열기)
                </a>
                <a className="btn small" href="#/mine">
                  나의 평가
                </a>
              </>
            )}
            {st.isAdmin && (
              <a className="btn small" href="#/admin">
                관리자 화면
              </a>
            )}
            <button className="btn small danger spacer" disabled={busy} onClick={signOut}>
              로그아웃
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page" style={{ maxWidth: 560 }}>
      <div className="page-head">
        <div>
          <h1>대표 교사 로그인</h1>
          <p className="lead">공동 지필평가를 만드는 대표 교사만 가입합니다. 초대받은 교사는 가입 없이 “공동 평가 참여”에서 코드로 들어옵니다.</p>
        </div>
      </div>
      <div className="row" role="tablist">
        {(
          [
            ['login', '로그인'],
            ['signup', '회원가입'],
            ['reset', '비밀번호 재설정'],
          ] as const
        ).map(([t, l]) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`btn small ${tab === t ? 'primary' : ''}`} onClick={() => setTab(t)}>
            {l}
          </button>
        ))}
      </div>
      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          void (tab === 'login' ? signIn() : tab === 'signup' ? signUp() : reset());
        }}
      >
        <label className="f">
          이메일
          <input className="inp" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {tab !== 'reset' && (
          <label className="f">
            비밀번호{tab === 'signup' && ' (8자 이상)'}
            <input className="inp" type="password" autoComplete={tab === 'signup' ? 'new-password' : 'current-password'} required minLength={tab === 'signup' ? 8 : undefined} value={pw} onChange={(e) => setPw(e.target.value)} />
          </label>
        )}
        {tab === 'signup' && (
          <>
            <label className="f">
              이름
              <input className="inp" required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="f">
              소속 학교(선택)
              <input className="inp" maxLength={60} value={school} onChange={(e) => setSchool(e.target.value)} />
            </label>
          </>
        )}
        {msgEl}
        <button className="btn primary" type="submit" disabled={busy}>
          {tab === 'login' ? '로그인' : tab === 'signup' ? '가입하고 인증 메일 받기' : '재설정 메일 보내기'}
        </button>
      </form>
      <p className="small muted">관리자는 등록된 Google 계정으로 <a href="#/admin">관리자 화면</a>에서 로그인하며, 관리자 계정으로도 공동 평가를 만들 수 있습니다.</p>
    </div>
  );
}

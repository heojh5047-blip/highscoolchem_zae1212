import { useEffect, useState } from 'react';
import { authErrorMessage, useAuth } from '../../app/auth';
import { go, hrefOf } from '../../app/route';
import { fb } from '../../lib/fb';
import { extractCode, joinUpdate } from '../written/cloud';

type Phase = 'form' | 'sending' | 'waiting' | 'rejected';

/** 참여 교사: 초대 링크 + 이름 → 익명 로그인 → 참여 요청 → 대표 승인 대기 */
export function JoinPage({ initialCode }: { initialCode: string }) {
  const a = useAuth();
  const [codeText, setCodeText] = useState(initialCode);
  const [name, setName] = useState('');
  const [phase, setPhase] = useState<Phase>('form');
  const [pid, setPid] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const ownerSignedIn = !!a.user && a.user.provider !== 'anonymous';

  // 승인되면 자기 칸 화면으로, 요청이 지워졌는데 배정이 없으면 거절
  useEffect(() => {
    if (phase !== 'waiting' || !pid || !a.user) return;
    const uid = a.user.uid;
    const off: (() => void)[] = [];
    let alive = true;
    let hasReq = true;
    let member = false;
    void fb().then(async ({ db }) => {
      const { ref, onValue } = await import('firebase/database');
      if (!alive) return;
      off.push(
        onValue(ref(db, `projects/${pid}/membership/${uid}`), (s) => {
          member = s.exists();
          if (member) go(hrefOf('slot', pid));
        }),
      );
      off.push(
        onValue(ref(db, `projects/${pid}/joinRequests/${uid}`), (s) => {
          hasReq = s.exists();
          if (!hasReq && !member) window.setTimeout(() => !hasReq && !member && alive && setPhase('rejected'), 1500);
        }),
      );
    });
    return () => {
      alive = false;
      off.forEach((f) => f());
    };
  }, [phase, pid, a.user]);

  const submit = async () => {
    setErr(null);
    const code = extractCode(codeText);
    if (!code) return setErr('초대 링크 또는 코드를 확인해 주세요.');
    if (!name.trim()) return setErr('이름을 입력해 주세요.');
    setPhase('sending');
    try {
      const { db, auth } = await fb();
      const { signInAnonymously } = await import('firebase/auth');
      const { ref, get, update } = await import('firebase/database');
      const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
      const inv = (await get(ref(db, `invitations/${code}`))).val() as { pid: string; expiresAt: number } | null;
      if (!inv) throw new Error('INVITE_GONE');
      if (inv.expiresAt <= Date.now()) throw new Error('INVITE_EXPIRED');
      setPid(inv.pid);
      // 이미 배정된 경우(같은 브라우저로 다시 들어옴)
      const mem = await get(ref(db, `projects/${inv.pid}/membership/${user.uid}`)).catch(() => null);
      if (mem?.exists()) return go(hrefOf('slot', inv.pid));
      const req = await get(ref(db, `projects/${inv.pid}/joinRequests/${user.uid}`)).catch(() => null);
      if (!req?.exists()) await update(ref(db), joinUpdate(inv.pid, user.uid, name, code));
      setPhase('waiting');
    } catch (e) {
      const m = e instanceof Error ? e.message : '';
      setErr(
        m === 'INVITE_GONE'
          ? '초대 링크가 없거나 폐기되었습니다. 대표 교사에게 새 링크를 받아 주세요.'
          : m === 'INVITE_EXPIRED'
            ? '초대 링크가 만료되었습니다. 대표 교사에게 새 링크를 받아 주세요.'
            : authErrorMessage(e),
      );
      setPhase('form');
    }
  };

  return (
    <div className="page" style={{ maxWidth: 640 }}>
      <div className="page-head">
        <div>
          <h1>공동 평가 참여</h1>
          <p className="lead">대표 교사에게 받은 초대 링크와 이름으로 참여합니다. 계정이나 비밀번호는 필요 없습니다.</p>
        </div>
      </div>
      {ownerSignedIn ? (
        <div className="notice warn">
          지금 이 브라우저는 {a.user!.provider === 'google.com' ? '관리자' : '대표 교사'} 계정으로 로그인되어 있습니다. 참여 교사로 들어가려면 다른 브라우저나 시크릿 창에서 초대 링크를 여세요.
        </div>
      ) : phase === 'waiting' ? (
        <section className="card accent" aria-live="polite">
          <h2>승인을 기다리는 중</h2>
          <p>참여 요청을 보냈습니다. 대표 교사가 승인하면 자동으로 입력 화면으로 넘어갑니다. 이 창을 열어 두세요.</p>
          <p className="small muted">나중에 다시 오려면 같은 브라우저에서 ‘나의 평가’를 열면 됩니다.</p>
        </section>
      ) : phase === 'rejected' ? (
        <section className="card">
          <h2>참여 요청이 처리되지 않았습니다</h2>
          <p>대표 교사가 요청을 거절했거나 취소되었습니다. 대표 교사에게 확인해 주세요.</p>
          <button className="btn" onClick={() => setPhase('form')}>
            다시 요청하기
          </button>
        </section>
      ) : (
        <form
          className="card accent"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <label className="f">
            초대 링크 또는 코드
            <input className="inp" value={codeText} onChange={(e) => setCodeText(e.target.value)} autoComplete="off" placeholder="대표 교사에게 받은 링크를 붙여 넣으세요" />
          </label>
          <label className="f">
            이름(대표 교사가 알아볼 수 있게)
            <input className="inp" value={name} maxLength={20} onChange={(e) => setName(e.target.value)} placeholder="예: 김화학" />
          </label>
          {err && <div className="notice err small">{err}</div>}
          <div className="row">
            <button className="btn primary" type="submit" disabled={phase === 'sending'}>
              {phase === 'sending' ? '요청 보내는 중…' : '참여 요청 보내기'}
            </button>
          </div>
          <p className="small muted">
            이 브라우저에 익명 로그인 정보가 남아, 같은 브라우저로 다시 들어오면 이어서 입력할 수 있습니다. 다른 기기에서 들어오면 대표 교사가 다시 연결해 주어야 합니다.
          </p>
        </form>
      )}
    </div>
  );
}

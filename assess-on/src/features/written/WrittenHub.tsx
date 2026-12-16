import { useEffect, useState } from 'react';
import { authErrorMessage, canOwn, useAuth } from '../../app/auth';
import { go, hrefOf } from '../../app/route';
import { fb } from '../../lib/fb';
import type { DbMeta } from './cloud';
import { STATUS_LABEL, createUpdates, infoTitle } from './cloud';
import { initialState } from './state';

export interface ProjectRow {
  pid: string;
  role: 'owner' | 'guest';
  meta: DbMeta | null;
  /** 읽지 못함(삭제·연결 해제·마감 후 참여 교사) */
  gone: boolean;
}

/** 내 목록(userProjects) + 각 평가의 메타 */
export function useMyProjects(uid: string | null) {
  const [rows, setRows] = useState<ProjectRow[] | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!uid) return;
    let alive = true;
    void (async () => {
      const { db } = await fb();
      const { ref, get } = await import('firebase/database');
      try {
        const idx = ((await get(ref(db, `userProjects/${uid}`))).val() ?? {}) as Record<string, 'owner' | 'guest'>;
        const out = await Promise.all(
          Object.entries(idx).map(async ([pid, role]) => {
            try {
              const m = (await get(ref(db, `projects/${pid}/meta`))).val() as DbMeta | null;
              return { pid, role, meta: m, gone: !m };
            } catch {
              return { pid, role, meta: null, gone: true };
            }
          }),
        );
        out.sort((a, b) => (b.meta?.updatedAt ?? 0) - (a.meta?.updatedAt ?? 0));
        if (alive) setRows(out);
      } catch {
        if (alive) setRows([]);
      }
    })();
    return () => {
      alive = false;
    };
  }, [uid, tick]);
  return { rows: uid ? rows : [], reload: () => setTick((t) => t + 1) };
}

function newPid(): string {
  const b = crypto.getRandomValues(new Uint8Array(12));
  return 'p' + Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}

/** 지필평가 첫 화면: 공동 평가(로그인) 또는 저장 없이 계산 */
export function WrittenHub() {
  const a = useAuth();
  const owner = canOwn(a);
  const { rows } = useMyProjects(owner ? a.user!.uid : null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const mine = (rows ?? []).filter((r) => r.role === 'owner' && r.meta && r.meta.status !== 'closed');

  const create = async () => {
    if (!a.user) return;
    setBusy(true);
    setErr(null);
    try {
      const { db, auth } = await fb();
      const { ref, update } = await import('firebase/database');
      const pid = newPid();
      const info = { ...initialState().info, year: String(new Date().getFullYear()), teacherCount: 2 };
      const [first, second] = createUpdates(pid, a.user.uid, info);
      try {
        await update(ref(db), first);
      } catch {
        // 이메일 인증 직후에는 DB 연결이 인증 전 토큰을 아직 쓰고 있을 수 있다: 토큰을 새로 받아 한 번 더
        await auth.currentUser?.getIdToken(true);
        await new Promise((r) => setTimeout(r, 800));
        await update(ref(db), first);
      }
      await update(ref(db), second);
      go(hrefOf('written', pid));
    } catch (e) {
      setErr(authErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>지필평가 추정분할점수</h1>
          <p className="lead">교과협의회 교사가 함께 입력하는 공동 평가, 또는 저장 없이 혼자 계산하기 중에서 고릅니다.</p>
        </div>
      </div>
      <div className="grid2">
        <section className="card accent">
          <h2>공동 평가(대표 교사)</h2>
          <p className="small muted">
            대표 교사가 문항정보표를 올리고 성취수준을 타겟팅하면, 초대받은 교사가 각자 예상 정답률을 입력합니다. 모두 제출하면 산출하고, 최종 마감 때 결과만 남기고 원자료를 지웁니다.
          </p>
          {!a.ready ? (
            <p className="muted small">로그인 상태 확인 중…</p>
          ) : owner ? (
            <>
              <div className="row">
                <button className="btn primary" disabled={busy} onClick={() => void create()}>
                  {busy ? '만드는 중…' : '새 공동 평가 만들기'}
                </button>
                <a className="btn" href="#/mine">
                  나의 평가 전체
                </a>
              </div>
              {err && <div className="notice err small">{err}</div>}
              {mine.length > 0 && (
                <ul className="small">
                  {mine.slice(0, 5).map((r) => (
                    <li key={r.pid}>
                      <a href={hrefOf('written', r.pid)}>{infoTitle(r.meta!.info) || '제목 없는 평가'}</a>{' '}
                      <span className={`chip ${STATUS_LABEL[r.meta!.status].cls}`}>{STATUS_LABEL[r.meta!.status].label}</span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <>
              <div className="notice info small">
                {a.user?.provider === 'password' && !a.user.emailVerified
                  ? '이메일 인증을 마치면 공동 평가를 만들 수 있습니다.'
                  : a.profile?.blocked
                    ? '이 계정은 사용이 제한되었습니다.'
                    : '대표 교사는 이메일·비밀번호로 로그인합니다(이메일 인증 필요). 등록된 관리자는 Google 로그인으로도 만들 수 있습니다. 참여 교사는 로그인 없이 초대 링크로 들어옵니다.'}
              </div>
              <div className="row">
                <a className="btn primary" href="#/account">
                  대표 교사 로그인·가입
                </a>
                <a className="btn" href="#/join">
                  초대 링크로 참여
                </a>
              </div>
            </>
          )}
        </section>
        <section className="card">
          <h2>저장 없이 계산</h2>
          <p className="small muted">로그인 없이 이 브라우저에서만 계산합니다. 대표 교사가 모든 교사의 정답률을 대신 입력하고, 결과는 엑셀·PDF로 받습니다. 탭을 닫으면 사라집니다.</p>
          <div className="row">
            <a className="btn" href={hrefOf('written', 'local')}>
              저장 없이 시작
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}

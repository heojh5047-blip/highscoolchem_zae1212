import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { authErrorMessage } from '../../app/auth';
import { addPending, setSaveState } from '../../app/saveState';
import { fb } from '../../lib/fb';
import type { ProjectSnap } from './cloud';
import { EMPTY_SNAP, diffUpdate, toState } from './cloud';
import type { CloudCtx } from './context';
import { WrittenContext } from './context';
import type { Action, WrittenState } from './state';
import { reducer } from './state';

const KEYS = ['meta', 'working', 'slots', 'membership', 'joinRequests', 'invite', 'result'] as const;

/** 서버의 경로별 실시간 값 구독 + 저장 상태 표시 */
export function useProjectSnap(pid: string, keys: readonly (keyof ProjectSnap)[] = KEYS) {
  const [snap, setSnap] = useState<ProjectSnap>(EMPTY_SNAP);
  const ref = useRef<ProjectSnap>(EMPTY_SNAP);
  const [loaded, setLoaded] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const keyStr = keys.join(',');

  useEffect(() => {
    const ks = keyStr.split(',') as (keyof ProjectSnap)[];
    const off: (() => void)[] = [];
    let alive = true;
    const seen = new Set<string>();
    void fb().then(async ({ db }) => {
      const { ref: dbRef, onValue } = await import('firebase/database');
      if (!alive) return;
      off.push(onValue(dbRef(db, '.info/connected'), (s) => setSaveState({ online: s.val() === true })));
      for (const k of ks)
        off.push(
          onValue(
            dbRef(db, `projects/${pid}/${k}`),
            (s) => {
              ref.current = { ...ref.current, [k]: s.val() };
              setSnap(ref.current);
              if (!seen.has(k)) {
                seen.add(k);
                setLoaded(seen.size);
              }
            },
            () => setLoadError('이 평가를 볼 권한이 없거나 삭제된 평가입니다.'),
          ),
        );
    });
    return () => {
      alive = false;
      off.forEach((f) => f());
    };
  }, [pid, keyStr]);

  return { snap, snapRef: ref, ready: loaded >= keys.length, loadError };
}

type Db = Awaited<ReturnType<typeof fb>>['db'];
type DbMod = typeof import('firebase/database');
let loaded: { db: Db; m: DbMod } | null = null;
async function dbMod() {
  if (!loaded) {
    const [{ db }, m] = await Promise.all([fb(), import('firebase/database')]);
    loaded = { db, m };
  }
  return loaded;
}

/**
 * 서버 쓰기 공통: 저장 중 표시, 오류 문구.
 * 모듈이 이미 있으면 update를 동기적으로 시작한다. 그래야 로컬 반영(onValue)이 바로 일어나
 * 이어지는 빠른 입력이 최신 값을 기준으로 계산된다.
 */
export function useRunner() {
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    void dbMod();
  }, []);
  const run = useCallback(async (u: Record<string, unknown>) => {
    if (Object.keys(u).length === 0) return true;
    addPending(1);
    try {
      const { db, m } = loaded ?? (await dbMod());
      await m.update(m.ref(db), u);
      setError(null);
      setSaveState({ error: null });
      return true;
    } catch (e) {
      const msg = authErrorMessage(e);
      setError(msg);
      setSaveState({ error: msg });
      return false;
    } finally {
      addPending(-1);
    }
  }, []);
  const clearError = useCallback(() => {
    setError(null);
    setSaveState({ error: null });
  }, []);
  return { run, error, clearError };
}

/** 공동 평가(대표 교사): 기존 리듀서로 다음 상태를 만들고, 바뀐 부분만 서버에 기록한다. */
export function CloudWrittenProvider({ pid, uid, children }: { pid: string; uid: string; children: ReactNode }) {
  const { snap, snapRef, ready, loadError } = useProjectSnap(pid);
  const [flash, setFlash] = useState<string | null>(null);
  const flashRef = useRef<string | null>(null);
  const { run, error, clearError } = useRunner();

  useEffect(() => {
    setSaveState({ mode: 'cloud', pending: 0, error: null });
    return () => setSaveState({ mode: 'local', pending: 0, error: null, online: true });
  }, []);

  const s: WrittenState = useMemo(() => ({ ...toState(snap), flash }), [snap, flash]);

  const dispatch = useCallback(
    (a: Action) => {
      if (a.t === 'dismissFlash') {
        flashRef.current = null;
        setFlash(null);
        return;
      }
      if (a.t === 'reset') return;
      const cur: WrittenState = { ...toState(snapRef.current), flash: flashRef.current };
      const next = reducer(cur, a);
      if (next.flash !== cur.flash) {
        flashRef.current = next.flash;
        setFlash(next.flash);
      }
      void run(diffUpdate(cur, next, snapRef.current, pid, uid));
    },
    [pid, uid, run, snapRef],
  );

  const cloud: CloudCtx | null = useMemo(
    () => (snap.meta ? { pid, uid, snap, status: snap.meta.status, run, error, clearError } : null),
    [pid, uid, snap, run, error, clearError],
  );

  if (loadError) return <div className="notice err">{loadError}</div>;
  if (!ready) return <p className="muted">평가를 불러오는 중…</p>;
  if (!snap.meta || !cloud) return <div className="notice err">평가를 찾을 수 없습니다. 삭제되었을 수 있습니다.</div>;
  if (snap.meta.ownerUid !== uid) return <div className="notice err">이 평가의 대표 교사만 열 수 있습니다.</div>;
  return <WrittenContext.Provider value={{ s, dispatch, cloud }}>{children}</WrittenContext.Provider>;
}

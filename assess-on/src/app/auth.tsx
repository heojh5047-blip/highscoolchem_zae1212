import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { fb } from '../lib/fb';

export type Provider = 'password' | 'anonymous' | 'google.com' | 'other';
export interface AuthUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  provider: Provider;
}
export interface Profile {
  name: string;
  school?: string;
  blocked?: boolean;
}

interface AuthState {
  ready: boolean;
  user: AuthUser | null;
  profile: Profile | null;
  /** Google 로그인 + admins/{uid} 확인(최종 판단은 Security Rules) */
  isAdmin: boolean;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AuthState>({ ready: false, user: null, profile: null, isAdmin: false, refresh: async () => {} });

function providerOf(u: { isAnonymous: boolean; providerData: { providerId: string }[] }): Provider {
  if (u.isAnonymous) return 'anonymous';
  const id = u.providerData[0]?.providerId;
  return id === 'password' || id === 'google.com' ? id : 'other';
}

/** 로그인 상태는 Firebase를 쓰는 화면에 들어올 때나, 이전 세션이 있을 때 불러온다. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let off = () => {};
    let alive = true;
    void fb().then(async ({ auth }) => {
      const { onIdTokenChanged } = await import('firebase/auth');
      if (!alive) return;
      off = onIdTokenChanged(auth, (u) => {
        setUser(u ? { uid: u.uid, email: u.email, emailVerified: u.emailVerified, provider: providerOf(u) } : null);
        setReady(true);
      });
    });
    return () => {
      alive = false;
      off();
    };
  }, []);

  // 프로필·관리자 여부(본인 경로만 읽음)
  // 로그인 사용자가 바뀌면 이전 프로필·관리자 값을 버린다(렌더 중 조정)
  const [seenUid, setSeenUid] = useState<string | null>(null);
  const curUid = user?.uid ?? null;
  if (seenUid !== curUid) {
    setSeenUid(curUid);
    setProfile(null);
    setIsAdmin(false);
  }

  useEffect(() => {
    if (!user || user.provider === 'anonymous') return;
    let off: (() => void)[] = [];
    let alive = true;
    void fb().then(async ({ db }) => {
      const { ref, onValue } = await import('firebase/database');
      if (!alive) return;
      off.push(
        onValue(
          ref(db, `users/${user.uid}`),
          (s) => setProfile(s.exists() ? (s.val() as Profile) : null),
          () => setProfile(null),
        ),
      );
      if (user.provider === 'google.com')
        off.push(
          onValue(
            ref(db, `admins/${user.uid}`),
            (s) => setIsAdmin(s.val() === true),
            () => setIsAdmin(false),
          ),
        );
    });
    return () => {
      alive = false;
      off.forEach((f) => f());
      off = [];
    };
  }, [user, tick]);

  const refresh = useCallback(async () => {
    const { auth } = await fb();
    if (auth.currentUser) {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true); // email_verified 등 토큰 값 갱신
      const u = auth.currentUser;
      setUser({ uid: u.uid, email: u.email, emailVerified: u.emailVerified, provider: providerOf(u) });
    }
    setTick((t) => t + 1);
  }, []);

  const value = useMemo(() => ({ ready, user, profile, isAdmin, refresh }), [ready, user, profile, isAdmin, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthState {
  return useContext(Ctx);
}

/** 대표 교사로 프로젝트를 만들 수 있는 상태인지 */
export function canOwn(a: AuthState): boolean {
  if (!a.user || a.profile?.blocked === true) return false;
  // 이메일 인증한 대표 교사, 또는 등록된 관리자(대표 교사 기능도 사용)
  return (a.user.provider === 'password' && a.user.emailVerified) || a.isAdmin;
}

export function roleLabel(a: AuthState): string {
  if (!a.user) return '로그인 안 함';
  if (a.isAdmin) return '관리자·대표 교사';
  if (a.user.provider === 'anonymous') return '참여 교사';
  if (a.user.provider === 'password') return a.user.emailVerified ? '대표 교사' : '대표 교사(이메일 인증 전)';
  return '로그인됨';
}

/** Firebase 오류 코드를 교사가 이해할 수 있는 문장으로 */
export function authErrorMessage(e: unknown): string {
  const code = (e as { code?: string })?.code ?? '';
  const map: Record<string, string> = {
    'auth/invalid-email': '이메일 형식이 올바르지 않습니다.',
    'auth/email-already-in-use': '이미 가입된 이메일입니다. 로그인하거나 비밀번호를 재설정해 주세요.',
    'auth/weak-password': '비밀번호는 8자 이상으로 정해 주세요.',
    'auth/invalid-credential': '이메일 또는 비밀번호가 맞지 않습니다.',
    'auth/wrong-password': '이메일 또는 비밀번호가 맞지 않습니다.',
    'auth/user-not-found': '이메일 또는 비밀번호가 맞지 않습니다.',
    'auth/too-many-requests': '시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.',
    'auth/network-request-failed': '네트워크에 연결할 수 없습니다.',
    'auth/popup-closed-by-user': '로그인 창이 닫혔습니다.',
    'auth/operation-not-allowed': '이 로그인 방식이 아직 켜져 있지 않습니다. 운영자에게 문의해 주세요.',
    PERMISSION_DENIED: '권한이 없습니다.',
    name: '이름을 입력해 주세요.',
  };
  if (map[code]) return map[code];
  const msg = e instanceof Error ? e.message : String(e);
  if (/permission[_ ]denied/i.test(msg)) return '권한이 없거나 이미 바뀐 상태입니다. 화면을 새로 불러온 뒤 다시 시도해 주세요.';
  return '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.';
}

import { useState } from 'react';
import { AccountPage } from '../features/account/AccountPage';
import { AdminPage } from '../features/cloud/AdminPage';
import { JoinPage } from '../features/cloud/JoinPage';
import { MinePage } from '../features/cloud/MinePage';
import { SlotPage } from '../features/cloud/SlotPage';
import { CurriculumPage } from '../features/curriculum/CurriculumPage';
import { GuidePage } from '../features/guide/GuidePage';
import { HomePage } from '../features/home/HomePage';
import { SemesterPage } from '../features/semester/SemesterPage';
import { CloudWrittenProvider } from '../features/written/CloudProvider';
import { WrittenProvider, useWritten } from '../features/written/context';
import { isDirty, projectTitle } from '../features/written/state';
import { WrittenHub } from '../features/written/WrittenHub';
import { WrittenPage } from '../features/written/WrittenPage';
import { AuthProvider, roleLabel, useAuth } from './auth';
import { Logo, NavIcon, type NavIcons } from './icons';
import type { Route, RouteName } from './route';
import { hrefOf, useRoute } from './route';
import { saveLabel, useSaveState } from './saveState';

const NAV: { r: RouteName; label: string; icon: keyof typeof NavIcons }[] = [
  { r: 'home', label: '홈', icon: 'home' },
  { r: 'written', label: '지필평가', icon: 'written' },
  { r: 'semester', label: '학기말 계산', icon: 'semester' },
  { r: 'join', label: '공동 평가 참여', icon: 'join' },
  { r: 'curriculum', label: '성취기준 찾기', icon: 'curriculum' },
  { r: 'mine', label: '나의 평가', icon: 'mine' },
  { r: 'guide', label: '이용 안내', icon: 'guide' },
];

function CloudWritten({ pid }: { pid: string }) {
  const a = useAuth();
  if (!a.ready) return <p className="muted">로그인 상태 확인 중…</p>;
  if (!a.user || a.user.provider === 'anonymous')
    return (
      <div className="page" style={{ maxWidth: 640 }}>
        <h1>공동 평가</h1>
        <div className="notice info">이 평가는 대표 교사 로그인 후 열 수 있습니다. 참여 교사는 ‘나의 평가’ 또는 초대 링크로 들어오세요.</div>
        <div className="row">
          <a className="btn primary" href="#/account">
            로그인
          </a>
          {a.user && (
            <a className="btn" href={hrefOf('slot', pid)}>
              참여 교사 입력 화면
            </a>
          )}
        </div>
      </div>
    );
  return (
    <CloudWrittenProvider key={pid} pid={pid} uid={a.user.uid}>
      <WrittenPage />
    </CloudWrittenProvider>
  );
}

function Page({ route }: { route: Route }) {
  const p0 = route.params[0];
  switch (route.name) {
    case 'home':
      return <HomePage />;
    case 'written':
      if (!p0) return <WrittenHub />;
      // 저장 없이 계산: 화면을 옮겨 다녀도 상태가 최상위 Provider에 남는다
      if (p0 === 'local') return <WrittenPage />;
      return <CloudWritten pid={p0} />;
    case 'semester':
      return <SemesterPage />;
    case 'curriculum':
      return <CurriculumPage />;
    case 'guide':
      return <GuidePage />;
    case 'join':
      return <JoinPage key={route.query.code ?? ''} initialCode={route.query.code ?? ''} />;
    case 'slot':
      return p0 ? <SlotPage key={p0} pid={p0} /> : <MinePage />;
    case 'mine':
      return <MinePage />;
    case 'account':
      return <AccountPage />;
    case 'admin':
      return <AdminPage />;
  }
}

function Shell() {
  const route = useRoute();
  const [menu, setMenu] = useState(false);
  const { s } = useWritten();
  const a = useAuth();
  const save = saveLabel(useSaveState());
  const local = route.name === 'written' && route.params[0] === 'local';
  const ctx = local && isDirty(s) ? projectTitle(s.info) : route.name === 'semester' ? '학기말 계산' : '';
  const nav = a.isAdmin ? [...NAV, { r: 'admin' as const, label: '관리자', icon: 'guide' as const }] : NAV;
  return (
    <>
      <a href="#main" className="sr-only">
        본문 바로가기
      </a>
      <header className="topbar">
        <button className="menu-toggle" aria-expanded={menu} aria-controls="side-nav" onClick={() => setMenu((m) => !m)}>
          메뉴
        </button>
        <a className="brand" href="#/" aria-label="ASSESS-ON 홈">
          <Logo />
          <span>
            ASSESS<span className="dot">·</span>ON
          </span>
        </a>
        {ctx && <span className="ctx">{ctx}</span>}
        <div className="right">
          <span className={`save${save.warn ? ' warn' : ''}`} role="status">
            {save.text}
          </span>
          {a.ready && !a.isAdmin && (
            <a className="who admin-link" href="#/admin" title="등록된 Google 계정으로 관리자 로그인">
              관리자 로그인
            </a>
          )}
          <a className="who" href="#/account" title="계정">
            {a.ready ? (a.user ? `${a.profile?.name ? `${a.profile.name} · ` : ''}${roleLabel(a)}` : '로그인') : '…'}
          </a>
        </div>
      </header>
      <div className="layout">
        <nav id="side-nav" className={`side${menu ? ' open' : ''}`} aria-label="주 메뉴">
          {nav.map((n) => (
            <a key={n.r} href={hrefOf(n.r)} aria-current={route.name === n.r ? 'page' : undefined} onClick={() => setMenu(false)}>
              <NavIcon name={n.icon} />
              {n.label}
            </a>
          ))}
          <div className="tip">성취수준 판단은 교사가 합니다. 이 도구는 자동 판정을 하지 않습니다.</div>
        </nav>
        <main id="main" className="main" tabIndex={-1}>
          <Page route={route} />
          <footer className="site-footer no-print">개발: 허재형(여수고등학교)</footer>
        </main>
      </div>
    </>
  );
}

export function App() {
  return (
    <AuthProvider>
      <WrittenProvider>
        <Shell />
      </WrittenProvider>
    </AuthProvider>
  );
}

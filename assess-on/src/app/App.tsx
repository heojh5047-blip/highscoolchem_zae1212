import { useState } from 'react';
import { CurriculumPage } from '../features/curriculum/CurriculumPage';
import { GuidePage } from '../features/guide/GuidePage';
import { HomePage } from '../features/home/HomePage';
import { PendingPage } from '../features/pending/PendingPage';
import { SemesterPage } from '../features/semester/SemesterPage';
import { WrittenProvider, useWritten } from '../features/written/context';
import { isDirty, projectTitle } from '../features/written/state';
import { WrittenPage } from '../features/written/WrittenPage';
import { Logo, NavIcon, type NavIcons } from './icons';
import type { RouteName } from './route';
import { hrefOf, useRoute } from './route';

const NAV: { r: RouteName; label: string; icon: keyof typeof NavIcons }[] = [
  { r: 'home', label: '홈', icon: 'home' },
  { r: 'written', label: '지필평가', icon: 'written' },
  { r: 'semester', label: '학기말 계산', icon: 'semester' },
  { r: 'join', label: '공동 평가 참여', icon: 'join' },
  { r: 'curriculum', label: '성취기준 찾기', icon: 'curriculum' },
  { r: 'mine', label: '나의 평가', icon: 'mine' },
  { r: 'guide', label: '이용 안내', icon: 'guide' },
];

function Shell() {
  const route = useRoute();
  const [menu, setMenu] = useState(false);
  const { s } = useWritten();
  const ctx = route === 'written' && isDirty(s) ? projectTitle(s.info) : route === 'semester' ? '학기말 계산' : '';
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
          <span className="save" title="3단계 버전은 서버에 저장하지 않습니다">
            저장: 이 브라우저에서만(서버 저장 없음)
          </span>
        </div>
      </header>
      <div className="layout">
        <nav id="side-nav" className={`side${menu ? ' open' : ''}`} aria-label="주 메뉴">
          {NAV.map((n) => (
            <a key={n.r} href={hrefOf(n.r)} aria-current={route === n.r ? 'page' : undefined} onClick={() => setMenu(false)}>
              <NavIcon name={n.icon} />
              {n.label}
            </a>
          ))}
          <div className="tip">성취수준 판단은 교사가 합니다. 이 도구는 자동 판정을 하지 않습니다.</div>
        </nav>
        <main id="main" className="main" tabIndex={-1}>
          {route === 'home' && <HomePage />}
          {/* 지필 화면은 숨겨도 상태가 Provider에 남는다 */}
          {route === 'written' && <WrittenPage />}
          {route === 'semester' && <SemesterPage />}
          {route === 'curriculum' && <CurriculumPage />}
          {route === 'guide' && <GuidePage />}
          {route === 'join' && (
            <PendingPage
              title="공동 평가 참여"
              lead="대표 교사에게 받은 참여 코드와 이름으로 공동 평가에 들어갑니다."
              items={['참여 코드 + 이름으로 익명 참여(로그인 계정 불필요)', '대표 교사가 타겟팅을 확정하면 정답률 입력이 실시간으로 열림', '자기 칸 제출·제출 취소']}
            />
          )}
          {route === 'mine' && (
            <PendingPage
              title="나의 평가"
              lead="대표 교사 계정으로 만든 평가 목록과 진행 상태를 봅니다."
              items={['이메일·비밀번호 로그인(이메일 인증)', '평가별 진행 상태(작성·타겟팅·입력·검토·마감)', '최종 마감 결과 보관(원자료는 마감 때 삭제)']}
            />
          )}
        </main>
      </div>
    </>
  );
}

export function App() {
  return (
    <WrittenProvider>
      <Shell />
    </WrittenProvider>
  );
}

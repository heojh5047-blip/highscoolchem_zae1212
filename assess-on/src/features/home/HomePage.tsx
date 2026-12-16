import { useNotices } from '../cloud/notices';
import { useWritten } from '../written/context';
import { isDirty, projectTitle } from '../written/state';

export function HomePage() {
  const { s } = useWritten();
  const notices = useNotices(5);
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>성취평가제 추정분할점수 산출 지원</h1>
          <p className="lead">교사가 판단한 성취수준과 예상 정답률로 추정분할점수를 계산합니다. 성취수준을 자동으로 판정하지 않습니다.</p>
        </div>
      </div>
      <div className="grid2">
        <section className="card accent">
          <h2>지필평가</h2>
          <p className="small muted">나이스 문항정보표 → 공통 성취수준 타겟팅 → 교사별 예상 정답률 → 추정분할점수(평균)</p>
          {isDirty(s) ? <p className="small">진행 중: {projectTitle(s.info) || '새 평가'}</p> : null}
          <div className="row">
            <a className="btn primary" href="#/written">
              시작하기
            </a>
            {isDirty(s) && (
              <a className="btn" href="#/written/local">
                저장 없이 계산 이어서 하기
              </a>
            )}
          </div>
        </section>
        <section className="card accent-teal">
          <h2>학기말 계산</h2>
          <p className="small muted">지필 분할점수와 수행평가 예상 통과율을 반영 비율로 합산합니다. 로그인 없이 사용하고 저장하지 않습니다.</p>
          <div className="row">
            <a className="btn teal" href="#/semester">
              계산하기
            </a>
          </div>
        </section>
      </div>
      <div className="grid2">
        <section className="card">
          <h2>성취기준 찾기</h2>
          <p className="small muted">2022 개정 교육과정 성취기준 코드로 공식 성취수준 원문을 봅니다.</p>
          <div>
            <a className="btn" href="#/curriculum">
              찾아보기
            </a>
          </div>
        </section>
        <section className="card">
          <h2>공지</h2>
          {notices === null ? (
            <p className="muted small">불러오는 중…</p>
          ) : notices.length === 0 ? (
            <p className="muted">등록된 공지가 없습니다.</p>
          ) : (
            notices.map((n) => (
              <details key={n.id}>
                <summary>
                  <strong>{n.title}</strong> <span className="small muted">{new Date(n.createdAt).toLocaleDateString('ko-KR')}</span>
                </summary>
                <p className="small" style={{ whiteSpace: 'pre-wrap' }}>
                  {n.body}
                </p>
              </details>
            ))
          )}
        </section>
      </div>
      <div className="notice info small">
        지금 버전은 개발 3단계입니다. 모든 작업은 이 브라우저 안에서만 이루어지고 서버에 저장되지 않습니다. 로그인, 교사 초대·공동 입력, 최종 마감은 다음 단계에서 연결됩니다.
      </div>
    </div>
  );
}

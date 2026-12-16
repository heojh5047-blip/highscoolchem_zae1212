import { IssueList, issueAt } from '../../app/IssueList';
import { hasErrors } from '../../domain/types';
import { useWritten } from './context';
import type { BasicInfo } from './state';
import { MAX_TEACHERS, preUploadIssues } from './state';

export function InfoStep({ next }: { next: () => void }) {
  const { s, dispatch, cloud } = useWritten();
  // 공동 평가: 타겟팅 확정 뒤에는 인원을 바꿀 수 없다(서버 규칙과 같음). 평가단계는 정답률 입력 화면에서도 바꿀 수 있다.
  const fixed = !!cloud && s.targetingConfirmed;
  const issues = preUploadIssues(s.info);
  const set = (patch: Partial<BasicInfo>) => dispatch({ t: 'info', patch });
  const bad = (k: string) => (issueAt(issues, k) ? true : undefined);
  return (
    <section className="card accent" aria-labelledby="info-h">
      <h2 id="info-h">기본 정보</h2>
      <p className="muted small">과목·학년은 비워 두면 문항정보표에서 채웁니다. 문항 목록을 확정하기 전까지만 입력하면 됩니다.</p>
      <div className="form-grid">
        <label className="f">
          학년도
          <input className="inp" inputMode="numeric" value={s.info.year} aria-invalid={bad('year')} onChange={(e) => set({ year: e.target.value })} />
        </label>
        <label className="f">
          학기
          <select className="inp" value={s.info.semester} onChange={(e) => set({ semester: e.target.value })}>
            <option value="1">1학기</option>
            <option value="2">2학기</option>
          </select>
        </label>
        <label className="f">
          학년
          <select className="inp" value={s.info.grade} onChange={(e) => set({ grade: e.target.value })}>
            <option value="">선택</option>
            <option value="1">1학년</option>
            <option value="2">2학년</option>
            <option value="3">3학년</option>
          </select>
        </label>
        <label className="f">
          과목
          <input className="inp" value={s.info.subject} aria-invalid={bad('subject')} placeholder="예: 통합과학1" onChange={(e) => set({ subject: e.target.value })} />
        </label>
        <label className="f">
          고사 차수
          <select className="inp" value={s.info.examRound} onChange={(e) => set({ examRound: e.target.value })}>
            <option value="1">1회 지필</option>
            <option value="2">2회 지필</option>
            <option value="3">3회 지필</option>
          </select>
        </label>
        <label className="f">
          참여 교사 수(대표 교사 포함)
          <select
            className="inp"
            value={s.info.teacherCount}
            disabled={fixed}
            onChange={(e) => {
              const n = Number(e.target.value);
              const lost = cloud ? s.slots.slice(n).filter((x) => cloud.snap.slots?.[x.id]?.uid || x.status !== 'empty') : [];
              if (lost.length && !window.confirm(`${lost.map((x) => x.name).join(', ')} 칸이 삭제됩니다(입력값·참여 교사 연결 포함). 줄일까요?`)) return;
              set({ teacherCount: n });
            }}
          >
            {Array.from({ length: MAX_TEACHERS }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}명
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="row">
        <input type="checkbox" checked={s.info.includeE} onChange={(e) => set({ includeE: e.target.checked })} />
        <span>
          5단계(A~E, E/미도달 경계 포함)로 입력합니다.{' '}
          <span className="muted small">나이스 ‘평가단계’가 ‘5수준(A-E)+미도달’이면 체크(공통과목 최소 성취수준 보장), ‘5수준(A-E)’이면 비워 둡니다(4단계, A~D 입력). 문항정보표를 올리면 성취기준 코드로 자동 선택되며(<code>[10…]</code> 공통과목 → 5단계, 그 외 → 4단계), 정답률 입력 화면에서 바꿀 수 있습니다.</span>
        </span>
      </label>
      {fixed && <p className="small muted">타겟팅을 확정한 뒤라 참여 교사 수는 바꿀 수 없습니다. 바꾸려면 타겟팅 확정을 먼저 푸세요.</p>}
      <IssueList issues={issues} />
      <div className="row">
        <button className="btn primary" disabled={hasErrors(issues)} onClick={next}>
          다음: 문항정보표
        </button>
      </div>
    </section>
  );
}

import type { Issue } from '../domain/types';

/** 오류(진행 차단)와 경고(검토 안내)를 나누어 보여 준다. */
export function IssueList({ issues, title, max = 12 }: { issues: Issue[]; title?: string; max?: number }) {
  if (issues.length === 0) return null;
  const errors = issues.filter((i) => i.level === 'error');
  const warns = issues.filter((i) => i.level === 'warning');
  return (
    <div className="issues" role="status">
      {errors.length > 0 && (
        <div className="notice err">
          <strong>
            {title ?? '고쳐야 할 항목'} {errors.length}건
          </strong>
          <ul>
            {errors.slice(0, max).map((i, k) => (
              <li key={k}>{i.message}</li>
            ))}
            {errors.length > max && <li>외 {errors.length - max}건</li>}
          </ul>
        </div>
      )}
      {warns.length > 0 && (
        <div className="notice warn">
          <strong>검토 안내 {warns.length}건</strong> <span className="small">(진행은 가능합니다)</span>
          <ul>
            {warns.slice(0, max).map((i, k) => (
              <li key={k}>{i.message}</li>
            ))}
            {warns.length > max && <li>외 {warns.length - max}건</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

/** at 값으로 오류 위치를 찾는다(입력칸 강조용). */
export function issueAt(issues: Issue[], at: string): Issue | undefined {
  return issues.find((i) => i.at === at && i.level === 'error') ?? issues.find((i) => i.at === at);
}

/** 4단계(로그인·실시간 공유)에서 연결할 화면. 동작하는 척하지 않고 사실대로 알린다. */
export function PendingPage({ title, lead, items }: { title: string; lead: string; items: string[] }) {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          <p className="lead">{lead}</p>
        </div>
      </div>
      <div className="card">
        <span className="chip gray" style={{ alignSelf: 'flex-start' }}>
          준비 중 · 4단계에서 연결
        </span>
        <ul>
          {items.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="small muted">
          지금은 <a href="#/written">지필평가</a>를 이 브라우저에서 혼자 진행하거나, <a href="#/semester">학기말 계산</a>을 사용할 수 있습니다.
        </p>
      </div>
    </div>
  );
}

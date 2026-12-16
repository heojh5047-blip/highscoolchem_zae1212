import { useEffect, useMemo, useState } from 'react';
import type { CurriculumIndex } from '../../domain/curriculum';
import { extractCodes } from '../../domain/neis/codes';
import { StandardView } from './StandardPanel';
import { curriculum } from './store';

export function CurriculumPage() {
  const [q, setQ] = useState('');
  const [subject, setSubject] = useState('');
  const [index, setIndex] = useState<CurriculumIndex | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    curriculum.getIndex().then(setIndex, (e: unknown) => setErr(e instanceof Error ? e.message : String(e)));
  }, []);
  const codes = useMemo(() => extractCodes(q).slice(0, 10), [q]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>성취기준 찾기</h1>
          <p className="lead">2022 개정 교육과정 성취기준 코드로 공식 성취기준과 성취수준 원문을 봅니다. 자동 판정은 하지 않습니다.</p>
        </div>
      </div>
      <div className="card">
        <div className="form-grid">
          <label className="f" style={{ gridColumn: 'span 2' }}>
            성취기준 코드
            <input
              className="inp"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="예: [10통과1-01-01] 또는 [12화학02-03]"
              aria-describedby="code-hint"
            />
          </label>
          <label className="f">
            과목명(선택)
            <input className="inp" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="같은 코드를 쓰는 과목 구분용" />
          </label>
        </div>
        <p id="code-hint" className="muted small">
          대괄호를 포함해 입력하세요. 여러 개를 붙여 넣으면 10개까지 함께 보여 줍니다.
        </p>
      </div>
      {q.trim() !== '' && codes.length === 0 && <div className="notice warn">성취기준 코드 형식을 찾지 못했습니다. 예: [10통과1-01-01]</div>}
      <div className="grid2">
        {codes.map((c) => (
          <StandardView key={c} code={c} subject={subject.trim() || undefined} />
        ))}
      </div>
      <div className="card">
        <h2>실린 자료</h2>
        {err && <div className="notice err">색인을 불러오지 못했습니다: {err}</div>}
        {!index && !err && <p className="muted">불러오는 중…</p>}
        {index && (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>교과군</th>
                  <th>과목(성취기준 수)</th>
                  <th>싣지 않은 과목</th>
                </tr>
              </thead>
              <tbody>
                {index.groups.map((g) => (
                  <tr key={g.file}>
                    <td style={{ whiteSpace: 'nowrap' }}>{g.group}</td>
                    <td>{g.subjects.map((s) => `${s.name}(${s.count})`).join(', ')}</td>
                    <td className="muted">{g.excluded.map((e) => e.name).join(', ') || '없음'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="muted small">
          표에 없는 과목은 아직 검증된 공식 자료가 없어 싣지 않았습니다. 그 과목은 교사가 직접 판단해 타겟팅합니다.
        </p>
      </div>
    </div>
  );
}

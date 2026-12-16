import { Fragment, useEffect, useState } from 'react';
import type { CurriculumIndex, SubjectData } from '../../domain/curriculum';
import { extractCodes } from '../../domain/neis/codes';
import { StandardView } from './StandardPanel';
import { curriculum } from './store';

type Result =
  | { kind: 'codes'; codes: string[] }
  | { kind: 'subject'; subject: SubjectData; disclaimer: string }
  | { kind: 'choose'; names: { name: string; file: string; count: number }[] }
  | { kind: 'none'; message: string }
  | { kind: 'error'; message: string };

export function CurriculumPage() {
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [filter, setFilter] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [index, setIndex] = useState<CurriculumIndex | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    curriculum.getIndex().then(setIndex, (e: unknown) => setErr(e instanceof Error ? e.message : String(e)));
  }, []);

  const showSubject = async (name: string, file: string) => {
    const r = await curriculum.getSubject(name, file);
    setFilter('');
    setOpen(null);
    setResult(r ? { kind: 'subject', ...r } : { kind: 'none', message: `${name} 자료를 찾지 못했습니다.` });
  };

  const search = async (text = q) => {
    const t = text.trim();
    if (!t) {
      setResult({ kind: 'none', message: '과목명이나 성취기준 코드를 입력한 뒤 검색 단추를 눌러 주세요.' });
      document.getElementById('curr-q')?.focus();
      return;
    }
    setBusy(true);
    try {
      const codes = extractCodes(t).slice(0, 10);
      if (codes.length) {
        setResult({ kind: 'codes', codes });
        return;
      }
      const hits = await curriculum.findSubjects(t);
      if (hits.length === 1) await showSubject(hits[0]!.name, hits[0]!.file);
      else if (hits.length > 1) setResult({ kind: 'choose', names: hits });
      else setResult({ kind: 'none', message: `‘${t}’ 과목을 찾지 못했습니다. 아래 ‘실린 자료’ 표의 과목명으로 검색하거나 성취기준 코드를 입력해 주세요.` });
    } catch (e) {
      setResult({ kind: 'error', message: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
    }
  };

  const subjectNames = index ? index.groups.flatMap((g) => g.subjects.map((s) => s.name)) : [];
  const f = filter.trim();
  const shown =
    result?.kind === 'subject'
      ? result.subject.standards.filter((st) => !f || st.code.includes(f) || (st.text ?? '').includes(f) || (st.area ?? '').includes(f))
      : [];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>성취기준 찾기</h1>
          <p className="lead">2022 개정 교육과정의 공식 성취기준과 성취수준 원문을 봅니다. 자동 판정은 하지 않습니다.</p>
        </div>
      </div>
      <form
        className="card"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <label className="f" htmlFor="curr-q">
          과목명 또는 성취기준 코드
        </label>
        <div className="row search-row">
          <input
            id="curr-q"
            className="inp"
            list="subject-names"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="예: 통합과학1, 화학 또는 [12화학02-03]"
            aria-describedby="code-hint"
          />
          <button className="btn primary search-btn" type="submit" disabled={busy}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" />
              <path d="M16.5 16.5 21 21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            {busy ? '찾는 중…' : '검색'}
          </button>
        </div>
        <datalist id="subject-names">
          {subjectNames.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
        <p id="code-hint" className="muted small">
          과목명이나 코드를 입력하고 <b>검색</b> 단추를 누르세요. 과목명을 넣으면 그 과목의 성취기준 전체를, 코드(대괄호 포함)를 넣으면 해당 성취기준의 성취수준을 보여 줍니다. 코드는 10개까지 함께 붙여 넣을 수 있습니다.
        </p>
      </form>

      {result?.kind === 'none' && <div className="notice warn">{result.message}</div>}
      {result?.kind === 'error' && <div className="notice err">자료를 불러오지 못했습니다: {result.message}</div>}
      {result?.kind === 'choose' && (
        <div className="card">
          <h2>과목을 고르세요</h2>
          <div className="row">
            {result.names.map((n) => (
              <button key={n.name} className="btn small" onClick={() => void showSubject(n.name, n.file)}>
                {n.name} ({n.count})
              </button>
            ))}
          </div>
        </div>
      )}
      {result?.kind === 'codes' && (
        <div className="grid2">
          {result.codes.map((c) => (
            <StandardView key={c} code={c} />
          ))}
        </div>
      )}
      {result?.kind === 'subject' && (
        <section className="card">
          <div className="row">
            <h2>
              {result.subject.name} <span className="small muted">성취기준 {result.subject.standards.length}개</span>
            </h2>
            <input className="inp spacer" style={{ maxWidth: 260 }} value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="이 과목 안에서 낱말·코드 거르기" aria-label="과목 안에서 거르기" />
          </div>
          <p className="small muted">줄을 누르면 성취수준(A~E) 원문을 펼칩니다.</p>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>코드</th>
                  <th>영역</th>
                  <th>성취기준</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((st) => (
                  <Fragment key={st.code}>
                    <tr className="clickable" tabIndex={0} aria-expanded={open === st.code} onClick={() => setOpen(open === st.code ? null : st.code)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(open === st.code ? null : st.code))}>
                      <td className="mono" style={{ whiteSpace: 'nowrap' }}>
                        {st.code}
                      </td>
                      <td className="small" style={{ whiteSpace: 'nowrap' }}>
                        {st.area ?? ''}
                      </td>
                      <td>{st.text ?? <span className="muted small">원문에 수식이 있어 출처 문서를 확인해 주세요.</span>}</td>
                    </tr>
                    {open === st.code && (
                      <tr>
                        <td colSpan={3}>
                          <StandardView code={st.code} subject={result.subject.name} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          {shown.length === 0 && <p className="muted small">거르기 조건에 맞는 성취기준이 없습니다.</p>}
          <p className="small muted">{result.disclaimer}</p>
        </section>
      )}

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
                  <th>과목(성취기준 수) — 누르면 바로 봅니다</th>
                  <th>싣지 않은 과목</th>
                </tr>
              </thead>
              <tbody>
                {index.groups.map((g) => (
                  <tr key={g.file}>
                    <td style={{ whiteSpace: 'nowrap' }}>{g.group}</td>
                    <td>
                      {g.subjects.map((s, i) => (
                        <span key={s.name}>
                          {i > 0 && ', '}
                          <button
                            className="linklike"
                            onClick={() => {
                              setQ(s.name);
                              void showSubject(s.name, g.file);
                              window.scrollTo(0, 0);
                            }}
                          >
                            {s.name}
                          </button>
                          ({s.count})
                        </span>
                      ))}
                    </td>
                    <td className="muted">{g.excluded.map((e) => e.name).join(', ') || '없음'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="muted small">표에 없는 과목은 아직 검증된 공식 자료가 없어 싣지 않았습니다. 그 과목은 교사가 직접 판단해 타겟팅합니다.</p>
      </div>
    </div>
  );
}

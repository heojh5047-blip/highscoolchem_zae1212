import { useEffect, useState } from 'react';
import type { LevelLetter, LookupResult } from '../../domain/curriculum';
import { curriculum } from './store';

const LETTERS: LevelLetter[] = ['A', 'B', 'C', 'D', 'E'];

type State = { key: string; res: LookupResult | null; error: string | null };

function useLookup(code: string, subject?: string): State {
  const key = `${code}|${subject ?? ''}`;
  const [st, setSt] = useState<State>({ key: '', res: null, error: null });
  useEffect(() => {
    let alive = true;
    curriculum
      .lookup(code, subject)
      .then((res) => alive && setSt({ key, res, error: null }))
      .catch((e: unknown) => alive && setSt({ key, res: null, error: e instanceof Error ? e.message : String(e) }));
    return () => {
      alive = false;
    };
  }, [key, code, subject]);
  // 다른 코드로 바뀐 직후에는 이전 결과를 보이지 않는다.
  return st.key === key ? st : { key, res: null, error: null };
}

/** 공식 성취기준·성취수준 원문 한 건. 판정하지 않고 원문만 보여 준다. */
export function StandardView({ code, subject, highlight }: { code: string; subject?: string; highlight?: LevelLetter | null }) {
  const { res, error } = useLookup(code, subject);
  if (error)
    return (
      <div className="notice err">
        {code}: 자료를 불러오지 못했습니다. 네트워크를 확인한 뒤 다시 열어 주세요. ({error})
      </div>
    );
  if (!res) return <p className="muted small">{code} 불러오는 중…</p>;
  if (res.status === 'excluded')
    return (
      <div className="notice info">
        <strong className="mono">{code}</strong> · {res.subjectName}
        <br />
        공식 성취수준 자료를 싣지 않는 과목입니다({res.reason}). 교사가 직접 판단해 타겟팅해 주세요.
      </div>
    );
  if (res.status === 'ambiguous')
    return (
      <div className="notice warn">
        <strong className="mono">{code}</strong>: {res.reason}
        <br />
        후보: {res.candidates.join(', ')}
      </div>
    );
  if (res.status === 'notFound')
    return (
      <div className="notice info">
        <strong className="mono">{code}</strong>: {res.reason}. 교사가 직접 판단해 타겟팅해 주세요.
      </div>
    );
  const { standard: st, subject: subj, notes } = res;
  const shared = (l: LevelLetter) => st.sharedLevels?.find((g) => g.includes(l) && g.length > 1);
  return (
    <div className="card" style={{ padding: 16, gap: 10 }}>
      <div className="row">
        <span className="chip ok">공식 자료</span>
        <strong className="mono">{st.code}</strong>
        <span className="muted small">
          {subj.name}
          {st.area ? ` · ${st.area}` : ''}
        </span>
      </div>
      {st.text ? (
        <div className="quote">{st.text}</div>
      ) : (
        <div className="notice warn small">성취기준 문장에 글자로 옮길 수 없는 기호(수식 등)가 있어 싣지 않았습니다.</div>
      )}
      {st.withheld ? (
        <div className="notice warn small">{st.withheld}</div>
      ) : (
        <div className="panel-levels" aria-label="성취수준 서술">
          {LETTERS.filter((l) => st.levels[l]).map((l) => (
            <div key={l} className={highlight === l ? 'hit' : undefined}>
              <span className={`lvbadge ${l}`} aria-label={`${l} 수준`}>
                {l}
              </span>
              <span>
                {st.levels[l]}
                {shared(l) && <span className="muted small"> (원문에서 {shared(l)!.split('').join('·')} 공통 서술)</span>}
              </span>
            </div>
          ))}
        </div>
      )}
      {notes.map((n, k) => (
        <div key={k} className="notice warn small">
          자료 메모: {n.note}
        </div>
      ))}
      <p className="muted small">
        출처: {st.source.standard.doc} p.{st.source.standard.page} · {st.source.levels.doc}
        {st.source.levels.pages?.length ? ` p.${st.source.levels.pages.join(', ')}` : ''}
        {st.spacingInferred ? ' · 줄바꿈 띄어쓰기는 추정 복원' : ''}
      </p>
      <p className="muted small">{res.disclaimer}</p>
    </div>
  );
}

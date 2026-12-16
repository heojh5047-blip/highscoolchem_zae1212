import { useMemo, useState } from 'react';
import { fmt0, fmt2, parseDec } from '../../domain/decimal';
import type { Boundary, Issue } from '../../domain/types';
import { BOUNDARIES_AD, BOUNDARIES_AE, BOUNDARY_LABEL } from '../../domain/types';
import { writeXlsx } from '../../domain/xlsx/writer';
import { IssueList, issueAt } from '../../app/IssueList';
import { XLSX_MIME, copyText, downloadBytes, todayStamp } from '../../app/files';
import { useUnloadWarning } from '../../app/unsaved';
import type { Four, SemForm } from './model';
import { MAX_AREAS, MAX_WRITTEN, blankFour, evaluate, initialForm, isFormDirty, resultTsv, semesterSheets, showsE } from './model';

const RATIO_COLORS = ['#176FB8', '#4C93CF', '#86B8E2', '#138A93', '#3FAFB6', '#7FD3DA', '#0B4E53', '#5E7F96'];

function NumIn(props: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  issue?: Issue;
  placeholder?: string;
  step?: string;
}) {
  return (
    <input
      className="inp num"
      inputMode="decimal"
      value={props.value}
      placeholder={props.placeholder}
      aria-label={props.label}
      aria-invalid={props.issue?.level === 'error' ? true : undefined}
      title={props.issue?.message}
      onChange={(e) => props.onChange(e.target.value)}
    />
  );
}

export function SemesterPage() {
  const [f, setF] = useState<SemForm>(initialForm);
  const [copied, setCopied] = useState<string | null>(null);
  const ev = useMemo(() => evaluate(f), [f]);
  const withE = showsE(f);
  const perfBs: readonly Boundary[] = withE ? BOUNDARIES_AE : BOUNDARIES_AD;
  const dirty = isFormDirty(f);
  useUnloadWarning(dirty);

  // 아직 비어 있는 칸은 오류로 강조하지 않고 개수만 알린다. 범위·순서·합계 오류만 빨갛게 보인다.
  const isMissing = (i: Issue) => /_MISSING$/.test(i.code);
  const missing = ev.issues.filter(isMissing);
  const shownIssues = ev.issues.filter((i) => !isMissing(i));
  const at = (k: string) => issueAt(shownIssues, k);
  const upd = (fn: (d: SemForm) => void) =>
    setF((prev) => {
      const d = structuredClone(prev);
      fn(d);
      return d;
    });
  const setFour = (four: Four, b: Boundary, v: string) => {
    four[b] = v;
  };

  const ratioParts = [
    ...f.written.map((w) => ({ name: w.name, r: w.ratio })),
    ...(f.perfMode === 'byArea' ? f.areas.map((a) => ({ name: a.name, r: a.ratio })) : []),
    ...(f.perfMode === 'integrated' ? [{ name: '수행평가 전체', r: f.integrated.ratio }] : []),
  ].map((p) => ({ ...p, d: parseDec(p.r) }));
  const ratioOk = ev.ratioSum === '100';

  const r = ev.result;
  const stamp = todayStamp();

  const doCopy = async () => {
    if (!r) return;
    setCopied((await copyText(resultTsv(r))) ? '결과 표를 복사했습니다. 엑셀이나 한글 표에 붙여 넣으세요.' : '복사하지 못했습니다. 브라우저 권한을 확인해 주세요.');
  };
  const doXlsx = () => {
    if (!r) return;
    downloadBytes(writeXlsx(semesterSheets(f, r, stamp)), `학기말_추정분할점수_${stamp}.xlsx`, XLSX_MIME);
  };

  return (
    <div className="page semester">
      <div className="page-head">
        <div>
          <h1>학기말 추정분할점수</h1>
          <p className="lead">로그인 없이 이 브라우저에서만 계산합니다. 입력값은 서버로 보내거나 저장하지 않으며, 탭을 닫으면 사라집니다.</p>
        </div>
        <div className="row spacer no-print">
          <button className="btn small" onClick={() => setF(initialForm())} disabled={!dirty}>
            모두 지우기
          </button>
        </div>
      </div>

      <section className="card accent-teal" aria-labelledby="ratio-h">
        <div className="row">
          <h2 id="ratio-h">반영 비율</h2>
          <span className={`chip ${ratioOk ? 'ok' : ev.ratioSum === null ? 'gray' : 'err'} spacer`}>
            합계 {ev.ratioSum ?? '입력 중'}%{ratioOk ? ' ✓' : ' (정확히 100%여야 함)'}
          </span>
        </div>
        <div className="ratio-bar" aria-hidden="true">
          {ratioParts.map((p, i) =>
            p.d && p.d.gt(0) ? (
              <div key={i} style={{ width: `${Math.min(100, p.d.toNumber())}%`, background: RATIO_COLORS[i % RATIO_COLORS.length] }} title={`${p.name} ${p.r}%`} />
            ) : null,
          )}
        </div>
      </section>

      <section className="card" aria-labelledby="w-h">
        <div className="row">
          <h2 id="w-h">지필평가</h2>
          <span className="muted small">나이스에서 결재 완료된 분할점수(100점 만점)를 입력합니다.</span>
          <button
            className="btn small spacer no-print"
            disabled={f.written.length >= MAX_WRITTEN}
            onClick={() => upd((d) => d.written.push({ name: `지필 ${d.written.length + 1}`, ratio: '', cuts: blankFour() }))}
          >
            지필 추가
          </button>
        </div>
        {f.written.length > 0 ? (
          <div className="tbl-wrap">
            <table className="tbl teal-tbl">
              <thead>
                <tr>
                  <th>평가명</th>
                  <th className="r">반영 비율(%)</th>
                  {BOUNDARIES_AE.map((b) => (
                    <th key={b} className="r">
                      {BOUNDARY_LABEL[b]}
                      {b === 'E' && <span className="muted small"> (선택)</span>}
                    </th>
                  ))}
                  <th className="no-print">
                    <span className="sr-only">삭제</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {f.written.map((w, i) => (
                  <tr key={i}>
                    <td>
                      <input className="inp" style={{ width: 120 }} value={w.name} aria-label={`지필 ${i + 1} 이름`} onChange={(e) => upd((d) => (d.written[i]!.name = e.target.value))} />
                    </td>
                    <td className="r">
                      <NumIn value={w.ratio} label={`${w.name} 반영 비율`} issue={at(`written.${i}.ratio`)} onChange={(v) => upd((d) => (d.written[i]!.ratio = v))} />
                    </td>
                    {BOUNDARIES_AE.map((b) => (
                      <td key={b} className="r">
                        <NumIn
                          value={w.cuts[b]}
                          label={`${w.name} ${BOUNDARY_LABEL[b]} 분할점수`}
                          issue={at(`written.${i}.${b}`) ?? (b === 'E' ? at('written.E') : undefined)}
                          placeholder={b === 'E' ? '비움' : ''}
                          onChange={(v) => upd((d) => setFour(d.written[i]!.cuts, b, v))}
                        />
                      </td>
                    ))}
                    <td className="no-print">
                      <button className="btn small danger" onClick={() => upd((d) => d.written.splice(i, 1))} aria-label={`${w.name} 삭제`}>
                        삭제
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">지필평가가 없습니다.</p>
        )}
        <p className="small muted">{ev.modeNote}</p>
        {f.written.length === 0 && (
          <div className="row">
            <span className="small">산출 범위</span>
            {(['AtoD', 'AtoE'] as const).map((m) => (
              <label key={m} className="row small">
                <input type="radio" name="manualMode" checked={f.manualMode === m} onChange={() => upd((d) => (d.manualMode = m))} />
                {m === 'AtoD' ? 'A~D' : 'A~E(하한 포함)'}
              </label>
            ))}
          </div>
        )}
      </section>

      <section className="card" aria-labelledby="p-h">
        <div className="row">
          <h2 id="p-h">수행평가</h2>
          <div className="row spacer no-print" role="radiogroup" aria-label="수행평가 입력 방식">
            {(
              [
                ['byArea', '영역별 입력(권장)'],
                ['integrated', '전체 통합 입력'],
                ['none', '수행평가 없음'],
              ] as const
            ).map(([m, label]) => (
              <button key={m} className={`btn small ${f.perfMode === m ? 'teal' : ''}`} role="radio" aria-checked={f.perfMode === m} onClick={() => upd((d) => (d.perfMode = m))}>
                {label}
              </button>
            ))}
          </div>
        </div>
        {f.perfMode === 'byArea' && (
          <>
            <p className="muted small">각 수준의 최소능력자가 그 영역에서 받을 것으로 예상하는 통과율(만점 대비 %, 5% 단위)을 입력합니다.</p>
            <div className="tbl-wrap">
              <table className="tbl teal-tbl">
                <thead>
                  <tr>
                    <th>영역명</th>
                    <th className="r">만점</th>
                    <th className="r">반영 비율(%)</th>
                    {perfBs.map((b) => (
                      <th key={b} className="r">
                        {BOUNDARY_LABEL[b]} 통과율(%)
                      </th>
                    ))}
                    <th className="no-print">
                      <span className="sr-only">삭제</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {f.areas.map((a, j) => (
                    <tr key={j}>
                      <td>
                        <input className="inp" style={{ width: 140 }} value={a.name} aria-label={`수행 영역 ${j + 1} 이름`} onChange={(e) => upd((d) => (d.areas[j]!.name = e.target.value))} />
                      </td>
                      <td className="r">
                        <NumIn value={a.max} label={`${a.name} 만점`} issue={at(`area.${j}.max`)} placeholder="100" onChange={(v) => upd((d) => (d.areas[j]!.max = v))} />
                      </td>
                      <td className="r">
                        <NumIn value={a.ratio} label={`${a.name} 반영 비율`} issue={at(`area.${j}.ratio`)} onChange={(v) => upd((d) => (d.areas[j]!.ratio = v))} />
                      </td>
                      {perfBs.map((b) => (
                        <td key={b} className="r">
                          <NumIn value={a.pass[b]} label={`${a.name} ${BOUNDARY_LABEL[b]} 통과율`} issue={at(`area.${j}.${b}`)} onChange={(v) => upd((d) => setFour(d.areas[j]!.pass, b, v))} />
                        </td>
                      ))}
                      <td className="no-print">
                        <button className="btn small danger" onClick={() => upd((d) => d.areas.splice(j, 1))} aria-label={`${a.name} 삭제`}>
                          삭제
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="no-print">
              <button
                className="btn small"
                disabled={f.areas.length >= MAX_AREAS}
                onClick={() => upd((d) => d.areas.push({ name: `수행 영역 ${d.areas.length + 1}`, max: '100', ratio: '', pass: blankFour() }))}
              >
                영역 추가
              </button>
            </div>
          </>
        )}
        {f.perfMode === 'integrated' && (
          <>
            <div className="notice warn small">
              통합 입력은 영역별 만점과 반영 비율이 모두 같을 때만 영역별 입력과 같은 값이 나옵니다. 영역마다 다르면 영역별 입력을 사용해 주세요.
            </div>
            <div className="form-grid">
              <label className="f">
                영역 수
                <input className="inp" inputMode="numeric" value={f.integrated.areaCount} aria-invalid={at('integrated.areaCount') ? true : undefined} onChange={(e) => upd((d) => (d.integrated.areaCount = e.target.value))} />
              </label>
              <label className="f">
                총만점(비우면 영역 수 × 100)
                <input className="inp" inputMode="decimal" value={f.integrated.totalMax} aria-invalid={at('integrated.totalMax') ? true : undefined} onChange={(e) => upd((d) => (d.integrated.totalMax = e.target.value))} />
              </label>
              <label className="f">
                반영 비율(%)
                <input className="inp" inputMode="decimal" value={f.integrated.ratio} aria-invalid={at('integrated.ratio') ? true : undefined} onChange={(e) => upd((d) => (d.integrated.ratio = e.target.value))} />
              </label>
            </div>
            <div className="tbl-wrap">
              <table className="tbl teal-tbl">
                <thead>
                  <tr>
                    <th>구분</th>
                    {perfBs.map((b) => (
                      <th key={b} className="r">
                        {BOUNDARY_LABEL[b]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>예상 총점</td>
                    {perfBs.map((b) => (
                      <td key={b} className="r">
                        <NumIn value={f.integrated.totals[b]} label={`수행 ${BOUNDARY_LABEL[b]} 예상 총점`} issue={at(`integrated.${b}`)} onChange={(v) => upd((d) => setFour(d.integrated.totals, b, v))} />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}
        {f.perfMode === 'none' && <p className="muted">수행평가 없이 지필평가만으로 산출합니다.</p>}
      </section>

      <IssueList issues={shownIssues} title="계산 전에 고칠 항목" />

      <section className="card accent-teal" aria-labelledby="r-h" aria-live="polite">
        <div className="row">
          <h2 id="r-h">산출 결과</h2>
          {r && <span className="chip teal">{r.mode === 'AtoE' ? 'A~E' : 'A~D'}</span>}
          <div className="row spacer no-print">
            <button className="btn small" disabled={!r} onClick={doCopy}>
              표 복사
            </button>
            <button className="btn small" disabled={!r} onClick={doXlsx}>
              엑셀 저장
            </button>
            <button className="btn small teal" disabled={!r} onClick={() => window.print()}>
              인쇄 / PDF 저장
            </button>
          </div>
        </div>
        {copied && <p className="small muted">{copied}</p>}
        {!r ? (
          <p className="muted">
            입력이 모두 맞으면 결과가 바로 나타납니다.
            {missing.length > 0 && ` 아직 비어 있는 칸이 ${missing.length}개 있습니다.`}
          </p>
        ) : (
          <>
            <div className="grid3" style={{ gridTemplateColumns: `repeat(${r.boundaries.length}, minmax(0,1fr))` }}>
              {r.boundaries.map((b) => (
                <div key={b} className="result-box">
                  <div className="small muted">{BOUNDARY_LABEL[b]}</div>
                  <div className="big">{fmt0(r.final[b])}</div>
                  <div className="small muted">계산값 {fmt2(r.final[b])}</div>
                </div>
              ))}
            </div>
            <div className="tbl-wrap">
              <table className="tbl teal-tbl">
                <caption className="sr-only">학기말 추정분할점수 산출 근거</caption>
                <thead>
                  <tr>
                    <th>구분</th>
                    {r.boundaries.map((b) => (
                      <th key={b} className="r">
                        {BOUNDARY_LABEL[b]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {r.writtenParts.map((p, i) => (
                    <tr key={`w${i}`}>
                      <td>
                        {p.name} × {p.ratio.toFixed()}%
                      </td>
                      {r.boundaries.map((b) => (
                        <td key={b} className="r">
                          {fmt2(p.values[b])}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="sel">
                    <th>지필 환산 합</th>
                    {r.boundaries.map((b) => (
                      <td key={b} className="r">
                        {fmt2(r.writtenSum[b])}
                      </td>
                    ))}
                  </tr>
                  {r.perfParts.map((p, i) => (
                    <tr key={`p${i}`}>
                      <td>
                        {p.name} × {p.ratio.toFixed()}%
                        {p.rawScores && <div className="small muted">예상 원점수 {r.boundaries.map((b) => fmt2(p.rawScores![b])).join(' / ')}</div>}
                      </td>
                      {r.boundaries.map((b) => (
                        <td key={b} className="r">
                          {fmt2(p.values[b])}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {r.perfParts.length > 0 && (
                    <tr className="sel">
                      <th>수행 환산 합</th>
                      {r.boundaries.map((b) => (
                        <td key={b} className="r">
                          {fmt2(r.perfSum[b])}
                        </td>
                      ))}
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr>
                    <th>학기말 추정분할점수(정수)</th>
                    {r.boundaries.map((b) => (
                      <td key={b} className="r">
                        {fmt0(r.final[b])} <span className="muted small">({fmt2(r.final[b])})</span>
                      </td>
                    ))}
                  </tr>
                </tfoot>
              </table>
            </div>
            <p className="small muted">계산은 반올림 없이 합니다. 중간값은 소수 둘째 자리까지 보이고, 최종 추정분할점수는 반올림 전 값을 소수 첫째 자리에서 반올림한 정수입니다(괄호는 계산값).</p>
          </>
        )}
      </section>
      <p className="print-only small">ASSESS-ON · 학기말 추정분할점수 · 출력일 {stamp} · 브라우저 계산 결과(서버 저장 없음)</p>
    </div>
  );
}

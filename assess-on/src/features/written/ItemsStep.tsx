import { useRef, useState } from 'react';
import { IssueList } from '../../app/IssueList';
import { parseNeisSheets } from '../../domain/neis/parse';
import type { Difficulty, ItemType } from '../../domain/types';
import { DIFFICULTIES, DIFFICULTY_LABEL, ITEM_TYPES, ITEM_TYPE_LABEL, hasErrors } from '../../domain/types';
import { XLSX_LIMITS, XlsxError, readXlsx } from '../../domain/xlsx/reader';
import { Dec, sum } from '../../domain/decimal';
import { useWritten } from './context';
import type { ItemPatch } from './state';
import { itemIssues } from './state';

export function ItemsStep({ next }: { next: () => void }) {
  const { s, dispatch } = useWritten();
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const issues = itemIssues(s);
  const locked = s.itemsConfirmed;

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setErr(null);
    if (!/\.xlsx$/i.test(file.name)) {
      setErr('xlsx 파일만 올릴 수 있습니다. 구형 xls는 Excel에서 “Excel 통합 문서(*.xlsx)”로 다시 저장해 주세요.');
      return;
    }
    if (file.size > XLSX_LIMITS.fileBytes) {
      setErr('파일이 너무 큽니다(최대 10MB). 문항정보표 파일이 맞는지 확인해 주세요.');
      return;
    }
    setBusy(true);
    try {
      // 파일 내용은 이 함수 안에서만 쓰고 버린다. 원본을 보관하거나 전송하지 않는다.
      const result = parseNeisSheets(readXlsx(await file.arrayBuffer()));
      dispatch({ t: 'loaded', fileName: file.name, result });
    } catch (e) {
      setErr(e instanceof XlsxError ? e.message : `파일을 읽지 못했습니다: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const totalPoints = sum(s.items.filter((i) => i.points !== null).map((i) => new Dec(i.points!)));
  const bad = new Set(issues.filter((i) => i.level === 'error' && i.at).map((i) => i.at!));

  return (
    <div className="page" style={{ maxWidth: 'none' }}>
      <section
        className="card accent"
        aria-labelledby="up-h"
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void onFile(e.dataTransfer.files[0]);
        }}
        style={drag ? { outline: '3px dashed var(--primary)' } : undefined}
      >
        <h2 id="up-h">나이스 문항정보표 올리기</h2>
        <div className="notice warn small">
          나이스 문항정보표 화면의 <strong>저장 버튼 → ‘XLS data’</strong>로 내려받은 파일을 올려 주세요. PDF·DOC·XLS·PPT·HWP 등 다른 형식으로 저장한 파일은 올리지 마세요.
        </div>
        <p className="small">
          나이스에서 내려받은 <strong>문항정보표(xlsx)</strong>를 올리면 문항 유형·번호·성취기준·난이도·배점만 읽습니다.
          정답 열과 내용영역 열은 읽지 않으며, 파일은 이 브라우저 안에서만 열고 원본을 보관하거나 전송하지 않습니다.
        </p>
        <div className="row">
          <label className="btn primary">
            {busy ? '읽는 중…' : s.fileName ? '다른 파일로 바꾸기' : '파일 선택'}
            <input ref={fileRef} type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="sr-only" onChange={(e) => void onFile(e.target.files?.[0])} disabled={busy} />
          </label>
          <span className="muted small">또는 이 칸에 파일을 끌어다 놓으세요.</span>
          {s.fileName && (
            <span className="chip gray spacer" title="파일 이름만 표시합니다">
              {s.fileName}
            </span>
          )}
        </div>
        {s.items.length > 0 && s.fileName && <p className="small muted">파일을 바꾸면 지금까지의 수정·타겟팅·정답률이 모두 초기화됩니다.</p>}
        {err && <div className="notice err">{err}</div>}
        <IssueList issues={s.parseNotes} title="파일 읽기 안내" />
      </section>

      {s.items.length > 0 && (
        <section className="card" aria-labelledby="it-h">
          <div className="row">
            <h2 id="it-h">문항 검토</h2>
            <div className="row spacer">
              <div className="stat">
                <div className="k">문항</div>
                <div className="v">{s.items.length}</div>
              </div>
              <div className="stat">
                <div className="k">배점 합계</div>
                <div className="v">{totalPoints.toFixed()}</div>
              </div>
            </div>
          </div>
          <p className="small muted">읽은 값이 원본과 다르면 여기서 고칠 수 있습니다. 확정한 뒤 고치면 타겟팅·제출 확정이 풀립니다.</p>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>유형</th>
                  <th>번호</th>
                  <th style={{ minWidth: 320 }}>성취기준</th>
                  <th>난이도</th>
                  <th className="r">배점</th>
                  <th>
                    <span className="sr-only">삭제</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {s.items.map((it, idx) => {
                  const label = `${ITEM_TYPE_LABEL[it.type]} ${it.no}번`;
                  const edit = (patch: ItemPatch) =>
                    dispatch({ t: 'editItem', index: idx, patch });
                  return (
                    <tr key={idx} className={bad.has(it.key) ? 'bad' : undefined}>
                      <td>
                        <select className="inp" value={it.type} aria-label={`${label} 유형`} disabled={locked} onChange={(e) => edit({ type: e.target.value as ItemType })}>
                          {ITEM_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {ITEM_TYPE_LABEL[t]}
                            </option>
                          ))}
                        </select>
                        {it.typeAssumed && <div className="chip warn small">유형 확인 필요</div>}
                      </td>
                      <td>
                        <input className="inp num" style={{ width: 60 }} value={it.no} aria-label={`${label} 번호`} disabled={locked} onChange={(e) => edit({ no: e.target.value })} />
                      </td>
                      <td>
                        <textarea className="inp" style={{ width: '100%' }} rows={2} value={it.standardsText} aria-label={`${label} 성취기준`} disabled={locked} onChange={(e) => edit({ standardsText: e.target.value })} />
                        <div className="row small">
                          {it.codes.length ? it.codes.map((c) => <span key={c} className="tag mono">{c}</span>) : <span className="chip err">코드 없음</span>}
                        </div>
                      </td>
                      <td>
                        <select className="inp" value={it.difficulty ?? ''} aria-label={`${label} 난이도`} disabled={locked} onChange={(e) => edit({ difficulty: (e.target.value || null) as Difficulty | null })}>
                          <option value="">{it.marks.length > 1 ? '복수 표시' : '선택'}</option>
                          {DIFFICULTIES.map((d) => (
                            <option key={d} value={d}>
                              {DIFFICULTY_LABEL[d]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="r">
                        <input className="inp num" inputMode="decimal" value={it.pointsRaw ?? it.points ?? ''} aria-label={`${label} 배점`} disabled={locked} onChange={(e) => edit({ points: e.target.value })} />
                      </td>
                      <td>
                        <button className="btn small danger" disabled={locked} aria-label={`${label} 삭제`} onClick={() => dispatch({ t: 'removeItem', index: idx })}>
                          삭제
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {!locked && (
            <div className="row">
              <button className="btn small" onClick={() => dispatch({ t: 'addItem', type: 'objective' })}>
                선택형 문항 추가
              </button>
              <button className="btn small" onClick={() => dispatch({ t: 'addItem', type: 'subjective' })}>
                서답형 문항 추가
              </button>
            </div>
          )}
          <IssueList issues={issues} title="확정 전에 고칠 항목" />
        </section>
      )}

      {s.items.length > 0 && (
        <div className="actionbar">
          {locked ? (
            <>
              <span className="chip ok">문항 확정됨</span>
              <button className="btn" onClick={() => dispatch({ t: 'confirmItems', on: false })}>
                확정 풀고 고치기
              </button>
              <button className="btn primary spacer" onClick={next}>
                다음: 타겟팅
              </button>
            </>
          ) : (
            <>
              <span className="small muted">{hasErrors(issues) ? '빨간 항목을 고쳐야 확정할 수 있습니다.' : '원본과 같은지 확인했으면 확정하세요.'}</span>
              <button
                className="btn primary spacer"
                disabled={hasErrors(issues)}
                onClick={() => {
                  dispatch({ t: 'confirmItems', on: true });
                  next();
                }}
              >
                문항 목록 확정
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

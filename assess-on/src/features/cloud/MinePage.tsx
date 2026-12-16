import { useState } from 'react';
import { authErrorMessage, useAuth } from '../../app/auth';
import { hrefOf } from '../../app/route';
import { fb } from '../../lib/fb';
import { ClosedResult } from '../written/ClosedView';
import type { DbResult } from '../written/cloud';
import { STATUS_LABEL, deleteUpdate, infoTitle } from '../written/cloud';
import type { ProjectRow } from '../written/WrittenHub';
import { useMyProjects } from '../written/WrittenHub';

/** 나의 평가: 대표 교사(만든 평가)·참여 교사(참여한 평가) 목록 */
export function MinePage() {
  const a = useAuth();
  const uid = a.user?.uid ?? null;
  const { rows, reload } = useMyProjects(uid);
  const [err, setErr] = useState<string | null>(null);
  const [open, setOpen] = useState<{ pid: string; result: DbResult } | null>(null);

  const call = async (fn: () => Promise<void>) => {
    setErr(null);
    try {
      await fn();
    } catch (e) {
      setErr(authErrorMessage(e));
    }
  };
  const remove = (r: ProjectRow) =>
    call(async () => {
      const { db } = await fb();
      const { ref, get, update } = await import('firebase/database');
      if (r.role === 'owner' && !r.gone) {
        const msg =
          r.meta?.status === 'closed'
            ? '마감된 결과를 삭제할까요? 되돌릴 수 없습니다.'
            : '진행 중인 평가를 삭제할까요? 문항·정답률·참여 교사 연결이 모두 지워지고 되돌릴 수 없습니다.';
        if (!window.confirm(msg)) return;
        const code = ((await get(ref(db, `projects/${r.pid}/invite/code`)).catch(() => null))?.val() as string | null) ?? null;
        await update(ref(db), deleteUpdate(r.pid, uid!, code));
      } else {
        await update(ref(db), { [`userProjects/${uid}/${r.pid}`]: null });
      }
      reload();
    });
  const showResult = (r: ProjectRow) =>
    call(async () => {
      const { db } = await fb();
      const { ref, get } = await import('firebase/database');
      const res = (await get(ref(db, `projects/${r.pid}/result`))).val() as DbResult | null;
      if (res) setOpen({ pid: r.pid, result: res });
    });

  if (!a.ready) return <p className="muted">불러오는 중…</p>;
  if (!a.user)
    return (
      <div className="page">
        <h1>나의 평가</h1>
        <div className="notice info">대표 교사는 로그인하면 만든 평가를 봅니다. 참여 교사는 초대 링크로 참여했던 같은 브라우저에서 이 화면을 열면 됩니다.</div>
        <div className="row">
          <a className="btn primary" href="#/account">
            로그인
          </a>
        </div>
      </div>
    );

  const owned = (rows ?? []).filter((r) => r.role === 'owner');
  const joined = (rows ?? []).filter((r) => r.role === 'guest');
  const openRow = open ? owned.find((r) => r.pid === open.pid) : null;

  return (
    <div className="page" style={{ maxWidth: 1100 }}>
      <div className="page-head">
        <div>
          <h1>나의 평가</h1>
          <p className="lead">진행 중인 평가와 마감된 결과를 봅니다. 마감된 평가에는 결과만 남아 있습니다.</p>
        </div>
        <button className="btn small spacer" onClick={reload}>
          새로 고침
        </button>
      </div>
      {err && <div className="notice err">{err}</div>}
      {rows === null && <p className="muted">목록을 불러오는 중…</p>}
      {a.user.provider !== 'anonymous' && (
        <section className="card">
          <div className="row">
            <h2>만든 평가</h2>
            <a className="btn small primary spacer" href="#/written">
              새 공동 평가
            </a>
          </div>
          {owned.length === 0 ? (
            <p className="muted small">아직 없습니다.</p>
          ) : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>평가</th>
                    <th>상태</th>
                    <th>교사</th>
                    <th>최근 수정</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {owned.map((r) => (
                    <tr key={r.pid}>
                      <td>{r.gone ? <span className="muted">삭제된 평가</span> : infoTitle(r.meta!.info) || '제목 없는 평가'}</td>
                      <td>{r.meta && <span className={`chip ${STATUS_LABEL[r.meta.status].cls}`}>{STATUS_LABEL[r.meta.status].label}</span>}</td>
                      <td>{r.meta?.teacherCount ?? ''}</td>
                      <td className="small">{r.meta ? new Date(r.meta.updatedAt).toLocaleString('ko-KR') : ''}</td>
                      <td>
                        <div className="row">
                          {r.meta && r.meta.status !== 'closed' && (
                            <a className="btn small primary" href={hrefOf('written', r.pid)}>
                              열기
                            </a>
                          )}
                          {r.meta?.status === 'closed' && (
                            <button className="btn small primary" onClick={() => void showResult(r)}>
                              결과 보기
                            </button>
                          )}
                          <button className="btn small danger" onClick={() => void remove(r)}>
                            {r.gone ? '목록에서 지우기' : '삭제'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
      {openRow?.meta && open && <ClosedResult meta={openRow.meta} result={open.result} />}
      {(joined.length > 0 || a.user.provider === 'anonymous') && (
        <section className="card">
          <h2>참여한 평가</h2>
          {joined.length === 0 ? (
            <p className="muted small">아직 없습니다. 초대 링크로 참여해 주세요.</p>
          ) : (
            <ul>
              {joined.map((r) => (
                <li key={r.pid} className="row">
                  {r.gone ? (
                    <span className="muted">승인 대기 중이거나, 마감·삭제·연결 해제된 평가</span>
                  ) : (
                    <a href={hrefOf('slot', r.pid)}>{infoTitle(r.meta!.info) || '공동 평가'}</a>
                  )}
                  {r.meta && <span className={`chip ${STATUS_LABEL[r.meta.status].cls}`}>{STATUS_LABEL[r.meta.status].label}</span>}
                  {r.gone && (
                    <>
                      <a className="btn small" href={hrefOf('slot', r.pid)}>
                        확인
                      </a>
                      <button className="btn small" onClick={() => void remove(r)}>
                        목록에서 지우기
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

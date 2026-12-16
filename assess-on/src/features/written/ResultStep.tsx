import { useMemo, useState } from 'react';
import { IssueList } from '../../app/IssueList';
import { XLSX_MIME, copyText, downloadBytes, safeFileName, todayStamp } from '../../app/files';
import { fmt2 } from '../../domain/decimal';
import { BOUNDARY_LABEL, boundariesFor } from '../../domain/types';
import type { WrittenResult } from '../../domain/written';
import { computeWritten, validateAllTeachers } from '../../domain/written';
import { writeXlsx } from '../../domain/xlsx/writer';
import { useWritten } from './context';
import { writtenSheets } from './export';
import { groupInputs, projectTitle, teacherInputs } from './state';
import { closeUpdate, statusUpdate } from './cloud';

function useResult(): { r: WrittenResult | null; issues: ReturnType<typeof validateAllTeachers> } {
  const { s } = useWritten();
  return useMemo(() => {
    const bs = boundariesFor(s.info.includeE);
    const g = groupInputs(s.items);
    const t = teacherInputs(s.slots);
    const issues = validateAllTeachers(g, t, bs);
    const ready = s.targetingConfirmed && s.slots.every((x) => x.status === 'submitted') && !issues.some((i) => i.level === 'error');
    return { r: ready ? computeWritten(g, t, bs) : null, issues };
  }, [s]);
}

function ResultTable({ r }: { r: WrittenResult }) {
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <caption className="sr-only">교사별 분할점수와 평균</caption>
        <thead>
          <tr>
            <th>교사</th>
            {r.boundaries.map((b) => (
              <th key={b} className="r">
                {BOUNDARY_LABEL[b]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {r.teachers.map((t) => (
            <tr key={t.id}>
              <td>{t.name}</td>
              {r.boundaries.map((b) => (
                <td key={b} className="r">
                  {fmt2(t.cuts[b])}
                </td>
              ))}
            </tr>
          ))}
          <tr className="off">
            <td>교사 간 편차(최대-최소)</td>
            {r.boundaries.map((b) => (
              <td key={b} className="r">
                {fmt2(r.spread[b])}
              </td>
            ))}
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th>추정분할점수(평균)</th>
            {r.boundaries.map((b) => (
              <td key={b} className="r">
                {fmt2(r.mean[b])}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function ReviewControls({ ready }: { ready: boolean }) {
  const { cloud } = useWritten();
  if (!cloud) return null;
  if (cloud.status === 'reviewing')
    return (
      <div className="row">
        <span className="chip">산출·검토 중 · 참여 교사 입력 잠김</span>
        <button className="btn small" onClick={() => void cloud.run(statusUpdate(cloud.pid, 'collecting'))}>
          입력 다시 열기
        </button>
      </div>
    );
  return (
    <div className="row">
      <button className="btn primary" disabled={!ready || cloud.status !== 'collecting'} onClick={() => void cloud.run(statusUpdate(cloud.pid, 'reviewing'))}>
        산출 확정하고 검토(참여 교사 입력 잠금)
      </button>
      <span className="small muted">검토 상태에서만 최종 마감할 수 있습니다. 검토 중에도 입력을 다시 열어 고친 뒤 다시 산출할 수 있습니다.</span>
    </div>
  );
}

export function ResultStep({ next }: { next: () => void }) {
  const { r, issues } = useResult();
  return (
    <div className="page" style={{ maxWidth: 'none' }}>
      <section className="card accent" aria-labelledby="res-h" aria-live="polite">
        <div className="row">
          <h2 id="res-h">잠정 산출</h2>
          <span className="chip warn">마감 전 · 다시 산출 가능</span>
        </div>
        <p className="small muted">
          C = Σ(집단 배점 × 예상 정답률 ÷ 100)을 교사마다 구하고 평균합니다. 계산은 반올림 없이 하고, 화면 값만 소수 둘째 자리에서 반올림합니다.
          정답률을 고치면 이 값도 바로 바뀝니다.
        </p>
        {r ? <ResultTable r={r} /> : <div className="notice warn">아직 산출할 수 없습니다. 모든 교사 칸을 제출해 주세요.</div>}
        <IssueList issues={issues} />
        <ReviewControls ready={!!r} />
      </section>
      <div className="actionbar">
        <span className="small muted">값을 바꾸려면 ‘정답률 입력’에서 해당 교사 칸의 제출을 취소하고 고치면 됩니다.</span>
        <button className="btn primary spacer" disabled={!r} onClick={next}>
          다음: 출력·마감
        </button>
      </div>
    </div>
  );
}

export function OutputStep() {
  const { s, cloud } = useWritten();
  const [closing, setClosing] = useState(false);
  const { r } = useResult();
  const [msg, setMsg] = useState<string | null>(null);
  const stamp = todayStamp();
  const title = projectTitle(s.info);
  if (!r) return <div className="notice warn">잠정 산출이 가능해야 출력할 수 있습니다.</div>;

  const tsv = [
    ['구분', ...r.boundaries.map((b) => BOUNDARY_LABEL[b])],
    ...r.teachers.map((t) => [t.name, ...r.boundaries.map((b) => fmt2(t.cuts[b]))]),
    ['추정분할점수(평균)', ...r.boundaries.map((b) => fmt2(r.mean[b]))],
  ]
    .map((x) => x.join('\t'))
    .join('\n');

  return (
    <div className="page" style={{ maxWidth: 'none' }}>
      <section className="card accent" aria-labelledby="out-h">
        <div className="row">
          <h2 id="out-h">출력</h2>
          <div className="row spacer no-print">
            <button className="btn small" onClick={async () => setMsg((await copyText(tsv)) ? '결과 표를 복사했습니다.' : '복사하지 못했습니다.')}>
              표 복사
            </button>
            <button className="btn small" onClick={() => downloadBytes(writeXlsx(writtenSheets(s, r, stamp, !!cloud)), `${safeFileName(title)}_추정분할점수_잠정_${stamp}.xlsx`, XLSX_MIME)}>
              근거 자료 엑셀
            </button>
            <button className="btn small primary" onClick={() => window.print()}>
              인쇄 / PDF 저장
            </button>
          </div>
        </div>
        {msg && <p className="small muted">{msg}</p>}
        <p className="small muted no-print">
          엑셀에는 문항별 유형·번호·성취기준 코드·난이도·배점·성취수준, 집단 요약, 교사별 정답률, 분할점수가 들어갑니다. 정답과 시험 원안은 들어가지 않습니다.
        </p>
        <div>
          <h3>{title}</h3>
          <p className="small muted">지필평가 추정분할점수 · 잠정(최종 마감 전) · 출력일 {stamp}</p>
        </div>
        <ResultTable r={r} />
      </section>

      <section className="card no-print" aria-labelledby="close-h">
        <h2 id="close-h">최종 마감</h2>
        <p className="small">
          최종 마감은 결과를 저장하고 문항·정답률 원자료를 지우는 되돌릴 수 없는 작업입니다. 마감 뒤에는 복원하거나 다시 산출할 수 없으므로, 마감 전에 엑셀·PDF를 먼저 받아 두세요.
        </p>
        {!cloud ? (
          <div className="notice info small">
            저장 없이 계산하는 화면에는 마감이 없습니다. 이 탭을 닫으면 작업이 사라지므로 엑셀·PDF를 받아 두세요. 결과를 보관하려면 로그인 후 공동 평가로 진행합니다.
          </div>
        ) : (
          <>
            {cloud.status !== 'reviewing' && <div className="notice warn small">‘잠정 산출’에서 산출을 확정(검토 상태)해야 마감할 수 있습니다.</div>}
            <ul className="small">
              <li>남는 것: 기본 정보, 교사 번호별 분할점수·평균·편차(이름 없음), 마감 시각</li>
              <li>지워지는 것: 문항 목록·타겟팅, 교사 이름과 정답률, 참여 교사 연결, 초대 코드</li>
            </ul>
            <div>
              <button
                className="btn danger"
                disabled={cloud.status !== 'reviewing' || closing}
                onClick={async () => {
                  if (!window.confirm('최종 마감할까요? 문항·정답률 원자료가 지워지고 되돌릴 수 없습니다. 엑셀·PDF를 먼저 받아 두었는지 확인해 주세요.')) return;
                  setClosing(true);
                  let u: Record<string, unknown>;
                  try {
                    u = closeUpdate(cloud.pid, cloud.snap, r);
                  } catch (e) {
                    setMsg(e instanceof Error ? e.message : String(e));
                    setClosing(false);
                    return;
                  }
                  await cloud.run(u);
                  setClosing(false);
                }}
              >
                {closing ? '마감 중…' : '최종 마감'}
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

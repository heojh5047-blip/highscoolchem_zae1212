import { XLSX_MIME, downloadBytes, safeFileName } from '../../app/files';
import { Dec, fmt2 } from '../../domain/decimal';
import type { Boundary } from '../../domain/types';
import { BOUNDARY_LABEL } from '../../domain/types';
import type { WCell } from '../../domain/xlsx/writer';
import { writeXlsx } from '../../domain/xlsx/writer';
import type { DbMeta, DbResult } from './cloud';
import { infoTitle, listOf } from './cloud';

const d2 = (v: string | undefined) => (v ? fmt2(new Dec(v)) : '');

/** 마감된 평가의 결과(원자료 없이 저장된 값만) */
export function ClosedResult({ meta, result }: { meta: DbMeta; result: DbResult }) {
  const bs = listOf(result.boundaries) as Boundary[];
  const teachers = Object.keys(result.teachers ?? {}).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
  const title = infoTitle(meta.info);
  const closed = new Date(result.closedAt).toLocaleString('ko-KR');
  const download = () => {
    const H = (v: string): WCell => ({ v, s: 'header' });
    const N = (v: string | undefined): WCell => ({ v: v ? Number(d2(v)) : null, s: 'num2' });
    const rows: (WCell | null)[][] = [
      [{ v: `지필평가 추정분할점수(최종 마감) — ${title}`, s: 'title' }],
      [{ v: `마감 ${closed} · 교사 ${result.teacherCount}명 · 표시값은 소수 둘째 자리 반올림`, s: 'note' }],
      [],
      [H('구분'), ...bs.map((b) => H(BOUNDARY_LABEL[b]))],
      ...teachers.map((t) => [{ v: `교사 ${t.slice(1)}`, s: 'text' } as WCell, ...bs.map((b) => N(result.teachers[t]?.cuts[b]))]),
      [{ v: '추정분할점수(평균)', s: 'text' }, ...bs.map((b) => N(result.mean[b]))],
      [{ v: '교사 간 편차(최대-최소)', s: 'text' }, ...bs.map((b) => N(result.spread[b]))],
    ];
    downloadBytes(writeXlsx([{ name: '최종 결과', rows, colWidths: [24, ...bs.map(() => 14)] }]), `${safeFileName(title)}_추정분할점수_최종.xlsx`, XLSX_MIME);
  };
  return (
    <section className="card accent">
      <div className="row">
        <h2>최종 결과</h2>
        <span className="chip ok">최종 마감 · {closed}</span>
        <div className="row spacer no-print">
          <button className="btn small" onClick={download}>
            결과 엑셀
          </button>
          <button className="btn small primary" onClick={() => window.print()}>
            인쇄 / PDF 저장
          </button>
        </div>
      </div>
      <h3>{title}</h3>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th>교사</th>
              {bs.map((b) => (
                <th key={b} className="r">
                  {BOUNDARY_LABEL[b]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {teachers.map((t) => (
              <tr key={t}>
                <td>교사 {t.slice(1)}</td>
                {bs.map((b) => (
                  <td key={b} className="r">
                    {d2(result.teachers[t]?.cuts[b])}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="off">
              <td>교사 간 편차(최대-최소)</td>
              {bs.map((b) => (
                <td key={b} className="r">
                  {d2(result.spread[b])}
                </td>
              ))}
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <th>추정분할점수(평균)</th>
              {bs.map((b) => (
                <td key={b} className="r">
                  {d2(result.mean[b])}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="small muted">마감 때 문항·타겟팅·교사 이름·정답률 원자료는 삭제되었습니다. 저장된 값은 반올림 전 계산값이며 화면에는 소수 둘째 자리로 표시합니다.</p>
    </section>
  );
}

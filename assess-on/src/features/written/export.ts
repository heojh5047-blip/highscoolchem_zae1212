import { fmt2 } from '../../domain/decimal';
import type { Boundary } from '../../domain/types';
import { BOUNDARY_LABEL, DIFFICULTY_LABEL, GROUP_KEYS, ITEM_TYPE_LABEL, boundariesFor, groupLabel } from '../../domain/types';
import type { WrittenResult } from '../../domain/written';
import type { SheetSpec, WCell } from '../../domain/xlsx/writer';
import type { WrittenState } from './state';
import { groupSummaries, projectTitle } from './state';

const H = (v: string): WCell => ({ v, s: 'header' });
const T = (v: string): WCell => ({ v, s: 'text' });
const N2 = (v: string): WCell => ({ v: v === '' ? null : Number(v), s: 'num2' });
const I = (v: number | null | undefined): WCell => ({ v: v ?? null, s: 'int' });

/**
 * 근거 자료 엑셀(잠정). 정답·내용영역·시험 원안은 애초에 수집하지 않으므로 들어가지 않는다.
 * 문항별로는 유형·번호·성취기준 코드·난이도·배점·타겟팅만 남긴다.
 */
export function writtenSheets(s: WrittenState, r: WrittenResult, stamp: string, cloud = false): SheetSpec[] {
  const bs: readonly Boundary[] = boundariesFor(s.info.includeE);
  const groups = groupSummaries(s.items, s.targeting);
  const title = projectTitle(s.info);

  const summary: (WCell | null)[][] = [
    [{ v: `지필평가 추정분할점수 근거 자료 — ${title}`, s: 'title' }],
    [{ v: `작성일 ${stamp} · 잠정 산출(최종 마감 전). ${cloud ? '이 파일은 브라우저에서 만들었으며, 서버의 원자료는 최종 마감 때 삭제됩니다.' : '이 파일은 브라우저에서 만들었고 서버에 저장되지 않았습니다.'}`, s: 'note' }],
    [{ v: '계산은 반올림 없이 하고, 표시값만 소수 둘째 자리에서 반올림했습니다. 평균은 교사별 원시값의 평균입니다.', s: 'note' }],
    [],
    [H('구분'), ...bs.map((b) => H(BOUNDARY_LABEL[b]))],
    ...r.teachers.map((t) => [T(t.name), ...bs.map((b) => N2(fmt2(t.cuts[b])))]),
    [T('평균(추정분할점수)'), ...bs.map((b) => N2(fmt2(r.mean[b])))],
    [T('교사 간 편차(최대-최소)'), ...bs.map((b) => N2(fmt2(r.spread[b])))],
  ];

  const items: (WCell | null)[][] = [
    [H('유형'), H('번호'), H('성취기준 코드'), H('난이도'), H('배점'), H('성취수준(타겟팅)')],
    ...s.items.map((it) => [
      T(ITEM_TYPE_LABEL[it.type]),
      T(it.no),
      T(it.codes.join(' ')),
      T(it.difficulty ? DIFFICULTY_LABEL[it.difficulty] : ''),
      N2(it.points ?? ''),
      T(s.targeting[it.key] ?? ''),
    ]),
  ];

  const groupRows: (WCell | null)[][] = [
    [H('집단'), H('문항 수'), H('총배점'), H('타겟팅'), H('평균 가중치(A=5…E=1)')],
    ...GROUP_KEYS.map((k) => {
      const g = groups[k];
      return [T(groupLabel(k)), I(g.count), N2(g.count ? g.points.toFixed() : ''), T(g.targetString), N2(fmt2(g.weight))];
    }),
  ];

  const rateRows: (WCell | null)[][] = [[H('교사'), H('집단'), ...bs.map((b) => H(`${BOUNDARY_LABEL[b]} 정답률(%)`))]];
  for (const slot of s.slots)
    for (const k of GROUP_KEYS) {
      if (groups[k].count === 0) continue;
      rateRows.push([T(slot.name), T(groupLabel(k)), ...bs.map((b) => I(slot.rates[k]?.[b] ?? null))]);
    }

  return [
    { name: '추정분할점수', rows: summary, colWidths: [26, 14, 14, 14, 14, 14], freezeRows: 5 },
    { name: '문항', rows: items, colWidths: [10, 8, 34, 10, 10, 20], freezeRows: 1 },
    { name: '집단', rows: groupRows, colWidths: [16, 10, 10, 20, 20], freezeRows: 1 },
    { name: '정답률', rows: rateRows, colWidths: [16, 16, 14, 14, 14, 14, 14], freezeRows: 1 },
  ];
}

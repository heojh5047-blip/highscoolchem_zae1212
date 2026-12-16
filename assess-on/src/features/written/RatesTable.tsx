import { useState } from 'react';
import { Dec, fmt2 } from '../../domain/decimal';
import type { Boundary, GroupKey, Issue, Level } from '../../domain/types';
import { GROUP_KEYS, LEVELS, groupLabel } from '../../domain/types';
import type { GroupSummary } from '../../domain/weights';
import type { Cuts, RateTable } from '../../domain/written';
import { issueAt } from '../../app/IssueList';

/** '' → null(미입력, 0%와 구분), 그 밖은 숫자. 5% 단위·범위는 검증에서 알린다. */
export function parseRate(v: string): number | null {
  const t = v.trim();
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
}

/** 저장할 수 있는 값인가: 빈칸(null) 또는 0~100의 5 단위 */
export function isCommittable(v: number | null): boolean {
  return v === null || (Number.isFinite(v) && v >= 0 && v <= 100 && v % 5 === 0);
}

/**
 * 정답률 한 칸. 입력 중인 글자는 칸 안에만 두고, 저장 가능한 값(빈칸·0~100의 5 단위)이 되면 바로 반영한다.
 * 예: 85를 칠 때 중간값 8은 저장하지 않는다(서버 규칙이 거부하므로).
 */
export function RateInput(props: { value: number | null | undefined; disabled: boolean; label: string; invalid: boolean; title?: string; onCommit: (v: number | null) => void }) {
  const ext = props.value === null || props.value === undefined || Number.isNaN(props.value) ? '' : String(props.value);
  const [text, setText] = useState(ext);
  const [seen, setSeen] = useState(ext);
  // 다른 사람이 값을 바꾸면(또는 저장이 거부되어 되돌려지면) 칸도 따라간다
  if (seen !== ext) {
    setSeen(ext);
    if (parseRate(text) !== (ext === '' ? null : Number(ext))) setText(ext);
  }
  const parsed = parseRate(text);
  const bad = !isCommittable(parsed);
  return (
    <input
      className="inp num"
      type="number"
      min={0}
      max={100}
      step={5}
      value={text}
      disabled={props.disabled}
      aria-label={props.label}
      aria-invalid={bad || props.invalid ? true : undefined}
      title={bad ? '0~100 사이 5 단위로 입력합니다.' : props.title}
      onChange={(e) => {
        setText(e.target.value);
        const x = parseRate(e.target.value);
        if (isCommittable(x)) props.onCommit(x);
      }}
      onBlur={() => {
        if (bad) setText(ext);
      }}
    />
  );
}

/** 평균 가중치(A=5 … E=1)에 가장 가까운 수준. 정답률 약 65%를 둘 위치의 참고 표시용(자동 입력 아님). */
export function nearestLevel(weight: Dec | null): Level | null {
  if (!weight) return null;
  const k = weight.toDecimalPlaces(0, Dec.ROUND_HALF_UP).toNumber();
  return LEVELS[5 - Math.min(5, Math.max(1, k))] ?? null;
}

/** 나이스 '예상정답률입력' 화면과 같은 순서·열 구성: 문항구분·난이도·해당문항번호·문항수·배점합·A~D(E). */
export function RatesTable(props: {
  groups: Record<GroupKey, GroupSummary>;
  boundaries: readonly Boundary[];
  rates: RateTable;
  cuts: Cuts;
  issues: Issue[];
  editable: boolean;
  onRate: (g: GroupKey, b: Boundary, v: number | null) => void;
}) {
  const { groups, boundaries: bs, rates, cuts, issues } = props;
  const active = GROUP_KEYS.filter((k) => groups[k].count > 0);
  const empty = GROUP_KEYS.filter((k) => groups[k].count === 0);
  return (
    <>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th>문항구분·난이도</th>
              <th>해당문항번호</th>
              <th className="r">문항수</th>
              <th className="r">배점합</th>
              <th>타겟팅</th>
              <th className="r">가중치(≈수준)</th>
              {bs.map((b) => (
                <th key={b} className="r">
                  {b} (%)
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {active.map((k) => {
              const g = groups[k];
              const near = nearestLevel(g.weight);
              return (
                <tr key={k}>
                  <td style={{ whiteSpace: 'nowrap' }}>{groupLabel(k)}</td>
                  <td className="small">{g.itemNos.join(', ')}</td>
                  <td className="r">{g.count}</td>
                  <td className="r">{g.points.toFixed()}</td>
                  <td className="mono">{g.targetString}</td>
                  <td className="r" style={{ whiteSpace: 'nowrap' }}>
                    {fmt2(g.weight)} {near && <span className={`lvbadge ${near}`} style={{ display: 'inline-flex', width: 24, height: 24, verticalAlign: 'middle' }}>{near}</span>}
                  </td>
                  {bs.map((b) => {
                    const v = rates[k]?.[b];
                    const iss = issueAt(issues, `${k}.${b}`);
                    const hint = near === b;
                    return (
                      <td key={b} className="r" style={hint ? { background: '#f2f8ff' } : undefined}>
                        <RateInput
                          value={v}
                          disabled={!props.editable}
                          label={`${groupLabel(k)} ${b} 최소능력자 예상정답률`}
                          invalid={!!iss && iss.level === 'error' && iss.code !== 'RATE_MISSING'}
                          title={iss?.code === 'RATE_MISSING' ? undefined : iss?.message}
                          onCommit={(x) => props.onRate(k, b, x)}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan={6}>이 교사의 분할점수(잠정)</th>
              {bs.map((b) => (
                <td key={b} className="r">
                  {cuts[b] ? fmt2(cuts[b]) : <span className="muted small">입력 필요</span>}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      {empty.length > 0 && <p className="small muted">문항이 없어 입력하지 않는 집단: {empty.map(groupLabel).join(', ')}</p>}
      <div className="notice info small">
        <strong>입력 요령(참고)</strong> 집단 평균 가중치(A=5, B=4, C=3, D=2, E=1)에 가장 가까운 수준의 예상 정답률을 <strong>약 65%</strong>로 잡고,
        그보다 높은 수준은 더 높게, 낮은 수준은 더 낮게 정하면 대체로 컨설팅단 분할점수와 비슷하게 나옵니다. 표에서 그 수준 칸을 파랗게 표시했습니다.
        <ul>
          <li>예: 어려움 집단 가중치가 <strong>4.8</strong>이면 A(5)에 가까우므로 <strong>A의 예상 정답률을 약 65%</strong>로 둡니다.</li>
          <li>예: 쉬움 집단 가중치가 <strong>3.0</strong>이면 C(3)이므로 <strong>C의 예상 정답률을 약 65%</strong>로 둡니다.</li>
        </ul>
        자동으로 채우지 않으며, 최종 값은 교사가 판단해 입력합니다.
      </div>
    </>
  );
}

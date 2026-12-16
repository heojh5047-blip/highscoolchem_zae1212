import { useMemo, useRef, useState } from 'react';
import { IssueList } from '../../app/IssueList';
import { Dec, fmt2, sum } from '../../domain/decimal';
import type { Level } from '../../domain/types';
import { DIFFICULTY_LABEL, GROUP_KEYS, ITEM_TYPE_LABEL, LEVELS, groupLabel } from '../../domain/types';
import { targetingProgress, weightInversionWarnings } from '../../domain/weights';
import { StandardView } from '../curriculum/StandardPanel';
import { useWritten } from './context';
import { groupSummaries, weightItems } from './state';

type Filter = 'all' | 'missing' | 'objective' | 'subjective';

export function TargetingStep({ next }: { next: () => void }) {
  const { s, dispatch } = useWritten();
  const [filter, setFilter] = useState<Filter>('all');
  const [sel, setSel] = useState<string | null>(s.items[0]?.key ?? null);
  const rowRefs = useRef(new Map<string, HTMLTableRowElement>());
  const prog = targetingProgress(weightItems(s.items), s.targeting);
  const groups = useMemo(() => groupSummaries(s.items, s.targeting), [s.items, s.targeting]);
  const warns = weightInversionWarnings(groups);
  const locked = s.targetingConfirmed;
  const total = sum(s.items.filter((i) => i.points !== null).map((i) => new Dec(i.points!)));

  const shown = s.items.filter((i) =>
    filter === 'all' ? true : filter === 'missing' ? !s.targeting[i.key] : i.type === filter,
  );
  const selItem = s.items.find((i) => i.key === sel) ?? null;

  const focusRow = (key: string | undefined) => {
    if (!key) return;
    setSel(key);
    rowRefs.current.get(key)?.focus();
  };
  const move = (key: string, d: 1 | -1) => {
    const k = shown.findIndex((i) => i.key === key);
    focusRow(shown[k + d]?.key);
  };
  const setLevel = (key: string, level: Level | null) => dispatch({ t: 'target', key, level });

  return (
    <div className="page" style={{ maxWidth: 'none' }}>
      <div className="row">
        <div className="stat">
          <div className="k">문항</div>
          <div className="v">{s.items.length}</div>
        </div>
        <div className="stat">
          <div className="k">배점 합계</div>
          <div className="v">{total.toFixed()}</div>
        </div>
        <div className="stat" style={{ minWidth: 180 }}>
          <div className="k">타겟팅 완료</div>
          <div className="v">
            {prog.done}/{prog.total}
          </div>
          <div className="bar" aria-hidden="true">
            <div style={{ width: `${prog.total ? (prog.done / prog.total) * 100 : 0}%` }} />
          </div>
        </div>
        <div className="notice info small spacer" style={{ maxWidth: 520 }}>
          각 문항의 <strong>성취수준</strong>(A~E)을 교사가 판단해 고릅니다. 행을 선택한 뒤 키보드 A~E로 고르고, Enter나 ↓로 다음 문항으로 갑니다.
          성취수준은 교사가 판단하며 프로그램이 자동으로 정하지 않습니다.
        </div>
      </div>

      <div className="split">
        <div className="grow">
          <div className="row" role="group" aria-label="문항 거르기">
            {(
              [
                ['all', '전체'],
                ['missing', `미입력 ${prog.missing.length}`],
                ['objective', '선택형'],
                ['subjective', '서답형'],
              ] as const
            ).map(([f, label]) => (
              <button key={f} className={`btn small ${filter === f ? 'primary' : ''}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {label}
              </button>
            ))}
            {locked && <span className="chip ok spacer">타겟팅 확정됨 · 수정하려면 확정을 푸세요</span>}
          </div>
          <div className="tbl-wrap">
            <table className="tbl tight">
              <thead>
                <tr>
                  <th>유형</th>
                  <th className="r">번호</th>
                  <th>성취기준</th>
                  <th>난이도</th>
                  <th className="r">배점</th>
                  <th>성취수준</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((it) => {
                  const cur = s.targeting[it.key] ?? null;
                  const label = `${ITEM_TYPE_LABEL[it.type]} ${it.no}번`;
                  return (
                    <tr
                      key={it.key}
                      ref={(el) => {
                        if (el) rowRefs.current.set(it.key, el);
                        else rowRefs.current.delete(it.key);
                      }}
                      tabIndex={0}
                      aria-label={`${label}, ${cur ? `${cur} 선택됨` : '미입력'}`}
                      className={sel === it.key ? 'sel' : undefined}
                      onClick={() => setSel(it.key)}
                      onFocus={() => setSel(it.key)}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return;
                        const k = e.key.toUpperCase();
                        if ((LEVELS as readonly string[]).includes(k) && !locked) {
                          e.preventDefault();
                          setLevel(it.key, k as Level);
                        } else if (e.key === 'Enter' || e.key === 'ArrowDown') {
                          e.preventDefault();
                          move(it.key, 1);
                        } else if (e.key === 'ArrowUp') {
                          e.preventDefault();
                          move(it.key, -1);
                        } else if ((e.key === 'Backspace' || e.key === 'Delete') && !locked) {
                          e.preventDefault();
                          setLevel(it.key, null);
                        }
                      }}
                    >
                      <td className="nw">{ITEM_TYPE_LABEL[it.type]}</td>
                      <td className="r">{it.no}</td>
                      <td>
                        <div className="row small" style={{ gap: 4 }}>
                          {it.codes.map((c) => (
                            <span key={c} className="tag mono">
                              {c}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="nw">
                        <span className="tag">{it.difficulty ? DIFFICULTY_LABEL[it.difficulty] : '-'}</span>
                      </td>
                      <td className="r">{it.points}</td>
                      <td className="nw">
                        <div className="lvset" role="group" aria-label={`${label} 성취수준`}>
                          {LEVELS.map((l) => (
                            <button
                              key={l}
                              tabIndex={-1}
                              className={`lv ${l}`}
                              aria-pressed={cur === l}
                              disabled={locked}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSel(it.key);
                                setLevel(it.key, cur === l ? null : l);
                              }}
                            >
                              {l}
                            </button>
                          ))}
                          {!cur && <span className="chip warn">미입력</span>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={6} className="muted">
                      해당하는 문항이 없습니다.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <section className="card" aria-labelledby="grp-h">
            <h2 id="grp-h">유형·난이도 집단 요약</h2>
            <div className="tbl-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>집단</th>
                    <th className="r">문항</th>
                    <th className="r">배점</th>
                    <th>타겟팅(문항 순)</th>
                    <th className="r">평균 가중치</th>
                  </tr>
                </thead>
                <tbody>
                  {GROUP_KEYS.map((k) => {
                    const g = groups[k];
                    return (
                      <tr key={k} className={g.count === 0 ? 'off' : undefined}>
                        <td>{groupLabel(k)}</td>
                        <td className="r">{g.count || '-'}</td>
                        <td className="r">{g.count ? g.points.toFixed() : '-'}</td>
                        <td className="mono">{g.count ? g.targetString : '해당 없음'}</td>
                        <td className="r">{g.count ? (g.weight ? fmt2(g.weight) : '타겟팅 필요') : '-'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="small muted">평균 가중치는 A=5, B=4, C=3, D=2, E=1의 문항 단순 평균입니다(배점 가중 아님). 정답률을 정할 때 참고합니다.</p>
            <IssueList issues={warns} />
          </section>
        </div>

        <aside className="side-panel" aria-label="선택한 문항의 공식 성취기준">
          <div className="card" style={{ gap: 10 }}>
            <h3>{selItem ? `${ITEM_TYPE_LABEL[selItem.type]} ${selItem.no}번 성취기준` : '문항을 선택하세요'}</h3>
            {selItem && selItem.codes.length === 0 && <p className="muted small">이 문항에서 성취기준 코드를 찾지 못했습니다.</p>}
            {selItem?.codes.map((c) => (
              <StandardView key={c} code={c} subject={s.meta.subject ?? s.info.subject} highlight={s.targeting[selItem.key] ?? null} />
            ))}
          </div>
        </aside>
      </div>

      <div className="actionbar">
        {locked ? (
          <>
            <span className="chip ok">타겟팅 확정됨</span>
            <button className="btn" onClick={() => dispatch({ t: 'confirmTargeting', on: false })}>
              확정 풀고 수정
            </button>
            <button className="btn primary spacer" onClick={next}>
              다음: 정답률 입력
            </button>
          </>
        ) : (
          <>
            <span className="small muted">
              {prog.missing.length > 0
                ? `미입력 ${prog.missing.length}문항이 남아 확정할 수 없습니다.`
                : '확정하면 교사들이 정답률을 입력할 수 있습니다.'}
            </span>
            <button
              className="btn primary spacer"
              disabled={prog.missing.length > 0}
              onClick={() => {
                dispatch({ t: 'confirmTargeting', on: true });
                next();
              }}
            >
              타겟팅 확정
            </button>
          </>
        )}
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { IssueList } from '../../app/IssueList';
import type { Boundary } from '../../domain/types';
import { boundariesFor, hasErrors } from '../../domain/types';
import { teacherCuts, validateRates } from '../../domain/written';
import { useWritten } from './context';
import type { SlotStatus } from './state';
import { groupInputs, groupSummaries } from './state';
import { RatesTable } from './RatesTable';

const STATUS: Record<SlotStatus, { label: string; cls: string }> = {
  empty: { label: '미입력', cls: 'gray' },
  editing: { label: '입력 중', cls: 'warn' },
  submitted: { label: '제출됨', cls: 'ok' },
};

export function RatesStep({ next }: { next: () => void }) {
  const { s, dispatch } = useWritten();
  const [active, setActive] = useState(s.slots[0]?.id ?? 'teacher1');
  const slot = s.slots.find((x) => x.id === active) ?? s.slots[0]!;
  const bs: readonly Boundary[] = boundariesFor(s.info.includeE);
  const gIn = useMemo(() => groupInputs(s.items), [s.items]);
  const groups = useMemo(() => groupSummaries(s.items, s.targeting), [s.items, s.targeting]);
  const issues = validateRates(gIn, slot.rates, bs);
  const cuts = teacherCuts(gIn, slot.rates, bs);
  const locked = slot.status === 'submitted' || !s.targetingConfirmed;
  const allDone = s.slots.every((x) => x.status === 'submitted');

  return (
    <div className="page" style={{ maxWidth: 'none' }}>
      <div className="notice info small">
        나이스 ‘예상정답률입력’ 화면과 같은 구성입니다. 각 수준의 <strong>최소능력자</strong>가 그 집단에서 얻을 것으로 예상하는 비율(%)을 0~100, 5% 단위로 입력합니다.
        서답형은 부분점수를 고려한 예상 득점률입니다. 빈칸은 미입력이며 0%와 다릅니다.
        <br />
        지금은 이 브라우저에서 대표 교사가 모든 칸을 대신 입력합니다. 초대한 교사가 각자 입력하는 기능은 4단계(로그인·공유)에서 연결됩니다.
      </div>

      <div className="row" role="tablist" aria-label="교사 칸">
        {s.slots.map((x) => (
          <button key={x.id} role="tab" aria-selected={x.id === slot.id} className={`btn small ${x.id === slot.id ? 'primary' : ''}`} onClick={() => setActive(x.id)}>
            {x.name || x.id} <span className={`chip ${STATUS[x.status].cls}`}>{STATUS[x.status].label}</span>
          </button>
        ))}
      </div>

      <section className="card" role="tabpanel" aria-label={`${slot.name} 정답률`}>
        <div className="row">
          <label className="f" style={{ flexDirection: 'row', alignItems: 'center' }}>
            교사 이름
            <input className="inp" value={slot.name} maxLength={20} onChange={(e) => dispatch({ t: 'slotName', id: slot.id, name: e.target.value })} />
          </label>
          <span className={`chip ${STATUS[slot.status].cls} spacer`}>{STATUS[slot.status].label}</span>
        </div>
        <RatesTable
          groups={groups}
          boundaries={bs}
          rates={slot.rates}
          cuts={cuts}
          issues={issues}
          editable={!locked}
          onRate={(group, boundary, value) => dispatch({ t: 'rate', id: slot.id, group, boundary, value })}
        />
        <IssueList issues={issues.filter((i) => i.code !== 'RATE_MISSING')} />
        {issues.some((i) => i.code === 'RATE_MISSING') && (
          <p className="small muted">빈칸 {issues.filter((i) => i.code === 'RATE_MISSING').length}개가 남아 있습니다.</p>
        )}
        <div className="row">
          {slot.status === 'submitted' ? (
            <button className="btn" onClick={() => dispatch({ t: 'reopen', id: slot.id })}>
              제출 취소하고 수정
            </button>
          ) : (
            <button className="btn primary" disabled={hasErrors(issues) || !s.targetingConfirmed} onClick={() => dispatch({ t: 'submit', id: slot.id })}>
              이 교사 칸 제출
            </button>
          )}
        </div>
      </section>

      <div className="actionbar">
        <span className="small muted">
          제출 {s.slots.filter((x) => x.status === 'submitted').length}/{s.slots.length}
          {allDone ? ' · 모든 칸이 제출되어 산출할 수 있습니다.' : ' · 모든 교사 칸이 제출되어야 산출합니다.'}
        </span>
        <button className="btn primary spacer" disabled={!allDone} onClick={next}>
          다음: 잠정 산출
        </button>
      </div>
    </div>
  );
}

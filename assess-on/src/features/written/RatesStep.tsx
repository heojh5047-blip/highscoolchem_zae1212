import { useMemo, useState } from 'react';
import { IssueList } from '../../app/IssueList';
import type { Boundary } from '../../domain/types';
import { boundariesFor, hasErrors } from '../../domain/types';
import { teacherCuts, validateRates } from '../../domain/written';
import { useWritten } from './context';
import type { SlotStatus } from './state';
import { groupInputs, groupSummaries, suggestIncludeE } from './state';
import { RatesTable } from './RatesTable';
import type { DbSlot } from './cloud';

const STATUS: Record<SlotStatus, { label: string; cls: string }> = {
  empty: { label: '미입력', cls: 'gray' },
  editing: { label: '입력 중', cls: 'warn' },
  submitted: { label: '제출됨', cls: 'ok' },
};

function SlotEditNote({ d, me }: { d: DbSlot | undefined; me: string }) {
  if (!d) return null;
  const who = d.uid ? (d.editedBy === d.uid ? '참여 교사 본인' : d.editedBy === me ? '대표 교사(대신 입력)' : '') : '';
  const when = d.editedAt ? new Date(d.editedAt).toLocaleString('ko-KR') : '';
  return (
    <p className="small muted">
      {d.uid ? '참여 교사가 연결된 칸입니다.' : '연결된 참여 교사가 없어 대표 교사가 입력하는 칸입니다.'}
      {when && ` 마지막 수정: ${when}${who ? ` · ${who}` : ''}`}
    </p>
  );
}

export function RatesStep({ next }: { next: () => void }) {
  const { s, dispatch, cloud } = useWritten();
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
        {cloud
          ? '초대한 교사는 각자 자기 칸에 입력하고 제출합니다. 대표 교사는 모든 칸을 보고 대신 입력하거나 제출을 취소할 수 있습니다(수정 기록이 남습니다).'
          : '이 화면은 저장 없이 대표 교사가 모든 칸을 대신 입력합니다. 교사를 초대해 각자 입력하려면 로그인 후 공동 평가를 만드세요.'}
      </div>
      {cloud?.status === 'reviewing' && (
        <div className="notice warn small">산출·검토 중이라 참여 교사 입력이 잠겨 있습니다. 대표 교사가 값을 고치면 입력 단계로 돌아갑니다.</div>
      )}

      <fieldset className="card levelset">
        <legend>평가단계</legend>
        <div className="row">
          {(
            [
              [false, '4단계 (A~D)', '분할점수 4개 · 나이스 평가단계 ‘5수준(A-E)’'],
              [true, '5단계 (A~E)', '분할점수 5개(E/미도달 경계 포함) · ‘5수준(A-E)+미도달’ · 공통과목 최소 성취수준 보장'],
            ] as const
          ).map(([on, label, hint]) => (
            <label key={label} className={`opt${s.info.includeE === on ? ' on' : ''}`}>
              <input
                type="radio"
                name="levels"
                checked={s.info.includeE === on}
                onChange={() => {
                  if (s.info.includeE === on) return;
                  const submitted = s.slots.filter((x) => x.status === 'submitted').length;
                  if (on && submitted && !window.confirm(`5단계로 바꿀까요?\n제출된 ${submitted}개 칸은 E 정답률을 확인해 다시 제출해야 합니다. 입력해 둔 값은 지워지지 않습니다.`)) return;
                  dispatch({ t: 'info', patch: { includeE: on } });
                }}
              />
              <span>
                <strong>{label}</strong>
                <span className="small muted"> {hint}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="small">
          자동 선택: 성취기준 코드가 <code>[10…]</code>(공통과목)이면 5단계, 그 외 과목은 4단계. 이 평가의 문항은{' '}
          <strong>{suggestIncludeE(s.items) ? '공통과목 → 5단계' : '공통과목이 아님 → 4단계'}</strong>
          {suggestIncludeE(s.items) !== s.info.includeE && <span className="chip warn" style={{ marginLeft: 6 }}>자동 선택과 다르게 바꿈</span>}
        </p>
        <p className="small muted">
          평가단계는 대표 교사가 정합니다. 나이스 ‘예상정답률입력’ 화면의 평가단계와 같게 고릅니다. 5단계를 고르면 E 정답률 칸이 열립니다. 바꿔도 입력해 둔 정답률은 지워지지 않으며, 4단계에서는 E 값을 숨기고 계산에서만 뺍니다.
        </p>
      </fieldset>

      <div className="row" role="tablist" aria-label="교사 칸">
        {s.slots.map((x) => (
          <button key={x.id} role="tab" aria-selected={x.id === slot.id} className={`btn small ${x.id === slot.id ? 'primary' : ''}`} onClick={() => setActive(x.id)}>
            {x.name || x.id} <span className={`chip ${STATUS[x.status].cls}`}>{STATUS[x.status].label}</span>
            {cloud?.snap.slots?.[x.id]?.uid ? <span className="chip teal">참여 교사</span> : null}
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
        {cloud && <SlotEditNote d={cloud.snap.slots?.[slot.id]} me={cloud.uid} />}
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

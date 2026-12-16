import { useState } from 'react';
import { useUnloadWarning } from '../../app/unsaved';
import { useWritten } from './context';
import { InfoStep } from './InfoStep';
import { ItemsStep } from './ItemsStep';
import { RatesStep } from './RatesStep';
import { OutputStep, ResultStep } from './ResultStep';
import type { StepId } from './state';
import { STEPS, isDirty, projectTitle, stepGate } from './state';
import { TargetingStep } from './TargetingStep';
import { ClosedResult } from './ClosedView';
import { InvitePanel } from './InvitePanel';
import { STATUS_LABEL } from './cloud';

export function WrittenPage() {
  const { cloud } = useWritten();
  if (cloud?.status === 'closed' && cloud.snap.meta && cloud.snap.result)
    return (
      <div className="page" style={{ maxWidth: 1100 }}>
        <div className="page-head">
          <div>
            <h1>지필평가 추정분할점수</h1>
            <p className="lead">최종 마감된 평가입니다. 원자료는 삭제되어 다시 산출할 수 없습니다.</p>
          </div>
          <a className="btn small spacer no-print" href="#/mine">
            나의 평가 목록
          </a>
        </div>
        <ClosedResult meta={cloud.snap.meta} result={cloud.snap.result} />
      </div>
    );
  return <WrittenSteps />;
}

function WrittenSteps() {
  const { s, dispatch, cloud } = useWritten();
  // 다시 열면 진행된 단계부터 보여 준다
  const [step, setStep] = useState<StepId>(() =>
    cloud?.status === 'reviewing' ? 'result' : s.targetingConfirmed ? 'rates' : s.itemsConfirmed ? 'targeting' : s.items.length ? 'items' : 'info',
  );
  const gate = stepGate(s);
  useUnloadWarning(!cloud && isDirty(s));
  // 확정이 풀려 지금 단계가 막히면, 열 수 있는 가장 가까운 앞 단계를 보여 준다.
  const idx = STEPS.findIndex((x) => x.id === step);
  let shownIdx = idx;
  while (shownIdx > 0 && gate[STEPS[shownIdx]!.id]) shownIdx--;
  const current = STEPS[shownIdx]!.id;
  const go = (id: StepId) => {
    setStep(id);
    window.scrollTo(0, 0);
  };
  const nextOf = (id: StepId) => () => {
    const k = STEPS.findIndex((x) => x.id === id);
    const n = STEPS[k + 1];
    if (n) go(n.id);
  };

  return (
    <div className="page" style={{ maxWidth: 1400 }}>
      <div className="page-head">
        <div>
          <h1>지필평가 추정분할점수</h1>
          <p className="lead">
            {projectTitle(s.info) || '새 평가'} ·{' '}
            {cloud ? (
              <>
                공동 평가 <span className={`chip ${STATUS_LABEL[cloud.status].cls}`}>{STATUS_LABEL[cloud.status].label}</span> · 입력하는 대로 서버에 저장됩니다.
              </>
            ) : (
              '저장 없이 계산 · 이 브라우저 메모리에서만 작업합니다.'
            )}
          </p>
        </div>
        {cloud ? (
          <a className="btn small spacer no-print" href="#/mine">
            나의 평가 목록
          </a>
        ) : (
        <button
          className="btn small spacer no-print"
          disabled={!isDirty(s)}
          onClick={() => {
            if (window.confirm('지금까지 입력한 내용을 모두 지우고 새로 시작할까요?')) {
              dispatch({ t: 'reset' });
              go('info');
            }
          }}
        >
          새로 시작
        </button>
        )}
      </div>
      {cloud?.error && (
        <div className="notice err row" role="alert">
          <span>{cloud.error}</span>
          <button className="btn small spacer" onClick={cloud.clearError}>
            확인
          </button>
        </div>
      )}
      {cloud && cloud.status !== 'closed' && <InvitePanel />}
      <nav aria-label="진행 단계">
        <ol className="steps">
          {STEPS.map((x) => (
            <li key={x.id}>
              <button aria-current={x.id === current ? 'step' : undefined} disabled={!!gate[x.id]} title={gate[x.id] ?? undefined} onClick={() => go(x.id)}>
                {x.label}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      {s.flash && (
        <div className="notice warn row" role="status">
          <span>{s.flash}</span>
          <button className="btn small spacer" onClick={() => dispatch({ t: 'dismissFlash' })}>
            확인
          </button>
        </div>
      )}
      {current === 'info' && <InfoStep next={nextOf('info')} />}
      {current === 'items' && <ItemsStep next={nextOf('items')} />}
      {current === 'targeting' && <TargetingStep next={nextOf('targeting')} />}
      {current === 'rates' && <RatesStep next={nextOf('rates')} />}
      {current === 'result' && <ResultStep next={nextOf('result')} />}
      {current === 'output' && <OutputStep />}
    </div>
  );
}

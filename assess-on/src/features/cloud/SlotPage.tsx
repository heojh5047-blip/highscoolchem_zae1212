import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../app/auth';
import { setSaveState } from '../../app/saveState';
import { useRunner } from '../written/CloudProvider';
import type { Boundary } from '../../domain/types';
import { boundariesFor, hasErrors } from '../../domain/types';
import type { RateTable } from '../../domain/written';
import { teacherCuts, validateRates } from '../../domain/written';
import { fb } from '../../lib/fb';
import type { DbMeta, DbSlot, DbWorking } from '../written/cloud';
import { EMPTY_SNAP, guestRatesUpdate, guestSubmitUpdate, infoTitle, toState } from '../written/cloud';
import { RatesTable } from '../written/RatesTable';
import { groupInputs, groupSummaries } from '../written/state';

/** 참여 교사: 자기 칸만 보고 입력·제출 */
export function SlotPage({ pid }: { pid: string }) {
  const a = useAuth();
  const uid = a.user?.uid ?? null;
  const [sid, setSid] = useState<string | null | undefined>(undefined);
  const [meta, setMeta] = useState<DbMeta | null | undefined>(undefined);
  const [working, setWorking] = useState<DbWorking | null>(null);
  const [slot, setSlot] = useState<DbSlot | null>(null);
  // 빠른 연속 입력 때 마지막 렌더가 아니라 최신 서버(로컬 반영) 값을 기준으로 쓴다
  const slotRef = useRef<DbSlot | null>(null);
  const { run, error: err } = useRunner();

  useEffect(() => {
    setSaveState({ mode: 'cloud', pending: 0, error: null });
    return () => setSaveState({ mode: 'local', pending: 0, error: null, online: true });
  }, []);

  // 배정 칸
  useEffect(() => {
    if (!uid) return;
    let off = () => {};
    let alive = true;
    void fb().then(async ({ db }) => {
      const { ref, onValue } = await import('firebase/database');
      if (!alive) return;
      off = onValue(
        ref(db, `projects/${pid}/membership/${uid}`),
        (s) => setSid((s.val() as string | null) ?? null),
        () => setSid(null),
      );
    });
    return () => {
      alive = false;
      off();
    };
  }, [pid, uid]);

  // 배정된 뒤: 메타·문항·자기 칸
  useEffect(() => {
    if (!uid || !sid) return;
    const off: (() => void)[] = [];
    let alive = true;
    void fb().then(async ({ db }) => {
      const { ref, onValue } = await import('firebase/database');
      if (!alive) return;
      off.push(onValue(ref(db, '.info/connected'), (s) => setSaveState({ online: s.val() === true })));
      off.push(onValue(ref(db, `projects/${pid}/meta`), (s) => setMeta(s.val() as DbMeta | null), () => setMeta(null)));
      off.push(onValue(ref(db, `projects/${pid}/working`), (s) => setWorking(s.val() as DbWorking | null), () => setWorking(null)));
      off.push(
        onValue(
          ref(db, `projects/${pid}/slots/${sid}`),
          (s) => {
            slotRef.current = s.val() as DbSlot | null;
            setSlot(slotRef.current);
          },
          () => setSlot(null),
        ),
      );
    });
    return () => {
      alive = false;
      off.forEach((f) => f());
    };
  }, [pid, uid, sid]);

  const st = useMemo(() => toState({ ...EMPTY_SNAP, meta: meta ?? null, working, slots: sid && slot ? { [sid]: slot } : null }), [meta, working, slot, sid]);
  const groups = useMemo(() => groupSummaries(st.items, st.targeting), [st.items, st.targeting]);
  const gIn = useMemo(() => groupInputs(st.items), [st.items]);

  if (!a.ready || sid === undefined) return <p className="muted">불러오는 중…</p>;
  if (!uid || !sid)
    return (
      <div className="page" style={{ maxWidth: 640 }}>
        <h1>공동 평가</h1>
        <div className="notice warn">
          이 평가에 배정된 칸이 없습니다. 승인 전이거나, 대표 교사가 연결을 해제했거나, 평가가 마감·삭제되었을 수 있습니다. 대표 교사에게 확인해 주세요.
        </div>
        <a className="btn" href="#/join">
          초대 링크로 다시 참여
        </a>
      </div>
    );
  if (meta === undefined || !slot) return <p className="muted">불러오는 중…</p>;
  if (!meta) return <div className="notice err">평가를 볼 수 없습니다.</div>;

  const bs: readonly Boundary[] = boundariesFor(meta.info.includeE);
  const revision = meta.revision;
  const submitted = slot.submitted === true && slot.submittedRev === revision;
  const rates: RateTable = slot.rates ?? {};
  const issues = validateRates(gIn, rates, bs);
  const cuts = teacherCuts(gIn, rates, bs);
  const editable = meta.status === 'collecting' && !submitted;
  const byOwner = slot.editedBy && slot.editedBy !== uid;

  const onRate = (g: keyof RateTable, b: Boundary, v: number | null) => {
    const cur = slotRef.current ?? slot;
    const base = cur.rates ?? {};
    const next: RateTable = { ...base, [g]: { ...(base[g] ?? {}), [b]: v } };
    void run(guestRatesUpdate(pid, sid, cur, next, uid, meta.info.includeE));
  };

  return (
    <div className="page" style={{ maxWidth: 'none' }}>
      <div className="page-head">
        <div>
          <h1>예상 정답률 입력</h1>
          <p className="lead">
            {infoTitle(meta.info)} · {slot.name} 교사 칸
          </p>
        </div>
      </div>
      {meta.status === 'draft' || meta.status === 'targeting' ? (
        <div className="notice info">대표 교사가 문항과 성취수준 타겟팅을 확정하면 입력이 열립니다. 이 화면을 열어 두면 자동으로 바뀝니다.</div>
      ) : meta.status === 'reviewing' ? (
        <div className="notice info">대표 교사가 산출·검토 중이라 입력이 잠겨 있습니다.</div>
      ) : submitted ? (
        <div className="notice ok">제출했습니다. 고치려면 대표 교사에게 제출 취소를 요청하세요.</div>
      ) : null}
      <p className="small muted">
        평가단계: <strong>{meta.info.includeE ? '5단계(A~E, 미도달 경계 포함)' : '4단계(A~D)'}</strong> · 대표 교사가 정합니다.
      </p>
      {byOwner && slot.editedAt && <div className="notice warn small">대표 교사가 이 칸을 수정했습니다({new Date(slot.editedAt).toLocaleString('ko-KR')}).</div>}
      {err && (
        <div className="notice err small" role="alert">
          {err}
        </div>
      )}
      {st.items.length > 0 && (meta.status === 'collecting' || meta.status === 'reviewing') && (
        <section className="card">
          <div className="notice info small">
            각 수준의 <strong>최소능력자</strong>가 그 집단에서 얻을 것으로 예상하는 비율(%)을 0~100, 5% 단위로 입력합니다. 입력하는 대로 저장됩니다. 빈칸은 미입력이며 0%와 다릅니다.
          </div>
          <RatesTable groups={groups} boundaries={bs} rates={rates} cuts={cuts} issues={issues} editable={editable} onRate={onRate} />
          {issues.some((i) => i.code === 'RATE_MISSING') && (
            <p className="small muted">빈칸 {issues.filter((i) => i.code === 'RATE_MISSING').length}개가 남아 있습니다.</p>
          )}
          <div className="row">
            <button
              className="btn primary"
              disabled={!editable || hasErrors(issues)}
              onClick={() => {
                if (window.confirm('제출할까요? 제출 뒤에는 대표 교사만 제출을 취소할 수 있습니다.')) void run(guestSubmitUpdate(pid, sid, slotRef.current ?? slot, revision, uid));
              }}
            >
              제출
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

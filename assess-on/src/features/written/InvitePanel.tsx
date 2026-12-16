import { useState } from 'react';
import { copyText } from '../../app/files';
import { useWritten } from './context';
import { approveUpdate, inviteUpdate, newInviteCode, revokeUpdate, unassignUpdate } from './cloud';

export function inviteLink(code: string): string {
  return `${window.location.origin}${window.location.pathname}#/join?code=${code}`;
}

function Expired({ at }: { at: number }) {
  // 만료 여부는 처음 그릴 때 시각 기준(렌더 순수성 유지)
  const [now] = useState(() => Date.now());
  return at <= now ? <span className="chip err">만료됨</span> : null;
}

/** 대표 교사: 초대 링크 발급·재발급·폐기, 참여 요청 승인·거절, 칸 연결 해제 */
export function InvitePanel() {
  const { s, cloud } = useWritten();
  const [msg, setMsg] = useState<string | null>(null);
  const [pick, setPick] = useState<Record<string, string>>({});
  if (!cloud) return null;
  const { snap, pid, uid, run } = cloud;
  const invite = snap.invite;
  const reqs = Object.entries(snap.joinRequests ?? {}).sort((a, b) => (a[1].at ?? 0) - (b[1].at ?? 0));
  const free = s.slots.filter((x) => !snap.slots?.[x.id]?.uid);
  const freeGuest = free.filter((x) => x.id !== 'teacher1');
  const linked = s.slots.filter((x) => snap.slots?.[x.id]?.uid);

  return (
    <details className="card no-print" open={reqs.length > 0 || undefined}>
      <summary>
        <strong>교사 초대·참여 관리</strong>{' '}
        <span className="small muted">
          연결 {linked.length}/{Math.max(0, s.slots.length - 1)}명
          {reqs.length > 0 && <span className="chip warn" style={{ marginLeft: 6 }}>참여 요청 {reqs.length}건</span>}
        </span>
      </summary>
      <div className="grid2" style={{ marginTop: 12 }}>
        <section>
          <h3>초대 링크</h3>
          {s.slots.length <= 1 && <div className="notice warn small">참여 교사 수가 1명(대표 교사만)입니다. 기본 정보에서 인원을 늘리세요.</div>}
          {invite ? (
            <>
              <p className="small">
                유효기간: {new Date(invite.expiresAt).toLocaleString('ko-KR')} <Expired at={invite.expiresAt} />
              </p>
              <input className="inp" readOnly value={inviteLink(invite.code)} aria-label="초대 링크" onFocus={(e) => e.currentTarget.select()} style={{ width: '100%' }} />
              <div className="row">
                <button className="btn small primary" onClick={async () => setMsg((await copyText(inviteLink(invite.code))) ? '초대 링크를 복사했습니다.' : '복사하지 못했습니다. 칸을 눌러 직접 복사해 주세요.')}>
                  링크 복사
                </button>
                <button className="btn small" onClick={() => void run(inviteUpdate(pid, newInviteCode(), invite.code))}>
                  새 링크로 바꾸기(이전 링크 폐기)
                </button>
                <button className="btn small danger" onClick={() => void run(revokeUpdate(pid, invite.code))}>
                  링크 폐기
                </button>
              </div>
            </>
          ) : (
            <div className="row">
              <button className="btn small primary" disabled={s.slots.length <= 1} onClick={() => void run(inviteUpdate(pid, newInviteCode(), null))}>
                초대 링크 만들기
              </button>
            </div>
          )}
          <p className="small muted">
            링크를 받은 교사는 로그인 없이 이름만 입력해 참여 요청을 보냅니다. 같은 학교 교과협의회 교사에게만 보내고, 승인한 사람만 자기 칸에 입력할 수 있습니다. 링크는 {`7일`} 뒤 만료됩니다.
          </p>
          {msg && <p className="small">{msg}</p>}
        </section>
        <section>
          <h3>참여 요청</h3>
          {reqs.length === 0 && <p className="small muted">대기 중인 요청이 없습니다.</p>}
          {reqs.map(([guid, r]) => (
            <div key={guid} className="row" style={{ borderBottom: '1px solid var(--line)', paddingBottom: 8 }}>
              <span>
                <strong>{r.name}</strong> <span className="small muted">{r.at ? new Date(r.at).toLocaleString('ko-KR') : ''}</span>
              </span>
              <select
                className="inp"
                aria-label={`${r.name} 배정 칸`}
                value={pick[guid] ?? freeGuest[0]?.id ?? ''}
                onChange={(e) => setPick({ ...pick, [guid]: e.target.value })}
              >
                {free.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
              <button
                className="btn small primary"
                disabled={free.length === 0}
                onClick={() => {
                  const slot = pick[guid] ?? freeGuest[0]?.id ?? free[0]?.id;
                  if (!slot) return;
                  try {
                    void run(approveUpdate(pid, snap, guid, slot, uid));
                  } catch (e) {
                    setMsg(e instanceof Error ? e.message : String(e));
                  }
                }}
              >
                승인
              </button>
              <button className="btn small" onClick={() => void run({ [`projects/${pid}/joinRequests/${guid}`]: null })}>
                거절
              </button>
            </div>
          ))}
          {reqs.length > 0 && free.length === 0 && <p className="small err">빈 칸이 없습니다. 기본 정보에서 인원을 늘리거나 연결을 해제하세요.</p>}
          <h3 style={{ marginTop: 16 }}>연결된 교사</h3>
          {linked.length === 0 && <p className="small muted">아직 없습니다.</p>}
          {linked.map((x) => (
            <div key={x.id} className="row">
              <span>
                {x.name} <span className="small muted">({x.id.replace('teacher', '')}번 칸)</span>
              </span>
              <button
                className="btn small"
                onClick={() => {
                  if (window.confirm(`${x.name} 교사의 연결을 해제할까요? 입력값은 남고, 다시 참여 요청을 승인하면 이어서 입력할 수 있습니다.`))
                    void run(unassignUpdate(pid, snap, x.id, uid));
                }}
              >
                연결 해제
              </button>
            </div>
          ))}
          <p className="small muted">다른 기기·브라우저로 다시 들어온 교사는 새 참여 요청으로 보입니다. 기존 칸의 연결을 해제한 뒤 그 칸으로 승인하세요.</p>
        </section>
      </div>
    </details>
  );
}

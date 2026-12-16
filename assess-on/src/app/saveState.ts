import { useSyncExternalStore } from 'react';

/** 상단 표시줄용 저장·연결 상태(공동 평가 화면이 갱신한다). */
export interface SaveState {
  mode: 'local' | 'cloud';
  online: boolean;
  pending: number;
  error: string | null;
}
let state: SaveState = { mode: 'local', online: true, pending: 0, error: null };
const subs = new Set<() => void>();

export function setSaveState(patch: Partial<SaveState>): void {
  state = { ...state, ...patch };
  subs.forEach((f) => f());
}
export function addPending(d: 1 | -1): void {
  setSaveState({ pending: Math.max(0, state.pending + d) });
}
export function useSaveState(): SaveState {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => state,
  );
}

export function saveLabel(s: SaveState): { text: string; warn: boolean } {
  if (s.mode === 'local') return { text: '저장: 이 브라우저에서만(서버 저장 없음)', warn: false };
  if (!s.online) return { text: '연결 끊김 · 다시 연결되면 저장됩니다', warn: true };
  if (s.error) return { text: '저장 실패 · 화면의 안내를 확인하세요', warn: true };
  if (s.pending > 0) return { text: '저장 중…', warn: false };
  return { text: '서버에 저장됨', warn: false };
}

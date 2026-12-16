import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from 'react';
import type { ProjectSnap, Status } from './cloud';
import type { Action, WrittenState } from './state';
import { initialState, reducer } from './state';

/** 공동 평가(서버 동기화) 화면에서만 있는 값 */
export interface CloudCtx {
  pid: string;
  uid: string;
  snap: ProjectSnap;
  status: Status;
  /** 다중 경로 업데이트 실행. 실패하면 오류 문구를 남기고 false */
  run: (u: Record<string, unknown>) => Promise<boolean>;
  error: string | null;
  clearError: () => void;
}

export interface WrittenCtx {
  s: WrittenState;
  dispatch: Dispatch<Action>;
  cloud: CloudCtx | null;
}

export const WrittenContext = createContext<WrittenCtx | null>(null);

/** 혼자 계산(저장 없음): 화면을 옮겨 다녀도 작업이 남도록 앱 최상위에 둔다(메모리에만 있음). */
export function WrittenProvider({ children }: { children: ReactNode }) {
  const [s, dispatch] = useReducer(reducer, undefined, initialState);
  return <WrittenContext.Provider value={{ s, dispatch, cloud: null }}>{children}</WrittenContext.Provider>;
}

export function useWritten(): WrittenCtx {
  const v = useContext(WrittenContext);
  if (!v) throw new Error('WrittenProvider 밖에서 사용');
  return v;
}

import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from 'react';
import type { Action, WrittenState } from './state';
import { initialState, reducer } from './state';

const Ctx = createContext<{ s: WrittenState; dispatch: Dispatch<Action> } | null>(null);

/** 화면을 옮겨 다녀도 작업이 남도록 앱 최상위에 둔다(메모리에만 있음). */
export function WrittenProvider({ children }: { children: ReactNode }) {
  const [s, dispatch] = useReducer(reducer, undefined, initialState);
  return <Ctx.Provider value={{ s, dispatch }}>{children}</Ctx.Provider>;
}

export function useWritten() {
  const v = useContext(Ctx);
  if (!v) throw new Error('WrittenProvider 밖에서 사용');
  return v;
}

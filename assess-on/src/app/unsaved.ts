import { useEffect } from 'react';

/** 저장되지 않는 입력이 있을 때 탭 닫기·새로고침 전에 브라우저 확인 창을 띄운다. */
export function useUnloadWarning(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const on = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', on);
    return () => window.removeEventListener('beforeunload', on);
  }, [active]);
}

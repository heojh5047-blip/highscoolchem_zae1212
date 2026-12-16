import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// 1단계(도메인) 전용 임시 진입점. UI는 3단계에서 시안 확인 후 구현한다.
function Placeholder() {
  return <p>ASSESS-ON 개발 중</p>;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Placeholder />
  </StrictMode>,
);

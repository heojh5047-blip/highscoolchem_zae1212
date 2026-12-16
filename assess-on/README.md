# ASSESS-ON

성취평가제 기반 추정분할점수 산출 지원 시스템 (개발: 여수고등학교 허재형)

> 현재 1단계(파싱·계산 도메인과 단위 테스트)까지 완료. 설치·실행·관리자 등록·보안·재배포 안내는 배포 단계에서 이 문서에 정리한다.

## 개발 명령

```bash
npm ci
npm test        # 단위 테스트(Vitest)
npm run lint
npm run typecheck
npm run build   # dist 생성 + 개발 자료 미포함 검사
```

## 폴더

- `src/domain/` 순수 파싱·계산 함수(브라우저 내부 실행)
  - `xlsx/` fflate 기반 최소 XLSX 읽기·쓰기(수식 미실행, 크기 상한)
  - `neis/` 나이스 문항정보표 파서(정답·출제자·학교 정보 미수집)
  - `weights.ts` 6집단 가중치, `written.ts` 지필 분할점수, `semester.ts` 학기말 계산
- `tests/unit/` 단위 테스트, `tests/fixtures/` 비식별 가공 fixture
- `reference/` 개발용 원본 자료(공식 PDF/HWP, 원본 샘플, 디자인 참고). **git·배포 제외**

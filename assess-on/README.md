# ASSESS-ON

성취평가제 기반 추정분할점수 산출 지원 시스템 (개발: 여수고등학교 허재형)

> 현재 3단계(화면)까지 완료. 학기말 계산과 지필평가 전 과정(문항정보표 → 타겟팅 → 정답률 → 잠정 산출 → 엑셀·인쇄)이 브라우저 메모리 안에서 동작한다. 로그인·공동 입력·최종 마감은 4단계(Firebase)에서 연결한다. 설치·실행·관리자 등록·보안·재배포 안내는 배포 단계에서 이 문서에 정리한다.

## 개발 명령

```bash
npm ci
npm test        # 단위 테스트(Vitest)
npm run lint
npm run typecheck
npm run build   # dist 생성 + 개발 자료 미포함 검사
npm run dev     # 개발 서버(http://localhost:5173)
```

## 폴더

- `src/app/` 화면 틀(상단 막대·사이드바·주소 #/written 등), 공용 도우미
- `src/features/` 화면: `written/`(지필 6단계, 상태는 `state.ts` 리듀서), `semester/`, `curriculum/`, `home/`, `guide/`, `pending/`(4단계 예정 화면 안내)
- `src/domain/` 순수 파싱·계산 함수(브라우저 내부 실행)
  - `xlsx/` fflate 기반 최소 XLSX 읽기·쓰기(수식 미실행, 크기 상한)
  - `neis/` 나이스 문항정보표 파서(정답·출제자·학교 정보 미수집)
  - `weights.ts` 6집단 가중치, `written.ts` 지필 분할점수, `semester.ts` 학기말 계산
  - `curriculum.ts` 공식 성취기준·성취수준 자료 형식 검사와 코드 조회
- `public/curriculum/2022/` 검증을 통과한 과목의 성취기준·성취수준 JSON(`index.json` + 교과군 파일)
- `tools/curriculum/` 공식 문서 → JSON 변환·대조 도구(사용법은 그 폴더 README)
- `tests/unit/` 단위 테스트, `tests/fixtures/` 비식별 가공 fixture
- `reference/` 개발용 원본 자료(공식 PDF/HWP, 원본 샘플, 디자인 참고). **git·배포 제외**

## 3단계 화면의 저장 원칙

- 입력값은 React 메모리에만 있다. 서버·localStorage·IndexedDB에 저장하지 않으며, 입력이 있을 때 탭을 닫으면 브라우저가 확인 창을 띄운다.
- 문항정보표는 브라우저 안에서만 읽고 버린다(정답·내용영역 열 미수집). 출력 엑셀은 사용자가 직접 내려받는 파일이다.
- 계산은 브라우저에서 한다. 서버 검증으로 표시하지 않는다.

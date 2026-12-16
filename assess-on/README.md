# ASSESS-ON

성취평가제 기반 추정분할점수 산출 지원 시스템 (개발: 여수고등학교 허재형)

> 현재 4단계(Firebase 연동)까지 완료, 실제 배포 전. 사용하는 Firebase 기능은 Authentication(이메일·비밀번호, 익명, Google), Realtime Database, Security Rules, Hosting뿐이다(Spark 요금제).

## 개발 명령

```bash
npm ci
npm test        # 단위 테스트(Vitest)
npm run lint
npm run typecheck
npm run build   # dist 생성 + 개발 자료 미포함 검사
npm run dev     # 개발 서버(http://localhost:5173) — 실제 Firebase(.env.local) 사용
npm run dev:emu # 에뮬레이터(auth·database, demo 프로젝트) + 개발 서버 — 실제 데이터에 닿지 않음
npm run rules:build  # tools/rules/build-rules.mjs → database.rules.json 생성
npm run test:rules   # 에뮬레이터에서 보안 규칙 권한 테스트(Java 21 이상 필요)
```

웹앱 구성값은 `.env.production`에 있다(공개 식별값이며 비밀 키가 아님, 보안은 Security Rules가 담당). `npm run dev`도 이 값을 쓰려면 `cp .env.production .env.local`.

## 폴더

- `src/app/` 화면 틀(상단 막대·사이드바·주소 #/written 등), 공용 도우미
- `src/features/` 화면: `written/`(지필 6단계, 상태는 `state.ts` 리듀서. `cloud.ts`가 서버 자료↔화면 상태 변환과 다중 경로 쓰기를 만든다), `cloud/`(참여·참여 교사 입력·나의 평가·관리자·공지), `account/`, `semester/`, `curriculum/`, `home/`, `guide/`
- `src/lib/` Firebase 초기화(처음 필요할 때 동적 로드)
- `tools/rules/` 보안 규칙 생성기, `tests/rules/` 규칙 권한 테스트
- `src/domain/` 순수 파싱·계산 함수(브라우저 내부 실행)
  - `xlsx/` fflate 기반 최소 XLSX 읽기·쓰기(수식 미실행, 크기 상한)
  - `neis/` 나이스 문항정보표 파서(정답·출제자·학교 정보 미수집)
  - `weights.ts` 6집단 가중치, `written.ts` 지필 분할점수, `semester.ts` 학기말 계산
  - `curriculum.ts` 공식 성취기준·성취수준 자료 형식 검사와 코드 조회
- `public/curriculum/2022/` 검증을 통과한 과목의 성취기준·성취수준 JSON(`index.json` + 교과군 파일)
- `tools/curriculum/` 공식 문서 → JSON 변환·대조 도구(사용법은 그 폴더 README)
- `tests/unit/` 단위 테스트, `tests/fixtures/` 비식별 가공 fixture
- `reference/` 개발용 원본 자료(공식 PDF/HWP, 원본 샘플, 디자인 참고). **git·배포 제외**

## 저장 원칙

- **학기말 계산**과 **지필 ‘저장 없이 계산’**: 입력값은 브라우저 메모리에만 있다. 서버·localStorage·IndexedDB에 저장하지 않는다.
- **지필 공동 평가**: 기본 정보, 문항 목록(유형·번호·성취기준·난이도·배점), 타겟팅, 교사별 정답률만 Realtime Database에 저장한다. 정답·내용영역·시험 원안·나이스 파일 원본은 저장하지 않으며 규칙도 허용 필드 외 저장을 거부한다.
- **최종 마감**은 결과(교사 번호별 분할점수·평균·편차, 이름·UID 없음) 저장과 원자료·초대 코드 삭제를 한 번의 쓰기로 처리하고, 규칙이 이를 검사한다. 마감 뒤에는 수정할 수 없다.
- 계산은 브라우저에서 한다. 규칙은 값의 범위·5% 단위·제출 조건·상태 전환을 검사하지만 분할점수 계산을 서버에서 검증하지는 않는다.

## 역할과 권한(규칙 요약)

| 역할 | 로그인 | 할 수 있는 일 |
|---|---|---|
| 대표 교사 | 이메일·비밀번호(이메일 인증 필수) | 평가 생성, 문항·타겟팅, 초대 링크, 참여 승인, 모든 칸 대리 입력·제출 취소, 산출·마감·삭제 |
| 참여 교사 | 초대 링크 + 이름(익명 로그인) | 승인된 자기 칸만 입력·제출(입력 단계에서만). 다른 칸·다른 평가는 읽을 수 없음 |
| 관리자 | Google + `admins/{UID}=true` | 운영 메타데이터·가입 교사 목록·공지·모든 평가 삭제·교사 계정 자료 삭제·사용 제한, 대표 교사 기능. 평가 원자료는 읽을 수 없음(초대 코드만 읽어 함께 삭제) |

Google 로그인만으로는 관리자가 되지 않는다. 다른 학교(다른 대표 교사)의 평가는 어떤 역할도 읽을 수 없다.

## Firebase 콘솔 준비(배포 전 1회)

1. Authentication → 로그인 방법: **이메일/비밀번호**, **익명**, **Google** 사용 설정
2. Authentication → 설정 → 승인된 도메인: `asses-on.web.app`, `asses-on.firebaseapp.com` 확인
3. Realtime Database: `asia-southeast1` 인스턴스 확인(규칙은 배포 명령으로 올린다)
4. 관리자 등록: 관리자 계정으로 사이트의 ‘관리자’ 화면(#/admin)에서 Google 로그인 → 표시된 UID를 복사 → 콘솔 Realtime Database에서 `admins/{UID}` 값을 `true`(불리언)로 추가

## 배포·재배포

```bash
npm ci && npm run lint && npm run typecheck && npm test && npm run test:rules && npm run build
npx firebase login          # 처음 한 번(배포하는 사람이 직접)
npx firebase deploy --only hosting,database --project asses-on
```

권한 테스트(`test:rules`)가 하나라도 실패하면 배포하지 않는다. `dist`에는 개발 자료(reference, 샘플, PDF)가 들어가지 않으며 `build`가 이를 검사한다.

## 교육과정 자료 이용 조건

- 성취기준 문장: 「교육부 고시 제2022-33호」 별책에서 옮김(국가의 고시, 저작권법 제7조).
- 성취수준(A~E) 문장: 교육부·한국교육과정평가원 보급 자료. 내려받을 때 비상업적 이용에 동의하고 받은 자료로, 이 서비스는 무료·비상업으로 원문을 고치지 않고 성취기준마다 출처(문서명·쪽)를 표시해 보여 준다. 유료화하거나 원문을 바꾸려면 이용 조건을 다시 확인한다.

## 알려진 제한

- 참여 교사는 익명 로그인이라 같은 브라우저에서만 이어서 입력할 수 있다. 다른 기기로 들어오면 대표 교사가 연결 해제 후 다시 승인한다.
- 관리자의 ‘계정 삭제’는 프로필·목록 색인·그 교사가 만든 평가를 지우지만 로그인 계정(Authentication)은 지우지 못한다(Cloud Functions 미사용). 같은 이메일로 새로 회원가입하게 하려면 콘솔 Authentication에서 UID로 찾아 삭제한다. 교사 본인의 회원 탈퇴는 로그인 계정까지 지운다.
- 관리자가 평가를 지워도 대표 교사의 ‘나의 평가’ 목록에는 ‘삭제된 평가’로 남으며, 본인이 목록에서 지울 수 있다.
- 학기말 계산은 서버에 저장하지 않으므로 사용 통계가 없다.

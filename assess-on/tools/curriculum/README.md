# 성취기준·성취수준 자료 변환 도구

공식 문서(교육과정 별책 PDF, 성취수준 현장 보급본 HWP/PDF)에서 성취기준과 성취기준별 성취수준을 뽑아
서로 대조한 뒤, **검증을 통과한 과목만** `public/curriculum/<버전>/`에 JSON으로 씁니다.
앱은 이 JSON을 원문 표시에만 씁니다. 성취수준 판단은 교사가 합니다.

원본 문서는 `reference/curriculum/2022/`(git 제외)에 둡니다. 원본과 중간 산출물(`out/`)은 배포물에 들어가지 않습니다.

## 준비

```bash
python3 -m venv /tmp/hwpenv
/tmp/hwpenv/bin/pip install pyhwp six pdfplumber
```

`pdftotext`(poppler-utils)도 필요합니다.

## 순서 (과학 예)

0. 여러 PDF를 한꺼번에 돌릴 때는 쪽 수가 많은 문서(영어 선택 82MB 등)에 몇 분 걸립니다.
1. HWP를 XML로 바꾸기: `/tmp/hwpenv/bin/hwp5proc xml "<성취수준>.hwp" > sci.xml`
2. 성취수준 표 추출(HWP): `python3 extract_hwp_levels.py sci.xml out/sci-hwp.json "<문서명>"`
3. 성취수준 표 추출(PDF): `/tmp/hwpenv/bin/python extract_pdf_levels.py "<성취수준>.pdf" out/sci11.json "<문서명>"`
4. 교육과정 별책 성취기준 추출: `python3 extract_curriculum_pdf.py "<별책>.pdf" out/sci-curr.json "<문서명>"`
5. 띄어쓰기 복원용 말뭉치(`out/corpus/*.txt`): 같은 폴더 PDF들의 `pdftotext -layout` 출력. 설정 파일 `lexiconTextFiles`에 나열합니다.
6. 대조·생성: `python3 build_dataset.py config.<교과군>.json` (science, korean, math, english, social, info, foreign2)
7. 색인: `python3 build_index.py public/curriculum/2022`

스크립트는 `assess-on/` 폴더에서 `python3 -I tools/curriculum/...`로 실행합니다(설정 파일의 경로가 이 폴더 기준).

## 과목이 탑재되는 조건 (build_dataset.py)

- 성취수준 문서의 코드 집합 = 교육과정 별책의 해당 과목 코드 집합(한 과목 = 한 코드 접두어)
- 수준이 A부터 빠짐없이 이어지고 3개 이상, 모든 서술문이 비어 있지 않고 문장(…다/…음/…함)으로 끝남
  (칸 경계를 잘못 잡아 문장이 잘리거나 다른 수준으로 넘어간 경우를 잡는다)
- 병합 칸(예: A·B 공통 서술)은 걸친 수준 모두에 같은 문장, `sharedLevels`에 기록
- 셀에 수식·그림 등 개체, 글꼴 전용 문자(U+E000–F8FF), `(cid:n)` 글자가 없음
- 추출 단계에서 그 과목 코드에 오류가 보고되지 않음
- 하나라도 어긋나면 그 과목 전체를 싣지 않습니다(`failed`). 앱에서는 '미탑재'로 보이고 교사가 직접 타겟팅합니다.

성취기준 문장은 늘 **고시문(별책)** 을 표시합니다. 성취수준 문서의 표기가 다르면 `notes`에 그 문서의 표기를 함께 남깁니다.

## 설정 파일(config.*.json) 선택 항목

- `exclude`: 싣지 않을 과목(등급 미산출: 과학탐구실험1·2, 사회·과학 융합 선택 9과목)
- `subjectNames`: 쪽 제목에서 과목명을 읽지 못하는 과목의 접두어→과목명(예: `12여지` → 여행지리)
- `withholdFormulaStandards`: 옮길 수 없는 문자가 든 **성취기준만** 서술문 없이(`withheld`) 싣고 과목은 탑재(수학, 제2외국어).
  수식을 추정해 글자로 바꾸지 않습니다.

## PDF 추출 세부

- 머리행 없이 다음 쪽으로 이어지는 표, 쪽 경계에서 잘린 수준 행(수준 문자 칸이 빈 행)을 앞 쪽에 잇습니다.
- 글자 간격 `X_TOL`(기본 1.5pt)보다 넓으면 띄어쓰기로 봅니다. 기본값 3pt는 좁게 조판된 줄의 띄어쓰기를 놓쳤습니다
  (pdftotext와 줄 단위 일치율: 역사 98.9% → 100%, 다른 문서는 같거나 향상).
- 라틴 문자 로마 숫자 오기(`[12영II-01-01]`)와 로마 숫자 뒤 하이픈(`[12영Ⅱ-01-01]`, 고시문)은 `[12영Ⅱ01-01]`로 맞춥니다.
  앱의 문항정보표 코드 읽기도 같은 규칙을 씁니다.
- 서로 다른 별책이 같은 접두어를 쓰는 경우가 있습니다(`12심독`: 심화 영어 독해와 작문 / 심화 독일어).
  앱은 문항정보표의 과목명으로 고르고, 고를 수 없으면 '판단 불가'로 표시합니다.

## 알려진 한계

- PDF에서 온 서술문(`spacingInferred: true`)은 줄바꿈 자리의 띄어쓰기를 추정합니다.
  HWP 원문이 있는 237개 성취기준으로 잰 정확도는 97.9%입니다(`eval_join.py`).
- 성취수준 문서가 없는 과목: 수학 일반·진로·융합 선택(대수, 미적분Ⅰ 등), 기술·가정 등. 과학 계열 전문 교과(정보과학, 14-1/14-2 문서)는 별책이 없어 보류.
- 공공누리 등 원문 이용 조건은 공개 배포 전에 확인해야 합니다.

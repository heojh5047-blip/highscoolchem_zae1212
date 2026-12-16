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

1. HWP를 XML로 바꾸기: `/tmp/hwpenv/bin/hwp5proc xml "<성취수준>.hwp" > sci.xml`
2. 성취수준 표 추출(HWP): `python3 extract_hwp_levels.py sci.xml out/sci-hwp.json "<문서명>"`
3. 성취수준 표 추출(PDF): `/tmp/hwpenv/bin/python extract_pdf_levels.py "<성취수준>.pdf" out/sci11.json "<문서명>"`
4. 교육과정 별책 성취기준 추출: `python3 extract_curriculum_pdf.py "<별책>.pdf" out/sci-curr.json "<문서명>"`
5. 띄어쓰기 복원용 말뭉치(`out/corpus/*.txt`): 같은 폴더 PDF들의 `pdftotext -layout` 출력. 설정 파일 `lexiconTextFiles`에 나열합니다.
6. 대조·생성: `python3 build_dataset.py config.science.json`
7. 색인: `python3 build_index.py public/curriculum/2022`

스크립트는 `assess-on/` 폴더에서 `python3 -I tools/curriculum/...`로 실행합니다(설정 파일의 경로가 이 폴더 기준).

## 과목이 탑재되는 조건 (build_dataset.py)

- 성취수준 문서의 코드 집합 = 교육과정 별책의 해당 과목 코드 집합
- 수준이 A부터 빠짐없이 이어지고 3개 이상, 모든 서술문이 비어 있지 않음
- 셀에 수식·그림 등 텍스트로 옮길 수 없는 개체가 없음
- 하나라도 어긋나면 그 과목 전체를 싣지 않습니다(`failed`). 앱에서는 '미탑재'로 보이고 교사가 직접 타겟팅합니다.

성취기준 문장은 늘 **고시문(별책)** 을 표시합니다. 성취수준 문서의 표기가 다르면 `notes`에 그 문서의 표기를 함께 남깁니다.

## 알려진 한계

- PDF에서 온 서술문(`spacingInferred: true`)은 줄바꿈 자리의 띄어쓰기를 추정합니다.
  HWP 원문이 있는 237개 성취기준으로 잰 정확도는 97.9%입니다(`eval_join.py`).
- 등급 미산출 과목(과학탐구실험1·2, 융합 선택 등)은 설정의 `exclude`로 싣지 않습니다.
- 공공누리 등 원문 이용 조건은 공개 배포 전에 확인해야 합니다.

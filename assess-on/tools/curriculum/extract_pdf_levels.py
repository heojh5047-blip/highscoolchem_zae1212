"""성취수준 PDF에서 '성취기준별 성취수준' 표를 좌표 기반으로 추출한다(pdfplumber 필요).

사용: python extract_pdf_levels.py <성취수준.pdf> <출력.json> <문서명>
- 표의 가로 괘선(행 경계)으로 수준 행(A~E)을 나누고, 수준 문자 칸 왼쪽=성취기준, 오른쪽=서술문으로 본다.
- '영역별 성취수준' 표는 건너뛴다.
- PDF 줄바꿈 지점의 공백 여부는 알 수 없으므로 각 셀을 '줄 목록'(lines)으로 저장하고,
  공백 복원은 join_lines.py에서 별도로 수행·평가한다.
"""
import json
import re
import sys

import pdfplumber

CODE_RE = re.compile(r'\[\s*(\d{1,2})\s*([가-힣A-Za-zⅠ-Ⅹ·]+(?:\s*[0-9Ⅰ-Ⅹ]+\s*-)?)\s*(\d{2})\s*-\s*(\d{2})\s*\]')
LETTERS = {'A', 'B', 'C', 'D', 'E'}
SUBJECT_RE = re.compile(r'^\s*([ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+)\s*$')


def norm_code(m):
    return f'[{m.group(1)}{re.sub(r"\s+", "", m.group(2))}{m.group(3)}-{m.group(4)}]'


def lines_of(words):
    """단어들을 줄로 묶는다(top 2pt 이내 같은 줄)."""
    ws = sorted(words, key=lambda w: (round(w['top'], 0), w['x0']))
    lines = []
    for w in ws:
        if lines and abs(lines[-1]['top'] - w['top']) <= 2.5:
            lines[-1]['words'].append(w)
        else:
            lines.append({'top': w['top'], 'words': [w]})
    out = []
    for ln in sorted(lines, key=lambda l: l['top']):
        ln['words'].sort(key=lambda w: w['x0'])
        out.append(' '.join(w['text'] for w in ln['words']))
    return out


def in_box(w, x0, x1, top, bottom):
    cx = (w['x0'] + w['x1']) / 2
    cy = (w['top'] + w['bottom']) / 2
    return x0 <= cx <= x1 and top <= cy <= bottom


def page_heading(page_words):
    """쪽 상단 장 제목(예: 'Ⅲ' 다음 줄 '통합과학1 성취수준')에서 과목명 추정."""
    top_words = [w for w in page_words if w['top'] < 110]
    text = ' '.join(lines_of(top_words))
    m = re.search(r'([ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+)\s+(.+?)\s*성취수준', text)
    return m.group(2).strip() if m else None


def main(pdf_path, out_path, doc):
    pdf = pdfplumber.open(pdf_path)
    standards = []
    issues = []
    cur = None  # 진행 중인 성취기준(표가 쪽을 넘을 때 이어짐)
    subject = None
    area = None

    def flush():
        nonlocal cur
        if cur:
            standards.append(cur)
        cur = None

    for pno, page in enumerate(pdf.pages, start=1):
        words = page.extract_words(use_text_flow=False, keep_blank_chars=False)
        h = page_heading(words)
        if h:
            subject = h
        tables = page.find_tables()
        level_tables = []
        for t in tables:
            x0, top, x1, bottom = t.bbox
            head = [w['text'] for w in words if in_box(w, x0, x1, top, top + 30)]
            hs = ''.join(head)
            if '성취기준별성취수준' in hs and '영역별' not in hs:
                level_tables.append(t)
        # 표 밖 영역 제목 '(1) 과학의 기초'
        for ln in lines_of([w for w in words if not any(in_box(w, *t.bbox[0::2], t.bbox[1], t.bbox[3]) for t in tables)]):
            m = re.match(r'^\((\d+)\)\s*(.+)$', ln.strip())
            if m and len(ln) < 50:
                area = m.group(2).strip()
        for t in level_tables:
            x0, ttop, x1, tbottom = t.bbox
            # 수준 문자 칸
            letter_cells = []
            for c in t.cells:
                cw = [w for w in words if in_box(w, c[0], c[2], c[1], c[3])]
                if len(cw) == 1 and cw[0]['text'] in LETTERS and (c[2] - c[0]) < 60:
                    letter_cells.append((c, cw[0]['text']))
            if not letter_cells:
                continue
            lx0 = min(c[0] for c, _ in letter_cells)
            lx1 = max(c[2] for c, _ in letter_cells)
            # 성취기준 칸(병합 셀): 표 왼쪽 끝부터 이어지는 가로 괘선으로 성취기준 묶음을 나눈다.
            head_bottom = min(c[1] for c, _ in letter_cells)
            ys = sorted({
                round(ln['top'], 1)
                for ln in page.lines + [{'x0': e['x0'], 'x1': e['x1'], 'top': e['top'], 'bottom': e['bottom']} for e in page.rects if e['height'] < 2]
                if abs(ln['top'] - ln['bottom']) < 2 and ln['x0'] <= x0 + 3 and ln['x1'] >= lx0 - 1
                and head_bottom - 2 <= ln['top'] <= tbottom + 2
            })
            if not ys or ys[0] > head_bottom + 2:
                ys = [head_bottom] + ys
            if ys[-1] < tbottom - 2:
                ys.append(tbottom)
            std_cells = [(x0, a, lx0, b) for a, b in zip(ys, ys[1:]) if b - a > 4]
            letter_cells.sort(key=lambda x: x[0][1])
            for sc in std_cells:
                rows = [(c, l) for c, l in letter_cells if sc[1] - 1 <= (c[1] + c[3]) / 2 <= sc[3] + 1]
                if not rows:
                    continue
                std_lines = lines_of([w for w in words if in_box(w, sc[0], sc[2], sc[1], sc[3])])
                joined = ' '.join(std_lines)
                m = CODE_RE.search(joined)
                first_letter = rows[0][1]
                continuing = cur is not None and (not m or (cur['code'] == norm_code(m))) and first_letter != 'A'
                if not continuing:
                    flush()
                    code = norm_code(m) if m else None
                    cur = {
                        'code': code, 'subject': subject, 'area': area, 'stdLines': [], 'levels': {},
                        'source': {'doc': doc, 'pages': []},
                    }
                    if not code:
                        issues.append({'level': 'error', 'page': pno, 'msg': '성취기준 셀에서 코드를 찾지 못함', 'text': joined[:60]})
                cur['stdLines'].extend(std_lines)
                if pno not in cur['source']['pages']:
                    cur['source']['pages'].append(pno)
                for (c, letter) in rows:
                    desc = lines_of([w for w in words if in_box(w, lx1, x1, c[1], c[3])])
                    if letter in cur['levels']:
                        issues.append({'level': 'error', 'page': pno, 'code': cur['code'], 'msg': f'{letter} 중복'})
                    cur['levels'][letter] = desc
    flush()
    # 성취기준 줄에서 코드 앞뒤 분리
    for s in standards:
        joined = ' '.join(s['stdLines'])
        m = CODE_RE.search(joined)
        s['stdAfterCode'] = joined[m.end():].strip() if m else joined
    json.dump({'doc': doc, 'standards': standards, 'issues': issues}, open(out_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'{doc}: standards={len(standards)} issues={len(issues)}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])

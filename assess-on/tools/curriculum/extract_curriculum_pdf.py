"""교육과정 별책 PDF에서 '나. 성취기준' 목록의 코드·원문·쪽을 추출한다.

사용: python3 extract_curriculum_pdf.py <별책.pdf> <출력.json> <문서명>
- pdftotext -layout 결과를 쪽(\\f) 단위로 읽는다.
- 줄 첫머리가 [코드]인 항목만 성취기준으로 본다('• [코드]'로 시작하는 해설·고려사항은 제외).
- 한국어 PDF 줄바꿈은 공백 여부를 알 수 없으므로 원문(text)은 줄을 ' '로 이은 '추정 원문'이며,
  교차 검증에는 공백을 모두 뺀 key를 사용한다.
"""
import json
import re
import subprocess
import sys

CODE_AT_START = re.compile(r'^\s{0,6}\[\s*(\d{1,2})\s*([가-힣A-Za-zⅠ-Ⅹ·]+(?:\s*[0-9Ⅰ-Ⅹ]+\s*-)?)\s*(\d{2})\s*-\s*(\d{2})\s*\]\s*(.*)$')
STOP = re.compile(r'^\s*(<|•|◦|○|\(가\)|\(나\)|\(다\)|\(\d+\)|[가-하]\.\s|\d+\s*$|\[\s*\d)')


def norm_code(m):
    return f'[{m.group(1)}{re.sub(r"\s+", "", m.group(2))}{m.group(3)}-{m.group(4)}]'


def strip_ws(s):
    return re.sub(r'\s+', '', s).replace('⋅', '·').replace('ㆍ', '·').replace('･', '·')


def main(pdf, out, doc):
    txt = subprocess.run(['pdftotext', '-layout', pdf, '-'], capture_output=True, check=True).stdout.decode('utf-8', 'replace')
    pages = txt.split('\f')
    found = {}
    dups = []
    for pno, page in enumerate(pages, start=1):
        lines = page.split('\n')
        i = 0
        while i < len(lines):
            m = CODE_AT_START.match(lines[i])
            if not m:
                i += 1
                continue
            code = norm_code(m)
            parts = [m.group(5).strip()]
            j = i + 1
            while j < len(lines):
                ln = lines[j]
                if not ln.strip() or STOP.match(ln) or CODE_AT_START.match(ln):
                    break
                parts.append(ln.strip())
                j += 1
            text = ' '.join(p for p in parts if p)
            ent = {'code': code, 'text': text, 'key': strip_ws(text), 'page': pno, 'lines': [p for p in parts if p]}
            if code in found:
                dups.append({'code': code, 'pages': [found[code]['page'], pno]})
            else:
                found[code] = ent
            i = j
    json.dump({'doc': doc, 'standards': list(found.values()), 'duplicates': dups}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'{doc}: standards={len(found)} duplicates={len(dups)}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])

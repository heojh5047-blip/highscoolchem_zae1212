"""성취수준 현장 보급본(HWP → `hwp5proc xml`)에서 '성취기준별 성취수준' 표를 추출한다.

사용: python3 extract_hwp_levels.py <hwp5proc-xml> <출력.json> <문서명>
- '영역별 성취수준' 표는 추출하지 않는다(혼동 금지).
- 수식·그림 등 텍스트로 옮길 수 없는 개체가 있는 셀은 issues에 기록하고 해당 성취기준은 검증 실패로 둔다.
"""
import json
import re
import sys
import xml.etree.ElementTree as ET

CODE_RE = re.compile(r'\[\s*(\d{1,2})\s*([가-힣A-Za-zⅠ-Ⅹ·]+(?:\s*[0-9Ⅰ-Ⅹ]+\s*-)?)\s*(\d{2})\s*-\s*(\d{2})\s*\]')
ROMAN_HEAD = re.compile(r'^\s*([ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+)\s*\.\s*(.+?)\s*$')
AREA_HEAD = re.compile(r'^\s*\((\d+)\)\s*(.+?)\s*$')
PLAIN_CHARS = {'PARAGRAPH_BREAK', 'LINE_BREAK', 'TAB'}
LAYOUT_TAGS = {'ColumnsDef', 'SectionDef', 'PageDef', 'FootnoteShape', 'PageBorderFill'}


def norm_code(m):
    return f'[{m.group(1)}{re.sub(r"\s+", "", m.group(2))}{m.group(3)}-{m.group(4)}]'


def para_text(p, flags):
    out = []
    for ls in p:
        if ls.tag != 'LineSeg':
            continue
        for el in ls:
            if el.tag == 'Text' and el.text:
                out.append(el.text)
            elif el.tag == 'ControlChar':
                name = el.get('name', '')
                if name == 'LINE_BREAK':
                    out.append('\n')
                elif name == 'TAB':
                    out.append(' ')
                elif name not in PLAIN_CHARS:
                    flags.add(name or el.get('kind', 'CONTROL'))
            elif el.tag not in LAYOUT_TAGS:
                # 수식(Control/EqEdit)·그림·표 등 인라인 개체: 텍스트로 옮길 수 없으므로 표시
                kinds = {x.tag for x in el.iter()} - {el.tag}
                flags.add('EQUATION' if 'EqEdit' in kinds else el.tag)
    # 문단에 붙은 컨트롤(수식/그림/표)
    for ch in p:
        if ch.tag not in ('LineSeg', 'CharShape', 'ParaShape', 'LineSegs', 'RangeTags', 'ParaText', 'ParaCharShape', 'ParaLineSeg', 'ParaRangeTag'):
            flags.add(ch.tag)
    return ''.join(out)


def cell_info(cell):
    flags = set()
    paras = []
    for ch in cell:
        if ch.tag == 'Paragraph':
            paras.append(para_text(ch, flags))
        elif ch.tag == 'ColumnSet':
            # 단 정의(ColumnsDef)가 들어간 셀은 문단이 ColumnSet 아래에 놓인다.
            for p in ch:
                if p.tag == 'Paragraph':
                    paras.append(para_text(p, flags))
                else:
                    flags.add('ColumnSet/' + p.tag)
        else:
            flags.add('Cell/' + ch.tag)
    return '\n'.join(paras), flags


def table_cells(tc):
    body = tc.find('TableBody')
    cells = []
    if body is None:
        return cells
    for row in body.findall('TableRow'):
        for cell in row.findall('TableCell'):
            text, flags = cell_info(cell)
            cells.append({
                'row': int(cell.get('row')), 'col': int(cell.get('col')),
                'rowspan': int(cell.get('rowspan', '1')), 'colspan': int(cell.get('colspan', '1')),
                'text': text, 'flags': sorted(flags),
            })
    return cells


def walk(node):
    for child in node:
        if child.tag == 'TableControl':
            yield ('table', child)
        elif child.tag == 'Paragraph':
            flags = set()
            t = para_text(child, flags)
            if t.strip():
                yield ('para', t)
            yield from walk(child)
        else:
            yield from walk(child)


def clean_ws(s):
    """줄바꿈·연속 공백을 한 칸으로. 원문 공백 위치 자체는 보존한다."""
    return re.sub(r'[ \t 　]+', ' ', s.replace('\n', ' ')).strip()


def split_standard(text):
    """표준 셀: '[코드] 원문 <탐구 활동> ...' → (code, 원문, 탐구활동)"""
    m = CODE_RE.search(text)
    if not m:
        return None, clean_ws(text), ''
    rest = text[m.end():]
    inquiry = ''
    k = rest.find('<탐구')
    if k >= 0:
        inquiry = rest[k:]
        rest = rest[:k]
    return norm_code(m), clean_ws(rest), clean_ws(inquiry)


def main(xml_path, out_path, doc_name):
    root = ET.parse(xml_path).getroot()
    subject = None
    part = None
    area = None
    standards = []
    issues = []
    seen = set()
    for kind, val in walk(root.find('BodyText')):
        if kind == 'para':
            line = val.strip()
            m = ROMAN_HEAD.match(line)
            if m and len(line) < 40:
                # 'Ⅳ. 화학' 또는 'Ⅳ. 고등학교 인공지능 기초 성취수준'
                subject = re.sub(r'\s*성취수준$', '', re.sub(r'^고등학교\s*', '', m.group(2)))
                part = None
                continue
            a = AREA_HEAD.match(line)
            if a and len(line) < 60 and '-' not in a.group(2)[-3:]:
                area = a.group(2)
            continue
        cells = table_cells(val)
        head = [c['text'].strip() for c in cells if c['row'] == 0]
        if len(head) == 2 and head[0] in ('1', '2', '3') and head[1] == '':
            part = head[0]
            continue
        if not (len(head) >= 2 and head[0].replace(' ', '') in ('교육과정성취기준', '성취기준') and head[1].replace(' ', '') == '성취기준별성취수준'):
            continue
        # 표 해석
        std_cells = [c for c in cells if c['col'] == 0 and c['row'] > 0]
        for sc in std_cells:
            code, text, inquiry = split_standard(sc['text'])
            ctx = f'{subject} > {area} (행 {sc["row"]})'
            if not code:
                issues.append({'level': 'error', 'where': ctx, 'msg': '성취기준 셀에서 코드를 찾지 못함', 'text': sc['text'][:80]})
                continue
            levels = {}
            shared_spans = {}
            flagged = set(sc['flags'])
            for r in range(sc['row'], sc['row'] + sc['rowspan']):
                # 행 r에 걸친 셀(위에서 병합되어 내려온 셀 포함). 서술문 칸이 여러 수준에 걸쳐 병합되면
                # 그 서술문은 걸친 모든 수준에 해당한다(예: A·B 공통 서술).
                row = sorted([c for c in cells if c['row'] <= r < c['row'] + c['rowspan'] and c['col'] > 0], key=lambda c: c['col'])
                if not row:
                    continue
                letter = row[0]['text'].strip()
                desc_cells = row[1:]
                for c in desc_cells:
                    if c['rowspan'] > 1:
                        shared_spans.setdefault((c['row'], c['col']), []).append(letter)
                if letter not in ('A', 'B', 'C', 'D', 'E'):
                    issues.append({'level': 'error', 'where': ctx, 'msg': f'수준 문자 인식 실패: {letter!r}', 'code': code})
                    continue
                desc = clean_ws(' '.join(c['text'] for c in desc_cells))
                for c in row:
                    flagged.update(c['flags'])
                if letter in levels:
                    issues.append({'level': 'error', 'where': ctx, 'msg': f'{letter} 수준 중복', 'code': code})
                levels[letter] = desc
            if code in seen:
                issues.append({'level': 'error', 'where': ctx, 'msg': '코드 중복', 'code': code})
            seen.add(code)
            ent = {
                'code': code, 'subject': subject, 'area': area, 'text': text, 'inquiry': inquiry,
                'levels': levels, 'source': {'doc': doc_name, 'section': f'{subject} > 1. 성취기준별 성취수준 > {area}'},
            }
            shared = [''.join(sorted(v)) for v in shared_spans.values() if len(v) > 1]
            if shared:
                ent['sharedLevels'] = shared
            if flagged:
                ent['objectFlags'] = sorted(flagged)
                issues.append({'level': 'error', 'where': ctx, 'msg': f'텍스트로 옮길 수 없는 개체 포함: {sorted(flagged)}', 'code': code})
            standards.append(ent)
    json.dump({'doc': doc_name, 'standards': standards, 'issues': issues}, open(out_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    subs = {}
    for s in standards:
        subs.setdefault(s['subject'], 0)
        subs[s['subject']] += 1
    print(f'standards={len(standards)} issues={len(issues)}')
    for k, v in subs.items():
        print(f'  {k}: {v}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])

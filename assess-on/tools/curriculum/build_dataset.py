"""검증을 통과한 성취기준·성취수준만 public/curriculum/<개정>/ 정적 JSON으로 만든다.

사용: python3 build_dataset.py tools/curriculum/config.science.json
검증 조건(과목 단위, 하나라도 실패하면 그 과목은 탑재하지 않음):
  1) 성취수준 문서의 코드 집합 = 교육과정 별책의 해당 과목 코드 집합
  2) 성취수준 문서의 성취기준 원문이 별책 원문과 글자 단위(공백 제외) 일치. 다르면 별책(고시문)을 쓰고 notes에 기록
  3) 각 성취기준에 수준 서술문이 비어 있지 않고 A부터 연속(A~E 또는 A~C)
  4) 텍스트로 옮길 수 없는 개체(수식·그림) 없음
성취기준 원문은 교육과정 별책(고시문) 글자를 기준으로 하고, 띄어쓰기는 줄바꿈이 아닌 위치의 증거를 모든 출처에서 모아 정한다.
"""
import datetime
import difflib
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from join_lines import Lexicon, decide, join  # noqa: E402

DOT = str.maketrans({'⋅': '·', 'ㆍ': '·', '･': '·'})


def chars_and_gaps(lines):
    """줄 목록 → (공백 제외 글자열, 각 글자 뒤 간격: 'S'공백 'N'붙음 'W'줄바꿈)"""
    chars, gaps = [], []
    for li, ln in enumerate(lines):
        ln = ln.translate(DOT).strip()
        for i, ch in enumerate(ln):
            if ch.isspace():
                if gaps:
                    gaps[-1] = 'S'
                continue
            chars.append(ch)
            gaps.append('N')
        if gaps and li < len(lines) - 1:
            if gaps[-1] == 'N':
                gaps[-1] = 'W'
    if gaps:
        gaps[-1] = 'E'
    return ''.join(chars), gaps


def reconstruct(base_lines, witnesses, lex):
    """base(고시문) 글자를 유지하고, 간격은 증인들의 줄 안 증거 → 휴리스틱 순으로 정한다."""
    bchars, bgaps = chars_and_gaps(base_lines)
    decided = list(bgaps)
    inferred = 0
    for wlines in witnesses:
        wchars, wgaps = chars_and_gaps(wlines)
        sm = difflib.SequenceMatcher(None, bchars, wchars, autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag != 'equal':
                continue
            for k in range(i2 - i1):
                bi, wi = i1 + k, j1 + k
                if bi == i2 - 1 and wi == j2 - 1 and i2 != len(bchars):
                    continue  # 정렬 구간 경계의 간격은 신뢰하지 않음
                if decided[bi] == 'W' and wgaps[wi] in ('S', 'N'):
                    decided[bi] = wgaps[wi]
    out = []
    # 남은 줄바꿈 간격: 휴리스틱
    for i, ch in enumerate(bchars):
        out.append(ch)
        g = decided[i]
        if g == 'S':
            out.append(' ')
        elif g == 'W':
            # 앞뒤 어절 조각 구하기
            left = ''.join(out).split(' ')[-1]
            j = i + 1
            right = ''
            while j < len(bchars):
                right += bchars[j]
                if decided[j] in ('S', 'W', 'E'):
                    break
                j += 1
            sp, _ = decide(left, right, lex)
            inferred += 1
            if sp:
                out.append(' ')
    return ''.join(out).strip(), inferred


def strip_key(s):
    return re.sub(r'\s+', '', s.translate(DOT))


def main(cfg_path):
    cfg = json.load(open(cfg_path, encoding='utf-8'))
    lex = Lexicon()
    for f in cfg.get('lexiconTextFiles', []):
        lex.add_lines(open(f, encoding='utf-8').read().split('\n'))
    curriculum = {}
    for f in cfg['curriculum']:
        for s in json.load(open(f, encoding='utf-8'))['standards']:
            curriculum[s['code']] = s
    excluded = cfg.get('exclude', {})
    report = {'generatedAt': datetime.date.today().isoformat(), 'subjects': [], 'excluded': excluded}
    subjects_out = []
    excluded_out = []
    for src in cfg['levelSources']:
        data = json.load(open(src['file'], encoding='utf-8'))
        by_subject = {}
        for s in data['standards']:
            by_subject.setdefault(s['subject'], []).append(s)
        for subject, items in by_subject.items():
            if subject in excluded:
                report['subjects'].append({'subject': subject, 'status': 'excluded', 'reason': excluded[subject]})
                excluded_out.append({'name': subject, 'prefixes': sorted({code_prefix(s['code']) for s in items if s['code']}), 'reason': excluded[subject]})
                continue
            problems, notes = [], []
            prefixes = sorted({code_prefix(s['code']) for s in items if s['code']})
            codes = {s['code'] for s in items}
            cur_codes = {c for c in curriculum if code_prefix(c) in prefixes}
            if not cur_codes:
                problems.append('교육과정 별책에서 해당 과목 코드를 찾지 못함')
            if codes != cur_codes:
                problems.append(f'코드 집합 불일치: 성취수준만 {sorted(codes - cur_codes)}, 별책만 {sorted(cur_codes - codes)}')
            standards = []
            inferred_total = 0
            for s in items:
                code = s['code']
                if s.get('objectFlags'):
                    problems.append(f'{code}: 수식·그림 등 개체 포함')
                levels_keys = sorted(s['levels'])
                expect = 'ABCDE'[: len(levels_keys)]
                if ''.join(levels_keys) != expect or len(levels_keys) < 3:
                    problems.append(f'{code}: 수준 구성 이상 {levels_keys}')
                if code not in curriculum:
                    continue
                off = curriculum[code]
                lv_std = s['text'] if src['kind'] == 'hwp' else s['stdAfterCode']
                if strip_key(lv_std) != off['key']:
                    notes.append({'code': code, 'note': '성취수준 문서의 성취기준 표기가 교육과정 고시문과 달라 고시문을 표시함', 'levelsDocText': lv_std})
                wit = [[lv_std]] if src['kind'] == 'hwp' else [split_after_code(s['stdLines'])]
                text, inf = reconstruct(off['lines'], wit, lex)
                inferred_total += inf
                levels = {}
                spacing_inferred = False
                for L in levels_keys:
                    v = s['levels'][L]
                    if isinstance(v, list):
                        t, u = join(v, lex)
                        levels[L] = re.sub(r'\s+', ' ', t).strip()
                        spacing_inferred = spacing_inferred or len(v) > 1
                    else:
                        levels[L] = v
                    if not levels[L]:
                        problems.append(f'{code}: {L} 서술문 비어 있음')
                ent = {
                    'code': code, 'area': s.get('area'), 'text': text, 'levels': levels,
                    'source': {
                        'standard': {'doc': cfg['curriculumDocName'], 'page': off['page']},
                        'levels': {'doc': s['source']['doc'], **({'pages': s['source']['pages']} if 'pages' in s['source'] else {'section': s['source'].get('section')})},
                    },
                }
                if spacing_inferred:
                    ent['spacingInferred'] = True
                standards.append(ent)
            status = 'verified' if not problems else 'failed'
            report['subjects'].append({'subject': subject, 'status': status, 'count': len(items), 'problems': problems, 'notes': notes, 'inferredStdBreaks': inferred_total})
            if status == 'verified':
                subjects_out.append({
                    'name': subject, 'prefixes': prefixes, 'group': cfg['group'], 'levelSet': ''.join(sorted(items[0]['levels'])),
                    'levelsDoc': data['doc'], 'levelsKind': src['kind'], 'standards': sorted(standards, key=lambda x: x['code']), 'notes': notes,
                })
    os.makedirs(cfg['outDir'], exist_ok=True)
    out = {
        'schema': 1, 'curriculum': cfg['curriculum_version'], 'group': cfg['group'], 'generatedAt': report['generatedAt'],
        'disclaimer': cfg['disclaimer'], 'subjects': subjects_out,
        'excluded': sorted(excluded_out, key=lambda x: x['name']),
    }
    with open(os.path.join(cfg['outDir'], cfg['outFile']), 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    with open(cfg['reportFile'], 'w', encoding='utf-8') as f:
        json.dump(report, f, ensure_ascii=False, indent=1)
    for r in report['subjects']:
        print(f"{r['status']:9} {r['subject']} {r.get('count', '')} {('; '.join(r.get('problems', [])))[:200]} notes={len(r.get('notes', []))}")


def code_prefix(code):
    m = re.match(r'\[(.+?)-?(\d{2})-(\d{2})\]$', code)
    return m.group(1) if m else None


def split_after_code(lines):
    joined = '\n'.join(lines)
    m = re.search(r'\]\s*', joined)
    rest = joined[m.end():] if m else joined
    return [x for x in rest.split('\n') if x.strip()]


if __name__ == '__main__':
    main(sys.argv[1])

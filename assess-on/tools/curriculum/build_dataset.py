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
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
# 글자로 옮길 수 없는 문자: 글꼴 전용(사용자 정의 영역) 문자, 글꼴에 유니코드 대응이 없어 pdfplumber가 '(cid:n)'으로 낸 글자
PUA = re.compile(r'[\ue000-\uf8ff]|\(cid:\d+\)')
SENTENCE_END = re.compile(r'(다|음|함)[.,]?\s*$')
ROMAN_HYPHEN = re.compile(r'([ⅠⅡⅢⅣⅤ])-(\d{2}-\d{2}\])$')


def canon(code):
    """'[12영Ⅱ-01-01]'(문서 오기) → '[12영Ⅱ01-01]'. 3단 코드([10통과1-01-01])는 숫자 뒤 '-'이므로 그대로."""
    return ROMAN_HYPHEN.sub(r'\1\2', code) if code else code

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
    lex_files = list(cfg.get('lexiconTextFiles', []))
    if cfg.get('lexiconGlob'):
        lex_files += sorted(glob.glob(cfg['lexiconGlob']))
    for f in sorted(set(lex_files)):
        lex.add_lines(open(f, encoding='utf-8').read().split('\n'))
    curriculum = {}
    for f in cfg['curriculum']:
        cdata = json.load(open(f, encoding='utf-8'))
        for s in cdata['standards']:
            code = canon(s['code'])
            if code in curriculum:
                raise SystemExit(f"{code}: 두 교육과정 파일에 중복")
            curriculum[code] = {**s, 'code': code, 'doc': cfg.get('curriculumDocName') or cdata['doc']}
    excluded = cfg.get('exclude', {})
    report = {'generatedAt': datetime.date.today().isoformat(), 'subjects': [], 'excluded': excluded}
    subjects_out = []
    excluded_out = []
    for src in cfg['levelSources']:
        data = json.load(open(src['file'], encoding='utf-8'))
        for s in data['standards']:
            s['code'] = canon(s['code'])
        src_issues = data.get('issues', [])
        for iss in src_issues:
            if not iss.get('code'):
                print(f"  ! {src['file']}: {iss}")
        by_subject = {}
        names = cfg.get('subjectNames', {})
        for s in data['standards']:
            # 쪽 제목에서 과목명을 못 읽은 과목은 설정의 접두어→과목명으로 지정한다.
            name = names.get(code_prefix(s['code']) if s['code'] else None) or s['subject']
            by_subject.setdefault(name, []).append(s)
        for subject, items in by_subject.items():
            if subject in excluded:
                report['subjects'].append({'subject': subject, 'status': 'excluded', 'reason': excluded[subject]})
                excluded_out.append({'name': subject, 'prefixes': sorted({code_prefix(s['code']) for s in items if s['code']}), 'reason': excluded[subject]})
                continue
            problems, notes = [], []
            prefixes = sorted({code_prefix(s['code']) for s in items if s['code']})
            if subject is None:
                problems.append('과목명을 찾지 못함')
            for iss in src_issues:
                if iss.get('code') in codes_of(items):
                    problems.append(f"{iss['code']}: 추출 단계 오류 {iss.get('msg')}")
            if len(prefixes) != 1:
                problems.append(f'한 과목에 코드 접두어가 여러 개: {prefixes}')
            codes = {s['code'] for s in items}
            cur_codes = {c for c in curriculum if code_prefix(c) in prefixes}
            if not cur_codes:
                problems.append('교육과정 별책에서 해당 과목 코드를 찾지 못함')
            if codes != cur_codes:
                problems.append(f'코드 집합 불일치: 성취수준만 {sorted(codes - cur_codes)}, 별책만 {sorted(cur_codes - codes)}')
            standards = []
            withheld = []
            withhold_ok = bool(cfg.get('withholdFormulaStandards'))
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
                formula = False
                if PUA.search(text):
                    if withhold_ok:
                        formula = True
                    else:
                        problems.append(f'{code}: 성취기준 원문에 수식·특수 기호(글꼴 전용 문자) 포함')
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
                    if PUA.search(levels[L]):
                        if withhold_ok:
                            formula = True
                        else:
                            problems.append(f'{code}: {L} 서술문에 수식·특수 기호(글꼴 전용 문자) 포함')
                    elif not levels[L]:
                        problems.append(f'{code}: {L} 서술문 비어 있음')
                    elif not SENTENCE_END.search(levels[L]):
                        # 칸 경계를 잘못 잡아 문장이 다른 수준으로 넘어간 경우를 잡는다.
                        problems.append(f'{code}: {L} 서술문이 문장으로 끝나지 않음: …{levels[L][-15:]}')
                    elif levels[L].rstrip().endswith(','):
                        notes.append({'code': code, 'note': f'{L} 서술문 끝 문장 부호가 원문에 쉼표로 되어 있어 그대로 표시함', 'levelsDocText': levels[L]})
                shared = s.get('sharedLevels') or []
                for grp in shared:
                    if len({levels.get(L) for L in grp}) != 1:
                        problems.append(f'{code}: 병합 서술 {grp} 내용 불일치')
                ent = {
                    'code': code, 'area': s.get('area'), 'text': text, 'levels': levels,
                    'source': {
                        'standard': {'doc': off['doc'], 'page': off['page']},
                        'levels': {'doc': s['source']['doc'], **({'pages': s['source']['pages']} if 'pages' in s['source'] else {'section': s['source'].get('section')})},
                    },
                }
                if spacing_inferred:
                    ent['spacingInferred'] = True
                if shared:
                    ent['sharedLevels'] = sorted(shared)
                if formula:
                    # 수식(글꼴 전용 문자)은 글자로 옮기면 뜻이 바뀌므로 서술문을 싣지 않고 출처만 안내한다.
                    ent['levels'] = {}
                    ent.pop('sharedLevels', None)
                    ent.pop('spacingInferred', None)
                    if PUA.search(text):
                        ent['text'] = None
                    ent['withheld'] = '원문에 글자로 옮길 수 없는 기호(수식 등)가 있어 싣지 않았습니다. 출처 문서에서 확인하세요.'
                    withheld.append(code)
                standards.append(ent)
            # 서술문을 싣지 않은 성취기준의 안내문, 옮길 수 없는 문자가 든 안내문은 싣지 않는다.
            notes = [n for n in notes if n['code'] not in withheld and not PUA.search(n['levelsDocText'])]
            status = 'verified' if not problems else 'failed'
            report['subjects'].append({'subject': subject, 'status': status, 'count': len(items), 'problems': problems, 'notes': notes, 'inferredStdBreaks': inferred_total, 'withheld': withheld})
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
        w = f" withheld={len(r['withheld'])}" if r.get('withheld') else ''
        print(f"{r['status']:9} {r['subject']} {r.get('count', '')} {('; '.join(r.get('problems', [])))[:200]} notes={len(r.get('notes', []))}{w}")


def codes_of(items):
    return {s['code'] for s in items}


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

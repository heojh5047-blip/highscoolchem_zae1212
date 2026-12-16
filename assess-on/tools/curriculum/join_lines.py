"""PDF 줄바꿈 지점의 공백 복원(어휘 통계 기반) 및 정확도 평가.

join(lines, lex) : 줄 목록을 하나의 문장으로 잇는다. 각 줄바꿈 지점에서
  - 앞 줄 끝이 문장부호(, . ) 」 등)면 공백
  - (앞 어절+뒤 어절)이 말뭉치에 한 어절로 나오고, 두 조각 중 하나라도 독립 어절로 드물면 붙임
  - 두 조각이 모두 독립 어절로 흔하고 붙인 형태가 없으면 공백
  - 판단 근거가 없으면 붙임(한국어 PDF는 글자 단위 줄바꿈이 흔함) + uncertain 표시
"""
import collections
import re

PUNCT_END = tuple(',.)」』”’:;·⋅ㆍ')


# 어절 첫머리에 올 수 없는 조사·어미(줄 첫 조각이 이것으로 시작하면 앞 줄에 붙임)
BOUND = re.compile(r'^(으로|로서|로써|에서|에게|에는|에도|의|을|를|은|는|이|가|와|과|에|도|만|까지|부터|하고|하여|하며|하는|하기|하면|한다|할|함|했|된|되|적|성|들|및?)$')
BOUND_PREFIX = re.compile(r'^(으로|에서|에게|을|를|의|은|는|와|과|이며|이고|하고|하여|하며|하는|하기|한다|할|함을|됨|되는|되어|적인|적으로|성을|성과|들의|들을|들이|들과)')


EOJEOL_END = re.compile(r'(을|를|에서|에게|으로|된|되는|하는|하고|하며|하여|와|과|및|이나|에)$')


class Lexicon:
    def __init__(self):
        self.c = collections.Counter()
        self.bi = collections.Counter()

    def add_exact(self, text):
        ts = text.split()
        for t in ts:
            self.c[t] += 1
        for x, y in zip(ts, ts[1:]):
            self.bi[(x, y)] += 1

    def add_lines(self, lines):
        """줄 단위 텍스트: 줄 처음·끝 어절은 잘렸을 수 있으므로 단어 통계에서 제외"""
        for ln in lines:
            ts = ln.split()
            for t in ts[1:-1]:
                self.c[t] += 1
            inner = ts[1:-1]
            for x, y in zip(inner, inner[1:]):
                self.bi[(x, y)] += 1


def decide(a, b, lex):
    """True=공백, False=붙임, 두 번째 값은 확신 여부"""
    if a.endswith(PUNCT_END) or b.startswith(('(', '[', '“', '‘', '「', '<', '•')):
        return True, True
    ca, cb, cj = lex.c[a], lex.c[b], lex.c[a + b]
    bg = lex.bi[(a, b)]
    if BOUND.match(re.sub(r'[,.]$', '', b)) or (BOUND_PREFIX.match(b) and cj > 0):
        return False, True
    if bg > 0 or cj > 0:
        if bg != cj:
            return bg > cj, abs(bg - cj) >= 2
        return False, False
    if ca > 0 and cb > 0:
        return True, True
    # 앞 조각이 조사·어미로 끝나는 완결 어절이면 공백(예: 혈액형을|판정할, 이용된|물질의)
    if len(a) >= 2 and EOJEOL_END.search(a) and not BOUND_PREFIX.match(b):
        return True, False
    return False, False


def join(lines, lex):
    out = ''
    uncertain = 0
    for i, ln in enumerate(l.strip() for l in lines if l.strip()):
        if i == 0:
            out = ln
            continue
        a = out.split()[-1] if out.split() else ''
        b = ln.split()[0]
        sp, sure = decide(a, b, lex)
        if not sure:
            uncertain += 1
        out = out + (' ' if sp else '') + ln
    return out, uncertain

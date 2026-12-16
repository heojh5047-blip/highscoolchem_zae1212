"""성취수준 문서(추출 JSON)와 교육과정 별책(추출 JSON)을 교차 검증한다.
사용: python3 crosscheck.py <levels.json> <curriculum.json> [코드접두 정규식]
"""
import json, re, sys

def k(s):
    return re.sub(r'\s+', '', s).replace('⋅', '·').replace('ㆍ', '·').replace('･', '·')

lv = {s['code']: s for s in json.load(open(sys.argv[1], encoding='utf-8'))['standards']}
cu = {s['code']: s for s in json.load(open(sys.argv[2], encoding='utf-8'))['standards']}
pat = re.compile(sys.argv[3]) if len(sys.argv) > 3 else None
cp = {c for c in cu if (pat.search(c) if pat else True)}
lp = set(lv)
print('levels codes', len(lp), '| curriculum codes(filter)', len(cp))
print('levels-only:', sorted(lp - set(cu)))
print('curriculum-only:', sorted(cp - lp))
bad = [c for c in sorted(lp & set(cu)) if k(lv[c]['text']) != cu[c]['key']]
print('text mismatch:', len(bad))
for c in bad[:15]:
    print(' ', c, '\n   L:', lv[c]['text'], '\n   C:', cu[c]['text'])

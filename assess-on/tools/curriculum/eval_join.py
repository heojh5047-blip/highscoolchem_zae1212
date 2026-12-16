"""HWP 정확 원문을 정답으로 별책 PDF 줄바꿈 공백 복원 정확도를 측정한다."""
import json, re, sys, glob, subprocess
sys.path.insert(0, 'tools/curriculum')
from join_lines import Lexicon, join

def norm(s):
    return re.sub(r'\s+', ' ', s.replace('⋅', '·').replace('ㆍ', '·').replace('･', '·')).strip()

hwp = {s['code']: s for s in json.load(open('tools/curriculum/out/sci-hwp.json', encoding='utf-8'))['standards']}
cur = {s['code']: s for s in json.load(open('tools/curriculum/out/sci-curr.json', encoding='utf-8'))['standards']}
lex = Lexicon()
# 말뭉치: 모든 PDF의 줄 중간 어절(평가 대상 HWP 원문은 넣지 않음: 누출 방지)
for pdf in sorted(glob.glob('reference/curriculum/2022/*.pdf')):
    t = subprocess.run(['pdftotext', '-layout', pdf, '-'], capture_output=True).stdout.decode('utf-8', 'replace')
    lex.add_lines(t.split('\n'))
tot = ok = unc = 0
wrong = []
for code, c in cur.items():
    if code not in hwp:
        continue
    truth = norm(hwp[code]['text'])
    if re.sub(r'\s', '', truth) != re.sub(r'\s', '', norm(c['text'])):
        continue
    got, u = join(c['lines'], lex)
    got = norm(got)
    tot += 1
    unc += u
    if got == truth:
        ok += 1
    else:
        wrong.append((code, got, truth))
print(f'standards={tot} exact={ok} ({ok/tot:.1%}) uncertain_breaks={unc}')
for w in wrong[:12]:
    print(w[0], '\n G:', w[1], '\n T:', w[2])

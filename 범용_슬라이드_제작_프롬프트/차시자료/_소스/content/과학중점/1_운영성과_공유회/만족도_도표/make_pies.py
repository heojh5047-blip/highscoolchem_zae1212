# 만족도 조사 원형 도표 3개를 개별 PNG로 — 보고서 Ⅳ-3-라 표(응답 66명), 비율은 보고서 표기값
import math, os
D = os.path.dirname(os.path.abspath(__file__))
INK, MUTED = '#16233D', '#5B6B7F'
CATS = [('매우 긍정', '#0E7490', '#fff'), ('약간 긍정', '#5FB0C4', INK), ('보통', '#CFD8E1', INK), ('약간 부정', '#F2A7B1', INK), ('매우 부정', '#D7263D', '#fff')]
SURV = [('1-가', '우리 학교의 해양환경 및 기후변화 대응 특성화 프로그램이 지역 특색을 반영한 교육과정으로서 충분한 가치가 있다고 느끼십니까?', [(52, 79), (9, 14), (3, 5), (0, 0), (2, 3)]),
        ('1-나', '지역사회와 연계한 해양 및 생태 환경 탐구 활동이 기후위기의 심각성을 이해하고 환경보전에 대한 실천적 태도를 기르는 데 도움이 되었다고 생각하십니까?', [(50, 76), (10, 15), (3, 5), (0, 0), (3, 5)]),
        ('1-다', '학교 특색 프로그램 참여를 통해 해양환경과 기후변화 관련 분야에 대한 진로를 탐색하거나 새로운 관심을 갖게 되었다고 느끼십니까?', [(51, 77), (8, 12), (5, 8), (0, 0), (2, 3)])]
def T(x, y, t, size, anchor='start', weight=500, fill=INK):
    return f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="{anchor}" font-weight="{weight}" fill="{fill}">{t}</text>'
def pie(data):
    cx, cy, r = 200, 200, 160
    tot = sum(n for n, _ in data); small = sum(n for n, _ in data[2:]) / tot
    a = -360 * (1 - small / 2); g, mids = [], []
    for (n, pc), (nm, col, tc) in zip(data, CATS):
        sw = 360 * n / tot
        if n:
            x1, y1 = cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))
            x2, y2 = cx + r * math.cos(math.radians(a + sw)), cy + r * math.sin(math.radians(a + sw))
            g.append(f'<path d="M{cx} {cy} L{x1:.1f} {y1:.1f} A{r} {r} 0 {1 if sw > 180 else 0} 1 {x2:.1f} {y2:.1f} Z" fill="{col}" stroke="#fff" stroke-width="3"/>')
        mids.append((a + sw / 2, n, pc, col, tc)); a += sw
    for m, n, pc, col, tc in mids[:2]:
        big = n / tot > 0.5; rr = r * (0.52 if big else 0.7)
        x, y = cx + rr * math.cos(math.radians(m)), cy + rr * math.sin(math.radians(m))
        g.append(T(x, y - 4, f'{n}명', 34 if big else 24, 'middle', 800, tc) + T(x, y + (30 if big else 24), f'({pc}%)', 26 if big else 21, 'middle', 700, tc))
    for (m, n, pc, col, tc), ly in zip(mids[2:], (cy - 52, cy, cy + 52)):
        ex, ey = cx + r * math.cos(math.radians(m)), cy + r * math.sin(math.radians(m))
        g.append(f'<polyline points="{ex:.1f},{ey:.1f} {cx+r+20},{ly} {cx+r+32},{ly}" fill="none" stroke="{MUTED}" stroke-width="2"/>')
        g.append(f'<circle cx="{cx+r+44}" cy="{ly}" r="9" fill="{col}"/>' + T(cx + r + 60, ly + 9, f'{n}명 ({pc}%)', 25, 'start', 700))
    return ''.join(g)
html = ['<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@500;700&display=block" rel="stylesheet">',
        '<style>body{margin:0;background:#fff;font-family:"IBM Plex Sans KR",sans-serif;color:#16233D}.card{width:960px;padding:28px 32px 24px;box-sizing:border-box;background:#fff}',
        '.q{display:flex;gap:14px;align-items:flex-start;font-size:24px;line-height:1.45;font-weight:500;margin-bottom:6px}.q b{flex:0 0 auto;background:#16233D;color:#fff;border-radius:8px;padding:2px 12px;font-size:22px}',
        '.row{display:flex;align-items:center;gap:20px}.lg{list-style:none;margin:0;padding:18px 22px;border:2px solid #E3E7EE;border-radius:14px}.lg li{font-size:24px;margin:10px 0;white-space:nowrap}',
        '.lg i{display:inline-block;width:22px;height:22px;border-radius:5px;margin-right:12px;vertical-align:-3px}.lg .n{margin-top:18px;color:#5B6B7F;font-size:20px}svg text{font-family:"IBM Plex Sans KR",sans-serif}</style></head><body>']
legend = ''.join(f'<li><i style="background:{c}"></i>{n}</li>' for n, c, _ in CATS)
for k, (code, q, d) in enumerate(SURV):
    html.append(f'<div class="card" id="c{k}"><div class="q"><b>{code}</b><span>{q}</span></div><div class="row"><svg viewBox="0 0 560 400" width="560" height="400">{pie(d)}</svg>'
                f'<ul class="lg">{legend}<li class="n">응답자 {sum(n for n, _ in d)}명</li></ul></div></div>')
html.append('</body></html>')
open(os.path.join(D, 'pies.html'), 'w', encoding='utf-8').write(''.join(html))

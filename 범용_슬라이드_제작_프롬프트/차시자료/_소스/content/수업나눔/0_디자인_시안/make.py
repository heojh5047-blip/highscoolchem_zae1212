# 수업나눔페스타 디자인 시안 4종 — 시안마다 표지 + 같은 내용 장(탐구 4단계) 1장
import os, math
D = os.path.dirname(os.path.abspath(__file__))
TITLE1, TITLE2 = '3D 모델링 프로그램을 통한', '분자 모형 만들기'
EVENT = '2026. 제1회 <span data-audit="skip">K-교육특별시</span> 중등 수업나눔페스타'
WHEN = '2026. 12. 5.(토) 10:00 · 11:00'; WHERE = '순천고 C동 독행관 2층 1-6 교실'; WHO = '여수고등학교 화학 · 화학을사랑하는사람들의모임'
STEPS = [('예측', '루이스 전자점식으로 공유·비공유 전자쌍을 구분하고 모양·결합각을 예상'), ('제작', '웹앱에서 원자를 선택·배치·결합해 3D 모형을 직접 제작'),
         ('관찰', '모형을 회전·확대하며 전자 분포를 보고 예측과 비교'), ('설명', '$\\ce{CH4}$·$\\ce{NH3}$·$\\ce{H2O}$를 비교해 결합각 차이를 전자쌍 반발로 설명')]
def hexagon(cx, cy, r, attrs):
    pts = ' '.join(f'{cx + r*math.cos(math.radians(60*k - 30)):.1f},{cy + r*math.sin(math.radians(60*k - 30)):.1f}' for k in range(6))
    return f'<polygon points="{pts}" {attrs}/>'
def ch4(cx, cy, s=1.0, center='#E8612C', h='#FFFFFF', bond='#8C99A6', lp=False):
    pos = [(0, -1.0), (-.95, .45), (.95, .45), (.28, .72)]
    g = []
    for k, (dx, dy) in enumerate(pos):
        x, y = cx + dx*95*s, cy + dy*95*s
        g.append(f'<line x1="{cx}" y1="{cy}" x2="{x:.1f}" y2="{y:.1f}" stroke="{bond}" stroke-width="{10*s:.1f}" stroke-linecap="round"/>')
    for k, (dx, dy) in enumerate(pos):
        x, y = cx + dx*95*s, cy + dy*95*s
        g.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{(20 if k < 3 else 16)*s:.1f}" fill="{h}" stroke="#16233D" stroke-opacity=".25" stroke-width="2"/>')
    g.append(f'<circle cx="{cx}" cy="{cy}" r="{34*s:.1f}" fill="{center}"/><circle cx="{cx-10*s:.1f}" cy="{cy-11*s:.1f}" r="{9*s:.1f}" fill="#fff" opacity=".45"/>')
    return ''.join(g)
S = []

# ── A 리플릿형 ──
hexes = ''.join(hexagon(x, y, r, f'fill="none" stroke="#1F6FD1" stroke-opacity="{o}" stroke-width="2.5"') for x, y, r, o in [(470, 70, 42, .5), (530, 140, 30, .35), (60, 430, 36, .3)])
S.append(f'''<section class="slide cover thA" data-sec="시안 A" data-title="A 리플릿형 · 표지">
  <div class="wrap">
    <span class="pill">{EVENT}</span>
    <h1>{TITLE1}<br><span class="acc">{TITLE2}</span></h1>
    <div class="subbox"><i></i><p>직접 만든 웹앱으로 '왜 그런 구조인가'를<br>설명하는 화학 수업</p></div>
  </div>
  <svg class="fig" viewBox="0 0 560 480" width="560" height="480" aria-hidden="true" data-audit="skip">{hexes}
    <ellipse cx="280" cy="440" rx="230" ry="18" fill="#16233D" opacity=".08"/>
    <rect x="90" y="150" width="380" height="240" rx="20" fill="#16233D"/><rect x="108" y="170" width="344" height="200" rx="8" fill="#1E2F52"/>
    <circle cx="124" cy="160" r="4" fill="#E8612C"/><circle cx="138" cy="160" r="4" fill="#F2B233"/><circle cx="152" cy="160" r="4" fill="#2E9E6A"/>
    <rect x="40" y="390" width="480" height="20" rx="10" fill="#CFD8E1"/>
    <g data-anim="rot" data-from="-25" data-o="280,270" data-dur="1.8" data-rep="damp">{ch4(280, 270, .85)}</g>
    <g transform="translate(470 300)"><path d="M0 0 h50 v20 l26 70 a8 8 0 0 1 -7 11 h-88 a8 8 0 0 1 -7 -11 l26 -70 z" fill="#fff" stroke="#16233D" stroke-width="3"/><path d="M-14 60 h78 l12 32 a6 6 0 0 1 -5 8 h-92 a6 6 0 0 1 -5 -8 z" fill="#2E9E6A" opacity=".8"/></g>
  </svg>
  <div class="foot"><p><b>일시</b> {WHEN}</p><p><b>장소</b> {WHERE}</p><p class="org">{WHO}</p></div>
</section>''')
st = ''.join(f'<div class="c"><span class="hx">0{k+1}</span><h3>{a}</h3><p>{b}</p></div>' for k, (a, b) in enumerate(STEPS))
S.append(f'''<section class="slide thA" data-sec="시안 A · 내용 장" data-title="A 리플릿형 · 내용 장">
  <h2 class="hxh"><span class="hx">03</span>탐구의 핵심 흐름 <small>학생이 직접 수행하는 4단계</small></h2>
  <div class="cards">{st}</div>
  <p class="note2">리플릿과 같은 연하늘 바탕 · 남색 육각 번호 · 흰 카드 · 주황 강조</p>
</section>''')

# ── B 실험실 다크 ──
S.append(f'''<section class="slide cover thB" data-sec="시안 B" data-title="B 실험실 다크 · 표지">
  <svg class="bg" viewBox="0 0 1280 720" width="1280" height="720" aria-hidden="true" data-audit="skip">
    <defs><radialGradient id="glow-fs0-03" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3B82F6" stop-opacity=".45"/><stop offset="1" stop-color="#3B82F6" stop-opacity="0"/></radialGradient></defs>
    <circle cx="930" cy="360" r="330" fill="url(#glow-fs0-03)"/>
    <g data-anim="spin" data-o="930,360" data-speed="0.08"><ellipse cx="930" cy="360" rx="250" ry="90" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="2"/><ellipse cx="930" cy="360" rx="250" ry="90" transform="rotate(60 930 360)" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="2"/><ellipse cx="930" cy="360" rx="250" ry="90" transform="rotate(-60 930 360)" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="2"/></g>
    <g data-anim="rot" data-from="-30" data-o="930,360" data-dur="2" data-rep="damp">{ch4(930, 360, 1.45, '#F97316', '#E2E8F0', '#64748B')}</g>
  </svg>
  <div class="wrap">
    <span class="pill">{EVENT}</span>
    <h1>{TITLE1}<br><span class="acc">{TITLE2}</span></h1>
    <p class="sub">분자는 왜 이러한 구조를 이루는가?</p>
  </div>
  <div class="foot"><span>{WHEN}</span><span>{WHERE}</span><span class="org">{WHO}</span></div>
</section>''')
st = ''.join(f'<div class="c"><span class="n">{k+1}</span><h3>{a}</h3><p>{b}</p></div>' for k, (a, b) in enumerate(STEPS))
S.append(f'''<section class="slide thB" data-sec="시안 B · 내용 장" data-title="B 실험실 다크 · 내용 장">
  <h2>예측 → 제작 → 관찰 → <span class="acc">설명</span></h2>
  <div class="cards">{st}</div>
  <p class="note2">어두운 남색 바탕 · 빛나는 분자 · 주황 강조 — 프로젝터에서 대비가 강함</p>
</section>''')

# ── C 질문형 타이포 ──
S.append(f'''<section class="slide cover thC" data-sec="시안 C" data-title="C 질문형 · 표지">
  <svg class="bg" viewBox="0 0 1280 720" width="1280" height="720" aria-hidden="true" data-audit="skip">
    <g data-anim="rot" data-from="20" data-o="1010,330" data-dur="2" data-rep="damp">{ch4(1010, 330, 2.3, '#1F6FD1', '#FFFFFF', '#CBD5E1')}</g>
  </svg>
  <div class="wrap">
    <p class="q">분자는 <b>왜</b><br>이러한 구조를<br>이루는가?</p>
    <div class="line"></div>
    <h1>{TITLE1} {TITLE2}</h1>
    <p class="sub">{EVENT}</p>
  </div>
  <div class="foot"><span>{WHEN} · {WHERE}</span><span>{WHO}</span></div>
</section>''')
st = ''.join(f'<div class="c"><b>{a}</b><p>{b}</p></div>' for a, b in STEPS)
S.append(f'''<section class="slide thC" data-sec="시안 C · 내용 장" data-title="C 질문형 · 내용 장">
  <p class="kick">탐구의 핵심 흐름</p>
  <h2>암기에서 설명으로 — 4단계</h2>
  <div class="rail">{st}</div>
  <p class="note2">흰 바탕 · 큰 글씨와 여백 · 파란 한 가지 색 — 발표형, 깔끔함</p>
</section>''')

# ── D 체험 워크숍형 ──
S.append(f'''<section class="slide cover thD" data-sec="시안 D" data-title="D 체험 워크숍형 · 표지">
  <div class="left">
    <span class="pill">{EVENT}</span>
    <h1>{TITLE1}<br><span class="acc">{TITLE2}</span></h1>
    <p class="sub">오늘 60분의 절반은 선생님이 직접 만들어 봅니다</p>
    <div class="meta"><p><b>일시</b>{WHEN}</p><p><b>장소</b>{WHERE}</p></div>
    <p class="org">{WHO}</p>
  </div>
  <div class="right" data-audit="skip">
    <p class="cta">지금 접속해 보세요</p>
    <img src="img/qr_lab_share.png" alt="분자 모형 제작 연구소 배포용 QR" class="qrimg">
    <p class="qrcap">분자 모형 제작 연구소</p>
    <div class="wifi"><b>Wi-Fi</b> jnedu_5G · ID <span data-audit="skip">tr0242</span> · PW <span data-audit="skip">0242</span></div>
  </div>
</section>''')
st = ''.join(f'<div class="c"><span class="n">STEP {k+1}</span><h3>{a}</h3><p>{b}</p></div>' for k, (a, b) in enumerate(STEPS))
S.append(f'''<section class="slide thD" data-sec="시안 D · 내용 장" data-title="D 체험 워크숍형 · 내용 장">
  <div class="topbar"><span class="tg">체험 ②</span>분자 카드 미션 · 15분</div>
  <h2>예측 → 제작 → 관찰 → 설명</h2>
  <div class="cards">{st}</div>
  <p class="note2">흰 바탕 · 진행 단계 띠 · 초록 강조 — 실습 안내·타이머가 눈에 잘 띔</p>
</section>''')

open(os.path.join(D, 'slides.html'), 'w', encoding='utf-8').write('\n\n'.join(S) + '\n')
print(len(S), '장')

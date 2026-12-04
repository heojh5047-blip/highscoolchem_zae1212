# 수업나눔페스타(50분 × 2회, 웹앱 체험 중심) — 근거: 리플릿, 교수·학습 과정안, 나의 배움 노트, 순천고 와이파이 안내
# 방탈출 게임은 타 교사 제공 웹앱 → 안내만(QR 없음). 체험은 「분자 모형 제작 연구소」.
import os, math
D = os.path.dirname(os.path.abspath(__file__))
INK, PLUS, MINUS, FIELD, EQUI, GRAV, MUTED = '#16233D', '#D7263D', '#1F6FD1', '#2E9E6A', '#E08A2C', '#8C99A6', '#5B6B7F'
def tx(x, y, t, size=20, anchor='start', weight=None, fill=None):
    w = f' data-weight="{weight}"' if weight else ''; f = f' fill="{fill}"' if fill else ''
    return f'<text class="tex" x="{x}" y="{y}" data-mix="{t}" data-size="{size}" data-anchor="{anchor}"{w}{f}></text>'
def src(t): return f'<p class="small fs-src">출처: {t}</p>'
def qr(k, cap, px=200, link=None):
    lk = f'<span class="fs-link" data-audit="skip">{link}</span>' if link else ''
    return f'<figure class="fs-qr"><img src="img/qr_{k}.png" alt="{cap} QR" style="width:{px}px;height:{px}px"><figcaption>{cap}{lk}</figcaption></figure>'
def photo(f, cap, h): return f'<figure class="fs-ph"><img src="img/{f}.jpg" alt="{cap}" style="height:{h}px"><figcaption>{cap}</figcaption></figure>'
TIMER = lambda m: f'''<div class="lab" data-lab="fs1timer" data-min="{m}" style="display:block">
      <div class="lab-ctl" style="flex:1 1 auto"><div class="res"><div class="small">남은 시간</div><div class="big"><output data-o="t">{m:02d}:00</output></div><output class="kind" data-o="msg">시작을 누르세요</output></div>
      <p style="margin-top:8px"><button class="btn" data-act="go">시작</button> <button class="btn" data-act="plus">+1분</button> <button class="btn" data-act="reset">처음으로</button></p></div></div>'''
# 분자 그림: 중심 원자, 결합 원자 방향(도), 비공유 전자쌍 방향(도)
def mol(cx, cy, center, outer, bonds, lps, ccol, ocol, label, ang, key):
    g = [f'<g data-anim="pop" data-o="{cx},{cy}" data-dur="0.6">']
    for a in lps:
        x, y = cx + 62 * math.cos(math.radians(a)), cy + 62 * math.sin(math.radians(a))
        g.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="30" ry="20" transform="rotate({a} {x:.1f} {y:.1f})" fill="{EQUI}" opacity=".35"/>')
        for d in (-7, 7):
            px, py = x + d * math.cos(math.radians(a + 90)), y + d * math.sin(math.radians(a + 90))
            g.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="4" fill="{INK}"/>')
    for a, s in bonds:
        x, y = cx + 88 * s * math.cos(math.radians(a)), cy + 88 * s * math.sin(math.radians(a))
        g.append(f'<line x1="{cx}" y1="{cy}" x2="{x:.1f}" y2="{y:.1f}" stroke="{GRAV}" stroke-width="7"/>')
        g.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{18 if s >= 1 else 15}" fill="{ocol}" stroke="{INK}" stroke-width="2"/>')
    g.append(f'<circle cx="{cx}" cy="{cy}" r="28" fill="{ccol}" stroke="{INK}" stroke-width="2"/>' + tx(cx, cy + 8, center, 22, 'middle', '800', '#fff'))
    g.append('</g>')
    g.append(tx(cx, cy + 150, label, 22, 'middle', '700'))
    g.append(f'<g class="step" data-g="{key}">' + tx(cx, cy + 186, ang, 30, 'middle', '800', MINUS) + '</g>')
    return ''.join(g)
S = []

# 1 표지 — 시안 C(질문형)
S.append('''<section class="slide cover fs-cover" data-sec="표지" data-title="표지">
  <svg class="bg" viewBox="0 0 1280 720" width="1280" height="720" aria-hidden="true" data-audit="skip">
    <g data-anim="rot" data-from="20" data-o="1030,300" data-dur="2" data-rep="damp"><line x1="1030" y1="300" x2="1030.0" y2="100.5" stroke="#CBD5E1" stroke-width="21.0" stroke-linecap="round"/><line x1="1030" y1="300" x2="840.5" y2="389.8" stroke="#CBD5E1" stroke-width="21.0" stroke-linecap="round"/><line x1="1030" y1="300" x2="1219.5" y2="389.8" stroke="#CBD5E1" stroke-width="21.0" stroke-linecap="round"/><line x1="1030" y1="300" x2="1085.9" y2="443.6" stroke="#CBD5E1" stroke-width="21.0" stroke-linecap="round"/><circle cx="1030.0" cy="100.5" r="42.0" fill="#fff" stroke="#16233D" stroke-opacity=".25" stroke-width="2"/><circle cx="840.5" cy="389.8" r="42.0" fill="#fff" stroke="#16233D" stroke-opacity=".25" stroke-width="2"/><circle cx="1219.5" cy="389.8" r="42.0" fill="#fff" stroke="#16233D" stroke-opacity=".25" stroke-width="2"/><circle cx="1085.9" cy="443.6" r="33.6" fill="#fff" stroke="#16233D" stroke-opacity=".25" stroke-width="2"/><circle cx="1030" cy="300" r="71.4" fill="#1F6FD1"/><circle cx="1009.0" cy="276.9" r="18.9" fill="#fff" opacity=".45"/></g>
  </svg>
  <div class="wrap">
    <p class="q">분자는 <b>왜</b><br>이러한 구조를<br>이루는가?</p>
    <div class="line"></div>
    <h1>3D 모델링 프로그램을 통한 분자 모형 만들기</h1>
    <p class="sub">2026. 제1회 <span data-audit="skip">K-교육특별시</span> 중등 수업나눔페스타</p>
  </div>
  <div class="facts">
    <div><p class="k">수업 대상</p><p class="v">여수고 2학년 5반 (20명)</p></div>
    <div><p class="k">수업 교사</p><p class="v">허재형</p></div>
    <div><p class="k">수업일</p><p class="v">2026. 11. 6.(금) 5교시</p></div>
    <div><p class="k">나눔</p><p class="v">2026. 12. 5.(토) 10:00 · 11:00 (각 50분)<br>순천고 C동 독행관 2층 1-6 교실</p></div>
  </div>
  <div class="foot"><span>여수고등학교 &amp; 화학을사랑하는사람들의모임</span></div>
</section>''')

# 2 접속 안내
S.append(f'''<section class="slide" data-sec="시작 전에" data-title="접속 안내">
  <h2><span class="tag alt">시작 전에</span>와이파이에 연결하고 웹앱을 열어 주세요</h2>
  <div class="row" style="align-items:stretch">
    <div class="col fs-wifi">
      <h3>순천고등학교 교내 와이파이</h3>
      <table class="tight"><tr><th class="l">네트워크</th><td class="l"><b>jnedu_5G</b> 또는 <b>jnedu_2.4G</b> 중 택 1</td></tr>
        <tr><th class="l">ID</th><td class="l fs-big" data-audit="skip">tr0242</td></tr>
        <tr><th class="l">비밀번호</th><td class="l fs-big" data-audit="skip">0242</td></tr>
        <tr><th class="l">인증서</th><td class="l">선택 안 함</td></tr></table>
      <div class="note" style="margin-top:14px">노트북·태블릿 권장(휴대폰도 가능). 접속이 어려우면 옆 선생님과 함께 체험해 주세요.</div>
    </div>
    <div class="col fs-qrbox">{qr('lab_share', '분자 모형 제작 연구소 (배포용)', 240, '숏.한국/화학1/')}</div>
  </div>
</section>''')

# 3 오늘의 50분
S.append('''<section class="slide" data-sec="오늘의 흐름" data-title="오늘의 50분">
  <h2><span class="tag alt">오늘의 흐름</span>50분의 절반은 선생님이 직접 만들어 봅니다</h2>
  <div class="fs-time">
    <div style="flex:5"><b>5분</b><span>여는 이야기<br>와이파이·웹앱 접속</span><em>1~3</em></div>
    <div style="flex:8"><b>8분</b><span>수업 설계 이야기<br>왜 웹앱을 만들었나</span><em>4~7</em></div>
    <div class="hl" style="flex:25"><b>25분</b><span>웹앱 체험<br>웹앱 소개 4분 → $\\ce{CO2}$ 따라 하기 5분 → 분자 카드 미션 12분 → 결합각 비교 4분</span><em>8~12</em></div>
    <div style="flex:7"><b>7분</b><span>수업의 실제<br>현장 적용</span><em>13~16</em></div>
    <div style="flex:5"><b>5분</b><span>자료 나눔<br>질의</span><em>17~18</em></div>
  </div>
  <div class="fs-sessions">
    <div><b>1회</b>10:00 ~ 10:50</div><div class="brk">쉬는 시간 10분</div><div><b>2회</b>11:00 ~ 11:50</div>
  </div>
</section>''')

# 4 출발점
S.append(f'''<section class="slide" data-sec="1 · 수업 설계" data-title="수업의 출발점">
  <h2><span class="no">1</span>"분자는 왜 이러한 구조를 이루는가?"</h2>
  <div class="std"><span class="code">12화학02-03</span>원자와 분자를 루이스 전자점식으로 표현하고, 전자쌍 반발 이론을 근거로 분자의 구조를 추론하여 모형으로 나타낼 수 있다.</div>
  <div class="std" style="margin-top:12px"><span class="code" style="background:var(--field)">탐구 활동</span>소프트웨어를 활용하여 분자 구조 모델링하기</div>
  <div class="row" style="margin-top:20px">
    <div class="col pane plus"><h3 class="fs-no">어떤 구조인가</h3><p class="f21">분자 구조의 이름과 결합각을 <b>암기</b>하는 학습</p></div>
    <div class="col" style="flex:0 0 60px;display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 60 40" width="60" height="40" aria-hidden="true"><g data-arw="4,20,56,20,ink,4"></g></svg></div>
    <div class="col pane elec"><h3 class="fs-ok">왜 그런 구조인가</h3><p class="f21">전자쌍 반발 이론을 <b>근거로 설명</b>하는 학습</p></div>
  </div>
  {src('리플릿 01 · 교수·학습 과정안 Ⅵ 수업의 의도')}
</section>''')

# 5 문제 인식 → 설계
steps = [('문제 인식', '분자 구조를 아는 것이 곧 원리를 이해하는 것일까?', '입체 구조는 관찰해도 왜 그런지 설명하기 어려움'),
         ('한계 분석', '기존 디지털 모형만으로 충분할까?', 'PhET·VlabON은 시각화는 되지만 전자쌍 반발과 연결이 부족'),
         ('해결 방안', '전자쌍의 공간 분포를 보여 줄 수 없을까?', '공유·비공유 전자쌍의 배열을 시각화하면 반발을 이해'),
         ('수업 설계', '직접 만들고 원리를 설명하게 하려면?', '맞춤형 3D 웹앱 「분자 모형 제작 연구소」 직접 개발')]
st = ''.join(f'<div class="it{" hl" if k == 3 else ""}"><span class="n">{k+1}</span><h3>{a}</h3><p class="q">{b}</p><p>{c}</p></div>' for k, (a, b, c) in enumerate(steps))
S.append(f'''<section class="slide" data-sec="1 · 수업 설계" data-title="문제 인식에서 수업 설계로">
  <h2><span class="no">2</span>그래서 웹앱을 직접 만들었습니다</h2>
  <div class="fs-steps c4">{st}</div>
  {src('리플릿 01 수업 설계 배경과 의도 · 과정안 Ⅵ')}
</section>''')

# 6 탐구 4단계 + 4차시
S.append(f'''<section class="slide" data-sec="1 · 수업 설계" data-title="탐구 4단계">
  <h2><span class="no">3</span>예측 → 제작 → 관찰 → 설명</h2>
  <div class="fs-flow">
    <div style="--c:#2E9E6A"><b>예측</b><p>루이스 전자점식으로 공유·비공유 전자쌍을 구분하고 모양·결합각을 예상</p></div>
    <div style="--c:#1F6FD1"><b>제작</b><p>웹앱에서 원자를 선택·배치·결합해 3D 모형을 직접 제작</p></div>
    <div style="--c:#E08A2C"><b>관찰</b><p>모형을 회전·확대하며 전자 분포를 보고 예측과 비교</p></div>
    <div style="--c:#16233D"><b>설명</b><p>$\\ce{{CH4}}$·$\\ce{{NH3}}$·$\\ce{{H2O}}$를 비교해 결합각 차이를 전자쌍 반발로 설명</p></div>
  </div>
  <h3 style="margin-top:22px">단원 4차시 중 4차시에 적용</h3>
  <div class="fs-strip"><span>1 루이스 전자점식</span><span>2 전자쌍 반발 이론</span><span>3 분자 모형의 이해 ①</span><span class="hl">4 분자 모형의 이해 ② — 웹앱 제작·관찰·발표</span></div>
  {src('리플릿 01 탐구의 핵심 흐름 · 과정안 Ⅳ 단원 학습 지도계획')}
</section>''')

# 7 수업 속 두 웹앱
S.append(f'''<section class="slide" data-sec="2 · 웹앱" data-title="수업에서 쓴 두 웹앱">
  <h2><span class="no">4</span>수업에서 쓴 두 가지 웹앱</h2>
  <div class="row">
    <div class="col card">{photo('web_escape', '도입·정리: 학습용 3D 방탈출 게임', 230)}<p class="f21" style="margin-top:8px">전시 학습 확인과 <b>게임형 형성평가</b>. 객관식·OX 미션으로 분자 구조와 결합각을 점검하고 즉시 피드백</p><p class="small fs-muted">※ 전남온라인학교 김우주 선생님 제공 웹앱</p></div>
    <div class="col card" style="border-color:var(--minus)">{photo('app_home_c', '전개: 분자 모형 제작 연구소', 230)}<p class="f21" style="margin-top:8px">루이스 전자점식을 바탕으로 원자를 배치·결합해 <b>3D 분자 모형</b>을 만들고 전자 분포를 관찰</p><p class="small" style="color:var(--minus);font-weight:700">직접 개발 · 오늘 체험합니다</p></div>
  </div>
  {src('리플릿 02 수업에서 활용한 웹앱 · 과정안 Ⅴ')}
</section>''')

# 8 세 가지 모드와 교사 기능
S.append(f'''<section class="slide" data-sec="3 · 체험" data-title="모드와 교사 기능">
  <h2><span class="tag">웹앱 소개</span>관찰 → 제작 → 평가, 세 가지 모드</h2>
  <div class="fs-modes">
    <div class="m"><span class="lv">성취수준 D · E</span><img class="fs-mshot" src="img/app_observe_c.jpg" alt="관찰 모드 화면"><h3>관찰 모드</h3><p>이미 만들어진 분자 모형을 돌려 보며 <b>분자 모형 자체를 이해</b></p></div>
    <div class="m hl"><span class="lv">모든 학생</span><img class="fs-mshot" src="img/app_make_c.jpg" alt="제작 모드 화면"><h3>제작 모드</h3><p>분자 모형을 <b>직접 제작</b>하고 전자 분포를 관찰하며 <b>전자쌍 반발 이론</b>을 이해</p></div>
    <div class="m"><span class="lv">배운 내용 확인</span><img class="fs-mshot" src="img/app_eval_c.jpg" alt="평가 모드 화면"><h3>평가 모드</h3><p>객관식 3 + 단답형 1 형성평가, <b>실시간 AI 피드백</b></p></div>
  </div>
  <div class="fs-teacher">
    <h3>교사 가입 · 로그인하면 <span class="url" data-audit="skip">chem-molelab-new.firebaseapp.com</span></h3>
    <ul>
      <li><b>실시간 수합</b> — 학생들이 제작 모드에서 만든 분자 모형, 평가 모드 결과를 한 번에</li>
      <li><b>문항 운영</b> — 필요하면 교사가 문제를 선정하거나 랜덤 지정</li>
      <li><b>실시간 정답률</b> — 학생들의 정답률을 바로 확인하고 피드백</li>
    </ul>
  </div>
</section>''')

# 8 웹앱 둘러보기
CALL = [(1, 71, 0.5), (2, 28, 34), (3, 4, 42), (4, 28, 70), (5, 79, 27), (6, 86, 6)]
dots = ''.join(f'<span class="fs-call" style="left:{x}%;top:{y}%">{n}</span>' for n, x, y in CALL)
feats = [('모드 전환', '관찰 · 제작 · 평가 모드, 「관리자 수업실」은 교사용'),
         ('조립 도구', '초기화 · 실행 취소 · 선택 원자 삭제 · 지우개 · 정렬 · 「완성」'),
         ('결합 편집', '결합선을 탭한 뒤 단일 · 이중 · 삼중 결합으로 바꾸거나 제거'),
         ('3D 조립', '원자를 놓고 두 원자를 탭해 결합, 드래그로 회전·확대'),
         ('가장 안정한 분자 구조', '「완성」을 누르면 모양·결합각을 3D로 확인'),
         ('참여 설정', '우리 반 코드로 참여하면 교사에게 결과가 전송(개인 연습은 미전송)')]
fl = ''.join(f'<li><span class="nb">{k+1}</span><div><b>{a}</b><p>{b}</p></div></li>' for k, (a, b) in enumerate(feats))
S.append(f'''<section class="slide" data-sec="3 · 체험" data-title="웹앱 둘러보기">
  <h2><span class="tag">웹앱 소개</span>「분자 모형 제작 연구소」 화면 둘러보기</h2>
  <div class="row">
    <div class="col" style="flex:0 0 560px"><div class="fs-shot"><img src="img/app_make.jpg" alt="분자 모형 제작 연구소 제작 모드 화면">{dots}</div>
      <p class="small fs-muted" style="margin-top:6px">제작 모드 화면</p></div>
    <div class="col"><ol class="fs-feats">{fl}</ol></div>
  </div>
  
</section>''')

# 8 체험 ① 따라 하기
S.append(f'''<section class="slide" data-sec="3 · 체험" data-title="체험 ① 따라 하기">
  <h2><span class="tag">체험 ①</span>$\\ce{{CO2}}$로 기본 조작을 익혀 봅시다 (5분)</h2>
  <div class="row">
    <div class="col">
      <ol class="goals f22" style="margin-top:0">
        <li>QR로 <b>분자 모형 제작 연구소(배포용)</b>에 접속합니다.</li>
        <li><b>원자 선택</b> — C 1개, O 2개</li>
        <li><b>배치·결합</b> — 중심 원자 C에 O를 이중 결합으로 연결</li>
        <li><b>모형 생성</b> 후 회전·확대</li>
        <li><b>전자 분포</b>를 켜고 중심 원자 주위 전자쌍의 방향을 확인</li>
      </ol>
      <div class="card q" style="margin-top:14px"><p class="f21">Q. $\\ce{{CO2}}$의 중심 원자 주위에서 결합 전자쌍이 차지하는 공간은 어떻게 배치되어 있나요?</p><p class="f21 step">→ 두 방향, 서로 반대쪽 — <b>직선형, 180°</b></p></div>
    </div>
    <div class="col" style="flex:0 0 320px">{qr('lab_share', '분자 모형 제작 연구소 (배포용)', 200, '숏.한국/화학1/')}{TIMER(5)}</div>
  </div>
  {src('과정안 Ⅶ 전개 — 디지털 분자 모델링 실습①')}
</section>''')

# 9 체험 ② 미션
cards = [('CH4', '메테인'), ('NH3', '암모니아'), ('H2O', '물'), ('BF3', '삼플루오린화 붕소')]
cc = ''.join(f'<div class="fs-card"><b>$\\ce{{{f}}}$</b><span>{n}</span></div>' for f, n in cards)
S.append(f'''<section class="slide" data-sec="3 · 체험" data-title="체험 ② 미션">
  <h2><span class="tag">체험 ②</span>미션 — 분자 카드를 골라 직접 만들어 보세요 (12분)</h2>
  <div class="row">
    <div class="col">
      <div class="fs-cards">{cc}</div>
      <table class="tight" style="margin-top:14px"><tr><th>단계</th><th class="l">할 일</th></tr>
        <tr><td>예측</td><td class="l">루이스 전자점식으로 공유·비공유 전자쌍 수 → 모양·결합각 예상</td></tr>
        <tr><td>제작</td><td class="l">원자를 배치·결합해 3D 모형 만들기</td></tr>
        <tr><td>관찰</td><td class="l">회전·확대, 전자 분포 보기 → 예측과 비교</td></tr></table>
      <div class="card q" style="margin-top:12px"><p class="f21">Q. $\\ce{{CH4}}$, $\\ce{{NH3}}$, $\\ce{{H2O}}$는 모두 전자쌍이 네 방향인데, 왜 모양과 결합각이 다를까요?</p></div>
    </div>
    <div class="col" style="flex:0 0 320px">{TIMER(12)}<div class="note" style="margin-top:12px">수업에서는 모둠별로 <b>제작·분석·기록·발표</b> 역할을 나누고 2종 이상 제작했습니다.</div><div class="note puzzle" style="margin-top:10px">먼저 끝나셨다면 <b>평가 모드</b>에서 문항을 풀고 AI 피드백을 받아 보세요.</div></div>
  </div>
  {src('과정안 Ⅶ 전개 — 디지털 분자 모델링 실습② · 나의 배움 노트 「탐색하기」')}
</section>''')

# 10 결합각 비교
svg = ('<svg class="fig" viewBox="0 0 1100 420" style="width:1000px;display:block;margin:0 auto" aria-label="메테인, 암모니아, 물의 구조와 결합각 비교">'
       + mol(190, 150, 'C', 'H', [(-90, 1), (30, 1), (150, 1), (90, .7)], [], '#3A3F4A', '#FFFFFF', '$\\ce{CH4}$ · 정사면체', '109.5°', 'a1')
       + mol(550, 150, 'N', 'H', [(30, 1), (150, 1), (90, .7)], [-90], '#1F6FD1', '#FFFFFF', '$\\ce{NH3}$ · 삼각뿔', '107°', 'a2')
       + mol(910, 150, 'O', 'H', [(35, 1), (145, 1)], [-120, -60], '#D7263D', '#FFFFFF', '$\\ce{H2O}$ · 굽은 형', '104.5°', 'a3') + '</svg>')
S.append(f'''<section class="slide" data-sec="3 · 체험" data-title="결합각 비교">
  <h2><span class="tag ink">정리</span>비공유 전자쌍이 늘수록 결합각이 작아진다</h2>
  {svg}
  <div class="row" style="margin-top:4px">
    <div class="col note"><b>공유 전자쌍</b> 4 → 3 → 2, <b>비공유 전자쌍</b> 0 → 1 → 2 (주황 구름)</div>
    <div class="col answer step" data-g="why" style="margin:0">반발력: 비공유-비공유 &gt; 비공유-공유 &gt; 공유-공유</div>
  </div>
  {src('과정안 Ⅶ 학습 정리 · 그림은 원리 설명용 단순 모형(크기·각도 비례 아님)')}
</section>''')

# 11 수업의 실제
S.append(f'''<section class="slide" data-sec="4 · 수업의 실제" data-title="수업의 실제">
  <h2><span class="no">5</span>실제 수업은 이렇게 흘러갔습니다</h2>
  <div class="fs-lesson">
    <div><span class="tg">도입</span><p>방탈출로 전시 학습 확인 · "$\\ce{{CO2}}$와 $\\ce{{H2O}}$는 원자 3개로 같은데 왜 모양이 다를까요?" → 가설 세우기</p></div>
    <div><span class="tg" style="background:var(--minus)">전개 ①</span><p>교사 시연을 따라 $\\ce{{CO2}}$ 모형 제작 · 루이스 전자점식과 비교</p></div>
    <div><span class="tg" style="background:var(--minus)">전개 ②</span><p>모둠별 분자 카드 2종 이상 제작 · 예측과 관찰을 배움 노트에 근거와 함께 기록</p></div>
    <div><span class="tg" style="background:var(--field)">정리</span><p>대표 모둠 발표 · $\\ce{{CH4}}$·$\\ce{{NH3}}$·$\\ce{{H2O}}$ 결합각 비교 · 게임형 형성평가와 즉시 피드백</p></div>
  </div>
  <div class="row" style="margin-top:14px">
    <div class="col note"><b>배움 노트</b> 복습하기 → 예상하기 → 탐색하기 → 확인 문제</div>
    <div class="col note puzzle">예측 단계에서는 <b>정답을 미리 알려 주지 않습니다.</b> 제작보다 원리 분석에 시간을 충분히 씁니다.</div>
  </div>
  {src('과정안 Ⅶ 교수·학습 과정안 · 나의 배움 노트')}
</section>''')

# 12 오개념 + 현장 팁
mis = [('원자 수가 같으면 분자 모양도 같다', '중심 원자의 결합 방향과 비공유 전자쌍 유무 비교'),
       ('전자쌍 수가 같으면 결합각도 같다', '$\\ce{CH4}$·$\\ce{NH3}$·$\\ce{H2O}$ 결합각 비교'),
       ('비공유 전자쌍은 구조에 영향이 없다', '비공유 전자쌍도 공간을 차지하고 반발함을 확인'),
       ('웹앱 전자 구름이 전자의 정확한 위치다', '전자 분포를 표현한 과학적 모델임을 안내')]
mm = ''.join(f'<tr><td class="l">✕ {a}</td><td class="l">→ {b}</td></tr>' for a, b in mis)
S.append(f'''<section class="slide" data-sec="4 · 수업의 실제" data-title="오개념과 현장 적용 팁">
  <h2><span class="no">6</span>이런 오개념, 이렇게 대비했습니다</h2>
  <table class="tight"><tr><th class="l">예상 오개념</th><th class="l">지도 피드백</th></tr>{mm}</table>
  <div class="fs-tips">
    <div><b>기기 부족</b>모둠당 1대, 역할 순환</div><div><b>접속 장애</b>사전 캡처 화면·실물 모형</div>
    <div><b>조작 능력 차이</b>단계별 조작 카드·짝 활동</div><div><b>시간 부족</b>$\\ce{{CH4}}$·$\\ce{{NH3}}$·$\\ce{{H2O}}$ 중심으로</div>
  </div>
  {src('과정안 Ⅷ 예상 오개념, Ⅸ 수업 현장 적용 체크리스트')}
</section>''')

# 13 장면 + 학생 소감
S.append(f'''<section class="slide" data-sec="4 · 수업의 실제" data-title="학생들의 목소리">
  <h2><span class="tag ex">학생 소감</span>"직접 만들어 보니 이해가 됐어요"</h2>
  <div class="row">
    <div class="col" style="flex:0 0 360px">{photo('class', '공개수업 (2026. 11. 6. 여수고 2학년)', 380)}</div>
    <div class="col">
      <div class="fs-quote">말로만 들을 땐 이해가 잘 안 됐는데, 직접 만들면서 여러 경우를 비교하니 분자들이 <b>왜 그러한 구조를 가지는지</b> 이해할 수 있었다.<span class="by">여수고 2학년 고재훈</span></div>
      <div class="fs-quote">처음엔 '또 외워야겠네' 했는데, 디지털 모델링으로 직접 만들어 보니 <b>분자 구조와 결합각 사이의 관계</b>를 이해하게 되었다.<span class="by">여수고 2학년 우종건</span></div>
      <div class="fs-quote">$\\ce{{H2O}}$나 $\\ce{{NH3}}$처럼 비공유 전자쌍이 있는 분자에서 <b>왜 결합각이 좁아지는지</b>까지 이해할 수 있어 편리했다.<span class="by">여수고 2학년 윤희건</span></div>
    </div>
  </div>
  {src('리플릿 03 학생 수업 소감(요약)')}
</section>''')

# 14 참관 교사 소감
S.append(f'''<section class="slide" data-sec="4 · 수업의 실제" data-title="참관 교사 소감">
  <h2><span class="tag ex">참관 소감</span>동료 선생님들이 본 수업</h2>
  <div class="row">
    <div class="col">
      <div class="fs-quote t">바이브 코딩과 3D 방탈출 게임으로 창의적인 수업을 구성, 학생들이 <b>분자 구조를 직접 제작하고 3D로 확인</b>하는 점이 좋았음.<span class="by">여수아리울중학교 교사 양은표</span></div>
      <div class="fs-quote t">보기 힘든 개념을 학생들이 <b>직접 제작하며 정교화</b>하는 수업. 개별 지도와 형성평가로 모두가 적극적으로 참여함.<span class="by">영암낭주고등학교 교사 정혜민</span></div>
      <div class="fs-quote t">모든 학생에게 디지털 기기와 과제를 주어 <b>모두가 참여</b>. 필요한 학생에게 적절한 비계를 제공하고 AI 프로그램을 효율적으로 활용함.<span class="by">고흥도화중학교 교사 설혜진</span></div>
    </div>
    <div class="col" style="flex:0 0 420px">{photo('meet1', '수업 협의회', 170)}<div style="height:10px"></div>{photo('meet2', '수업 협의회', 170)}</div>
  </div>
  {src('리플릿 04 수업 참관 교사 소감(요약)')}
</section>''')

# 15 자료 나눔
qs = [('guide', '수업 나눔 안내'), ('guide_ppt', '수업 나눔 안내(PPT)'), ('lab_class', '분자 모형 제작 연구소(수업용)'),
      ('lab_share', '분자 모형 제작 연구소(배포용)'), ('plan', '수업 교수·학습 지도안'), ('sheet', '탐구 활동지')]
S.append(f'''<section class="slide" data-sec="5 · 자료 나눔" data-title="수업 자료 나눔">
  <h2><span class="tag alt">자료 나눔</span>학교에서 바로 쓰실 수 있도록</h2>
  <div class="fs-qrs">{''.join(qr(k, c, 150) for k, c in qs)}</div>
  {src('리플릿 05 수업 자료')}
</section>''')

# 16 질의응답
S.append('''<section class="slide fs-end" data-sec="마무리" data-title="질의응답">
  <div class="wrap">
    <p class="big">질문과 나눔</p>
    <p class="f22 fs-muted">분자 구조의 시각화를 넘어, 원리의 이해로</p>
    <p class="thanks">도움을 주신 분 — 화학을사랑하는사람들의모임 회원 일동 · 여수고등학교 교직원 일동</p>
    <p class="org">여수고등학교 &amp; 화학을사랑하는사람들의모임</p>
  </div>
</section>''')

open(os.path.join(D, 'slides.html'), 'w', encoding='utf-8').write('<!-- 수업나눔페스타 — make.py로 생성 -->\n' + '\n\n'.join(S) + '\n')
print(len(S), '장')

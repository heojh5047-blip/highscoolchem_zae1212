# 2026. 과학중점학교 운영성과 공유회 발표 덱(7분, 학생 활동 중심) — 근거: 「2026. 과학중점학교 운영성과 보고서(여수고)」 최종본
# 예산·비전·교육과정·시설은 뺌. 개인정보(연락처·학생/교사 실명)는 넣지 않는다. 대본: 대본_7분.md
import os
D = os.path.dirname(os.path.abspath(__file__))
INK, PLUS, MINUS, FIELD, EQUI, GRAV, MUTED = '#16233D', '#D7263D', '#1F6FD1', '#2E9E6A', '#E08A2C', '#8C99A6', '#5B6B7F'
BF, RD = '#7B4FC8', '#0E7490'
def tx(x, y, t, size=20, anchor='start', weight=None, fill=None):
    w = f' data-weight="{weight}"' if weight else ''; f = f' fill="{fill}"' if fill else ''
    return f'<text class="tex" x="{x}" y="{y}" data-mix="{t}" data-size="{size}" data-anchor="{anchor}"{w}{f}></text>'
def src(t): return ''
def photos(items, h=230, cols=3):
    return f'<div class="sp1-photos c{cols}">' + ''.join(f'<figure><img src="img/{f}.jpg" alt="{c}" style="height:{h}px"><figcaption>{c}</figcaption></figure>' for f, c in items) + '</div>'
def bars(data, w=560, h=300, maxv=None, unit='', color=MINUS, hl=None, label=None, fmt=lambda v: f'{v}'):
    maxv = maxv or max(v for _, v in data) * 1.15
    n = len(data); left, bot, top = 60, h - 40, 30
    bw = (w - left - 20) / n * 0.6; step = (w - left - 20) / n
    g = [f'<line x1="{left}" y1="{bot}" x2="{w-10}" y2="{bot}" stroke="{INK}" stroke-width="2"/>']
    for k, (lab, v) in enumerate(data):
        x = left + k * step + (step - bw) / 2; bh = (bot - top) * v / maxv
        col = color if hl is None or k != hl else FIELD
        g.append(f'<g data-anim="scale" data-from="1,0" data-o="{x+bw/2:.0f},{bot}" data-dur="1" data-delay="{k*0.08:.2f}" data-ease="out"><rect x="{x:.1f}" y="{bot-bh:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="5" fill="{col}"/></g>')
        g.append(tx(x + bw / 2, bot - bh - 10, fmt(v) + unit, 20, 'middle', '700') + tx(x + bw / 2, bot + 28, lab, 19, 'middle'))
    return f'<svg class="fig" viewBox="0 0 {w} {h}" style="width:{w}px" aria-label="{label}">' + ''.join(g) + '</svg>'
S = []

# 1 표지 — 시안 A
S.append('''<section class="slide cover sp1-cover" data-sec="표지" data-title="표지">
  <div class="big" aria-hidden="true" data-audit="skip">2026</div>
  <div class="wrap">
    <span class="sp1-pill">여수고등학교 운영 사례 발표</span>
    <h1>2026. 과학중점학교<br>운영성과 공유회</h1>
    <div class="bar"></div>
    <p class="who"><img src="img/logo.png" alt="여수고등학교 교표" class="sp1-logo"><b>여수고등학교</b></p>
  </div>
  <div class="foot"><span>2026. 12. 11.(금)</span><span class="sp1-muted">여수고등학교 과학중점학교 운영 사례</span></div>
</section>''')

# 2 목차
S.append('''<section class="slide" data-sec="목차" data-title="목차">
  <h2><span class="tag alt">목차</span>오늘 나눌 이야기 — 학생들의 한 해</h2>
  <div class="sp1-toc">
    <div class="it"><span class="n">1</span><h3>SM-ART</h3><p>활동 경험 · 함께 나눔<br>꿈꾸는 진로</p></div>
    <div class="it"><span class="n">2</span><h3>과제 연구</h3><p>22팀의 질문<br>대표 연구</p></div>
    <div class="it"><span class="n">3</span><h3>특색 사업</h3><p>Y.E.O.S.U. Go!<br>기후변화 해양 환경 교육</p></div>
    <div class="it hl"><span class="n">4</span><h3>성과와 과제</h3><p>학생 만족도<br>2027년의 과제</p></div>
  </div>
</section>''')

# 3 과학중점과정 신청 현황
S.append(f'''<section class="slide" data-sec="0 · 신청 현황" data-title="과학중점과정 신청 현황">
  <h2><span class="tag alt">신청 현황</span>신입생 10명 중 4명이 과학중점과정을 선택</h2>
  <div class="row" style="align-items:center">
    <div class="col" style="flex:0 0 640px">{bars([('2023',31.86),('2024',43.78),('2025',37.79),('2026',38.17)], w=640, h=330, unit='%', hl=3, label='연도별 과학중점과정 지원 비율', maxv=55)}</div>
    <div class="col">
      <table class="tight sp1-cmp"><tr><th>연도</th><th>지원자</th><th>1학년</th><th>비율</th></tr>
        <tr><td>2023</td><td>65</td><td>204</td><td>31.86%</td></tr>
        <tr><td>2024</td><td>81</td><td>185</td><td>43.78%</td></tr>
        <tr><td>2025</td><td>65</td><td>172</td><td>37.79%</td></tr>
        <tr style="background:#EAF6EF"><td><b>2026</b></td><td><b>71</b></td><td><b>186</b></td><td><b>38.17%</b></td></tr></table>
      <div class="note" style="margin-top:10px">이공계열 과목 이수 희망 <b>70% 이상</b> · 상위 10% 이내 학생은 과학중점 과정 희망</div>
      <div class="sp1-why"><span class="k">선호도와 기대감이 이어지는 이유</span>
        <ul><li><b>다양한 비교과 체험활동</b> (SM-ART)</li><li>과학중점과정에 대한 <b>적극적인 홍보</b></li><li><b>이공 계열</b>에 대한 관심도 상승</li></ul></div>
    </div>
  </div>
  {src('Ⅱ-1-다 과학중점과정 학생 선정 결과 · 단위: 명')}
</section>''')

# 8 SM-ART 구조
S.append(f'''<section class="slide" data-sec="Ⅱ · 기본 운영" data-title="SM-ART 비교과 프로그램">
  <h2><span class="no">1</span>SM-ART — 과학·수학·창작을 경험하고, 나누고, 진로로</h2>
  <div class="row">
    <div class="col" style="flex:0 0 520px">
      <svg class="fig" viewBox="0 0 600 470" style="width:520px" aria-label="SM-ART 프로그램: 과학 진로 및 교과 흥미 신장, 흥미·선호, 가치인식, 정보 검색">
        {tx(300,30,'과학 진로 및 교과 흥미 신장',26,'middle','800','#D6338A')}
        <path d="M70 70 q0 -20 20 -20 h180 q20 0 30 -14 q10 14 30 14 h180 q20 0 20 20" fill="none" stroke="{MUTED}" stroke-width="3"/>
        <path d="M0 470 C60 380 60 330 40 300 L130 300 C150 360 200 420 300 420 C400 420 450 360 470 300 L560 300 C540 330 540 380 600 470 Z" fill="{FIELD}" opacity=".10"/>
        <ellipse cx="300" cy="245" rx="260" ry="165" fill="#fff" stroke="{MINUS}" stroke-width="3"/>
        <g data-anim="pop" data-o="300,245" data-dur="0.8">
        <circle cx="300" cy="190" r="82" fill="{PLUS}" opacity=".22"/><circle cx="248" cy="282" r="82" fill="{BF}" opacity=".22"/><circle cx="352" cy="282" r="82" fill="{FIELD}" opacity=".22"/></g>
        {tx(300,160,'Route',24,'middle','800',PLUS)}{tx(300,186,'꿈꾸는 진로',19,'middle')}
        {tx(222,300,'Activity',24,'middle','800',BF)}{tx(222,326,'활동 경험',19,'middle')}
        {tx(378,300,'Together',24,'middle','800',FIELD)}{tx(378,326,'함께 나눔',19,'middle')}
        {tx(300,236,'SMART',20,'middle','800',INK)}{tx(300,260,'인재',20,'middle','800',INK)}
        {tx(110,236,'Science',22,'middle','800',MINUS)}{tx(110,262,'과학',19,'middle')}
        {tx(490,236,'Making',22,'middle','800',MINUS)}{tx(490,262,'창작',19,'middle')}
        {tx(70,372,'흥미',26,'middle','800',MINUS)}{tx(70,402,'선호',26,'middle','800',MINUS)}
        {tx(530,372,'정보',26,'middle','800',FIELD)}{tx(530,402,'검색',26,'middle','800',FIELD)}
        {tx(300,458,'가치인식',26,'middle','800',RD)}
      </svg>
    </div>
    <div class="col">
      <p class="f21">창의적 체험활동을 <b>활동 경험(자율·동아리) · 함께 나눔(봉사) · 꿈꾸는 진로(진로)</b>로 구조화</p>
      <div class="sp1-def"><span class="k">과학 진로지향도</span><p>과학 학습·진로에 대한 <b>선호</b>, <b>가치 인식</b>, <b>정보 탐색</b>의 정도</p></div>
      <div class="sp1-steps eq" style="margin-top:22px">
        <div class="it"><span class="n">1</span><p>테마별 계획 수립</p></div><div class="it"><span class="n">2</span><p>홍보·참가자 모집</p></div>
        <div class="it"><span class="n">3</span><p>테마별 활동 실시</p></div><div class="it"><span class="n">4</span><p>설문·문제 발견</p></div><div class="it hl"><span class="n">5</span><p>포트폴리오 피드백</p></div>
      </div>
      <div class="note" style="margin-top:12px">활동 뒤 느낀 점을 기록하고 학기말 탐구 보고서로 피드백 → <b>과학 진로지향도</b> 향상</div>
  </div>
</section>''')

# 4 Activity
S.append(f'''<section class="slide" data-sec="1 · SM-ART" data-title="활동 경험">
  <h2><span class="tag ex">Activity</span>실험실 밖까지 이어진 탐구</h2>
  {photos([('act_present','2026. 과제연구 발표회 (9. 4.)'),('act_fair','제72회 전라남도과학전람회'),('act_camp','창의과학캠프'),('act_jnu','전남대-동아리 연계 특강·실습')], h=196, cols=4)}
  <div class="sp1-nums" style="margin-top:12px">
    <div><b>59</b><span>과학과제연구 프로젝트(1~3차)·발표회</span></div>
    <div><b>3</b><span>제72회 전라남도과학전람회 출품 (5. 29.)</span></div>
    <div><b>29</b><span>창의과학캠프 참가 (7. 11.)</span></div>
    <div><b>7회</b><span>전남대-동아리 연계 특강·실습</span></div>
  </div>
  <p class="f21" style="margin-top:8px">동아리 탐구활동 <b>148명</b>(교사주도 42 · 학생주도 106) · 1·2학년 심화주제탐구 <b>351명</b><br><b>수상</b> 전라남도학생과학발명품경진대회 발명인재상 · 제72회 전라남도과학전람회 장려상</p>
  {src('Ⅱ-2-나 SM-Activity, 2026년 비교과 활동 성과 · 단위: 명')}
</section>''')

# 5 Together
S.append(f'''<section class="slide" data-sec="1 · SM-ART" data-title="함께 나눔">
  <h2><span class="tag ex">Together</span>배운 과학을 지역과 나눕니다</h2>
  <div class="sp1-hero"><b>534명</b><span>전교생이 함께한 <b>기후행동 1.5℃ 스쿨챌린지</b> (4~11월, 앱으로 실천 기록)</span></div>
  {photos([('tog_festival','전남과학축전 부스 운영 도우미'),('tog_middle','여수아리울중학교 「과학의 달」 체험부스'),('tog_campaign','기후위기·탄소중립 인식 확대 캠페인'),('tog_plogging','해양 쓰레기 플로깅')], h=180, cols=4)}
  <div class="sp1-nums" style="margin-top:10px">
    <div><b>44</b><span>과학축전 부스 운영 (5. 9.~10.)</span></div>
    <div><b>2</b><span>중학교 과학의 달 체험부스 (5. 19.)</span></div>
    <div><b>28</b><span>친환경 손수건 나눔 캠페인 (6. 1.)</span></div>
    <div><b>5</b><span>오동도 해양 쓰레기 플로깅 (9. 18.~19.)</span></div>
  </div>
  {src('Ⅱ-2-나 SM-Together · 단위: 명')}
</section>''')

# 6 Route
S.append(f'''<section class="slide" data-sec="1 · SM-ART" data-title="꿈꾸는 진로">
  <h2><span class="tag ex">Route</span>지역 산업과 대학에서 진로를 묻습니다</h2>
  {photos([('route_ebs','EBS 진로캠프 (351명)'),('route_univ','고교-대학 진로탐색프로그램 (63명)'),('route_industry','석유화학·이차전지 산업체 견학 (36명)'),('route_ocean','여수 해양 창업 진로페스타 (22명)')], h=150, cols=4)}
  <div class="sp1-career">
    <div class="it"><span class="n">1</span><h3>진로 열기</h3><p>SMART 학습 종합 검사 · 전공 탐색 검사 (1·2학년)</p></div>
    <div class="it"><span class="n">2</span><h3>진로 묻기</h3><p class="s">전문가 초청 진로 강연</p><ul><li><span class="f">의료</span>김성훈</li><li><span class="f">AI</span>김병오</li><li><span class="f">석유화학</span>신광수</li><li><span class="f">수소에너지</span>김상채</li><li><span class="f">화학</span>최경민</li><li><span class="f">생명과학</span>서종배</li></ul></div>
    <div class="it"><span class="n">3</span><h3>진로 확장</h3><p><b>전남대-동아리 연계 실습</b> 1·2학년, 7회</p><p style="margin-top:6px"><b>2026학년도 대입 정보 박람회</b> 3학년, 입시요강·학과·전공 상담</p></div>
    <div class="it hl"><span class="n">4</span><h3>진로 설정</h3><p>수시 대비 실전 면접 캠프 (9~12월)</p><p style="margin-top:6px">대학별 입학설명회 (연중)</p></div>
  </div>
</section>''')

# 16 과제연구 주제
fields = [('물리', 8), ('생물', 5), ('화학', 5), ('산업·에너지', 3), ('지구·환경', 1)]
S.append(f'''<section class="slide" data-sec="2 · 과제 연구" data-title="과학과제연구 주제">
  <h2><span class="no">2</span>22팀이 스스로 고른 질문</h2>
  <div class="row">
    <div class="col" style="flex:0 0 560px">{bars(fields, unit='팀', label='분야별 과학과제연구 팀 수', maxv=10)}</div>
    <div class="col">
      <ul class="sp1-topics">
        <li><span class="tg">물리</span>마찰 전기 나노 발전기(TENG)로 자가 발전 보안 시스템</li>
        <li><span class="tg">생물</span>미세플라스틱 노출에 따른 물벼룩의 항상성 교란과 회복</li>
        <li><span class="tg">화학</span>인공해수의 pH 변화에 따른 철의 부식 저항성</li>
        <li><span class="tg">산업</span>AI 기반 보행자 감지 스마트 신호등</li>
        <li><span class="tg">지구</span>전극 재료 특성과 전기화학 그래프의 관계</li>
      </ul>
      <div class="note" style="margin-top:10px">지역(바다·석유화학·이차전지)과 맞닿은 <b>전지·부식·해양 환경</b> 주제가 두드러집니다.</div>
    </div>
  </div>
  {src('Ⅲ-1 2026학년도 과학과제연구 주제(22팀)')}
</section>''')

# 17 대표 연구
S.append(f'''<section class="slide" data-sec="2 · 과제 연구" data-title="대표 연구">
  <h2><span class="tag ex">대표 연구</span>DPPH로 비교한 과일 추출물의 항산화 작용</h2>
  <div class="row">
    <div class="col" style="flex:0 0 560px">
      {photos([('dpph1','과일 껍질 시료'),('dpph3','DPPH 반응'),('dpph4','반응 후 색 변화'),('dpph5','암조건 보관 비교')], h=128, cols=2)}
    </div>
    <div class="col">
      <div class="card q"><p class="f21"><b>질문</b> 어떤 과일의 항산화 효과가 클까? 빛은 DPPH 반응에 영향을 줄까?</p></div>
      <p class="f21" style="margin-top:10px">귤·사과·키위·레몬·딸기 껍질 추출액 · DPPH와 30분 반응 · 520.3 nm 흡광도 2회 평균</p>
      {bars([('키위',90.40),('딸기',89.65),('귤',66.54),('레몬',56.82),('사과',8.84)], w=520, h=210, unit='%', hl=0, label='과일별 DPPH 라디칼 소거율', maxv=110, fmt=lambda v: f'{v:.1f}')}
      <p class="f21">키위·딸기의 소거율이 가장 높고 사과가 가장 낮음</p>
    </div>
  </div>
  {src('Ⅲ-2 대표 연구(그림 11 값으로 그래프를 다시 그림)')}
</section>''')

# 9 특색 사업
S.append(f'''<section class="slide" data-sec="3 · 특색 사업" data-title="Y.E.O.S.U. Go!">
  <h2><span class="no">3</span>Y.E.O.S.U. Go! — 우리 바다에서 배우는 기후변화</h2>
  <div class="sp1-acro sm">
    <div><b>Y</b>eosu<span class="d">여수에 대한 애정</span></div><div><b>E</b>co<span class="d">생태환경교육</span></div><div><b>O</b>cean<span class="d">해양 생태계 보전</span></div>
    <div><b>S</b>ociety<span class="d">지역 사회 연계</span></div><div><b>U</b>niversity<span class="d">대학 연계</span></div>
  </div>
  <div class="sp1-eco">
    <div>{photos([('eco_campaign','캠페인 활동 (6. 1.)')], h=170, cols=2)}<h3>① 기후위기 인식 확대 캠페인</h3><p>동아리 학생들이 기후변화·일회용품 문제를 사전 조사하고 <b>친환경 손수건 나눔</b>을 기획·운영</p></div>
    <div>{photos([('eco_plogging','해양 환경 탐구 (9. 18.~19.)')], h=170, cols=2)}<h3>② 탄소 중립과 지속 가능한 사회 만들기</h3><p>오동도 <b>플로깅</b> 후 해양 쓰레기를 재질·종류별로 <b>분류·성상 분석</b>, 원인과 자원순환 탐구</p></div>
    <div>{photos([('eco_island','지역연계 활동 (10. 12.)')], h=170, cols=2)}<h3>③ 기후 위기 대응 및 해양 생태환경교육 프로그램</h3><p>1·2학년이 해수면 상승·수온 변화를 <b>사전 조사</b>하고 주제를 정해 현장에서 탐구</p></div>
  </div>
  {src('Ⅳ 특색 사업(운영 2026. 4.~2027. 2., 희망 학생·동아리원)')}
</section>''')

# 10 학생 면담
VO = [('주영광', '손수건 나눔 캠페인', '일회용품을 줄이는 작은 행동도 탄소중립에 도움이 된다는 것을 알았고, 개인의 실천뿐 아니라 <b>공동체의 참여</b>도 중요하다는 것을 느꼈다.'),
      ('김동현', '오동도 플로깅', '아름답다고 생각한 해안가에 쓰레기가 많아 놀랐다. 일상에서 버리는 쓰레기가 <b>해양 생물에 영향</b>을 준다는 것을 깨달았다.'),
      ('김유찬', '쓰레기 성상 분석', '쓰레기를 분류·분석하면 해양 오염의 원인을 <b>과학적으로 탐구</b>할 수 있었다. 데이터를 쌓으면 오염의 변화도 분석할 수 있을 것이다.'),
      ('강주현', '여수세계섬박람회', '기후 위기를 먼 미래의 문제로 여겼는데, <b>우리 여수와 밀접한 문제</b>임을 깨닫고 해양 생태계 보전에 관심을 갖게 되었다.')]
vv = ''.join(f'<div class="v"><span class="tg">{t}</span><p>{q}</p><span class="by">{n}</span></div>' for n, t, q in VO)
S.append(f'''<section class="slide" data-sec="3 · 특색 사업" data-title="학생들의 목소리">
  <h2><span class="tag ex">학생 면담</span>"우리 바다의 문제로 기후 위기를 만났습니다"</h2>
  <div class="sp1-voice">{vv}</div>
  <div class="note" style="margin-top:12px">추상적이던 기후 위기·탄소중립·해양 오염을 <b>여수의 실제 환경 문제</b>와 연결해 이해하고, 개인의 실천과 공동체의 노력이 모두 중요함을 인식</div>
  {src('Ⅳ-3-라 학생 면담(요약)')}
</section>''')

# 20 만족도 조사 결과 — 원형 도표 3개 + 오른쪽 범례 (응답 66명, 비율은 보고서 표기값)
import math
CATS = [('매우 긍정', RD, '#fff'), ('약간 긍정', '#5FB0C4', INK), ('보통', '#CFD8E1', INK), ('약간 부정', '#F2A7B1', INK), ('매우 부정', PLUS, '#fff')]
SURV = [('1-가', '지역 특색을 반영한 교육과정으로서 가치가 있다', [(52, 79), (9, 14), (3, 5), (0, 0), (2, 3)]),
        ('1-나', '기후위기 이해와 환경보전 실천 태도에 도움이 되었다', [(50, 76), (10, 15), (3, 5), (0, 0), (3, 5)]),
        ('1-다', '해양환경·기후변화 분야 진로를 탐색하거나 관심을 갖게 되었다', [(51, 77), (8, 12), (5, 8), (0, 0), (2, 3)])]
def pie(data, k):
    cx, cy, r = 96, 140, 84
    tot = sum(n for n, _ in data)
    small = sum(n for n, _ in data[2:]) / tot
    a0 = -360 * (1 - small / 2)          # 작은 조각(보통·부정)이 오른쪽(3시)에 모이도록 시작각을 정함
    g, a = [], a0
    mids = []
    for (n, pc), (nm, col, tc) in zip(data, CATS):
        sw = 360 * n / tot
        if n:
            x1, y1 = cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))
            x2, y2 = cx + r * math.cos(math.radians(a + sw)), cy + r * math.sin(math.radians(a + sw))
            g.append(f'<path d="M{cx} {cy} L{x1:.1f} {y1:.1f} A{r} {r} 0 {1 if sw > 180 else 0} 1 {x2:.1f} {y2:.1f} Z" fill="{col}" stroke="#fff" stroke-width="2"/>')
        mids.append((a + sw / 2, n, pc, col, tc))
        a += sw
    out = [f'<g data-anim="scale" data-from="0.2,0.2" data-o="{cx},{cy}" data-dur="0.8" data-delay="{k*0.15:.2f}" data-ease="out">' + ''.join(g) + '</g>']
    # 큰 조각: 안쪽 라벨
    for m, n, pc, col, tc in mids[:2]:
        rr = r * (0.55 if n / tot > 0.5 else 0.68)
        x, y = cx + rr * math.cos(math.radians(m)), cy + rr * math.sin(math.radians(m))
        out.append(tx(x, y - 4, f'{n}명', 22 if n / tot > 0.5 else 18, 'middle', '800', tc) + tx(x, y + 18, f'({pc}%)', 18, 'middle', '700', tc))
    # 작은 조각: 오른쪽에 세로로 쌓은 라벨 + 지시선
    ys = [cy - 32, cy, cy + 32]
    for (m, n, pc, col, tc), ly in zip(mids[2:], ys):
        ex, ey = cx + r * math.cos(math.radians(m)), cy + r * math.sin(math.radians(m))
        out.append(f'<polyline points="{ex:.1f},{ey:.1f} {cx+r+14},{ly} {cx+r+22},{ly}" fill="none" stroke="{MUTED}" stroke-width="1.5"/>')
        out.append(f'<circle cx="{cx+r+29}" cy="{ly}" r="6" fill="{col}"/>' + tx(cx + r + 39, ly + 7, f'{n}명 ({pc}%)', 18, 'start', '700'))
    return f'<svg class="fig" viewBox="0 0 300 280" style="width:300px" aria-label="문항 {k+1} 응답 원형 도표">' + ''.join(out) + '</svg>'
panels = ''.join(f'<div class="pp"><p class="qq"><span class="code">{a}</span>{b}</p>{pie(d, k)}</div>' for k, (a, b, d) in enumerate(SURV))
legend = ''.join(f'<li><i style="background:{c}"></i>{n}</li>' for n, c, _ in CATS)
S.append(f'''<section class="slide" data-sec="4 · 성과와 과제" data-title="만족도 조사">
  <h2><span class="no">4</span>참여 학생 66명 중 59~61명이 '긍정'</h2>
  <div class="sp1-pies">{panels}<ul class="lg"><li class="t">응답</li>{legend}<li class="t" style="margin-top:14px">응답자</li><li>각 66명</li></ul></div>
  <div class="note" style="margin-top:6px">매우 긍정만 76~79% — 지역 해양·생태 인프라를 활용한 <b>체험·실천 중심</b> 환경교육이 흥미와 참여를 높였다고 분석</div>
  {src('Ⅳ-3-라 성과 및 만족도 조사(특색 프로그램 참여 1·2학년) · 비율은 보고서 표기값(반올림)')}
</section>''')

# 11 성과와 다음 과제
S.append(f'''<section class="slide" data-sec="4 · 성과와 과제" data-title="성과와 다음 과제">
  <h2><span class="tag ink">정리</span>2026년 학생들이 만든 성과, 2027년의 과제</h2>
  <div class="row stretch">
    <div class="col pane elec"><h3 style="color:var(--field)">성과</h3><ul class="f21">
      <li>SM-ART로 <b>경험 → 나눔 → 진로</b>가 한 흐름으로 · 스쿨챌린지 <b>534명</b></li>
      <li>과제연구 <b>22팀</b>, 바다·전지·부식 등 지역 주제 탐구</li>
      <li>특색 프로그램 참여 학생 <b>66명 중 59~61명 긍정</b></li></ul></div>
    <div class="col pane minus"><h3 style="color:var(--minus)">다음 과제</h3><ul class="f21">
      <li>해양 쓰레기 성상 분석 데이터를 <b>축적</b>해 교과 연계 탐구로</li>
      <li>과학과제 연구 공동교육과정 운영 안착</li>
      <li>융합선택 과목과 잇는 학생 주도 탐구 확대</li></ul></div>
  </div>
  <div style="margin-top:12px">{photos([('career_expand','대학 연계 프로그램'),('dpph3','학생 과제연구'),('eco_plogging','해양 환경 실천')], h=150)}</div>
  {src('Ⅱ-2, Ⅲ, Ⅳ-3 시사점')}
</section>''')

# 22 질의응답
S.append('''<section class="slide sp1-qa" data-sec="질의응답" data-title="질의응답">
  <div class="sp1-qawrap"><p class="sp1-qabig">질의응답</p><p class="f22 sp1-muted">2026. 과학중점학교 운영성과 공유회 · 여수고등학교</p></div>
</section>''')

open(os.path.join(D, 'slides.html'), 'w', encoding='utf-8').write('<!-- 2026. 과학중점학교 운영성과 공유회(7분) — make.py로 생성 -->\n' + '\n\n'.join(S) + '\n')
print(len(S), '장')

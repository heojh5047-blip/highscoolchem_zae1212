# 2026. 과학중점학교 운영성과 공유회 발표 덱 — 근거: 「2026학년도 과학중점학교 운영성과 보고서(여수고)」 초안
# 개인정보(연락처·메일·학생/교사 실명)는 넣지 않는다. 만족도 조사는 진행 중 → 자리만.
import os
D = os.path.dirname(os.path.abspath(__file__))
INK, PLUS, MINUS, FIELD, EQUI, GRAV, MUTED = '#16233D', '#D7263D', '#1F6FD1', '#2E9E6A', '#E08A2C', '#8C99A6', '#5B6B7F'
BF, RD = '#7B4FC8', '#0E7490'
def tx(x, y, t, size=20, anchor='start', weight=None, fill=None):
    w = f' data-weight="{weight}"' if weight else ''; f = f' fill="{fill}"' if fill else ''
    return f'<text class="tex" x="{x}" y="{y}" data-mix="{t}" data-size="{size}" data-anchor="{anchor}"{w}{f}></text>'
def src(t): return f'<p class="small sp1-src">출처: 운영성과 보고서 {t}</p>'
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
    <p class="who"><b>여수고등학교</b> · 교사 허재형</p>
  </div>
  <div class="foot"><span>2026. 12. 11.(금)</span><span class="sp1-muted">여수고등학교 과학중점학교 운영 사례</span></div>
</section>''')

# 2 목차
S.append('''<section class="slide" data-sec="목차" data-title="목차">
  <h2><span class="tag alt">목차</span>오늘 나눌 이야기</h2>
  <div class="sp1-toc">
    <div class="it"><span class="n">Ⅰ</span><h3>총론</h3><p>학교의 비전과 중장기 운영 계획<br>학생·교원 현황</p></div>
    <div class="it"><span class="n">Ⅱ</span><h3>기본 운영</h3><p>학생 모집·선정 · 교육과정<br>SM-ART 비교과 · 교사 협력<br>진로 지도 · 시설 · 예산</p></div>
    <div class="it"><span class="n">Ⅲ</span><h3>학생 과제 연구</h3><p>2026 과학과제연구 22팀<br>대표 연구 활동</p></div>
    <div class="it hl"><span class="n">Ⅳ</span><h3>특색 사업</h3><p>Y.E.O.S.U. Go!<br>기후변화 해양 환경 교육</p></div>
  </div>
</section>''')

# 3 학교 현황 + 지역·학생 특성
S.append(f'''<section class="slide" data-sec="Ⅰ · 총론" data-title="학교 현황과 특성">
  <h2><span class="no">1</span>바다와 산업단지 곁의 과학중점학교</h2>
  <div class="sp1-stats">
    <div class="st"><b>534<small>명</small></b><span>전교생 · 25학급</span></div>
    <div class="st"><b>119<small>명</small></b><span>과학중점과정(2학년 58 · 3학년 61)</span></div>
    <div class="st"><b>20<small>명</small></b><span>수학·과학 담당 교원</span></div>
    <div class="st"><b>6<small>실</small></b><span>수학실·과학실 4·리소스센터</span></div>
  </div>
  <div class="sp1-grid3" style="margin-top:16px">
    <div class="card"><h3>지역</h3><p class="f21">삼면이 바다인 항구도시, 해양 수산자원 풍부 · 여수 국가산업단지(석유화학)</p></div>
    <div class="card"><h3>학생</h3><p class="f21">수학·과학 기초가 부족한 학생, 탐구 주제 선정을 어려워해 자신감이 낮은 학생이 있음</p></div>
    <div class="card"><h3>진로</h3><p class="f21">자연계열 희망 학생이 많고 기계·전자·화공 계열 진로 희망이 많음</p></div>
  </div>
  {src('개요·보고서 요약, Ⅰ-2 학생 및 교원 현황(2026. 12. 기준)')}
</section>''')

# 4 비전·중점교육
S.append(f'''<section class="slide" data-sec="Ⅰ · 총론" data-title="비전과 중장기 계획">
  <h2><span class="no">2</span>함께 배우고 더불어 성장하는 명문 여수고</h2>
  <div class="row">
    <div class="col" style="flex:0 0 560px">
      <div class="sp1-goal">
        <div class="core"><p>함께 배우고<br>더불어 성장하는<br><b>명문 여수고</b></p></div>
        <div class="g g1"><b>자주적인 사람</b><span>자기주도적 성장역량</span></div>
        <div class="g g2"><b>창의적인 사람</b><span>도전적 창의역량</span></div>
        <div class="g g3"><b>더불어 사는 사람</b><span>민주적 공동체역량</span></div>
        <div class="g g4"><b>교양있는 사람</b><span>심미적 감성역량</span></div>
      </div>
    </div>
    <div class="col">
      <h3>중장기 운영 계획</h3>
      <ol class="goals f21" style="margin-top:4px">
        <li>과학중점학교·자율형 공립고2.0으로 <b>창의성과 탐구력</b>을 높여 지역 명문 학교로 도약</li>
        <li>주제 연구·비교과·동아리 활동을 적극 홍보하여 <b>우수 인재 유치·양성</b></li>
        <li>호남권 과학중점학교 간 <b>공동교육과정·과제연구 공유</b>로 지역 과학 거점학교 역할</li>
      </ol>
      <div class="note" style="margin-top:10px"><b>중점교육</b> 과학중점학교(SM-ART) · 자율형공립고2.0(P.S.I) · 고교학점제(CCCC) · 특색교육(글로빛나) · 노력중점(지역사회 연구)</div>
    </div>
  </div>
  {src('Ⅰ-1 학교의 비전과 중장기 운영 계획 · 도식은 다시 그림')}
</section>''')

# 5 학생 모집·선정
sel = [('적성·흥미', 10, BF), ('교과 관찰(과학·수학)', 40, MINUS), ('교과 성취도', 20, RD), ('참여도', 10, EQUI), ('포트폴리오', 10, FIELD), ('담임 관찰', 10, GRAV)]
x = 0; sb = []
for n, v, c in sel:
    w = v * 5.4; sb.append(f'<rect x="{x}" y="0" width="{w}" height="46" fill="{c}"/>' + (tx(x + w / 2, 30, f'{v}', 20, 'middle', '800', '#fff')))
    x += w
leg = ''.join(f'<span><i style="background:{c}"></i>{n} {v}</span>' for n, v, c in sel)
S.append(f'''<section class="slide" data-sec="Ⅱ · 기본 운영" data-title="학생 모집과 선정">
  <h2><span class="no">3</span>신입생 10명 중 4명이 과학중점과정에 지원</h2>
  <div class="row">
    <div class="col" style="flex:0 0 560px">{bars([('2023',31.86),('2024',43.78),('2025',37.79),('2026',38.17)], unit='%', hl=3, label='연도별 과학중점과정 지원 비율', maxv=55)}
      <p class="small" style="margin-top:2px">지원 비율 = 지원자 ÷ 1학년 학생 수 (2026: 71명 ÷ 186명)</p></div>
    <div class="col">
      <h3>선정 기준 (100점)</h3>
      <svg class="fig" viewBox="0 0 540 46" style="width:540px" aria-label="과학중점과정 학생 선정 기준 배점">{''.join(sb)}</svg>
      <div class="sp1-legend">{leg}</div>
      <p class="f21" style="margin-top:12px">교과 성적이 큰 비중을 차지하지 않도록 — 홍보(5·7월) → 1~3차 조사 → <b>12월 최종 선정</b></p>
      <div class="note" style="margin-top:10px">우선 선발권이 없어 리플릿·영상·지역 박람회로 <b>모든 학생 대상 특별프로그램</b>을 알림</div>
    </div>
  </div>
  {src('Ⅱ-1 학생 모집 및 선정')}
</section>''')

# 6 홍보 사진
S.append(f'''<section class="slide" data-sec="Ⅱ · 기본 운영" data-title="홍보 활동">
  <h2><span class="tag ex">현장</span>중학생·학부모에게 먼저 다가갑니다</h2>
  {photos([('promo_booth','지역사회 홍보'),('promo_leaflet','과학중점학교 리플릿'),('promo_web','홈페이지 홍보')], h=270)}
  <div class="row" style="margin-top:12px">
    <div class="col note">학부모 설명회 · 「2026. 여수 고교진학 박람회」 · 진로맞춤형 개별교육과정 컨설팅</div>
    <div class="col note puzzle">관내 중학교마다 선호도·특성을 파악해 연중 수시 홍보</div>
  </div>
  {src('Ⅱ-1-가 학생 모집을 위한 홍보 실적')}
</section>''')

# 7 교육과정
S.append(f'''<section class="slide" data-sec="Ⅱ · 기본 운영" data-title="교육과정 편성">
  <h2><span class="no">4</span>3년 교육과정의 절반 가까이가 수학·과학</h2>
  <div class="row">
    <div class="col" style="flex:0 0 560px">{bars([('2024 입학',48.95),('2025 입학',47.96),('2026 입학',47.13),('2027 입학',47.13)], unit='%', label='입학년도별 수학·과학 교육과정 편성 비율', maxv=60)}
      <p class="small" style="margin-top:2px">과학중점 학생의 3개년 수학·과학 교육과정 비율(2027은 차년도 편성)</p></div>
    <div class="col">
      <div class="card"><h3>1학년</h3><p class="f21">통합과학 3학점 + 과학탐구실험 1학점, 공통수학 4학점으로 기초 역량</p></div>
      <div class="card" style="margin-top:10px"><h3>2학년</h3><p class="f21">과학 학기당 3과목(연 18학점) · 과학과제 연구는 <b>공동교육과정</b>으로</p></div>
      <div class="card" style="margin-top:10px"><h3>3학년</h3><p class="f21">1학기 진로선택 4과목, 2학기 융합선택(융합과학 탐구·기후변화와 환경생태 등)</p></div>
    </div>
  </div>
  {src('Ⅱ-2-가 교육과정의 편성 및 운영')}
</section>''')

# 8 SM-ART 구조
S.append(f'''<section class="slide" data-sec="Ⅱ · 기본 운영" data-title="SM-ART 비교과 프로그램">
  <h2><span class="no">5</span>SM-ART — 과학·수학·창작을 경험하고, 나누고, 진로로</h2>
  <div class="row">
    <div class="col" style="flex:0 0 520px">
      <svg class="fig" viewBox="0 0 520 380" style="width:520px" aria-label="SM-ART 프로그램 구성: Activity, Route, Together와 Science, Math, Making">
        <g data-anim="pop" data-o="260,190" data-dur="0.8">
        <circle cx="260" cy="140" r="105" fill="{PLUS}" opacity=".22"/><circle cx="195" cy="245" r="105" fill="{BF}" opacity=".22"/><circle cx="325" cy="245" r="105" fill="{FIELD}" opacity=".22"/></g>
        {tx(260,100,'Route',26,'middle','800',PLUS)}{tx(260,128,'꿈꾸는 진로',20,'middle')}
        {tx(160,270,'Activity',26,'middle','800',BF)}{tx(160,298,'활동 경험',20,'middle')}
        {tx(360,270,'Together',26,'middle','800',FIELD)}{tx(360,298,'함께 나눔',20,'middle')}
        {tx(260,208,'SMART',22,'middle','800',INK)}{tx(260,234,'인재',22,'middle','800',INK)}
        {tx(30,60,'Science 과학',20,'start','700',MINUS)}{tx(490,60,'Making 창작',20,'end','700',MINUS)}{tx(260,372,'Math 수학',20,'middle','700',MINUS)}
      </svg>
    </div>
    <div class="col">
      <p class="f21">창의적 체험활동 4개 영역을 <b>활동 경험(자율·동아리) · 함께 나눔(봉사) · 꿈꾸는 진로(진로)</b>로 구조화</p>
      <div class="sp1-steps" style="margin-top:16px">
        <div class="it"><span class="n">1</span><p>테마별 계획 수립</p></div><div class="it"><span class="n">2</span><p>홍보·참가자 모집</p></div>
        <div class="it"><span class="n">3</span><p>테마별 활동 실시</p></div><div class="it"><span class="n">4</span><p>설문·문제 발견</p></div><div class="it hl"><span class="n">5</span><p>포트폴리오 피드백</p></div>
      </div>
      <div class="note" style="margin-top:14px">활동 뒤 느낀 점·어려움과 극복 방법을 기록 → 학기말 탐구 보고서 피드백으로 <b>과학 진로 지향도</b> 향상</div>
    </div>
  </div>
  {src('Ⅱ-2-나 비교과활동 편성 및 운영 · 도식은 다시 그림')}
</section>''')

# 9 SM-Activity
S.append(f'''<section class="slide" data-sec="Ⅱ · 기본 운영" data-title="SM-Activity 활동 경험">
  <h2><span class="tag ex">Activity</span>과학창작 활동 경험 — 탐구가 일상이 되도록</h2>
  {photos([('act_research','과학과제연구 프로젝트'),('act_fair','제72회 전라남도과학전람회'),('act_camp','창의과학캠프'),('act_jnu','전남대-동아리 연계 특강·실습')], h=196, cols=4)}
  <div class="sp1-nums" style="margin-top:12px">
    <div><b>148</b><span>동아리 탐구활동 참여(교사주도 42 · 학생주도 106)</span></div>
    <div><b>59</b><span>과학과제연구 프로젝트·발표회</span></div>
    <div><b>7회</b><span>전남대-동아리 연계 특강·실습</span></div>
    <div><b>351</b><span>1·2학년 심화주제탐구활동</span></div>
  </div>
  <p class="f21" style="margin-top:8px"><b>성과</b> 제47회 전라남도학생과학발명품경진대회 발명인재상 · 전라남도청소년과학탐구대회(융합과학) 장려상</p>
  {src('Ⅱ-2-나 SM-Activity, 2026년 비교과 활동 성과 · 단위: 명')}
</section>''')

# 10 Together & Route
S.append(f'''<section class="slide" data-sec="Ⅱ · 기본 운영" data-title="SM-Together와 SM-Route">
  <h2><span class="tag ex">Together · Route</span>배운 과학을 나누고, 진로로 잇습니다</h2>
  {photos([('tog_festival','전남과학축전 부스 운영 도우미'),('tog_campaign','기후위기·탄소중립 캠페인'),('route_univ','고교-대학 진로탐색프로그램'),('route_industry','석유화학·이차전지 산업체 견학')], h=190, cols=4)}
  <div class="row" style="margin-top:12px">
    <div class="col card"><h3 style="color:var(--field)">함께 나눔</h3><p class="f21">과학축전 도우미 44 · 중학교 과학의 달 부스 · 캠페인 28 · 해양 쓰레기 플로깅</p></div>
    <div class="col card"><h3 style="color:var(--plus)">꿈꾸는 진로</h3><p class="f21">EBS 진로캠프 351 · 고교-대학 63 · 산업체 견학 36 · 해양 창업 진로페스타 22 · 지역 특화 인재 양성 특강</p></div>
  </div>
  <p class="small sp1-src">출처: 운영성과 보고서 Ⅱ-2-나 · 단위: 명 · 12월 예정: GIST 연계 특강, 직업체험, 대학 교수 진로 특강</p>
</section>''')

# 11 문제→개선→성과
rows = [('과학 교과', '단순 지식 습득 위주, 실습·응용 기회 부족', '교과시간 개념·원리 학습 후 비교과 시간 실험·실습·답사', '개념 이해도·흥미도 향상, 진로 탐색 기회'),
        ('진로선택과목', '3학년 편성으로 수능 후 소홀한 운영 우려', '시간표 조정: 수능 전 교과 수업, 수능 후 창의적 체험 집중', '개념·원리 충실히 학습 후 체험으로 적용'),
        ('전문교과', '여러 전문교과 운영에 시·공간 제약', '방과후·주말·방학 온·오프라인 공동교육과정', '과목 선택권 보장, 심화 교육의 탄력적 운영')]
rr = ''.join(f'<div class="lab"><p>{a}</p></div><div class="p1">{b}</div><div class="p2">{c}</div><div class="p3">{d}</div>' for a, b, c, d in rows)
S.append(f'''<section class="slide" data-sec="Ⅱ · 기본 운영" data-title="교육과정 운영 개선">
  <h2><span class="no">6</span>문제를 찾고, 고치고, 성과로</h2>
  <div class="sp1-chev"><div></div><div class="h p1">문제점</div><div class="h p2">개선</div><div class="h p3">성과</div>{rr}</div>
  {src('Ⅱ-2-다 교육과정 운영의 문제와 개선 성과 · 도식은 다시 그림')}
</section>''')

# 12 교사 협력
S.append(f'''<section class="slide" data-sec="Ⅱ · 기본 운영" data-title="교사 협력">
  <h2><span class="no">7</span>과학과만의 일이 아닌, 학교 전체의 과학중점</h2>
  <div class="sp1-grid3">
    <div class="sp1-circle" style="--c:{RD}"><h3>인문학적·과학적 소양</h3><p>이공계 명사 초청 강연 · 과학·수학·역사·문화 연계 체험 · 독서 기반 주제연구</p></div>
    <div class="sp1-circle" style="--c:#D6338A"><h3>구성원 협력 운영</h3><p>매월 첫째 주 전교사 협의회 · 타 교과 교사의 과학 프로그램 협조 · 부서 간 협력 행사</p></div>
    <div class="sp1-circle" style="--c:{FIELD}"><h3>인성·창의성 교육</h3><p>교육기부 나눔 활동 · 1인 1주제 진로 중심 문제해결 · 자기주도·협력 소그룹</p></div>
  </div>
  <div class="row" style="margin-top:14px">
    <div class="col note"><b>매주 월</b> 수리과학부 협의회 · <b>교장·교감</b>과 정기 협의 · 교무기획·인문사회·창의융합·진로상담·연구부 협력</div>
    <div class="col note puzzle"><b>교원 연수 15건</b> — 동아리·특색사업 운영, 실험실 활용·안전, 지능형과학실, 과제연구 지도, 야외학습, 생활기록부</div>
  </div>
  {src('Ⅱ-3-나·다 · 도식은 다시 그림')}
</section>''')

# 13 진로 지도
S.append(f'''<section class="slide" data-sec="Ⅱ · 기본 운영" data-title="진로 지도">
  <h2><span class="no">8</span>열고, 묻고, 넓히고, 정한다 — 4단계 진로 지도</h2>
  <div class="sp1-steps c4">
    <div class="it"><span class="n">1</span><h3>진로 열기</h3><p>SMART 학습 종합 검사·전공 탐색 검사(1·2학년)</p></div>
    <div class="it"><span class="n">2</span><h3>진로 묻기</h3><p>전문가 초청 진로 강연, 진로 맞춤 과목 선택 교육</p></div>
    <div class="it"><span class="n">3</span><h3>진로 확장</h3><p>테마형 체험(SM-Activity), 전남대-동아리 연계 실습</p></div>
    <div class="it hl"><span class="n">4</span><h3>진로 설정</h3><p>대입 정보 박람회, 실전 면접 캠프, 대학별 입학설명회</p></div>
  </div>
  {photos([('route_ocean','2026 여수 해양 창업 진로페스타'),('act_unfccc','청소년 기후 정책 간담회'),('act_lab','찾아오는 실험실')], h=190)}
  {src('Ⅱ-4 진로 지도 · 부서별 협력, 개인별·소집단 맞춤형 진로 지도')}
</section>''')

# 14 시설
S.append(f'''<section class="slide" data-sec="Ⅱ · 기본 운영" data-title="시설과 기자재">
  <h2><span class="no">9</span>기자재 878종 10,799점, 쓰이는 공간으로</h2>
  <div class="row">
    <div class="col" style="flex:0 0 640px">
      <table class="tight"><tr><th class="l">교실</th><th class="l">개선 현황</th></tr>
        <tr><td class="l">물리실</td><td class="l">현안사업 리모델링, 디지털 탐구 도구 구입</td></tr>
        <tr><td class="l">화학실</td><td class="l">디지털 탐구 도구, 실험복·보안경·폐수통 구입</td></tr>
        <tr><td class="l">생명과학실</td><td class="l">지능형 과학실+ 사업 추진</td></tr>
        <tr><td class="l">지구과학실</td><td class="l">디지털 탐구 도구, 망원경 파인더 구입</td></tr>
        <tr><td class="l">무한상상실</td><td class="l">안전 관련 물품 구비</td></tr>
        <tr><td class="l">과학 리소스실</td><td class="l">복도 게시물 업데이트</td></tr></table>
    </div>
    <div class="col">
      <div class="card"><h3>과학실</h3><p class="f21">과제연구 블록타임, 방과 후 주기적 개방 → 실험·토의토론 활동 증가</p></div>
      <div class="card" style="margin-top:10px"><h3>무한상상실</h3><p class="f21">레이저 커팅기·3D 프린터·아두이노·VR로 코딩·모델링 — 참가 비율 증가</p></div>
      <div class="card" style="margin-top:10px"><h3>과학리소스센터</h3><p class="f21">수업 외 협업·발표 준비 공간 상시 개방, 토의토론실</p></div>
    </div>
  </div>
  {src('Ⅱ-5 시설 및 환경')}
</section>''')

# 15 예산
bud = [('프로그램 운영', 35605, 36028), ('관리비', 5980, 5365.5), ('인건비', 56465, 47231.28), ('여건 개선', 5455, 4723)]
bg = [f'<line x1="170" y1="10" x2="170" y2="250" stroke="{INK}" stroke-width="2"/>']
for k, (n, b, e) in enumerate(bud):
    y = 20 + k * 58; s = 300 / 60000
    bg.append(tx(160, y + 30, n, 20, 'end', '700'))
    bg.append(f'<rect x="170" y="{y}" width="{b*s:.1f}" height="20" rx="4" fill="#CFD8E1"/>')
    bg.append(f'<g data-anim="scale" data-from="0,1" data-o="170,{y+30}" data-dur="1" data-delay="{k*0.1:.1f}" data-ease="out"><rect x="170" y="{y+22}" width="{e*s:.1f}" height="20" rx="4" fill="{MINUS}"/></g>')
    bg.append(tx(176 + max(b, e) * s, y + 36, f'지출 {e/1000:,.1f} · 예산 {b/1000:,.1f}', 19))
bg.append(f'<rect x="170" y="266" width="18" height="16" rx="3" fill="#CFD8E1"/>' + tx(194, 281, '예산', 18) + f'<rect x="260" y="266" width="18" height="16" rx="3" fill="{MINUS}"/>' + tx(284, 281, '지출 (백만 원)', 18))
S.append(f'''<section class="slide" data-sec="Ⅱ · 기본 운영" data-title="예산 집행">
  <h2><span class="no">10</span>예산 1억 350만 원, 집행률 90.2%</h2>
  <div class="row">
    <div class="col" style="flex:0 0 680px"><svg class="fig" viewBox="0 0 680 290" style="width:680px" aria-label="항목별 예산과 지출 비교 막대그래프">{''.join(bg)}</svg></div>
    <div class="col">
      <div class="sp1-stats c1">
        <div class="st"><b>103,505<small>천원</small></b><span>교육청 지원 62,000(체험활동비 10,000 + 대응투자 52,000) + 과학실험보조원 인건비 41,505</span></div>
        <div class="st"><b>93,348<small>천원</small></b><span>지출(집행률 90.19%)</span></div>
      </div>
      <div class="note" style="margin-top:10px">잔액은 12~2월 MBL 지능형 과학실험교실, 동아리 연계 특강, 필요 물품 구입에 사용 예정</div>
    </div>
  </div>
  {src('Ⅱ-6 예산 집행(2027. 1~2월 집행 예정 포함), 결산')}
</section>''')

# 16 과제연구 주제
fields = [('물리', 8), ('생물', 5), ('화학', 5), ('산업·에너지', 3), ('지구·환경', 1)]
S.append(f'''<section class="slide" data-sec="Ⅲ · 학생 과제 연구" data-title="과학과제연구 주제">
  <h2><span class="no">11</span>22팀이 스스로 고른 질문</h2>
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
S.append(f'''<section class="slide" data-sec="Ⅲ · 학생 과제 연구" data-title="대표 연구">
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

# 18 특색사업 목적
S.append(f'''<section class="slide" data-sec="Ⅳ · 특색 사업" data-title="Y.E.O.S.U. Go!">
  <h2><span class="no">12</span>Y.E.O.S.U. Go! 기후변화 해양 환경 교육</h2>
  <div class="sp1-acro">
    <div><b>Y</b>eosu<span class="d">여수 지역에 대한 애정</span></div><div><b>E</b>co<span class="d">생태환경교육</span></div><div><b>O</b>cean<span class="d">해양 생태계의 보전</span></div>
    <div><b>S</b>ociety<span class="d">지역 사회 연계</span></div><div><b>U</b>niversity<span class="d">대학 연계</span></div>
  </div>
  <div class="formula sm" style="margin-top:18px;font-size:26px">기후변화와 해양환경 위기의 심각성을 인식하고, 지역사회·대학과 연계한 실천적 환경교육으로<br><mark>해양도시의 지속가능한 미래를 이끌어갈 생태시민</mark>을 기른다</div>
  <div class="sp1-grid2" style="margin-top:10px">
    <div class="note">여수 해양 환경 탐구로 해양 환경 교육의 필요성 인지</div><div class="note">교내·외 기후위기 인식 확대 캠페인</div>
    <div class="note">해양생태계 보전·탄소중립 일상 실천 확산</div><div class="note">지역사회·대학 인프라로 해양도시 생태 가치 인식</div>
  </div>
  {src('Ⅳ-1 사업의 필요성 및 목적, 사업 과제(운영 2026. 4.~2027. 2.)')}
</section>''')

# 19 특색사업 결과
S.append(f'''<section class="slide" data-sec="Ⅳ · 특색 사업" data-title="특색 사업 결과">
  <h2><span class="tag ex">결과</span>캠페인에서 플로깅, 섬박람회까지</h2>
  {photos([('eco_campaign','기후위기·탄소중립 인식 확대 캠페인 (6. 1.)'),('eco_plogging','오동도 해양 쓰레기 플로깅 (9. 18.~19.)'),('eco_island','2026 여수세계섬박람회 연계 교육 (10. 12.)')], h=240)}
  <div class="sp1-grid3" style="margin-top:12px">
    <div class="card"><p class="f21">등교 시간 교문 친환경 손수건 나눔 — 동아리 연합</p></div>
    <div class="card"><p class="f21">수거한 해양 쓰레기를 <b>종류별로 분류·성상 분석</b></p></div>
    <div class="card"><p class="f21">1·2학년: 해수면 상승 등 기후 위기가 섬·바다에 미치는 영향 탐구</p></div>
  </div>
  {src('Ⅳ-3 사업 결과 및 시사점')}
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
S.append(f'''<section class="slide" data-sec="Ⅳ · 특색 사업" data-title="만족도 조사">
  <h2><span class="no">13</span>참여 학생 66명 중 59~61명이 '긍정'</h2>
  <div class="sp1-pies">{panels}<ul class="lg"><li class="t">응답</li>{legend}<li class="t" style="margin-top:14px">응답자</li><li>각 66명</li></ul></div>
  <div class="note" style="margin-top:6px">매우 긍정만 76~79% — 지역 해양·생태 인프라를 활용한 <b>체험·실천 중심</b> 환경교육이 흥미와 참여를 높였다고 분석</div>
  {src('Ⅳ-3-라 성과 및 만족도 조사(특색 프로그램 참여 1·2학년) · 비율은 보고서 표기값(반올림)')}
</section>''')

# 21 성과와 다음 과제
S.append(f'''<section class="slide" data-sec="마무리" data-title="성과와 다음 과제">
  <h2><span class="tag ink">정리</span>2026년의 성과, 2027년의 과제</h2>
  <div class="row stretch">
    <div class="col pane elec"><h3 style="color:var(--field)">성과</h3><ul class="f21">
      <li>최근 3년 지원율 <b>38~44%</b>(2026: 71명)</li>
      <li>SM-ART 비교과로 활동 경험·나눔·진로를 하나의 흐름으로</li>
      <li>과제연구 <b>22팀</b>, 지역 주제(전지·부식·해양) 탐구</li>
      <li>학교-대학-지역 연계 해양 환경 교육 — 참여 학생 <b>66명 중 59~61명 긍정</b></li></ul></div>
    <div class="col pane minus"><h3 style="color:var(--minus)">다음 과제</h3><ul class="f21">
      <li>해양 쓰레기 성상 분석 데이터를 <b>축적</b>하고 교과 연계 탐구로 발전</li>
      <li>과학과제 연구의 공동교육과정 운영 안착</li>
      <li>융합선택 과목과 연계한 학생 주도 탐구 확대</li></ul></div>
  </div>
  <div style="margin-top:12px">{photos([('act_research','과학과제연구'),('route_industry','지역 산업 연계 진로'),('eco_plogging','해양 환경 실천')], h=150)}</div>
  {src('Ⅱ-1-다, Ⅱ-2, Ⅲ-1, Ⅳ-3 시사점')}
</section>''')

# 22 질의응답
S.append('''<section class="slide sp1-qa" data-sec="질의응답" data-title="질의응답">
  <div class="sp1-qawrap"><p class="sp1-qabig">질의응답</p><p class="f22 sp1-muted">2026. 과학중점학교 운영성과 공유회 · 여수고등학교</p></div>
</section>''')

open(os.path.join(D, 'slides.html'), 'w', encoding='utf-8').write('<!-- 2026. 과학중점학교 운영성과 공유회 — make.py로 생성 -->\n' + '\n\n'.join(S) + '\n')
print(len(S), '장')

# 참여형 활동 장 추가 — 근거: 「2027 과학실험연수 참여형 연수 계획서 및 수업지도안」
# 원고 내용은 바꾸지 않고, 지도안의 활동 가운데 골라 해당 해설 장 바로 앞에 넣는다.
# 한 번만 실행한다(이미 들어가 있으면 멈춤). 사용: python3 _add_participation.py slides.html
import sys, re
P = sys.argv[1]
s = open(P, encoding='utf-8').read()
assert 'data-title="미션: 과학실 인수인계"' not in s, '이미 추가됨'

def before(title, html):
    global s
    key = f'data-title="{title}"'
    i = s.index(key)
    j = s.rindex('<section', 0, i)
    s = s[:j] + html.strip() + '\n\n' + s[j:]

M = '<span class="ts1-lv m">중학교</span>'
H = '<span class="ts1-lv h">고등학교</span>'

# 공통 상황
before('여는 질문', '''
<section class="slide" data-sec="00 · 오늘의 미션" data-title="미션: 과학실 인수인계">
  <h2><span class="tag">미션</span>2027년 3월, 새 학교 과학실을 인수받았습니다</h2>
  <p class="f22">오늘 우리는 과학실 담당 교사입니다. 인수인계에서 발견한 위험을 해결하고, 안전한 수업을 설계한 뒤, 교구 확보 계획까지 세웁니다.</p>
  <div class="stages" style="margin-top:16px">
    <div class="stage" style="border-top:6px solid var(--plus)"><h3>① 위험을 발견하다</h3><p>위험 요소 찾기, 감사 사례 판단, MSDS 근거 찾기</p></div>
    <div class="stage" style="border-top:6px solid var(--equi)"><h3>② 위험에 대응하다</h3><p>폐기물 분류, 사고 대응 모의 토의, 5분 안전교육 카드</p></div>
    <div class="stage" style="border-top:6px solid var(--field)"><h3>③ 과학실을 설계하다</h3><p>교구 수량 계산, 교구선정위원회 예산 협의</p></div>
  </div>
  <div class="flow ts1-flow6" style="margin-top:18px">
    <span class="fnode">상황 보기</span><span class="farr">→</span><span class="fnode">혼자 판단</span><span class="farr">→</span><span class="fnode">옆 사람과 비교</span><span class="farr">→</span><span class="fnode">공유·해설</span><span class="farr">→</span><span class="fnode hl">우리 학교에 적용</span>
  </div>
  <div class="note q" style="margin-top:16px"><b>Q.</b> 담당 교사라면 3월 첫날, 지금 무엇부터 확인하시겠습니까?</div>
</section>
''')

# 활동 1: 위험 요소 찾기 (가상 과학실 그림)
HZ = [  # (번호, x, y, 설명)
    (1, 118, 250, '소화기 앞에 상자 적재 — 장비 접근 차단'),
    (2, 300, 175, '라벨 없는 시약병 — 내용·농도 확인 불가'),
    (3, 452, 236, '멀티탭 충전기 옆 종이 더미 — 가연물'),
    (4, 590, 160, '시약장 문 열림·잠금 없음 — 이중 잠금 위반'),
    (5, 640, 300, '폐수통 뚜껑 열림·표시 없음'),
    (6, 238, 90, '점검표는 모두 ○, 실제 재고와 불일치'),
]
marks = ''.join(f'<g class="step" data-g="h{n}"><circle cx="{x}" cy="{y}" r="24" fill="none" stroke="#D9342B" stroke-width="5"/><text class="tex" x="{x+20}" y="{y-20}" data-mix="{n}" data-size="22" data-weight="800" data-halo="1" fill="#D9342B"></text></g>' for n, x, y, _ in HZ)
items = ''.join(f'<li class="step" data-g="h{n}">{t}</li>' for n, x, y, t in HZ)
before('필요성', f'''
<section class="slide" data-sec="00 · 오늘의 미션" data-title="활동 1 위험 요소 찾기">
  <h2><span class="tag">활동 1</span>이 과학실, 무엇이 위험할까요?</h2>
  <div class="row">
    <div class="col" style="flex:0 0 720px">
      <svg class="fig ts1-scene" viewBox="0 0 720 400" style="width:720px" aria-label="가상 과학실 그림: 소화기, 실험대 위 시약병, 멀티탭과 충전기, 시약장, 폐수통, 벽의 점검표">
        <rect x="0" y="0" width="720" height="330" fill="#F4F7FA"/><rect x="0" y="330" width="720" height="70" fill="#E3E8EE"/>
        <rect x="190" y="40" width="96" height="104" rx="6" fill="#fff" stroke="#8C99A6" stroke-width="3"/>
        <path d="M206 66 h60 M206 88 h60 M206 110 h60 M206 132 h40" stroke="#2E9E6A" stroke-width="5"/>
        <rect x="96" y="210" width="40" height="96" rx="12" fill="#D9342B"/><rect x="106" y="196" width="20" height="18" fill="#5B6B7F"/>
        <rect x="70" y="250" width="110" height="80" fill="#C9A26B" stroke="#8A6A3C" stroke-width="3"/><rect x="88" y="222" width="80" height="34" fill="#D9B77F" stroke="#8A6A3C" stroke-width="3"/>
        <rect x="220" y="205" width="300" height="24" fill="#5B6B7F"/><rect x="236" y="229" width="16" height="101" fill="#8C99A6"/><rect x="488" y="229" width="16" height="101" fill="#8C99A6"/>
        <path d="M288 150 h24 v12 l10 16 v27 h-44 v-27 l10 -16 z" fill="#fff" stroke="#16233D" stroke-width="3"/>
        <rect x="350" y="170" width="30" height="35" fill="#fff" stroke="#16233D" stroke-width="3"/><rect x="350" y="180" width="30" height="12" fill="#2E9E6A"/>
        <rect x="420" y="232" width="74" height="16" rx="4" fill="#fff" stroke="#16233D" stroke-width="3"/>
        <rect x="428" y="212" width="26" height="20" rx="4" fill="#16233D"/>
        <path d="M440 240 C 450 280, 400 280, 380 330" stroke="#16233D" stroke-width="3" fill="none"/>
        <path d="M455 248 l40 -6 l8 14 l-42 6 z M458 258 l40 -6 l8 14 l-42 6 z" fill="#fff" stroke="#8C99A6" stroke-width="2"/>
        <rect x="560" y="70" width="120" height="180" fill="#fff" stroke="#16233D" stroke-width="3"/>
        <path d="M560 70 l-40 16 v180 l40 -16 z" fill="#E8EEF4" stroke="#16233D" stroke-width="3"/>
        <path d="M570 130 h100 M570 190 h100" stroke="#8C99A6" stroke-width="3"/>
        <rect x="580" y="104" width="18" height="26" fill="#9BC3E6"/><rect x="606" y="100" width="18" height="30" fill="#F2B880"/><rect x="590" y="160" width="18" height="30" fill="#B5A6D9"/>
        <rect x="610" y="280" width="70" height="50" rx="6" fill="#A5ADB8" stroke="#16233D" stroke-width="3"/>
        <rect x="622" y="268" width="26" height="12" fill="#5B6B7F" transform="rotate(-25 622 268)"/>
        {marks}
      </svg>
    </div>
    <div class="col">
      <p class="f21" data-q="">① 혼자 2분: 위험을 모두 찾고 <b>가장 급한 3개</b>에 표시<br>② 옆 사람과 5분: 근거와 <b>누가·언제</b> 고칠지</p>
      <ol class="ts1-list" style="margin-top:10px">{items}</ol>
    </div>
  </div>
</section>
''')

# 활동 2: 감사 사례 판단
before('점검의 날과 필수 대장', '''
<section class="slide" data-sec="04 · 점검과 기록" data-title="활동 2 감사 사례 판단">
  <h2><span class="tag">활동 2</span>점검표는 모두 ○인데, 무엇이 문제일까요?</h2>
  <div class="row">
    <div class="col card"><h3>인수받은 기록</h3><ul class="ts1-list">
      <li>매월 점검결과표 33문항 <b>모두 ○</b></li>
      <li>화학약품 관리대장 잔량: 염산 2병</li>
      <li>실제 시약장: 염산 <b>1병</b>, 대장에 없는 시약 3병</li>
      <li>신규 구입 시약 일부 <b>MSDS 없음</b></li></ul></div>
    <div class="col card q"><h3>짝과 3분</h3><p class="f21">① 문제점은? ② 지금 할 시정 조치는? ③ 무엇을 기록으로 남길까?</p></div>
  </div>
  <div class="row" style="margin-top:12px">
    <div class="col note step"><b>문제</b> 기록과 실제가 다르고 MSDS가 빠짐. 계획·관리 없이 ○를 표시하면 오히려 지적 대상</div>
    <div class="col note step"><b>시정</b> 실제 잔량으로 관리대장(서식7) 정리, 업체에 MSDS 요청·비치</div>
    <div class="col note step"><b>기록</b> 점검결과표에 실제대로 △·× + 특이사항에 보완 계획</div>
  </div>
</section>
''')

# 활동 3: MSDS 근거 찾기
before('MSDS 유효 조건', '''
<section class="slide" data-sec="05 · 화학물질 관리" data-title="활동 3 MSDS 근거 찾기">
  <h2><span class="tag">활동 3</span>두 제품, MSDS를 그대로 써도 될까요?</h2>
  <div class="row">
    <div class="col card"><h3>제품 A</h3><p class="f21">구입 업체가 보내 준 MSDS가 있다. 제품명·성분·함량·공급자 정보가 라벨과 같다.</p>
      <p class="answer step" style="margin-top:12px">사용 — 구입 업체 MSDS가 기준</p></div>
    <div class="col card"><h3>제품 B</h3><p class="f21">MSDS가 공단 홈페이지에서 내려받은 것뿐이다. 성분·농도와 공급자 정보가 라벨과 맞는지 알 수 없다.</p>
      <p class="answer step" style="margin-top:12px">보완 — 공급업체에 최신 MSDS 요청</p></div>
  </div>
  <div class="note q" style="margin-top:14px"><b>Q.</b> 어떤 자료를 먼저 확인해야 할까요? 공개 자료만으로 충분할까요?</div>
  <div class="note puzzle step" style="margin-top:10px">공개 자료는 <b>참고용</b>. 판단이 어려운 물질은 정확한 제품·농도와 최신 기준을 확인하기 전에 단정하지 않습니다.</div>
</section>
''')

# 활동 4: 폐기물 분류 미션
W = [('산성 폐액', '산성 폐수통 — 염기와 섞지 않음'),
     ('알칼리성 폐액', '알칼리 폐수통 — 산과 따로'),
     ('라벨 없는 오래된 병', '성상 미확인 — 섞지 말고 따로 모아 위탁'),
     ('수은 온도계(계측기)', '해체 금지, 이중 포장 → 수은함유폐기물 위탁'),
     ('깨진 유리', '빗자루·쓰레받기로 폐유리 보관함')]
cards = ''.join(f'<div class="card"><h3>{a}</h3><p class="step">{b}</p></div>' for a, b in W)
before('폐수 3단계', f'''
<section class="slide" data-sec="06 · 폐수·폐기물 관리" data-title="활동 4 폐기물 분류 미션">
  <h2><span class="tag">활동 4</span>인수받은 폐기물, 어디로 보낼까요?</h2>
  <p class="f21" data-q="">모둠별 5분: 카드마다 <b>분류 후보 · 확인할 정보 · 처리 경로</b>를 적어 봅니다.</p>
  <div class="ts1-wcards">{cards}</div>
  <div class="note step" style="margin-top:14px"><b>원칙</b> 분류는 성상·물질 정보로, 처리는 전문업체 위탁. <mark>성상을 모르는 물질과 특수 폐기물은 임의로 섞거나 처리하지 않습니다.</mark></div>
</section>
''')

# 활동 5: 사고 대응 테이블탑
before('사고 대응 4단계', '''
<section class="slide" data-sec="07 · 안전사고 대응" data-title="활동 5 사고 대응 모의 토의">
  <h2><span class="tag">활동 5</span>약품이 튄 것 같다는 학생, 주변은 웅성웅성</h2>
  <p class="f21">실험 중 한 학생이 약품이 얼굴에 튄 것 같다고 합니다. 다른 학생들이 몰려들어 혼란스럽습니다.</p>
  <div class="stages" style="margin-top:12px">
    <div class="stage"><h3>과학 교사</h3><p class="step">추가 위험 차단, 학생 상태 확인, 해당 물질 MSDS 확인</p></div>
    <div class="stage"><h3>학생 통제</h3><p class="step">다른 학생은 자리로·접근 차단, 필요하면 대피</p></div>
    <div class="stage"><h3>연락 담당</h3><p class="step">관리자·보건교사, 필요 시 119, 보호자 → 기록</p></div>
  </div>
  <div class="row" style="margin-top:12px">
    <div class="col note q"><b>Q.</b> 첫 행동은? 동시에 누구에게 어떤 역할을 맡길까요? (모둠 10분, 역할 나눠 대응안 작성)</div>
    <div class="col note puzzle"><b>유의</b> 문서로 하는 모의 토의입니다. 응급조치 세부는 해당 MSDS와 학교 비상대응 절차로 확인합니다.</div>
  </div>
</section>
''')

# 활동 6: 5분 안전교육 카드 만들기
before('5분 안전교육 예시(중)', f'''
<section class="slide" data-sec="10 · 학교급별 탐구활동 안전" data-title="활동 6 5분 안전교육 카드">
  <h2><span class="tag">활동 6</span>5분 안전교육 카드 만들기</h2>
  <div class="row">
    <div class="col">
      <p class="f21">실험 하나를 골라 카드를 채웁니다. {M} 기체의 성질 · 화학 반응의 규칙성 &nbsp; {H} 카탈레이스 · 중화적정</p>
      <table class="tight ts1-t19" style="margin-top:8px">
        <tr><th class="l" style="width:220px">항목</th><th class="l">우리 카드</th></tr>
        <tr><td class="l">실험명·학교급</td><td></td></tr><tr><td class="l">위험 요소</td><td></td></tr>
        <tr><td class="l">보호구·안전장비 위치</td><td></td></tr><tr><td class="l">사고 시 학생 행동</td><td></td></tr>
        <tr><td class="l">정리·폐기</td><td></td></tr><tr><td class="l">학생 이해 확인 질문</td><td></td></tr>
      </table>
      <p class="small" style="margin-top:8px">4분 설계 → 2분 동료에게 설명 → 2분 서로 점검. 다음 장의 예시와 비교합니다.</p>
    </div>
    <div class="lab" data-lab="ts1timer" data-min="8" style="flex:0 0 340px">
      <div class="lab-ctl" style="flex:1 1 auto">
        <div class="res"><div class="small">남은 시간</div><div class="big"><output data-o="t">08:00</output></div><output class="kind" data-o="msg">시작을 누르세요</output></div>
        <p style="margin-top:10px"><button class="btn" data-act="go">시작</button> <button class="btn" data-act="plus">+1분</button> <button class="btn" data-act="reset">처음으로</button></p>
      </div>
    </div>
  </div>
</section>
''')

# 활동 7: 교구 수량 산출 (계산기)
before('종목 수의 변화', '''
<section class="slide" data-sec="14 · 2015 → 2022 달라진 점" data-title="활동 7 교구 수량 산출">
  <h2><span class="tag">활동 7</span>목록에는 8개인데, 수업 때는 6개뿐이라면?</h2>
  <div class="lab" data-lab="ts1qty">
    <div class="lab-ctl" style="flex:0 0 470px">
      <div class="ctl"><div class="lbl"><span>최대 학급 학생 수</span><output data-o="n"></output></div><input type="range" min="15" max="35" step="1" value="29" data-i="n" aria-label="최대 학급 학생 수"></div>
      <div class="ctl"><div class="lbl"><span>목록상 보유량</span><output data-o="h"></output></div><input type="range" min="0" max="20" step="1" value="8" data-i="h" aria-label="목록상 보유량"></div>
      <div class="ctl"><div class="lbl"><span>그중 고장</span><output data-o="b"></output></div><input type="range" min="0" max="10" step="1" value="2" data-i="b" aria-label="고장 수량"></div>
      <div class="ctl"><div class="lbl"><span>같은 실험을 동시에 하는 학급</span><output data-o="c"></output></div><input type="range" min="1" max="3" step="1" value="1" data-i="c" aria-label="동시 수업 학급 수"></div>
      <p><button class="btn" data-act="reset">처음으로</button></p>
    </div>
    <div class="col">
      <div class="res"><div class="small">‘4학생당 1’ 최소 기준량 = 올림(학생 수 ÷ 4)</div><div class="big"><output data-o="min"></output></div></div>
      <div class="res" style="margin-top:10px"><div class="small">실제 사용 가능량 · 부족량</div><div class="big"><output data-o="use"></output></div><output class="kind" data-o="msg"></output></div>
      <div class="res" style="margin-top:10px"><div class="small">동시 수업까지 고려한 운영 필요량(학교 기준)</div><div class="big"><output data-o="need"></output></div></div>
    </div>
  </div>
  <div class="note" style="margin-top:12px">고장 교구는 보유량에 넣지 않습니다. 최소 기준과 <b>학교 기준</b>(동시 수업 등)을 나누어 협의합니다.</div>
</section>
''')

# 활동 9: 교구선정위원회 예산 미션
before('연간 교구 관리 흐름', '''
<section class="slide" data-sec="16 · 교육과정 연계" data-title="활동 8 교구선정위원회 예산">
  <h2><span class="tag">활동 8</span>교구선정위원회 — 예산 100만 원으로 무엇부터?</h2>
  <div class="lab" data-lab="ts1budget">
    <div class="lab-ctl" style="flex:0 0 560px">
      <div class="ts1-bud">
        <label><input type="checkbox" data-i="0"> <p>안전장비 보완 <b>40만 원</b></p></label>
        <label><input type="checkbox" data-i="1"> <p>고장 교구 수리 <b>20만 원</b></p></label>
        <label><input type="checkbox" data-i="2"> <p>필수 센서 추가 <b>40만 원</b></p></label>
        <label><input type="checkbox" data-i="3"> <p>권장 교구 구입 <b>35만 원</b></p></label>
      </div>
      <p style="margin-top:10px"><button class="btn" data-act="reset">처음으로</button></p>
      <p class="small">모든 비용은 활동용 가정값입니다.</p>
    </div>
    <div class="col">
      <div class="res"><div class="small">선택 합계 / 예산 100만 원</div><div class="big"><output data-o="sum"></output></div><output class="kind" data-o="msg"></output></div>
      <div class="note q" style="margin-top:12px"><b>Q.</b> 구매·수리·재배치·연기 중 무엇을 고르고, 그 이유는?</div>
    </div>
  </div>
  <div class="note puzzle step" style="margin-top:12px">우선순위 ① 안전장구 및 설비 ② 전 학년 사용 빈도가 많은 물품 ③ 2022 기준 미달 물품 ④ 기준 외 사용 빈도 높은 물품. 안전상 쓰기 부적절한 교구·공간은 예산이 없다는 이유로 계속 쓰지 않습니다.</div>
</section>
''')

# 마무리: 실천 카드 (맨 끝)
s = s.rstrip() + '\n\n' + '''
<section class="slide" data-sec="19 · 교구 관리 정리" data-title="실천 카드">
  <h2><span class="tag ink">정리</span>학교에 돌아가서 실천하기</h2>
  <table class="tight" style="margin-top:6px">
    <tr><th class="l" style="width:160px">개선 과제</th><th class="l">무엇을</th><th class="l" style="width:200px">담당·협력자</th><th class="l" style="width:170px">실행 예정일</th><th class="l" style="width:200px">완료 확인 방법</th></tr>
    <tr><td class="l"><b>안전관리</b> 1개</td><td class="ts1-blank"></td><td></td><td></td><td></td></tr>
    <tr><td class="l"><b>교구관리</b> 1개</td><td class="ts1-blank"></td><td></td><td></td><td></td></tr>
  </table>
  <div class="note q" style="margin-top:18px"><b>Q.</b> 내일 우리 학교 과학실에서 <b>직접 확인할 수 있는 행동 한 가지</b>는 무엇인가요?</div>
  <p class="f21" style="margin-top:14px">오늘 새롭게 알게 된 점, 더 확인이 필요한 점도 한 줄 남겨 주세요.</p>
</section>
'''
open(P, 'w', encoding='utf-8').write(s)
print('ok', s.count('<section'))

/* 3-2-2 과학 관련 사회적 쟁점과 과학 윤리 — 실험실 (덱 접두어 is2322) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const BL = '#1F6FD1', PK = '#C2416B', GR = '#2E9E6A', MU = '#5B6B7F';

  window.DECK_LABS = {
    /* 과학 관련 사회적 쟁점의 합리적 의사 결정(교과서 150–151쪽): 다양한 측면의 양쪽 의견을 고려한다.
       쟁점별 찬반 근거는 수업용 예시. */
    is2322ssi(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const IS = [
        {q: '동물 실험은 꼭 필요한가?', a: '필요하다', b: '줄이거나 없애야 한다', p: [['신약의 안전성을', '먼저 확인한다', '의학'], ['질병의 원리를', '밝히는 데 쓰인다', '과학'], ['개발 기간과 비용을', '줄일 수 있다', '경제']], c: [['동물에게 고통을', '준다', '윤리'], ['사람과 반응이', '다를 수 있다', '과학'], ['세포·컴퓨터 실험 등', '대체 기술이 발전했다', '기술']]},
        {q: '유전자 변형 작물을 재배해야 하는가?', a: '재배해야 한다', b: '금지해야 한다', p: [['수확량이 늘어', '식량 문제에 도움', '사회'], ['해충에 강해', '농약 사용이 준다', '환경'], ['생산 비용을', '낮출 수 있다', '경제']], c: [['오래 먹었을 때의', '안전성 논란', '과학'], ['다른 생물과 섞여', '생태계를 교란할 우려', '환경'], ['종자를 일부 기업이', '독점할 우려', '경제']]},
        {q: '오래된 핵발전소의 가동을 중지해야 하는가?', a: '중지해야 한다', b: '계속 가동해야 한다', p: [['낡은 설비는', '사고 위험이 커진다', '안전'], ['방사성 폐기물', '처리가 어렵다', '환경'], ['주변 주민의', '불안이 크다', '사회']], c: [['전기를 안정적으로', '공급한다', '경제'], ['발전할 때 온실 기체', '배출이 적다', '환경'], ['점검으로 안전성을', '확인할 수 있다', '과학']]}];
      let iss = 0; const on = new Set();
      const g = API.mk('g', {}, svg);
      function draw(){
        const d = IS[iss];
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#F7F9FB'}, g);
        T(g, 280, 30, d.q, {size: 19, anchor: 'middle', weight: 700});
        const np = [0, 1, 2].filter(i => on.has('p' + i)).length, nc = [0, 1, 2].filter(i => on.has('c' + i)).length;
        // 저울
        const ang = (nc - np) * 7, r = Math.PI * ang / 180, cx = 280, cy = 70, L = 150;
        const lx = cx - L * Math.cos(r), ly = cy - L * Math.sin(r), rx = cx + L * Math.cos(r), ry = cy + L * Math.sin(r);
        API.mk('path', {d: `M${cx} ${cy} L${cx} 160 M${cx - 40} 160 L${cx + 40} 160`, stroke: '#0F2340', 'stroke-width': 5, 'stroke-linecap': 'round'}, g);
        API.mk('line', {x1: lx, y1: ly, x2: rx, y2: ry, stroke: '#0F2340', 'stroke-width': 6, 'stroke-linecap': 'round'}, g);
        API.mk('path', {d: `M${lx} ${ly} L${lx - 34} ${ly + 44} L${lx + 34} ${ly + 44} Z`, fill: '#E3EEFB', stroke: BL, 'stroke-width': 2}, g);
        API.mk('path', {d: `M${rx} ${ry} L${rx - 34} ${ry + 44} L${rx + 34} ${ry + 44} Z`, fill: '#FBE6EE', stroke: PK, 'stroke-width': 2}, g);
        T(g, lx, ly + 38, `${np}개`, {size: 17, anchor: 'middle', weight: 700, fill: BL});
        T(g, rx, ry + 38, `${nc}개`, {size: 17, anchor: 'middle', weight: 700, fill: PK});
        T(g, 140, 186, `찬성: ${d.a}`, {size: 17, anchor: 'middle', weight: 700, fill: BL});
        T(g, 420, 186, `반대: ${d.b}`, {size: 17, anchor: 'middle', weight: 700, fill: PK});
        [['p', d.p, 14, BL, '#E3EEFB'], ['c', d.c, 290, PK, '#FBE6EE']].forEach(([k, arr, x, col, bg]) => arr.forEach((a, i) => {
          const id = k + i, y = 198 + i * 76, ok = on.has(id);
          const gg = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y, width: 256, height: 68, rx: 10, fill: ok ? bg : '#FFFFFF', stroke: ok ? col : '#9AA6B2', 'stroke-width': ok ? 3 : 2}, gg);
          T(gg, x + 12, y + 28, a[0], {size: 17, weight: 700});
          T(gg, x + 12, y + 52, a[1], {size: 17, weight: 700});
          T(gg, x + 246, y + 24, a[2], {size: 16, anchor: 'end', fill: MU});
          T(gg, x + 246, y + 58, ok ? '고려함' : '', {size: 16, anchor: 'end', weight: 700, fill: col});
          gg.addEventListener('click', () => { on.has(id) ? on.delete(id) : on.add(id); draw(); });
        }));
        const asp = [...new Set([...on].map(id => (id[0] === 'p' ? d.p : d.c)[+id[1]][2]))];
        $('[data-o="iss"]').querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === iss));
        O('st').textContent = asp.length ? `고려한 측면: ${asp.join(', ')}` : '아직 고려한 측면이 없다';
        O('msg').textContent = !on.size ? '의견 카드를 눌러 보자. 찬성과 반대에 어떤 근거가 있을까?'
          : !np || !nc ? `${np ? '찬성' : '반대'} 쪽 의견만 고려했다. 나와 같은 입장의 의견만 보면 치우친 결정을 하기 쉽다. 반대쪽 근거도 살펴보자.`
          : on.size < 6 ? `양쪽 의견을 함께 보고 있다(찬성 ${np}, 반대 ${nc}). 아직 고려하지 않은 측면이 있는지 확인해 보자.`
          : '양쪽 의견을 모두 고려했다. 이제 과학적 근거가 믿을 만한지 따지고, 어떤 가치를 더 중요하게 볼지 정해 자신의 결정과 까닭을 말해 보자.';
      }
      $('[data-o="iss"]').querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { iss = i; on.clear(); draw(); }));
      O('all').addEventListener('click', () => { ['p0', 'p1', 'p2', 'c0', 'c1', 'c2'].forEach(k => on.add(k)); draw(); });
      O('reset').addEventListener('click', () => { on.clear(); draw(); });
      draw();
    },

    /* 과학자의 연구 윤리 5가지(교과서 153쪽 그림 Ⅲ-7). 사례는 수업용 가상 사례. */
    is2322eth(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const K = ['정직성과 개방성', '실험 대상 존중', '지식 재산권 존중', '상호 존중', '사회적 책임'];
      const KC = ['#1F6FD1', '#2E9E6A', '#7A5AB8', '#C26A00', '#C2416B'];
      const C = [
        ['결과가 가설과 맞지 않자', '데이터 일부를 바꾸었다', 0],
        ['다른 연구자의 그래프를', '출처 없이 논문에 넣었다', 2],
        ['실험동물의 고통을 줄이는', '노력을 하지 않았다', 1],
        ['함께 실험한 연구원의 이름을', '논문에서 뺐다', 3],
        ['위험한 무기로 쓰일 연구를', '공익 검토 없이 진행했다', 4],
        ['연구 방법을 숨기고', '검증 요청을 거부했다', 0],
        ['동의 없이 환자의 유전 정보를', '연구에 사용했다', 1],
        ['남의 논문 문장을 그대로', '자기 글처럼 옮겼다', 2],
        ['공동 연구의 성과를', '혼자 차지했다', 3],
        ['해롭다는 결과를 알면서도', '제품 판매를 위해 숨겼다', 4]];
      const W = ['연구 절차와 결과를 조작하거나 거짓으로 만들어 내지 않고 연구 내용을 공개해야 한다.', '실험 대상을 윤리적으로 대하며 생명과 존엄성을 존중해야 한다.', '다른 과학자의 연구 결과를 함부로 사용하지 않고 출처를 밝혀야 한다.', '함께 연구하는 동료를 존중하고 성과를 공정하게 나누어야 한다.', '사회에 악영향을 미치는 연구는 피하고 공공의 이익을 위해 노력해야 한다.'];
      const done = new Set(); let sel = -1, wrong = 0;
      const g = API.mk('g', {}, svg);
      const say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        C.forEach((c, i) => {
          const x = 8 + (i % 2) * 276, y = 8 + Math.floor(i / 2) * 78, ok = done.has(i);
          const gg = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y, width: 268, height: 70, rx: 10, fill: ok ? '#F3F6F9' : i === sel ? '#FFF4C2' : '#FFFFFF', stroke: ok ? KC[c[2]] : i === sel ? '#C99A06' : '#9AA6B2', 'stroke-width': ok || i === sel ? 3 : 2}, gg);
          T(gg, x + 12, y + 24, c[0], {size: 17});
          T(gg, x + 12, y + 46, c[1], {size: 17});
          if (ok) { T(gg, x + 260, y + 65, K[c[2]], {size: 16, anchor: 'end', weight: 700, fill: KC[c[2]]}); }
          gg.addEventListener('click', () => { if (done.has(i)) return; sel = i; say('이 사례는 어떤 연구 윤리를 어겼을까?'); draw(); });
        });
        T(g, 10, 424, `맞힌 사례 ${done.size}/10`, {size: 19, weight: 700, fill: GR});
        T(g, 200, 424, `틀린 횟수 ${wrong}`, {size: 19, weight: 700, fill: MU});
      }
      function judge(k){
        if (sel < 0) { say('먼저 오른쪽 그림에서 사례 카드를 하나 고르자.'); return; }
        const c = C[sel];
        if (c[2] === k) { done.add(sel); say(`정답! ‘${K[k]}’: ${W[k]}${done.size === C.length ? ' — 모든 사례를 판정했다.' : ''}`); sel = -1; }
        else { wrong++; say(`‘${K[k]}’은(는) 아니다. ${W[k]} 이 사례와 맞는지 다시 생각해 보자.`); }
        draw();
      }
      K.forEach((_, k) => O('k' + k).addEventListener('click', () => judge(k)));
      O('reset').addEventListener('click', () => { done.clear(); sel = -1; wrong = 0; say('사례 카드를 고른 뒤 연구 윤리 단추를 누르자.'); draw(); });
      say('사례 카드를 고른 뒤 연구 윤리 단추를 누르자.');
      draw();
    }
  };
})();

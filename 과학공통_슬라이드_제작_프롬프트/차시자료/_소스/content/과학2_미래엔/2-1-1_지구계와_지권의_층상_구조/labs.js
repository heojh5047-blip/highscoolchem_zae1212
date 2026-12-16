/* 2-1-1 지구계와 지권의 층상 구조 — 실험실 (덱 접두어 ms2211) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 57쪽 그림 Ⅱ-1: 지구계 구성 요소로 분류 */
    ms2211sphere(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const BIN = [['gi', '기권', '#6FA8DC'], ['su', '수권', '#1F6FD1'], ['ji', '지권', '#8D6E63'], ['bio', '생물권', '#2E9E6A'], ['out', '외권', '#5B4A9E']];
      const CARDS = [['바다', 'su', '물이 존재하는 영역'], ['토양', 'ji', '지표를 이루는 물질'], ['공기', 'gi', '지구를 둘러싼 대기'], ['태양', 'out', '기권 바깥의 천체'], ['나무', 'bio', '살아 있는 생물'],
        ['빙하', 'su', '얼음 상태의 물'], ['암석', 'ji', '지각을 이루는 물질'], ['달', 'out', '기권 바깥의 천체'], ['세균', 'bio', '아주 작은 생물도 생물권'], ['지하수', 'su', '땅속에 있는 물도 수권'], ['맨틀', 'ji', '지구 내부도 지권'], ['산소 기체', 'gi', '대기를 이루는 기체']];
      let i = 0, done = [], ok = false;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        if (i < CARDS.length) {
          API.mk('rect', {x: 160, y: 18, width: 240, height: 100, rx: 14, fill: '#FFFFFF', stroke: '#5B6B8E', 'stroke-width': 3}, g);
          T(g, 280, 72, CARDS[i][0], {size: 32, anchor: 'middle', weight: 700});
          T(g, 280, 104, `카드 ${i + 1} / ${CARDS.length}`, {size: 16, anchor: 'middle', fill: '#5B6B8E'});
        } else T(g, 280, 78, '모든 카드를 분류했다!', {size: 28, anchor: 'middle', weight: 700, fill: '#2E7D32'});
        BIN.forEach(([k, name, col], j) => { const x = 10 + j * 109;
          API.mk('rect', {x, y: 140, width: 102, height: 288, rx: 10, fill: '#FFFFFF', stroke: col, 'stroke-width': 2}, g);
          T(g, x + 51, 170, name, {size: 19, anchor: 'middle', weight: 700, fill: col});
          done.filter(d => d[1] === k).forEach((d, n) => T(g, x + 51, 210 + n * 34, d[0], {size: 18, anchor: 'middle'})); });
      }
      BIN.forEach(([k, name]) => O(k).addEventListener('click', () => {
        if (i >= CARDS.length || ok) return; const c = CARDS[i];
        if (k === c[1]) { ok = true; done.push(c); draw(); say(`정답! ${c[0]} → ${name}: ${c[2]}. 다음 카드를 누르자.`); }
        else say(`${c[0]}: ${name}이 아니다. 다시 골라 보자.`);
      }));
      O('nx').addEventListener('click', () => { if (!ok) { say('먼저 알맞은 권을 골라 보자.'); return; } i++; ok = false; draw(); say(i < CARDS.length ? '이 요소는 어느 권에 속할까?' : '지구계의 다섯 구성 요소는 서로 영향을 주고받는다.'); });
      O('reset').addEventListener('click', () => { i = 0; done = []; ok = false; draw(); say('이 요소는 어느 권에 속할까?'); });
      draw(); say('이 요소는 어느 권에 속할까?');
    },

    /* 60–61쪽 그림 Ⅱ-3. 반지름 6400 km 비례(지각 두께는 보이도록 과장). 부피 비율은 어림값(맨틀 약 80 %는 교과서). */
    ms2211layer(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const CX = 170, CY = 230, R = 155, r = d => R * (6400 - d) / 6400;
      const L = {
        crust: ['지각', '#8D6E63', R, R - 8, '0–약 35 km', '고체', ['가장 바깥의 얇은 층', '대륙 지각 약 35 km', '해양 지각 약 5 km']],
        mantle: ['맨틀', '#E8833A', R - 8, r(2900), '지각 아래–약 2900 km', '고체', ['지구 부피의 약 80 %', '지각과 다른 암석']],
        outer: ['외핵', '#F4C04E', r(2900), r(5100), '약 2900–5100 km', '액체', ['밀도가 큰 물질', '액체 상태로 추정']],
        inner: ['내핵', '#FFF3B0', r(5100), 0, '약 5100–6400 km', '고체', ['지구 중심까지', '고체 상태로 추정']]};
      let sel = null, vol = false;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        Object.entries(L).forEach(([k, [n, c, ro]]) => API.mk('circle', {cx: CX, cy: CY, r: ro, fill: c, 'fill-opacity': !sel || sel === k ? 1 : 0.3, stroke: sel === k ? '#C62828' : 'none', 'stroke-width': 3}, g));
        if (sel) { const [n, , ro, ri] = L[sel]; const yy = CY - (ro + ri) / 2;
          API.mk('line', {x1: CX, y1: yy, x2: 330, y2: 80, stroke: '#3B4A5E', 'stroke-width': 2}, g); API.mk('circle', {cx: CX, cy: yy, r: 5, fill: '#3B4A5E'}, g); }
        T(g, CX, CY + R + 30, '지각 두께는 보이도록 크게 그렸다', {size: 16, anchor: 'middle', fill: '#5B6B8E'});
        API.mk('rect', {x: 335, y: 40, width: 210, height: 230, rx: 12, fill: '#F6F8FB', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        if (sel) { const [n, c, , , dep, st, fe] = L[sel];
          T(g, 350, 78, n, {size: 28, weight: 700, fill: '#3B4A5E'});
          T(g, 350, 112, dep, {size: 17});
          T(g, 350, 146, `상태: ${st}`, {size: 20, weight: 700, fill: st === '액체' ? '#C62828' : '#1F6FD1'});
          fe.forEach((s, j) => T(g, 350, 184 + j * 28, `· ${s}`, {size: 17}));
        } else T(g, 440, 160, '층을 골라 보자', {size: 18, anchor: 'middle', fill: '#5B6B8E'});
        if (vol) { const P = [['지각', 2, '#8D6E63'], ['맨틀', 82, '#E8833A'], ['외핵', 15, '#F4C04E'], ['내핵', 1, '#FFF3B0']]; let x = 335;
          T(g, 335, 300, '지구 부피 비율(어림)', {size: 16, weight: 700});
          P.forEach(([n, p, c]) => { const w = p * 2.1; API.mk('rect', {x, y: 312, width: w, height: 30, fill: c, stroke: '#FFFFFF'}, g); x += w; });
          T(g, 335 + 2 + 82 * 1.05, 334, '맨틀 약 80 %', {size: 16, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
          T(g, 335, 368, '지각 약 2 % · 핵 약 16 %', {size: 16}); }
      }
      Object.keys(L).forEach(k => O(k).addEventListener('click', () => { sel = k; draw(); const [n, , , , dep, st] = L[k]; say(`${n}: ${dep}, ${st} 상태`); }));
      O('vol').addEventListener('click', () => { vol = !vol; draw(); say(vol ? '맨틀이 지구 부피의 약 80 %로 가장 크다.' : '부피 비교를 껐다.'); });
      O('reset').addEventListener('click', () => { sel = null; vol = false; draw(); say('지각, 맨틀, 외핵, 내핵을 차례로 눌러 보자.'); });
      draw(); say('지각, 맨틀, 외핵, 내핵을 차례로 눌러 보자.');
    }
  };
})();

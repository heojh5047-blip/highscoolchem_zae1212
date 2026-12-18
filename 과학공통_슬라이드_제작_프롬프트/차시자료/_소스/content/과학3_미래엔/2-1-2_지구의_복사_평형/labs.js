/* 2-1-2 지구의 복사 평형 — 실험실 (덱 접두어 ms3212) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const arrow = (API, g, x1, y1, x2, y2, col, w) => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 8 + w * 2;
    API.mk('line', {x1, y1, x2: x2 - Math.cos(a) * h * 0.8, y2: y2 - Math.sin(a) * h * 0.8, stroke: col, 'stroke-width': w}, g);
    API.mk('path', {d: `M${x2} ${y2} L${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} L${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)} Z`, fill: col}, g);
  };

  window.DECK_LABS = {
    /* 적외선 전등으로 검은색 컵 가열 */
    ms3212cup(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const DS = {d20: {dT: 22, A: 100, col: '#C62828', nm: '20 cm'}, d30: {dT: 12, A: 55, col: '#E2622B', nm: '30 cm'}};
      let d = 'd20', t = 0, timer = null, done = [];
      const say = m => { O('msg').textContent = m; };
      const temp = (e, s) => 22 + e.dT * (1 - Math.exp(-s / 5));
      const btnOn = () => ['d20', 'd30'].forEach(k => O(k).classList.toggle('on', k === d));
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const gx = 70, gy = 40, gw = 300, gh = 300, X = s => gx + gw * s / 28, Y = v => gy + gh - gh * (v - 20) / 30;
        API.mk('rect', {x: gx, y: gy, width: gw, height: gh, fill: '#FFFFFF'}, g);
        [20, 30, 40, 50].forEach(v => { API.mk('line', {x1: gx, y1: Y(v), x2: gx + gw, y2: Y(v), stroke: '#E1E6EC'}, g); T(g, gx - 8, Y(v) + 6, String(v), {size: 16, anchor: 'end'}); });
        [0, 7, 14, 21, 28].forEach(s => T(g, X(s), gy + gh + 22, String(s), {size: 16, anchor: 'middle'}));
        API.mk('line', {x1: gx, y1: gy + gh, x2: gx + gw, y2: gy + gh, stroke: '#2E2E2E', 'stroke-width': 2}, g);
        API.mk('line', {x1: gx, y1: gy, x2: gx, y2: gy + gh, stroke: '#2E2E2E', 'stroke-width': 2}, g);
        T(g, gx + gw / 2, gy + gh + 46, '가열 시간(분)', {size: 17, anchor: 'middle'}); T(g, gx - 50, gy - 14, '온도(℃)', {size: 17});
        const line = (e, upto) => { let p = ''; for (let s = 0; s <= upto; s += 0.5) p += `${X(s)},${Y(temp(e, s))} `; API.mk('polyline', {points: p, fill: 'none', stroke: e.col, 'stroke-width': 4}, g); };
        done.forEach(k => { if (k !== d || t === 0) line(DS[k], 28); });
        const e = DS[d];
        if (t > 0) line(e, t);
        // 에너지 막대
        const ab = e.A, em = t > 0 ? e.A * (temp(e, t) - 22) / e.dT : 0;
        T(g, 465, 56, '컵의 에너지', {size: 17, anchor: 'middle', weight: 700});
        [['흡수량', t > 0 ? ab : 0, '#F5A623', 415], ['방출량', em, '#C62828', 485]].forEach(([n, v, c, x]) => {
          API.mk('rect', {x: x - 22, y: 80, width: 44, height: 220, fill: '#FFFFFF', stroke: '#C9D3DD'}, g);
          API.mk('rect', {x: x - 22, y: 300 - 2.1 * v, width: 44, height: 2.1 * v, fill: c}, g);
          T(g, x, 324, n, {size: 16, anchor: 'middle'});
        });
        const now = t > 0 ? temp(e, t) : 22;
        API.mk('rect', {x: 395, y: 348, width: 140, height: 46, rx: 8, fill: '#20303F'}, g);
        T(g, 465, 380, now.toFixed(1) + ' ℃', {size: 24, anchor: 'middle', fill: '#7CF29A', weight: 700});
        T(g, 465, 420, `${Math.round(t)}분`, {size: 17, anchor: 'middle'});
      }
      const pick = k => () => { d = k; t = 0; clearInterval(timer); btnOn(); draw(); say(`전등과 컵 사이 거리 ${DS[k].nm}. 가열 시작을 눌러 보자.`); };
      ['d20', 'd30'].forEach(k => O(k).addEventListener('click', pick(k)));
      O('go').addEventListener('click', () => {
        clearInterval(timer); t = 0;
        timer = setInterval(() => {
          t += 0.5; draw();
          if (t < 6) say('처음에는 흡수량 > 방출량 → 온도가 올라간다.');
          if (t >= 28) { clearInterval(timer); if (!done.includes(d)) done.push(d); say(`${DS[d].nm}: 약 ${temp(DS[d], 28).toFixed(0)} ℃에서 온도가 일정해졌다. 흡수량 = 방출량인 복사 평형 상태이다.${done.length > 1 ? ' 거리가 멀면 흡수량이 적어 더 낮은 온도에서 복사 평형을 이룬다.' : ''}`); }
        }, 40);
      });
      O('reset').addEventListener('click', () => { clearInterval(timer); t = 0; done = []; d = 'd20'; btnOn(); draw(); say('가열 시작을 눌러 컵 속의 온도 변화를 측정하자. 측정값은 예시이다.'); });
      btnOn(); draw(); say('가열 시작을 눌러 컵 속의 온도 변화를 측정하자. 측정값은 예시이다.');
    },

    /* 온실 효과 비교 */
    ms3212gh(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const C = {
        no: {nm: '대기(온실 기체)가 없을 때', back: 0, t: '약 -18 ℃', msg: '지표가 방출한 지구 복사 에너지가 모두 우주로 빠져나간다. 지표 평균 온도는 약 -18 ℃에서 복사 평형을 이룬다.'},
        now: {nm: '지금의 지구', back: 6, t: '약 15 ℃', msg: '대기가 지구 복사 에너지 일부를 흡수했다가 지표로 다시 방출한다(온실 효과). 지표는 약 15 ℃의 더 높은 온도에서 복사 평형을 이룬다.'},
        more: {nm: '온실 기체가 많아지면', back: 10, t: '15 ℃보다 높아짐', msg: '대기가 지표로 다시 방출하는 에너지가 늘어 지표 온도가 높아진다 → 다음 차시 ‘지구 온난화’에서 알아보자.'}
      };
      let k = 'now';
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        const c = C[k];
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#0F1E33'}, g);
        T(g, 280, 34, c.nm, {size: 20, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        if (c.back) { API.mk('rect', {x: 0, y: 150, width: 560, height: 100, fill: '#9ED0F5', opacity: 0.2 + c.back * 0.04}, g); T(g, 540, 206, '대기', {size: 18, anchor: 'end', fill: '#FFFFFF'}); }
        API.mk('rect', {x: 0, y: 330, width: 560, height: 110, fill: '#B98A5A'}, g);
        T(g, 30, 372, '지표', {size: 18, fill: '#FFFFFF'});
        arrow(API, g, 90, 60, 150, 324, '#F5A623', 8); T(g, 112, 70, '태양 복사', {size: 17, fill: '#FFD86B'});
        arrow(API, g, 260, 324, 300, 60, '#FF7A6B', 8); T(g, 320, 96, '지구 복사', {size: 17, fill: '#FF9A8A'});
        if (c.back) { arrow(API, g, 400, 230, 380, 324, '#FF7A6B', c.back); T(g, 410, 290, '지표로 다시 방출', {size: 17, fill: '#FFFFFF'}); }
        API.mk('rect', {x: 150, y: 380, width: 260, height: 46, rx: 8, fill: '#20303F'}, g);
        T(g, 280, 411, '지표 평균 온도 ' + c.t, {size: 20, anchor: 'middle', fill: '#7CF29A', weight: 700});
      }
      ['no', 'now', 'more'].forEach(q => O(q).addEventListener('click', () => { k = q; ['no', 'now', 'more'].forEach(z => O(z).classList.toggle('on', z === k)); draw(); say(C[k].msg); }));
      O('now').classList.add('on'); draw(); say(C.now.msg);
    }
  };
})();

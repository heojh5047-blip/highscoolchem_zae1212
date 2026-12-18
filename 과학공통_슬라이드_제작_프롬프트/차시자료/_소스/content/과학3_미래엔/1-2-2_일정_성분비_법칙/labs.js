/* 1-2-2 일정 성분비 법칙 — 실험실 (덱 접두어 ms3122) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 구리와 반응한 산소의 질량 구하기 */
    ms3122cu(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const CU = [0.4, 0.8, 1.2, 1.6], OX = [0.5, 1.0, 1.5, 2.0];
      let got = [false, false, false, false], pred = false;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const x0 = 20, y0 = 16, cw = [160, 85, 85, 85, 85], rh = 36;
        const rows = [['구리(g)'].concat(CU.map(v => v.toFixed(1))), ['산화 구리(Ⅱ)(g)'].concat(OX.map((v, i) => got[i] ? v.toFixed(1) : '')), ['산소(g)'].concat(OX.map((v, i) => got[i] ? (v - CU[i]).toFixed(1) : ''))];
        rows.forEach((r, ri) => { let x = x0; r.forEach((v, ci) => {
          API.mk('rect', {x, y: y0 + ri * rh, width: cw[ci], height: rh, fill: ri === 0 || ci === 0 ? '#E9EEF4' : '#FFFFFF', stroke: '#B8C2CC'}, g);
          T(g, x + cw[ci] / 2, y0 + ri * rh + 24, v, {size: 17, anchor: 'middle', weight: ci === 0 || ri === 0 ? 700 : 400, fill: ri === 2 && ci ? '#C62828' : API.COL.ink}); x += cw[ci]; }); });
        // 그래프: 구리(0–2.0) vs 산소(0–0.5)
        const gx = 90, gy = 380, gw = 400, gh = 200;
        API.mk('rect', {x: gx, y: gy - gh, width: gw, height: gh, fill: '#FFFFFF'}, g);
        [0.4, 0.8, 1.2, 1.6, 2.0].forEach(v => { const X = gx + gw * v / 2; API.mk('line', {x1: X, y1: gy, x2: X, y2: gy - gh, stroke: '#E1E6EC'}, g); T(g, X, gy + 22, v.toFixed(1), {size: 16, anchor: 'middle'}); });
        [0.1, 0.2, 0.3, 0.4, 0.5].forEach(v => { const Y = gy - gh * v / 0.5; API.mk('line', {x1: gx, y1: Y, x2: gx + gw, y2: Y, stroke: '#E1E6EC'}, g); T(g, gx - 8, Y + 6, v.toFixed(1), {size: 16, anchor: 'end'}); });
        API.mk('line', {x1: gx, y1: gy, x2: gx + gw, y2: gy, stroke: '#2E2E2E', 'stroke-width': 2}, g);
        API.mk('line', {x1: gx, y1: gy, x2: gx, y2: gy - gh, stroke: '#2E2E2E', 'stroke-width': 2}, g);
        T(g, gx + gw / 2, gy + 50, '구리의 질량(g)', {size: 17, anchor: 'middle'}); T(g, gx - 70, gy - gh - 12, '산소의 질량(g)', {size: 17});
        if (got.every(Boolean)) API.mk('line', {x1: gx, y1: gy, x2: gx + gw * (pred ? 2.0 : 1.6) / 2, y2: gy - gh * (pred ? 0.5 : 0.4) / 0.5, stroke: '#2F6FD0', 'stroke-width': 3}, g);
        got.forEach((b, i) => { if (b) API.mk('circle', {cx: gx + gw * CU[i] / 2, cy: gy - gh * (OX[i] - CU[i]) / 0.5, r: 7, fill: '#C62828'}, g); });
        if (pred) { API.mk('circle', {cx: gx + gw, cy: gy - gh, r: 8, fill: '#FFFFFF', stroke: '#2F6FD0', 'stroke-width': 3}, g); T(g, gx + gw - 12, gy - gh + 26, '예상 (2.0, 0.5)', {size: 16, anchor: 'end', fill: '#2F6FD0'}); }
      }
      CU.forEach((v, i) => O('a' + i).addEventListener('click', () => {
        got[i] = true; draw();
        const o = (OX[i] - v).toFixed(1);
        say(`구리 ${v.toFixed(1)} g을 가열 → 검은색 산화 구리(Ⅱ) ${OX[i].toFixed(1)} g. 반응한 산소는 ${OX[i].toFixed(1)} − ${v.toFixed(1)} = ${o} g.` + (got.every(Boolean) ? ' 네 점이 원점을 지나는 직선 위에 있다 — 구리 : 산소 = 4 : 1!' : ''));
      }));
      O('pred').addEventListener('click', () => {
        if (!got.every(Boolean)) return say('먼저 네 가지 구리 질량을 모두 가열해 표를 채우자.');
        pred = true; draw(); say('구리 2.0 g이면 산소 0.5 g과 반응해 산화 구리(Ⅱ) 2.5 g이 생길 것이다. 질량비 4 : 1은 그대로이다.');
      });
      O('reset').addEventListener('click', () => { got = [false, false, false, false]; pred = false; draw(); say('구리의 질량을 골라 가열하고, 반응한 산소의 질량을 구해 보자.'); });
      draw(); say('구리의 질량을 골라 가열하고, 반응한 산소의 질량을 구해 보자.');
    },

    /* 수소 분자와 산소 분자로 물·과산화 수소 합성 */
    ms3122syn(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let h = 0, o = 0, mode = 'w', res = null;
      const say = m => { O('msg').textContent = m; };
      const at = (x, y, e, r) => API.mk('circle', {cx: x, cy: y, r, fill: e === 'H' ? '#FFFFFF' : '#E35D5B', stroke: e === 'H' ? '#8A97A6' : '#A33533', 'stroke-width': 2}, g);
      const DRAW = {
        H2: (x, y) => { at(x - 8, y, 'H', 10); at(x + 8, y, 'H', 10); },
        O2: (x, y) => { at(x - 10, y, 'O', 13); at(x + 10, y, 'O', 13); },
        H2O: (x, y) => { at(x - 16, y + 10, 'H', 9); at(x + 16, y + 10, 'H', 9); at(x, y, 'O', 13); },
        H2O2: (x, y) => { at(x - 10, y, 'O', 13); at(x + 10, y, 'O', 13); at(x - 28, y + 10, 'H', 9); at(x + 28, y + 10, 'H', 9); }
      };
      const btnOn = () => { O('w').classList.toggle('on', mode === 'w'); O('p').classList.toggle('on', mode === 'p'); };
      function place(list, x0, y0){ list.forEach((k, i) => DRAW[k](x0 + 38 + (i % 4) * 58, y0 + 34 + Math.floor(i / 4) * 44)); }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 140, 28, '반응 전', {size: 18, anchor: 'middle', weight: 700}); T(g, 420, 28, '반응 후', {size: 18, anchor: 'middle', weight: 700});
        API.mk('rect', {x: 14, y: 40, width: 252, height: 230, rx: 10, fill: '#FFFFFF', stroke: '#B8C2CC', 'stroke-width': 2}, g);
        API.mk('rect', {x: 294, y: 40, width: 252, height: 230, rx: 10, fill: '#FFFFFF', stroke: '#B8C2CC', 'stroke-width': 2}, g);
        const before = Array(h).fill('H2').concat(Array(o).fill('O2'));
        place(before, 14, 40);
        if (res) {
          place(Array(res.n).fill(mode === 'w' ? 'H2O' : 'H2O2'), 294, 40);
          const left = Array(res.lh).fill('H2').concat(Array(res.lo).fill('O2'));
          if (left.length) { API.mk('line', {x1: 304, y1: 112, x2: 536, y2: 112, stroke: '#D5DBE2', 'stroke-dasharray': '6 4'}, g); T(g, 536, 132, '반응하지 않고 남음', {size: 16, anchor: 'end', fill: '#C62828'}); left.forEach((k, i) => DRAW[k](332 + (i % 4) * 58, 170 + Math.floor(i / 4) * 50)); }
        }
        const name = mode === 'w' ? '물' : '과산화 수소', nh = 2, no = mode === 'w' ? 1 : 2;
        const x0 = 14, y0 = 292, cw = [150, 130, 130, 122], rh = 46;
        const rows = [['생성물', '원자 개수', '개수비', '질량비'], [name + ' 분자 1개', `수소 ${nh} · 산소 ${no}`, res ? (mode === 'w' ? '2 : 1' : '1 : 1') : '', res ? (mode === 'w' ? '1 : 8' : '1 : 16') : '']];
        rows.forEach((r, ri) => { let x = x0; r.forEach((v, ci) => {
          API.mk('rect', {x, y: y0 + ri * rh, width: cw[ci], height: rh, fill: ri === 0 || ci === 0 ? '#E9EEF4' : '#FFFFFF', stroke: '#B8C2CC'}, g);
          T(g, x + cw[ci] / 2, y0 + ri * rh + 30, v, {size: 17, anchor: 'middle', weight: ri === 0 ? 700 : 400, fill: ri === 1 && ci >= 2 ? '#C62828' : API.COL.ink}); x += cw[ci]; }); });
        T(g, 280, 410, '(수소 원자 1개 : 산소 원자 1개의 상대적 질량 = 1 : 16, 개수비·질량비는 수소 : 산소)', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
      }
      O('h').addEventListener('click', () => { if (h + o >= 8) return say('반응 전 상자가 가득 찼다(분자 8개까지).'); res = null; h++; draw(); say(`수소 분자 ${h}개, 산소 분자 ${o}개.`); });
      O('o').addEventListener('click', () => { if (h + o >= 8) return say('반응 전 상자가 가득 찼다(분자 8개까지).'); res = null; o++; draw(); say(`수소 분자 ${h}개, 산소 분자 ${o}개.`); });
      O('w').addEventListener('click', () => { mode = 'w'; res = null; btnOn(); draw(); say('물 분자를 합성한다: 수소 원자 2개 + 산소 원자 1개.'); });
      O('p').addEventListener('click', () => { mode = 'p'; res = null; btnOn(); draw(); say('과산화 수소 분자를 합성한다: 수소 원자 2개 + 산소 원자 2개.'); });
      O('go').addEventListener('click', () => {
        if (!h || !o) return say('수소 분자와 산소 분자를 모두 넣어야 합성할 수 있다.');
        let n, lh, lo;
        if (mode === 'w') { const k = Math.min(Math.floor(h / 2), o); n = 2 * k; lh = h - 2 * k; lo = o - k; }
        else { n = Math.min(h, o); lh = h - n; lo = o - n; }
        res = {n, lh, lo}; draw();
        const nm = mode === 'w' ? '물' : '과산화 수소';
        const left = [lh ? `수소 분자 ${lh}개` : '', lo ? `산소 분자 ${lo}개` : ''].filter(Boolean).join(', ');
        say(`${nm} 분자 ${n}개 생성.` + (left ? ` ${left}가 남았다 — ${nm} 분자는 항상 정해진 개수비로만 만들어지기 때문이다.` : ' 남는 분자가 없다.'));
      });
      O('reset').addEventListener('click', () => { h = 0; o = 0; res = null; draw(); say('수소 분자와 산소 분자를 넣고, 만들 물질을 골라 합성해 보자.'); });
      btnOn(); draw(); say('수소 분자와 산소 분자를 넣고, 만들 물질을 골라 합성해 보자.');
    },
  };
})();

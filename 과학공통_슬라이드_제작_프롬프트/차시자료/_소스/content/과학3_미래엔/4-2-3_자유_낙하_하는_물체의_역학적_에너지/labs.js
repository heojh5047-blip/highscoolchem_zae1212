/* 4-2-3 자유 낙하 하는 물체의 위치 에너지와 운동 에너지 — 실험실 (덱 접두어 ms3423) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const line = (API, g, x1, y1, x2, y2, col, w, dash) => API.mk('line', Object.assign({x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, dash ? {'stroke-dasharray': dash} : {}), g);
  const r2 = v => (Math.round(v * 100) / 100).toString();

  window.DECK_LABS = {
    /* 자유 낙하 시뮬레이션 */
    ms3423sim(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const MS = [1, 2, 5], HS = [0.1, 0.2, 0.3, 0.4];
      let mi = 2, hi = 0, state = 'ground', rows = {};
      const say = s => { O('msg').textContent = s; };
      const Y = h => 360 - h * 700;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const m = MS[mi], h = HS[hi];
        line(API, g, 30, 360, 250, 360, '#5B6B7F', 3);
        for (const hh of HS) { line(API, g, 40, Y(hh), 56, Y(hh), '#5B6B7F', 2); T(g, 62, Y(hh) + 6, hh + ' m', {size: 16, fill: '#5B6B7F'}); }
                line(API, g, 120, Y(h), 240, Y(h), '#C62828', 1.5, '5 4');
        // 속력 측정기(지면 바로 위)
        API.mk('rect', {x: 112, y: 330, width: 10, height: 26, fill: '#2E9E6A'}, g); API.mk('rect', {x: 218, y: 330, width: 10, height: 26, fill: '#2E9E6A'}, g);
        T(g, 170, 392, '속력 측정기', {size: 15, anchor: 'middle', fill: '#2E9E6A'});
        const by = state === 'up' ? Y(h) : 360;
        const s = 26 + m * 4;
        API.mk('rect', {x: 170 - s / 2, y: by - s, width: s, height: s, rx: 4, fill: '#D9B27C', stroke: '#8A6A3E', 'stroke-width': 2}, g);
        T(g, 170, by - s / 2 + 6, m + ' kg', {size: 15, anchor: 'middle'});
        // 표
        const tx = 280; T(g, tx, 40, `질량 ${m} kg · 높이 ${h} m`, {size: 18, weight: 700});
        const head = [['높이', 60], ['한 일', 70], ['위치E', 70], ['속력', 70]];
        let x = tx; head.forEach(([hd, w]) => { T(g, x + w / 2, 76, hd, {size: 15, anchor: 'middle', weight: 700}); x += w; });
        line(API, g, tx, 84, tx + 270, 84, '#5B6B7F', 1.5);
        HS.forEach((hh, i) => {
          const r = rows[m + '_' + hh] || {}, y = 110 + i * 28; let x2 = tx;
          [String(hh), r.w, r.ep, r.v].forEach((v, j) => { T(g, x2 + head[j][1] / 2, y, v === undefined ? '' : String(v), {size: 15, anchor: 'middle', fill: j === 2 ? '#2F6FD0' : API.COL.ink}); x2 += head[j][1]; });
        });
        T(g, tx, 236, '(낙하) 중력이 한 일 · 운동 에너지', {size: 15, weight: 700, fill: '#2E9E6A'});
        HS.forEach((hh, i) => { const r = rows[m + '_' + hh] || {}; if (r.ek !== undefined) T(g, tx, 262 + i * 24, `${hh} m: ${r.wg} J · ${r.ek} J`, {size: 15, fill: '#2E9E6A'}); });
        T(g, tx, 372, '단위: 한 일·에너지 J, 속력 m/s', {size: 14, fill: '#5B6B7F'});
      }
      const key = () => MS[mi] + '_' + HS[hi];
      O('mass').addEventListener('click', () => { mi = (mi + 1) % MS.length; state = 'ground'; draw(); say(`질량을 ${MS[mi]} kg으로 바꾸었다. 들어 올리기부터 해 보자.`); });
      O('h').addEventListener('click', () => { hi = (hi + 1) % HS.length; state = 'ground'; draw(); say(`높이를 ${HS[hi]} m로 정했다.`); });
      O('lift').addEventListener('click', () => {
        const m = MS[mi], h = HS[hi], w = 9.8 * m * h, r = rows[key()] = rows[key()] || {};
        r.w = r2(w); r.ep = r2(w); state = 'up'; draw();
        say(`일정한 속력으로 ${h} m 들어 올렸다. 중력에 대해서 한 일 = 9.8 × ${m} × ${h} = ${r2(w)} J = 위치 에너지.`);
      });
      O('drop').addEventListener('click', () => {
        if (state !== 'up') { say('먼저 들어 올리기를 눌러 물체를 올려 보자.'); return; }
        const m = MS[mi], h = HS[hi], v = Math.sqrt(2 * 9.8 * h), r = rows[key()];
        r.v = r2(v); r.wg = r2(9.8 * m * h); r.ek = r2(9.8 * m * h);
        state = 'ground'; draw();
        say(`속력 측정기: ${r2(v)} m/s. 운동 에너지 = ½ × ${m} × ${r2(v)}² ≈ ${r.ek} J ≈ 중력이 한 일 ${r.wg} J.`);
      });
      draw(); say('들어 올리기를 눌러 보자.');
    },

    /* 높이가 다른 두 공 */
    ms3423ab(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let ha = 3, hb = 9, fallen = false;
      const say = s => { O('msg').textContent = s; };
      const Y = h => 380 - h * 32;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        line(API, g, 30, 380, 300, 380, '#5B6B7F', 3);
        for (let h = 2; h <= 10; h += 2) { line(API, g, 40, Y(h), 52, Y(h), '#5B6B7F', 2); T(g, 58, Y(h) + 6, h + ' m', {size: 15, fill: '#5B6B7F'}); }
        [['A', ha, 140, '#E0663D'], ['B', hb, 230, '#3E7CC2']].forEach(([n, h, x, col]) => {
          if (fallen) { line(API, g, x, Y(h), x, 366, col, 2, '4 4'); API.mk('circle', {cx: x, cy: 366, r: 14, fill: col}, g); }
          else API.mk('circle', {cx: x, cy: Y(h) - 14, r: 14, fill: col}, g);
          T(g, x, (fallen ? Y(h) : Y(h) - 14) - 22, `${n} (${h} m)`, {size: 16, anchor: 'middle', weight: 700, fill: col});
        });
        // 막대
        const ea = 9.8 * ha, eb = 9.8 * hb, bw = e => e / 98 * 200;
        T(g, 330, 60, '지면에 닿는 순간', {size: 17, weight: 700}); T(g, 330, 84, '운동 에너지(J)', {size: 17, weight: 700});
        if (fallen) {
          API.mk('rect', {x: 330, y: 110, width: bw(ea), height: 40, fill: '#E0663D'}, g); T(g, 330, 174, `A: ${r2(ea)} J`, {size: 17});
          API.mk('rect', {x: 330, y: 200, width: bw(eb), height: 40, fill: '#3E7CC2'}, g); T(g, 330, 264, `B: ${r2(eb)} J`, {size: 17});
          T(g, 330, 310, `B는 A의 ${r2(eb / ea)}배`, {size: 19, weight: 700});
        } else T(g, 330, 130, '떨어뜨리기를 눌러 보자', {size: 16, fill: '#5B6B7F'});
      }
      const set = () => { fallen = false; draw(); say(`A ${ha} m, B ${hb} m. 떨어뜨리기 전에 B의 운동 에너지가 A의 몇 배일지 예상해 보자.`); };
      O('a-').addEventListener('click', () => { ha = Math.max(1, ha - 1); set(); });
      O('a+').addEventListener('click', () => { ha = Math.min(10, ha + 1); set(); });
      O('b-').addEventListener('click', () => { hb = Math.max(1, hb - 1); set(); });
      O('b+').addEventListener('click', () => { hb = Math.min(10, hb + 1); set(); });
      O('drop').addEventListener('click', () => { fallen = true; draw(); say(`중력이 한 일이 운동 에너지가 된다. A: 9.8 × 1 × ${ha} = ${r2(9.8 * ha)} J, B: ${r2(9.8 * hb)} J → 높이 비 ${ha} : ${hb} 그대로 B가 A의 ${r2(hb / ha)}배.`); });
      set();
    }
  };
})();

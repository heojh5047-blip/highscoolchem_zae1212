/* 1-1-1 밀도 — 실험실 (덱 접두어 ms2111) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 16–17쪽 탐구. 측정값은 지도서 결과 예시(철 48.7 g/5.8 mL, 5.9 g/0.7 mL, 알루미늄 17.6 g/5.8 mL, 2.1 g/0.7 mL). */
    ms2111meas(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const P = {fb: ['철 큰 조각', 48.7, 5.8, '#6B7785'], fs: ['철 작은 조각', 5.9, 0.7, '#6B7785'], ab: ['알루미늄 큰 조각', 17.6, 5.8, '#B8C2CC'], as: ['알루미늄 작은 조각', 2.1, 0.7, '#B8C2CC']};
      const K = ['fb', 'fs', 'ab', 'as'];
      let sel = null, onPan = false, inW = false, rec = {};
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const yv = v => 230 - (v - 45) * 12;
      function draw(){
        g.innerHTML = '';
        /* 전자저울 */
        API.mk('rect', {x: 10, y: 10, width: 260, height: 240, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 140, 38, '전자저울', {size: 17, anchor: 'middle', weight: 700});
        API.mk('rect', {x: 40, y: 150, width: 200, height: 70, rx: 10, fill: '#3B4A5E'}, g);
        API.mk('rect', {x: 60, y: 136, width: 160, height: 14, rx: 4, fill: '#C8D0D8'}, g);
        API.mk('rect', {x: 90, y: 170, width: 100, height: 34, rx: 4, fill: '#0F2A1A'}, g);
        const m = onPan && sel ? P[sel][1].toFixed(1) : '0.0';
        T(g, 140, 194, `${m} g`, {size: 20, anchor: 'middle', weight: 700, fill: '#5BE39A'});
        if (onPan && sel) { const big = sel[1] === 'b', w = big ? 44 : 22; API.mk('rect', {x: 140 - w / 2, y: 136 - (big ? 30 : 16), width: w, height: big ? 30 : 16, rx: 3, fill: P[sel][3], stroke: '#3B4A5E', 'stroke-width': 2}, g); }
        /* 눈금실린더(확대) */
        API.mk('rect', {x: 290, y: 10, width: 260, height: 240, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 420, 38, '눈금실린더 (45–60 mL 확대)', {size: 16, anchor: 'middle', weight: 700});
        const lv = inW && sel ? 50 + P[sel][2] : 50;
        API.mk('rect', {x: 380, y: yv(lv), width: 80, height: 236 - yv(lv), fill: '#BFDDF7'}, g);
        API.mk('path', {d: 'M380 46 L380 236 L460 236 L460 46', fill: 'none', stroke: '#5B6B8E', 'stroke-width': 3}, g);
        for (let v = 45; v <= 60; v++) { const y = yv(v); API.mk('line', {x1: 380, y1: y, x2: v % 5 ? 392 : 400, y2: y, stroke: '#3B4A5E', 'stroke-width': v % 5 ? 1.5 : 2.5}, g); if (!(v % 5)) T(g, 370, y + 6, `${v}`, {size: 16, anchor: 'end'}); }
        if (inW && sel) { const big = sel[1] === 'b', w = big ? 30 : 16; API.mk('rect', {x: 420 - w / 2, y: 236 - (big ? 34 : 14), width: w, height: big ? 30 : 12, rx: 3, fill: P[sel][3], stroke: '#3B4A5E', 'stroke-width': 2}, g); }
        API.mk('line', {x1: 462, y1: yv(lv), x2: 476, y2: yv(lv), stroke: '#1F5FB4', 'stroke-width': 2}, g);
        T(g, 480, yv(lv) + 6, `${lv.toFixed(1)} mL`, {size: 17, weight: 700, fill: '#1F5FB4'});
        /* 기록표 */
        API.mk('rect', {x: 10, y: 262, width: 540, height: 170, rx: 12, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        const cx = [205, 290, 380, 470], hd = ['철 큰', '철 작은', '알루 큰', '알루 작은'];
        hd.forEach((h, i) => T(g, cx[i], 292, h, {size: 16, anchor: 'middle', weight: 700, fill: K[i] === sel ? '#2E9E6A' : API.COL.ink}));
        ['질량(g)', '부피(mL)', '질량÷부피'].forEach((r, j) => T(g, 24, 330 + j * 36, r, {size: 16, weight: 700}));
        K.forEach((k, i) => { const r = rec[k] || {};
          T(g, cx[i], 330, r.m !== undefined ? r.m.toFixed(1) : '·', {size: 17, anchor: 'middle'});
          T(g, cx[i], 366, r.v !== undefined ? r.v.toFixed(1) : '·', {size: 17, anchor: 'middle'});
          T(g, cx[i], 402, r.m !== undefined && r.v !== undefined ? (r.m / r.v).toFixed(1) : '·', {size: 18, anchor: 'middle', weight: 700, fill: '#C62828'}); });
      }
      const pick = k => { sel = k; onPan = false; inW = false; K.forEach(x => O(x).classList.toggle('on', x === k)); draw(); say(`${P[k][0]}을 골랐다. 저울에 올리거나 물에 넣어 보자.`); };
      K.forEach(k => O(k).addEventListener('click', () => pick(k)));
      O('m').addEventListener('click', () => {
        if (!sel) return say('먼저 금속 조각을 고르자.');
        onPan = true; inW = false; (rec[sel] = rec[sel] || {}).m = P[sel][1]; draw(); say(`${P[sel][0]}의 질량은 ${P[sel][1].toFixed(1)} g이다.`);
      });
      O('v').addEventListener('click', () => {
        if (!sel) return say('먼저 금속 조각을 고르자.');
        onPan = false; inW = true; (rec[sel] = rec[sel] || {}).v = P[sel][2]; draw();
        const done = K.every(k => rec[k] && rec[k].m !== undefined && rec[k].v !== undefined);
        say(done ? '철은 크기와 관계없이 약 8.4, 알루미늄은 약 3.0 g/mL — 질량÷부피는 물질마다 일정하다!' : `물이 50.0 mL에서 ${(50 + P[sel][2]).toFixed(1)} mL로 늘었다. 조각의 부피는 ${P[sel][2].toFixed(1)} mL이다.`);
      });
      O('reset').addEventListener('click', () => { sel = null; onPan = inW = false; rec = {}; K.forEach(x => O(x).classList.remove('on')); draw(); say('조각을 고르고 질량과 부피를 재 보자.'); });
      draw(); say('조각을 고르고 질량과 부피를 재 보자.');
    },

    /* 같은 물질은 크기가 달라도 밀도가 같다. 밀도는 표 Ⅰ-1 값(g/mL = g/cm³). */
    ms2111same(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const M = {Al: ['알루미늄', 2.70, '#8DA2B8'], Fe: ['철', 7.87, '#5B6B8E'], Au: ['금', 19.32, '#E0A800']};
      let mat = 'Al', V = 5, pts = {Al: [], Fe: [], Au: []};
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const GX = 250, GY = 390, GW = 280, GH = 340, px = v => GX + v / 10 * GW, py = m => GY - m / 200 * GH;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 200, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        const s = 34 * Math.cbrt(V);
        API.mk('rect', {x: 110 - s / 2, y: 170 - s / 2, width: s, height: s, rx: 4, fill: M[mat][2], stroke: '#3B4A5E', 'stroke-width': 2}, g);
        T(g, 110, 40, M[mat][0], {size: 20, anchor: 'middle', weight: 700});
        T(g, 110, 280, `부피 ${V} mL`, {size: 18, anchor: 'middle'});
        T(g, 110, 312, `질량 ${(M[mat][1] * V).toFixed(1)} g`, {size: 18, anchor: 'middle'});
        T(g, 110, 356, '질량÷부피', {size: 17, anchor: 'middle', weight: 700});
        T(g, 110, 388, `${M[mat][1].toFixed(2)} g/mL`, {size: 20, anchor: 'middle', weight: 700, fill: '#C62828'});
        /* 그래프 */
        API.mk('line', {x1: GX, y1: GY, x2: GX + GW, y2: GY, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        API.mk('line', {x1: GX, y1: GY, x2: GX, y2: GY - GH, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        [0, 5, 10].forEach(v => T(g, px(v), GY + 24, `${v}`, {size: 16, anchor: 'middle'}));
        [0, 100, 200].forEach(m => T(g, GX - 8, py(m) + 6, `${m}`, {size: 16, anchor: 'end'}));
        T(g, GX + GW, GY - 12, '부피(mL)', {size: 16, anchor: 'end', weight: 700});
        T(g, GX + 8, GY - GH + 6, '질량(g)', {size: 16, weight: 700});
        Object.keys(M).forEach(k => {
          const p = pts[k];
          if (p.length >= 2) { const vm = Math.min(10, 200 / M[k][1]); API.mk('line', {x1: px(0), y1: py(0), x2: px(vm), y2: py(M[k][1] * vm), stroke: M[k][2], 'stroke-width': 3}, g); }
          p.forEach(v => API.mk('circle', {cx: px(v), cy: py(M[k][1] * v), r: 6, fill: M[k][2], stroke: '#FFFFFF', 'stroke-width': 2}, g));
        });
        API.mk('circle', {cx: px(V), cy: py(Math.min(200, M[mat][1] * V)), r: 9, fill: 'none', stroke: '#C62828', 'stroke-width': 2, 'stroke-dasharray': '3 3'}, g);
      }
      const on = () => Object.keys(M).forEach(k => O(k).classList.toggle('on', k === mat));
      Object.keys(M).forEach(k => O(k).addEventListener('click', () => { mat = k; if (M[k][1] * V > 200) V = Math.floor(200 / M[k][1]); on(); draw(); say(`${M[k][0]}: 부피를 바꿔 가며 점을 찍어 보자.`); }));
      const lim = () => Math.min(10, Math.floor(200 / M[mat][1]));
      O('up').addEventListener('click', () => { V = Math.min(lim(), V + 1); draw(); say(V === lim() ? `그래프에 나타낼 수 있는 가장 큰 부피(${V} mL)이다.` : `부피 ${V} mL — 질량은 커져도 질량÷부피는 그대로다.`); });
      O('dn').addEventListener('click', () => { V = Math.max(1, V - 1); draw(); say(`부피 ${V} mL — 질량은 작아져도 질량÷부피는 그대로다.`); });
      O('rec').addEventListener('click', () => {
        if (!pts[mat].includes(V)) pts[mat].push(V); draw();
        const all = Object.keys(M).every(k => pts[k].length >= 2);
        say(all ? '세 물질 모두 원점을 지나는 직선! 기울기(질량÷부피)가 밀도이고, 금 > 철 > 알루미늄 순으로 가파르다.' : pts[mat].length >= 2 ? `${M[mat][0]}의 점들이 원점을 지나는 한 직선 위에 있다. 다른 물질도 해 보자.` : '점을 하나 찍었다. 부피를 바꿔 하나 더 찍자.');
      });
      O('reset').addEventListener('click', () => { mat = 'Al'; V = 5; pts = {Al: [], Fe: [], Au: []}; on(); draw(); say('물질을 고르고 부피를 바꾸며 점을 찍자.'); });
      on(); draw(); say('물질을 고르고 부피를 바꾸며 점을 찍자.');
    },

    /* 18쪽 해 보기 확장. 컵: 에탄올(위)·식용유·물(아래). 동전·얼음 위치는 지도서 결과 예시, 나무 조각은 덧붙인 예. */
    ms2111layer(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const OB = {
        coin: ['동전', 396, '동전은 물보다 밀도가 커서 맨 아래로 가라앉았다.'],
        ice: ['얼음', 272, '얼음은 식용유보다 밀도가 크고 물보다 작아서 식용유와 물 사이에 머문다.'],
        wood: ['나무 조각', 104, '나무 조각은 에탄올보다도 밀도가 작아서 맨 위에 떠 있다.']
      };
      let pos = {}, timer = null;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function shape(k, y){
        if (k === 'coin') { API.mk('ellipse', {cx: 220, cy: y, rx: 26, ry: 8, fill: '#D08A3A', stroke: '#8B5A1E', 'stroke-width': 3}, g); T(g, 220, y - 14, '동전', {size: 16, anchor: 'middle', weight: 700}); }
        if (k === 'ice') { API.mk('rect', {x: 262, y: y - 20, width: 40, height: 40, rx: 8, fill: '#EAF6FF', stroke: '#5BA7D9', 'stroke-width': 3}, g); T(g, 282, y + 6, '얼음', {size: 16, anchor: 'middle', weight: 700, fill: '#1F5FB4'}); }
        if (k === 'wood') { API.mk('rect', {x: 300, y: y - 12, width: 64, height: 24, rx: 5, fill: '#B9874A', stroke: '#7A5530', 'stroke-width': 2}, g); T(g, 332, y + 6, '나무', {size: 16, anchor: 'middle', weight: 700, fill: '#FFFFFF'}); }
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 152, y: 110, width: 236, height: 90, fill: '#E9F2FF'}, g);
        API.mk('rect', {x: 152, y: 200, width: 236, height: 80, fill: '#FCE9A8'}, g);
        API.mk('rect', {x: 152, y: 280, width: 236, height: 130, fill: '#BFDDF7'}, g);
        API.mk('path', {d: 'M150 40 L150 412 L390 412 L390 40', fill: 'none', stroke: '#5B6B8E', 'stroke-width': 5}, g);
        T(g, 404, 160, '에탄올', {size: 17, weight: 700}); T(g, 404, 184, '0.79 g/mL', {size: 16, fill: '#5B6B8E'});
        T(g, 404, 244, '식용유', {size: 17, weight: 700});
        T(g, 404, 340, '물', {size: 17, weight: 700}); T(g, 404, 364, '1.00 g/mL', {size: 16, fill: '#5B6B8E'});
        T(g, 30, 160, '위', {size: 17, weight: 700, fill: '#5B6B8E'}); T(g, 30, 382, '아래', {size: 17, weight: 700, fill: '#5B6B8E'});
        T(g, 30, 186, '밀도 작음', {size: 16, fill: '#5B6B8E'}); T(g, 30, 406, '밀도 큼', {size: 16, fill: '#5B6B8E'});
        Object.keys(pos).forEach(k => shape(k, pos[k]));
      }
      const drop = k => {
        if (timer) { clearInterval(timer); timer = null; Object.keys(OB).forEach(x => { if (pos[x] !== undefined) pos[x] = OB[x][1]; }); }
        pos[k] = 50; O(k).classList.add('on');
        timer = setInterval(() => { pos[k] = Math.min(OB[k][1], pos[k] + 8); draw(); if (pos[k] >= OB[k][1]) { clearInterval(timer); timer = null; say(OB[k][2]); } }, 25);
        say(`${OB[k][0]}을 넣었다…`);
      };
      Object.keys(OB).forEach(k => O(k).addEventListener('click', () => drop(k)));
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } pos = {}; Object.keys(OB).forEach(k => O(k).classList.remove('on')); draw(); say('물체를 하나씩 넣어 보자. 어디에 머물까?'); });
      draw(); say('물체를 하나씩 넣어 보자. 어디에 머물까?');
    }
  };
})();

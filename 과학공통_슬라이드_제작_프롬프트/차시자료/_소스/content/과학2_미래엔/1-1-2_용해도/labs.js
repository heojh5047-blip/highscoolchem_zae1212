/* 1-1-2 용해도 — 실험실 (덱 접두어 ms2112) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  /* 용해도(g/물 100 g), 0–100 ℃ 10 ℃ 간격 — 흔히 쓰는 어림값 */
  const SOL = [
    ['질산 칼륨', [13.3, 20.9, 31.6, 45.8, 63.9, 85.5, 110, 138, 169, 202, 246], '#C62828'],
    ['질산 나트륨', [73, 80, 88, 96, 104, 114, 124, 134, 148, 161, 180], '#1F6FD1'],
    ['염화 나트륨', [35.7, 35.8, 36.0, 36.3, 36.6, 37.0, 37.3, 37.8, 38.4, 39.0, 39.8], '#2E9E6A'],
    ['황산 구리(Ⅱ)', [14.3, 17.4, 20.7, 25.0, 28.5, 33.3, 40.0, 47.0, 55.0, 64.2, 75.4], '#0E8C9A'],
    ['붕산', [2.7, 3.6, 5.0, 6.6, 8.7, 11.5, 14.8, 18.6, 23.6, 30.4, 40.0], '#8E44AD']
  ];

  window.DECK_LABS = {
    /* 21쪽 탐구. 물 10 g에 최대로 녹는 양: 질산 칼륨 20 ℃ 3.16 g·60 ℃ 11.0 g, 황산 구리(Ⅱ) 20 ℃ 2.07 g·60 ℃ 4.0 g. */
    ms2112sat(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const LIM = {kno3: {20: 3.16, 60: 11.0}, cuso4: {20: 2.07, 60: 4.0}}, NM = {kno3: '질산 칼륨', cuso4: '황산 구리(Ⅱ)'};
      let sol = 'kno3', tc = 20, add = 0, sat = false;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        const lim = LIM[sol][tc], dis = Math.min(add, lim), rest = Math.max(0, add - lim);
        if (tc === 60) API.mk('rect', {x: 40, y: 150, width: 240, height: 250, rx: 12, fill: '#FAD4C8'}, g);
        const blue = sol === 'cuso4' ? `rgba(30,120,200,${0.15 + 0.6 * dis / 4})` : '#D7ECFB';
        API.mk('rect', {x: 90, y: 60, width: 140, height: 320, rx: 16, fill: '#FFFFFF', stroke: '#5B6B8E', 'stroke-width': 4}, g);
        API.mk('rect', {x: 82, y: 44, width: 156, height: 22, rx: 6, fill: '#3B4A5E'}, g);
        API.mk('rect', {x: 94, y: 170, width: 132, height: 206, rx: 12, fill: blue}, g);
        if (rest > 0) { const h = Math.min(60, 8 + rest * 6); API.mk('path', {d: `M100 374 Q160 ${374 - h * 2} 220 374 Z`, fill: sol === 'cuso4' ? '#3A8FD6' : '#FFFFFF', stroke: '#8D9AA8', 'stroke-width': 2}, g); }
        T(g, 160, 410, tc === 60 ? '60 ℃ 물에 넣음' : '실온(20 ℃)', {size: 17, anchor: 'middle', weight: 700, fill: tc === 60 ? '#C62828' : '#5B6B8E'});
        T(g, 300, 70, `물 10 g + ${NM[sol]}`, {size: 19, weight: 700});
        T(g, 300, 120, `넣은 양 ${add.toFixed(1)} g`, {size: 19});
        T(g, 300, 160, `녹은 양 ${dis.toFixed(1)} g`, {size: 19, fill: '#1F5FB4'});
        T(g, 300, 200, `바닥에 남은 양 ${rest.toFixed(1)} g`, {size: 19, fill: '#C62828'});
        API.mk('rect', {x: 300, y: 236, width: 230, height: 50, rx: 10, fill: rest > 0 ? '#FFF4D6' : '#E8F5EE', stroke: rest > 0 ? '#E0A800' : '#2E9E6A', 'stroke-width': 2}, g);
        T(g, 415, 268, add === 0 ? '물만 있음' : rest > 0 ? '포화 용액' : '불포화 용액', {size: 20, anchor: 'middle', weight: 700});
      }
      const on = () => { ['kno3', 'cuso4'].forEach(k => O(k).classList.toggle('on', k === sol)); O('t20').classList.toggle('on', tc === 20); O('t60').classList.toggle('on', tc === 60); };
      const reset = () => { add = 0; sat = false; on(); draw(); say('용질과 온도를 고르고 0.5 g씩 넣어 보자.'); };
      ['kno3', 'cuso4'].forEach(k => O(k).addEventListener('click', () => { sol = k; reset(); }));
      [20, 60].forEach(t => O('t' + t).addEventListener('click', () => {
        const before = Math.max(0, add - LIM[sol][tc]); tc = t; on(); draw(); const after = Math.max(0, add - LIM[sol][tc]);
        say(before > 0 && after === 0 ? '물의 온도를 높이자 바닥에 남아 있던 용질이 모두 녹았다!' : after > 0 && before === 0 ? '온도를 낮추자 녹아 있던 용질 일부가 다시 바닥에 생겼다.' : `물의 온도: ${t === 60 ? '60 ℃' : '실온(20 ℃)'}`);
      }));
      O('add').addEventListener('click', () => {
        add = Math.round((add + 0.5) * 10) / 10; draw();
        const lim = LIM[sol][tc];
        if (add > lim && !sat) { sat = true; say(`${add.toFixed(1)} g을 넣자 일부가 녹지 않고 남는다 → 포화 용액. 최대로 녹은 양은 약 ${(Math.floor(lim * 2) / 2).toFixed(1)} g이다.`); }
        else say(add > lim ? '더 넣어도 바닥에 쌓이기만 한다.' : `${add.toFixed(1)} g 모두 녹았다. 더 넣어 보자.`);
      });
      O('six').addEventListener('click', () => { add = 6; sat = add > LIM[sol][tc]; draw(); say(sat ? `6 g 중 일부가 녹지 않고 남았다. 물의 온도를 바꿔 보자.` : '6 g이 모두 녹았다.'); });
      O('reset').addEventListener('click', () => { sol = 'kno3'; tc = 20; reset(); });
      reset();
    },

    /* 그림 Ⅰ-3 용해도 곡선 읽기. */
    ms2112curve(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const X0 = 70, Y0 = 380, W = 460, H = 330, px = t => X0 + t / 100 * W, py = s => Y0 - Math.min(s, 160) / 160 * H;
      let si = 0, tc = 40;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        for (let s = 0; s <= 160; s += 40) { API.mk('line', {x1: X0, y1: py(s), x2: X0 + W, y2: py(s), stroke: '#E3E8EE'}, g); T(g, X0 - 8, py(s) + 6, `${s}`, {size: 16, anchor: 'end'}); }
        for (let t = 0; t <= 100; t += 20) T(g, px(t), Y0 + 24, `${t}`, {size: 16, anchor: 'middle'});
        API.mk('path', {d: `M${X0} ${Y0 - H} L${X0} ${Y0} L${X0 + W} ${Y0}`, fill: 'none', stroke: '#3B4A5E', 'stroke-width': 2}, g);
        T(g, X0 + W, Y0 - 10, '온도(℃)', {size: 16, anchor: 'end', weight: 700}); T(g, X0 + 8, 40, '용해도(g/물 100 g)', {size: 16, weight: 700});
        SOL.forEach(([n, v, c], i) => {
          const P = []; v.forEach((s, k) => { if (s <= 160) P.push(`${px(k * 10)},${py(s)}`); else if (k && v[k - 1] < 160) { const t = (k - 1) * 10 + 10 * (160 - v[k - 1]) / (s - v[k - 1]); P.push(`${px(t)},${py(160)}`); } });
          const pts = P.join(' ');
          API.mk('polyline', {points: pts, fill: 'none', stroke: c, 'stroke-width': i === si ? 5 : 2, opacity: i === si ? 1 : 0.25}, g);
        });
        const [n, v, c] = SOL[si], s = v[tc / 10];
        API.mk('line', {x1: px(tc), y1: Y0, x2: px(tc), y2: py(s), stroke: '#3B4A5E', 'stroke-width': 2, 'stroke-dasharray': '5 4'}, g);
        if (s <= 160) { API.mk('line', {x1: X0, y1: py(s), x2: px(tc), y2: py(s), stroke: '#3B4A5E', 'stroke-width': 2, 'stroke-dasharray': '5 4'}, g); API.mk('circle', {cx: px(tc), cy: py(s), r: 7, fill: c}, g); }
        const bx = tc > 55 ? 90 : 330;
        API.mk('rect', {x: bx, y: 60, width: 200, height: 74, rx: 10, fill: '#FFFFFF', stroke: c, 'stroke-width': 2}, g);
        T(g, bx + 100, 88, `${n} · ${tc} ℃`, {size: 17, anchor: 'middle', weight: 700, fill: c});
        T(g, bx + 100, 120, s > 160 ? `약 ${s} g (그래프 위)` : `약 ${s} g`, {size: 19, anchor: 'middle', weight: 700});
      }
      const on = () => SOL.forEach((_, i) => O('s' + i).classList.toggle('on', i === si));
      const tell = () => { const [n, v] = SOL[si], s = v[tc / 10]; say(`${tc} ℃ 물 100 g에 ${n}은 약 ${s} g까지 녹는다.${si === 2 ? ' 온도가 달라져도 거의 변하지 않는다.' : ''}`); };
      SOL.forEach((_, i) => O('s' + i).addEventListener('click', () => { si = i; on(); draw(); tell(); }));
      O('up').addEventListener('click', () => { tc = Math.min(100, tc + 10); draw(); tell(); });
      O('dn').addEventListener('click', () => { tc = Math.max(0, tc - 10); draw(); tell(); });
      on(); draw(); say('물질을 고르고 온도를 바꿔 용해도를 읽어 보자.');
    },

    /* 22쪽 해 보기. 기포 양은 상대적인 모형값이다. */
    ms2112gas(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      let hot = false, low = false, bub = [], timer = null, n = 0;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const rate = () => 1 + (hot ? 4 : 0) + (low ? 4 : 0);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        if (hot) API.mk('rect', {x: 40, y: 140, width: 260, height: 260, rx: 12, fill: '#FAD4C8'}, g);
        if (low) { API.mk('rect', {x: 70, y: 52, width: 200, height: 346, rx: 20, fill: 'none', stroke: '#3B4A5E', 'stroke-width': 4, 'stroke-dasharray': '10 6'}, g); T(g, 170, 40, '감압 용기', {size: 16, anchor: 'middle', weight: 700}); }
        API.mk('rect', {x: 130, y: 70, width: 80, height: 320, rx: 34, fill: '#FFFFFF', stroke: '#5B6B8E', 'stroke-width': 4}, g);
        API.mk('rect', {x: 134, y: 150, width: 72, height: 236, rx: 30, fill: '#C9A06A'}, g);
        bub.forEach(b => API.mk('circle', {cx: b.x, cy: b.y, r: b.r, fill: '#FFFFFF', 'fill-opacity': 0.9}, g));
        T(g, 170, 422, `${hot ? '뜨거운 물' : '차가운 상태'} · ${low ? '압력 낮춤' : '보통 압력'}`, {size: 17, anchor: 'middle', weight: 700});
        T(g, 330, 70, '기포의 양', {size: 19, weight: 700});
        API.mk('rect', {x: 330, y: 90, width: 190, height: 36, rx: 8, fill: '#E3E8EE'}, g);
        API.mk('rect', {x: 330, y: 90, width: 190 * rate() / 9, height: 36, rx: 8, fill: '#1F6FD1'}, g);
        T(g, 330, 170, '이산화 탄소의 용해도', {size: 18, weight: 700});
        T(g, 330, 204, rate() === 1 ? '크다 — 잘 녹아 있다' : rate() < 9 ? '작아졌다' : '가장 작다', {size: 18, fill: rate() === 1 ? '#2E9E6A' : '#C62828'});
      }
      function run(){
        if (timer) clearInterval(timer); n = 0; bub = [];
        timer = setInterval(() => {
          for (let k = 0; k < rate(); k++) if (Math.random() < 0.5) bub.push({x: 146 + Math.random() * 48, y: 380, r: 3 + Math.random() * 3});
          bub.forEach(b => { b.y -= 6; }); bub = bub.filter(b => b.y > 156);
          draw(); if (++n > 90) { clearInterval(timer); timer = null; }
        }, 40);
      }
      const on = () => { O('cold').classList.toggle('on', !hot); O('hot').classList.toggle('on', hot); O('p1').classList.toggle('on', !low); O('p0').classList.toggle('on', low); };
      const tell = () => say(hot && low ? '온도는 높이고 압력은 낮추니 기포가 가장 많다.' : hot ? '뜨거운 물에 넣자 기포가 많아졌다 — 온도가 높을수록 기체의 용해도가 작아진다.' : low ? '공기를 빼 압력을 낮추자 기포가 많아졌다 — 압력이 낮을수록 기체의 용해도가 작아진다.' : '차가운 탄산음료: 기포가 조금씩만 생긴다.');
      O('cold').addEventListener('click', () => { hot = false; on(); run(); tell(); });
      O('hot').addEventListener('click', () => { hot = true; on(); run(); tell(); });
      O('p1').addEventListener('click', () => { low = false; on(); run(); tell(); });
      O('p0').addEventListener('click', () => { low = true; on(); run(); tell(); });
      on(); draw(); say('온도나 압력 버튼을 눌러 기포를 관찰하자.');
    }
  };
})();

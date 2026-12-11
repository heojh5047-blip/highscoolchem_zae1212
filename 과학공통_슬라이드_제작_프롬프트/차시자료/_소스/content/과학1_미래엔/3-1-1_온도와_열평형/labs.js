/* 3-1-1 온도와 열평형 — 실험실 (덱 접두어 ms1311) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const lerpC = (a, b, f) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * f).toString(16).padStart(2, '0')).join(''); };
  const tCol = T => lerpC('#1F6FD1', '#D9534F', Math.max(0, Math.min(1, T / 90)));

  window.DECK_LABS = {
    /* 디지털 해 보기(82쪽) 대신 쓰는 입자 운동 시뮬레이션. 빠르기는 온도에 비례하게 단순화했다. */
    ms1311part(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      let temp = 25, timer = null, rnd = 7;
      const rand = () => { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; };
      const P = Array.from({length: 20}, () => ({x: 60 + rand() * 300, y: 90 + rand() * 280, a: rand() * Math.PI * 2}));
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const speed = () => 0.6 + temp * 0.09;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 30, y: 60, width: 360, height: 350, rx: 16, fill: '#EEF5FB', stroke: '#5B6B7F', 'stroke-width': 4}, g);
        const c = tCol(temp);
        P.forEach(p => {
          const L = 4 + speed() * 4;
          API.mk('line', {x1: p.x, y1: p.y, x2: p.x + Math.cos(p.a) * (14 + L), y2: p.y + Math.sin(p.a) * (14 + L), stroke: c, 'stroke-width': 3}, g);
          API.mk('circle', {cx: p.x, cy: p.y, r: 13, fill: c}, g);
        });
        /* 온도계 */
        API.mk('rect', {x: 440, y: 60, width: 30, height: 300, rx: 15, fill: '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 3}, g);
        const h = 280 * Math.max(0, Math.min(100, temp)) / 100;
        API.mk('rect', {x: 447, y: 350 - h, width: 16, height: h + 10, rx: 8, fill: '#D9534F'}, g);
        API.mk('circle', {cx: 455, cy: 378, r: 24, fill: '#D9534F'}, g);
        [0, 50, 100].forEach(v => T(g, 480, 355 - 2.8 * v, `${v}`, {size: 16, fill: '#5B6B7F'}));
        T(g, 30, 40, `물의 온도 ${temp} ℃`, {size: 22, weight: 700, fill: c});
        T(g, 380, 40, `입자 빠르기 ${'●'.repeat(Math.max(1, Math.round(temp / 20) + 1))}`, {size: 18, anchor: 'end'});
        ['t0', 't1', 't2'].forEach((k, i) => O(k).classList.toggle('on', temp === [5, 25, 80][i]));
      }
      function step(){
        const v = speed();
        P.forEach(p => {
          p.a += (rand() - 0.5) * 0.6;
          p.x += Math.cos(p.a) * v; p.y += Math.sin(p.a) * v;
          if (p.x < 46 || p.x > 374) { p.a = Math.PI - p.a; p.x = Math.max(46, Math.min(374, p.x)); }
          if (p.y < 76 || p.y > 394) { p.a = -p.a; p.y = Math.max(76, Math.min(394, p.y)); }
        });
        draw();
      }
      const desc = () => temp >= 60 ? '입자가 매우 활발하게 움직인다.' : temp >= 25 ? '입자가 꽤 활발하게 움직인다.' : temp >= 10 ? '입자가 조금 둔하게 움직인다.' : '입자가 둔하게 움직인다.';
      const set = (t, why) => { temp = Math.max(0, Math.min(95, t)); draw(); say(`${why}${temp} ℃: ${desc()}`); };
      O('t0').addEventListener('click', () => set(5, ''));
      O('t1').addEventListener('click', () => set(25, ''));
      O('t2').addEventListener('click', () => set(80, ''));
      O('up').addEventListener('click', () => { if (temp >= 95) return say('이 실험실에서는 95 ℃까지만 올릴 수 있다.'); set(temp + 15, '가열 → 입자 운동이 활발해진다. '); });
      O('dn').addEventListener('click', () => { if (temp <= 0) return say('이 실험실에서는 0 ℃까지만 내릴 수 있다.'); set(temp - 15, '냉각 → 입자 운동이 둔해진다. '); });
      draw(); say('온도 버튼을 눌러 입자의 움직임을 비교하자.');
      timer = setInterval(step, 50);
    },

    /* 탐구(84–85쪽) 가상 실험. 같은 물질이므로 나중 온도는 질량 가중 평균, 온도 차는 지수적으로 줄어든다고 단순화했다. */
    ms1311eq(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      let Th0 = 70, Tc0 = 10, mr = 1, t = 0, timer = null, ran = false;
      const TMAX = 10, K = 0.45;
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      const Tf = () => (Th0 * 1 + Tc0 * mr) / (1 + mr);
      /* Th - Tc = d, mh·(Th - f) = mc·(f - Tc) → Th = f + d·mc/(mh+mc) */
      const temps2 = tt => { if (tt >= TMAX) return [Tf(), Tf()]; const d = (Th0 - Tc0) * Math.exp(-K * (1 + 1 / mr) * tt); const f = Tf(); return [f + d * mr / (1 + mr), f - d / (1 + mr)]; };
      const X = tt => 70 + tt * 46, Y = T0 => 404 - T0 * 2.1;
      function box(x, temp, label, n){
        const c = tCol(temp);
        API.mk('rect', {x, y: 8, width: 160, height: 120, rx: 12, fill: lerpC('#EEF5FB', '#FDECE6', Math.min(1, temp / 90)), stroke: c, 'stroke-width': 3}, g);
        const sp = 4 + temp * 0.25;
        for (let i = 0; i < n; i++) {
          const cx = x + 24 + (i % 5) * 28, cy = 44 + Math.floor(i / 5) * 32, a = i * 2.1 + temp * 0.2;
          API.mk('line', {x1: cx, y1: cy, x2: cx + Math.cos(a) * sp, y2: cy + Math.sin(a) * sp, stroke: c, 'stroke-width': 3}, g);
          API.mk('circle', {cx, cy, r: 9, fill: c}, g);
        }
        T(g, x + 80, 148, `${label} ${temp.toFixed(1)} ℃`, {size: 17, anchor: 'middle', weight: 700, fill: c});
      }
      function draw(){
        g.innerHTML = '';
        const [th, tc] = temps2(t);
        box(40, th, '뜨거운 물', 10); box(300, tc, '찬물', mr === 1 ? 10 : 15);
        if (ran || t > 0) API.mk('path', {d: 'M215 66 L285 66 M273 56 L285 66 L273 76', stroke: '#C99A06', 'stroke-width': 4, fill: 'none'}, g);
        /* 그래프 */
        API.mk('path', {d: `M70 404 L540 404 M70 404 L70 186`, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        [0, 50, 100].forEach(v => { if (v <= 100) T(g, 62, Y(v) + 6, `${v}`, {size: 16, anchor: 'end', fill: '#5B6B7F'}); });
        T(g, 76, 180, '온도(℃)', {size: 16, fill: '#5B6B7F'});
        T(g, 540, 430, '시간(분) 0–10', {size: 16, anchor: 'end', fill: '#5B6B7F'});
        let ph = '', pc = '';
        for (let s = 0; s <= t + 1e-9; s += 0.1) { const [a, b] = temps2(s); ph += `${s ? 'L' : 'M'}${X(s).toFixed(1)} ${Y(a).toFixed(1)} `; pc += `${s ? 'L' : 'M'}${X(s).toFixed(1)} ${Y(b).toFixed(1)} `; }
        if (ph) { API.mk('path', {d: ph, stroke: '#D9534F', 'stroke-width': 4, fill: 'none'}, g); API.mk('path', {d: pc, stroke: '#1F6FD1', 'stroke-width': 4, fill: 'none'}, g); }
        if (t >= TMAX) T(g, X(8), Y(Tf()) - 12, `열평형 ${Tf().toFixed(1)} ℃`, {size: 17, anchor: 'middle', weight: 700});
        [['h0', Th0 === 70], ['h1', Th0 === 90], ['c0', Tc0 === 10], ['c1', Tc0 === 20], ['m0', mr === 1], ['m1', mr === 2]].forEach(([k, on]) => O(k).classList.toggle('on', on));
      }
      const stop = () => { clearInterval(timer); timer = null; };
      const setp = (f) => { if (timer) return say('실험 중에는 조건을 바꿀 수 없다.'); f(); t = 0; ran = false; draw(); say(`조건: 뜨거운 물 ${Th0} ℃, 찬물 ${Tc0} ℃, 찬물 양 ${mr === 1 ? '같게' : '2배'}. 실험 시작을 누르자.`); };
      O('h0').addEventListener('click', () => setp(() => { Th0 = 70; }));
      O('h1').addEventListener('click', () => setp(() => { Th0 = 90; }));
      O('c0').addEventListener('click', () => setp(() => { Tc0 = 10; }));
      O('c1').addEventListener('click', () => setp(() => { Tc0 = 20; }));
      O('m0').addEventListener('click', () => setp(() => { mr = 1; }));
      O('m1').addEventListener('click', () => setp(() => { mr = 2; }));
      O('run').addEventListener('click', () => {
        if (timer) return;
        t = 0; ran = true; say('열이 뜨거운 물에서 찬물로 이동하고 있다…');
        timer = setInterval(() => {
          t = Math.min(TMAX, t + 0.25); draw();
          if (t >= TMAX) {
            stop();
            const dh = Th0 - Tf(), dc = Tf() - Tc0;
            say(`열평형! 두 물 모두 ${Tf().toFixed(1)} ℃. 뜨거운 물은 ${dh.toFixed(1)} ℃ 내려가고 찬물은 ${dc.toFixed(1)} ℃ 올라갔다.${mr === 2 ? ' 찬물의 양이 많으면 찬물의 온도 변화가 더 작다.' : ''}`);
          }
        }, 60);
      });
      O('reset').addEventListener('click', () => { stop(); Th0 = 70; Tc0 = 10; mr = 1; t = 0; ran = false; draw(); say('처음 온도와 찬물의 양을 고르고 실험 시작을 누르자.'); });
      draw(); say('처음 온도와 찬물의 양을 고르고 실험 시작을 누르자.');
    }
  };
})();

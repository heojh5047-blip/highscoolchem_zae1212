/* 3-2-1 해수의 온도 — 실험실 (덱 접두어 ms3321) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const line = (API, g, pts, col, w) => API.mk('path', {d: 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L'), fill: 'none', stroke: col, 'stroke-width': w}, g);

  window.DECK_LABS = {
    /* 가상 수조 실험 */
    ms3321tank(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const SEN = [['D', 0.5], ['C', 3], ['B', 6], ['A', 9]];
      let dist = 20, ph = 0;
      const say = s => { O('msg').textContent = s; };
      const H = () => dist === 20 ? 9 : 4.5;
      function temp(z){
        if (ph === 0) return 20;
        const raw = zz => 20 + H() * Math.exp(-zz / 2.5);
        if (ph === 1) return raw(z);
        const m = ph === 2 ? 3.5 : 6.5;
        if (z <= m) return 20 + H() * 2.5 * (1 - Math.exp(-m / 2.5)) / m;
        return raw(z);
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const phs = ['가열 전', '15분 가열 후', '바람 2분 후', '바람 5분 후'];
        T(g, 20, 32, `거리 ${dist} cm · ${phs[ph]}`, {size: 20, weight: 700});
        // 수조
        const top = 100, sc = 30; // 1 cm = 30 px
        API.mk('rect', {x: 20, y: top - 20, width: 240, height: 330, rx: 6, fill: '#D8ECFA', stroke: '#5B6B7F', 'stroke-width': 3}, g);
        if (ph) {
          for (let z = 0; z < 10.5; z += 0.5) { const t = temp(z), a = Math.min(0.8, (t - 20) / 10); API.mk('rect', {x: 22, y: top + z * sc, width: 236, height: sc / 2 + 0.5, fill: '#E05A47', opacity: a}, g); }
        }
        API.mk('line', {x1: 20, y1: top, x2: 260, y2: top, stroke: '#3E7CC2', 'stroke-width': 2}, g);
        API.mk('rect', {x: 110, y: 46, width: 50, height: 22, rx: 4, fill: '#E05A47'}, g);
        T(g, 102, 64, '전등', {size: 16, anchor: 'end'});
        if (ph >= 2) { T(g, 252, 64, '바람 →', {size: 17, anchor: 'end', fill: '#3E7CC2', weight: 700}); }
        API.mk('line', {x1: 80, y1: top - 10, x2: 80, y2: top + 9.5 * sc, stroke: '#5B6B7F', 'stroke-width': 5}, g);
        SEN.forEach(([n, z]) => {
          const y = top + z * sc;
          API.mk('circle', {cx: 80, cy: y, r: 7, fill: '#F2C14E'}, g);
          T(g, 62, y + 6, n, {size: 17, anchor: 'end', weight: 700});
          T(g, 96, y + 6, `${temp(z).toFixed(1)} ℃`, {size: 17, weight: 700});
        });
        // 그래프
        const X = t => 310 + (t - 18) * 16, Y = z => 100 + z * 30;
        API.mk('line', {x1: X(18), y1: Y(0), x2: X(32), y2: Y(0), stroke: '#2E2E2E', 'stroke-width': 2}, g);
        API.mk('line', {x1: X(18), y1: Y(0), x2: X(18), y2: Y(10), stroke: '#2E2E2E', 'stroke-width': 2}, g);
        [20, 25, 30].forEach(t => T(g, X(t), Y(0) - 10, String(t), {size: 16, anchor: 'middle'}));
        T(g, X(32), Y(0) - 32, '수온(℃)', {size: 16, anchor: 'end'});
        [0, 5, 10].forEach(z => T(g, X(18) - 8, Y(z) + 6, String(z), {size: 16, anchor: 'end'}));
        T(g, X(18) + 6, Y(10) + 26, '깊이(cm)', {size: 16});
        const pts = []; for (let z = 0; z <= 10; z += 0.25) pts.push([X(temp(z)), Y(z)]);
        line(API, g, pts, '#C62828', 3);
        SEN.forEach(([n, z]) => API.mk('circle', {cx: X(temp(z)), cy: Y(z), r: 5, fill: '#C62828'}, g));
        ['d20', 'd40'].forEach(k => O(k).classList.toggle('on', k === 'd' + dist));
      }
      const setD = d => { dist = d; ph = 0; draw(); say(`전등을 수면에서 ${d} cm 떨어뜨렸다. 15분 가열을 눌러 보자.`); };
      O('d20').addEventListener('click', () => setD(20));
      O('d40').addEventListener('click', () => setD(40));
      O('heat').addEventListener('click', () => { ph = 1; draw(); say(`수면 가까운 D가 가장 따뜻하고 아래로 갈수록 수온이 낮아진다. (D ${temp(0.5).toFixed(1)} ℃ → A ${temp(9).toFixed(1)} ℃)`); });
      const wind = (p, min) => () => {
        if (!ph) return say('먼저 15분 가열을 눌러 수면을 데워 보자.');
        ph = p; draw();
        say(p === 2 ? `바람 ${min}분: 표면 부근의 물이 섞여 D와 C의 수온이 같아졌다. 수온이 일정한 층이 생겼다.` : `바람 ${min}분: 더 깊이까지 섞여 D, C, B의 수온이 같아졌다. 수온이 일정한 층이 더 두꺼워졌다.`);
      };
      O('w2').addEventListener('click', wind(2, 2));
      O('w5').addEventListener('click', wind(3, 5));
      O('reset').addEventListener('click', () => setD(dist));
      setD(20);
    },

    /* 햇빛과 바람이 만드는 층 */
    ms3321sea(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let sun = 2, wind = 1;
      const TS = [0, 10, 18, 27], MD = [12, 60, 150];
      const say = s => { O('msg').textContent = s; };
      function temp(d){
        const ts = TS[sun], md = MD[wind];
        if (d <= md) return ts;
        if (d <= 1000) return ts - (ts - 4) * Math.pow((d - md) / (1000 - md), 0.6);
        return 4 - 2 * (d - 1000) / 2000;
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const X = t => 90 + t * 14, Y = d => 70 + Math.sqrt(d / 3000) * 340;
        const md = MD[wind];
        API.mk('rect', {x: X(0), y: Y(0), width: 420, height: Y(md) - Y(0), fill: '#DCEEFB'}, g);
        API.mk('rect', {x: X(0), y: Y(md), width: 420, height: Y(1000) - Y(md), fill: '#C6DDF2'}, g);
        API.mk('rect', {x: X(0), y: Y(1000), width: 420, height: Y(3000) - Y(1000), fill: '#B3C6E0'}, g);
        API.mk('line', {x1: X(0), y1: Y(0), x2: X(30), y2: Y(0), stroke: '#2E2E2E', 'stroke-width': 2}, g);
        API.mk('line', {x1: X(0), y1: Y(0), x2: X(0), y2: Y(3000), stroke: '#2E2E2E', 'stroke-width': 2}, g);
        [0, 10, 20, 30].forEach(t => T(g, X(t), Y(0) - 10, String(t), {size: 16, anchor: 'middle'}));
        T(g, X(30), Y(0) - 32, '수온(℃)', {size: 16, anchor: 'end'});
        [0, 100, 500, 1000, 2000, 3000].forEach(d => T(g, X(0) - 8, Y(d) + 6, String(d), {size: 16, anchor: 'end'}));
        T(g, 14, 30, '깊이(m)', {size: 16});
        const pts = []; for (let i = 0; i <= 300; i++) { const d = 3000 * Math.pow(i / 300, 2); pts.push([X(temp(d)), Y(d)]); }
        line(API, g, pts, '#C62828', 4);
        const lf = TS[sun] >= 18; T(g, lf ? X(0) + 8 : X(30) - 6, (Y(0) + Y(md)) / 2 + 7, `혼합층 (약 ${md} m)`, {size: 17, anchor: lf ? 'start' : 'end', weight: 700});
        T(g, X(30) - 6, Y(1000) - 12, '수온 약층', {size: 17, anchor: 'end', weight: 700});
        T(g, X(30) - 6, (Y(1000) + Y(3000)) / 2 + 7, '심해층', {size: 17, anchor: 'end', weight: 700});
        T(g, 280, 432, '세로축은 얕은 곳을 넓게 나타냈다.', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        ['s1', 's2', 's3'].forEach((k, i) => O(k).classList.toggle('on', sun === i + 1));
        ['w0', 'w1', 'w2'].forEach((k, i) => O(k).classList.toggle('on', wind === i));
      }
      function msg(){
        const a = wind === 2 ? '바람이 강해 해수가 깊이까지 섞이므로 혼합층이 두껍다.' : wind === 0 ? '바람이 거의 없어 혼합층이 매우 얇다.' : '바람이 약하게 불어 혼합층이 얇은 편이다.';
        const b = sun === 3 ? ' 햇빛이 강해 표층 수온이 높고, 수온 약층에서 수온이 급격히 낮아진다.' : sun === 1 ? ' 햇빛이 약해 표층 수온이 낮고, 수온 약층의 수온 차이가 작다.' : '';
        return a + b + ' 심해층은 어느 경우에도 약 2~4 ℃로 거의 변하지 않는다.';
      }
      [1, 2, 3].forEach(i => O('s' + i).addEventListener('click', () => { sun = i; draw(); say(msg()); }));
      [0, 1, 2].forEach(i => O('w' + i).addEventListener('click', () => { wind = i; draw(); say(msg()); }));
      draw(); say('햇빛과 바람의 세기를 바꾸어 보자.');
    }
  };
})();

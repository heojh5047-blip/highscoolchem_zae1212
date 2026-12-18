/* 3-2-2 해수의 염분과 우리나라 주변 해역 — 실험실 (덱 접두어 ms3322) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const line = (API, g, pts, col, w) => API.mk('path', {d: 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L'), fill: 'none', stroke: col, 'stroke-width': w}, g);
  const lerp = (pts, d) => { for (let i = 1; i < pts.length; i++) if (d <= pts[i][0]) { const [d0, v0] = pts[i - 1], [d1, v1] = pts[i]; return v0 + (v1 - v0) * (d - d0) / (d1 - d0); } return pts[pts.length - 1][1]; };

  window.DECK_LABS = {
    /* 해수 1000 g의 염분 바꾸기 */
    ms3322salt(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const S = 35; let W = 965, I = 0;
      const say = s => { O('msg').textContent = s; };
      const sal = () => S / (W + S) * 1000;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const bx = 40, by = 60, bw = 230, bh = 340, scale = 0.24;
        API.mk('path', {d: `M${bx} ${by} L${bx} ${by + bh} L${bx + bw} ${by + bh} L${bx + bw} ${by}`, fill: '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 3}, g);
        const h = (W + S) * scale, top = by + bh - h;
        const f = Math.max(0, Math.min(1, (sal() - 25) / 20));
        API.mk('rect', {x: bx + 2, y: top, width: bw - 4, height: h - 2, fill: `rgb(${Math.round(150 - f * 90)},${Math.round(200 - f * 80)},${Math.round(240 - f * 40)})`}, g);
        for (let i = 0; i < 35; i++) API.mk('circle', {cx: bx + 14 + (i * 53) % (bw - 28), cy: top + 10 + ((i * 37) % Math.max(10, h - 20)), r: 4, fill: '#FFFFFF', opacity: 0.9}, g);
        for (let k = 0; k < I / 100; k++) for (let j = 0; j < 4; j++) API.mk('rect', {x: bx + 12 + j * 54, y: top - 22 - k * 24, width: 46, height: 20, rx: 4, fill: '#FFFFFF', stroke: '#6FB6E6', 'stroke-width': 2}, g);
        T(g, bx + bw / 2, 40, '비커 속 해수', {size: 18, anchor: 'middle', weight: 700});
        const rx = 300;
        T(g, rx, 100, `물: ${W} g`, {size: 21});
        T(g, rx, 136, `염류: ${S} g (그대로)`, {size: 21});
        T(g, rx, 172, `얼음: ${I} g`, {size: 21, fill: '#3E7CC2'});
        T(g, rx, 230, '염분', {size: 20, weight: 700});
        T(g, rx, 280, `${sal().toFixed(1)} psu`, {size: 40, weight: 700, fill: sal() > 35.05 ? '#C62828' : sal() < 34.95 ? '#1F5FA8' : '#2E2E2E'});
        T(g, rx, 320, '= 염류 ÷ (물 + 염류) × 1000', {size: 17, fill: '#5B6B7F'});
        T(g, rx, 344, '(얼음은 빼고 계산)', {size: 17, fill: '#5B6B7F'});
      }
      const act = (fn, m) => () => { const r = fn(); draw(); say(r || m()); };
      O('evap').addEventListener('click', act(() => { if (W <= 365) return '물이 너무 적다. 처음으로를 눌러 보자.'; W -= 100; }, () => `물만 증발하고 염류는 남는다. 염분이 ${sal().toFixed(1)} psu로 높아졌다.`));
      O('rain').addEventListener('click', act(() => { if (W >= 1465) return '비커가 가득 찼다. 처음으로를 눌러 보자.'; W += 100; }, () => `빗물(담수)이 더해져 염분이 ${sal().toFixed(1)} psu로 낮아졌다.`));
      O('river').addEventListener('click', act(() => { if (W >= 1465) return '비커가 가득 찼다. 처음으로를 눌러 보자.'; W += 100; }, () => `강물(담수)이 흘러들어 염분이 ${sal().toFixed(1)} psu로 낮아졌다.`));
      O('freeze').addEventListener('click', act(() => { if (W <= 365 || I >= 300) return '더 얼리지 않겠다. 해빙을 눌러 보자.'; W -= 100; I += 100; }, () => `순수한 물만 얼고 염류는 남은 해수에 남는다. 염분이 ${sal().toFixed(1)} psu로 높아졌다.`));
      O('melt').addEventListener('click', act(() => { if (!I) return '녹일 얼음이 없다. 먼저 결빙을 눌러 보자.'; I -= 100; W += 100; }, () => `얼음이 녹아 담수가 더해졌다. 염분이 ${sal().toFixed(1)} psu로 낮아졌다.`));
      O('reset').addEventListener('click', () => { W = 965; I = 0; draw(); say('염분 35 psu인 해수 1000 g이다. 버튼을 눌러 보자.'); });
      draw(); say('염분 35 psu인 해수 1000 g이다. 버튼을 눌러 보자.');
    },

    /* 동해와 황해의 연직 수온·염분 */
    ms3322kr(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const D = {
        east: {sum: {bot: 200, t: [[0, 25], [15, 25], [30, 17], [60, 8], [100, 4], [200, 2]], s: [[0, 32.8], [15, 32.8], [60, 34.0], [200, 34.05]]},
               win: {bot: 200, t: [[0, 11], [100, 11], [130, 7], [160, 4], [200, 2.5]], s: [[0, 34.1], [100, 34.1], [200, 34.05]]}},
        yellow: {sum: {bot: 70, t: [[0, 25], [10, 25], [25, 14], [35, 10], [70, 9.5]], s: [[0, 30.8], [10, 30.8], [35, 32.2], [70, 32.3]]},
                 win: {bot: 70, t: [[0, 5], [70, 5]], s: [[0, 32.6], [70, 32.6]]}}
      };
      const MSG = {
        'east-sum': '여름철 동해: 표층 수온이 높고 혼합층이 얇다. 수온 약층에서 수온이 크게 낮아진다. 표층 염분은 비가 많아 조금 낮다.',
        'east-win': '겨울철 동해: 바람이 강해 혼합층이 약 100 m로 두껍다. 표층 수온은 낮고, 표층 염분은 여름보다 높다.',
        'yellow-sum': '여름철 황해: 표층 수온이 높고, 비와 강물 때문에 표층 염분이 매우 낮다. 수심이 얕아 그래프가 약 70 m의 해저에서 끝난다.',
        'yellow-win': '겨울철 황해: 바람에 바닥까지 섞여 수온과 염분이 위아래로 거의 같다. 수온이 매우 낮다.'
      };
      let sea = 'east', ss = 'sum';
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const d = D[sea][ss];
        const X1 = t => 80 + t * 14, X2 = s => 80 + (s - 30) * 84, Y = z => 80 + z * 1.5;
        if (d.bot < 200) { API.mk('rect', {x: 80, y: Y(d.bot), width: 420, height: Y(200) - Y(d.bot), fill: '#C9B79C'}, g); T(g, 290, Y(d.bot) + 40, '해저 (황해는 수심이 얕다)', {size: 17, anchor: 'middle', fill: '#5B4A33'}); }
        API.mk('line', {x1: 80, y1: Y(0), x2: 500, y2: Y(0), stroke: '#2E2E2E', 'stroke-width': 2}, g);
        API.mk('line', {x1: 80, y1: Y(0), x2: 80, y2: Y(200), stroke: '#2E2E2E', 'stroke-width': 2}, g);
        [0, 10, 20, 30].forEach(t => T(g, X1(t), Y(0) - 10, String(t), {size: 16, anchor: 'middle', fill: '#C62828'}));
        T(g, 500, Y(0) - 32, '수온(℃)', {size: 16, anchor: 'end', fill: '#C62828', weight: 700});
        [30, 31, 32, 33, 34, 35].forEach(s => T(g, X2(s), Y(200) + 22, String(s), {size: 16, anchor: 'middle', fill: '#1F5FA8'}));
        T(g, 500, Y(200) + 44, '염분(psu)', {size: 16, anchor: 'end', fill: '#1F5FA8', weight: 700});
        API.mk('line', {x1: 80, y1: Y(200), x2: 500, y2: Y(200), stroke: '#1F5FA8', 'stroke-width': 1.5}, g);
        [0, 50, 100, 150, 200].forEach(z => T(g, 72, Y(z) + 6, String(z), {size: 16, anchor: 'end'}));
        T(g, 16, 40, '깊이(m)', {size: 16});
        const pt = [], ps = [];
        for (let z = 0; z <= d.bot; z += 1) { pt.push([X1(lerp(d.t, z)), Y(z)]); ps.push([X2(lerp(d.s, z)), Y(z)]); }
        line(API, g, pt, '#C62828', 4); line(API, g, ps, '#1F5FA8', 4);
        T(g, 290, 28, `${sea === 'east' ? '동해' : '황해'} · ${ss === 'sum' ? '여름철' : '겨울철'}`, {size: 21, anchor: 'middle', weight: 700});
        T(g, 20, 426, '단순화한 예시', {size: 16, fill: '#5B6B7F'});
        O('east').classList.toggle('on', sea === 'east'); O('yellow').classList.toggle('on', sea === 'yellow');
        O('sum').classList.toggle('on', ss === 'sum'); O('win').classList.toggle('on', ss === 'win');
        say(MSG[sea + '-' + ss]);
      }
      O('east').addEventListener('click', () => { sea = 'east'; draw(); });
      O('yellow').addEventListener('click', () => { sea = 'yellow'; draw(); });
      O('sum').addEventListener('click', () => { ss = 'sum'; draw(); });
      O('win').addEventListener('click', () => { ss = 'win'; draw(); });
      draw();
    }
  };
})();

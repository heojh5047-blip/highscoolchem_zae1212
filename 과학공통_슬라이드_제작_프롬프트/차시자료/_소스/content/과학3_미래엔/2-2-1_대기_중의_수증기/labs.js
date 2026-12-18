/* 2-2-1 대기 중의 수증기 — 실험실 (덱 접두어 ms3221) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const AN = [[-10, 1.8], [0, 3.8], [10, 7.0], [20, 14.0], [30, 26.5], [35, 36.0]];
  const sat = t => { for (let i = 0; i < AN.length - 1; i++) { const [a, va] = AN[i], [b, vb] = AN[i + 1]; if (t >= a && t <= b) return va * Math.pow(vb / va, (t - a) / (b - a)); } return t < -10 ? 1.8 : 36; };
  const dew = v => { let lo = -10, hi = 35; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (sat(m) < v) lo = m; else hi = m; } return (lo + hi) / 2; };

  window.DECK_LABS = {
    /* 플라스크 가열·냉각 */
    ms3221flask(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const TOT = 12; let temp = 20, timer = null;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        const vap = Math.min(TOT, sat(temp) * 0.6), drop = TOT - vap;
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const cx = 230, cy = 250;
        API.mk('circle', {cx, cy, r: 130, fill: drop > 3 ? '#E8ECF1' : '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 4}, g);
        API.mk('rect', {x: cx - 26, y: 40, width: 52, height: 92, fill: '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 4}, g);
        API.mk('rect', {x: cx - 32, y: 26, width: 64, height: 24, rx: 6, fill: '#E35D5B'}, g);
        let s = 7;
        const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
        for (let i = 0; i < Math.round(vap * 3); i++) { const a = rnd() * 6.28, r = rnd() * 100; API.mk('circle', {cx: cx + r * Math.cos(a), cy: cy + r * Math.sin(a), r: 5, fill: '#7FB3E6', opacity: 0.6}, g); }
        for (let i = 0; i < Math.round(drop * 3); i++) { const a = i * 0.47; API.mk('circle', {cx: cx + 122 * Math.cos(a), cy: cy + 122 * Math.sin(a), r: 6, fill: '#2F6FD0'}, g); }
        API.mk('rect', {x: 400, y: 60, width: 140, height: 120, rx: 10, fill: '#20303F'}, g);
        T(g, 470, 92, '플라스크 속', {size: 17, anchor: 'middle', fill: '#FFFFFF'});
        T(g, 470, 132, temp.toFixed(0) + ' ℃', {size: 28, anchor: 'middle', fill: '#7CF29A', weight: 700});
        T(g, 470, 164, drop > 3 ? '뿌옇다' : '맑다', {size: 18, anchor: 'middle', fill: '#FFD86B'});
        API.mk('circle', {cx: 420, cy: 230, r: 6, fill: '#7FB3E6', opacity: 0.6}, g); T(g, 434, 236, '수증기', {size: 16});
        API.mk('circle', {cx: 420, cy: 262, r: 6, fill: '#2F6FD0'}, g); T(g, 434, 268, '물방울', {size: 16});
      }
      const run = (to, msg) => () => { clearInterval(timer); timer = setInterval(() => { temp += Math.sign(to - temp); draw(); if (temp === to) { clearInterval(timer); say(msg); } }, 50); say('온도가 변하는 중…'); };
      O('heat').addEventListener('click', run(40, '가열하니 내부가 맑아졌다. 온도가 높아지며 물방울이 증발해 수증기가 되었다 → 수증기량 증가.'));
      O('cool').addEventListener('click', run(5, '얼음물에 넣으니 다시 뿌옇게 흐려졌다. 온도가 낮아지며 수증기가 물방울로 응결했다 → 수증기량 감소.'));
      O('reset').addEventListener('click', () => { clearInterval(timer); temp = 20; draw(); say('플라스크 안쪽 벽면이 젖어 있다. 가열하거나 얼음물에 넣어 보자.'); });
      draw(); say('플라스크 안쪽 벽면이 젖어 있다. 가열하거나 얼음물에 넣어 보자.');
    },

    /* 포화 수증기량 곡선 시뮬레이션 */
    ms3221curve(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let t = 20, v = 7.6;
      const say = m => { O('msg').textContent = m; };
      const gx = 60, gy = 30, gw = 300, gh = 330, X = q => gx + gw * (q + 5) / 35, Y = q => gy + gh - gh * q / 30;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: gx, y: gy, width: gw, height: gh, fill: '#FFFFFF'}, g);
        for (let q = -5; q <= 30; q += 5) { API.mk('line', {x1: X(q), y1: gy, x2: X(q), y2: gy + gh, stroke: '#EEF1F5'}, g); T(g, X(q), gy + gh + 20, String(q), {size: 16, anchor: 'middle'}); }
        for (let q = 0; q <= 30; q += 10) { API.mk('line', {x1: gx, y1: Y(q), x2: gx + gw, y2: Y(q), stroke: '#EEF1F5'}, g); T(g, gx - 6, Y(q) + 6, String(q), {size: 16, anchor: 'end'}); }
        let p = ''; for (let q = -5; q <= 30; q += 0.5) p += `${X(q)},${Y(sat(q))} `;
        API.mk('polyline', {points: p, fill: 'none', stroke: '#2F6FD0', 'stroke-width': 4}, g);
        API.mk('line', {x1: gx, y1: gy + gh, x2: gx + gw, y2: gy + gh, stroke: '#2E2E2E', 'stroke-width': 2}, g);
        API.mk('line', {x1: gx, y1: gy, x2: gx, y2: gy + gh, stroke: '#2E2E2E', 'stroke-width': 2}, g);
        T(g, gx + gw / 2, gy + gh + 42, '기온(℃)', {size: 16, anchor: 'middle'}); T(g, gx + 10, gy - 10, '수증기량(g/kg)', {size: 16});
        const d = dew(v);
        API.mk('line', {x1: X(d), y1: Y(v), x2: X(t), y2: Y(v), stroke: '#E2622B', 'stroke-width': 2, 'stroke-dasharray': '5 4'}, g);
        API.mk('circle', {cx: X(d), cy: Y(v), r: 5, fill: '#E2622B'}, g);
        API.mk('circle', {cx: X(t), cy: Y(v), r: 9, fill: '#C62828', stroke: '#FFFFFF', 'stroke-width': 3}, g);
        const rh = Math.min(100, v / sat(t) * 100), st = rh >= 99.5 ? '포화' : '불포화';
        API.mk('rect', {x: 380, y: 30, width: 166, height: 220, rx: 10, fill: '#20303F'}, g);
        [['상태', st], ['기온', t + ' ℃'], ['수증기량', v.toFixed(1) + ' g/kg'], ['상대 습도', rh.toFixed(1) + ' %'], ['이슬점', d.toFixed(0) + ' ℃']].forEach(([a, b], i) => {
          T(g, 392, 64 + i * 42, a, {size: 16, fill: '#BFD8F0'}); T(g, 536, 64 + i * 42, b, {size: 18, anchor: 'end', fill: i === 0 && st === '포화' ? '#FFD86B' : '#7CF29A', weight: 700});
        });
        return {rh, st, d};
      }
      const upd = () => { const r = draw(); say(r.st === '포화' ? `포화 상태! 기온 ${t} ℃, 수증기량 ${v.toFixed(1)} g/kg, 상대 습도 100 %, 이슬점 = 기온` : `상대 습도 ${r.rh.toFixed(1)} %, 이슬점 약 ${r.d.toFixed(0)} ℃`); };
      O('tup').addEventListener('click', () => { t = Math.min(30, t + 1); upd(); });
      O('tdn').addEventListener('click', () => { t = Math.max(-5, t - 1); if (v > sat(t)) { const c = v - sat(t); v = sat(t); upd(); say(`포화 수증기량보다 많은 수증기 ${c.toFixed(1)} g/kg이 응결했다. 상대 습도 100 %`); return; } upd(); });
      O('vup').addEventListener('click', () => { v = Math.min(sat(t), +(v + 0.8).toFixed(1)); upd(); });
      O('vdn').addEventListener('click', () => { v = Math.max(0.4, +(v - 0.8).toFixed(1)); upd(); });
      O('reset').addEventListener('click', () => { t = 20; v = 7.6; upd(); });
      draw(); say('기온 20 ℃, 수증기량 7.6 g/kg인 공기에서 시작한다. 기온 또는 수증기량을 바꿔 포화 상태로 만들어 보자. (곡선 값은 교과서 그래프를 바탕으로 한 근삿값)');
    }
  };
})();

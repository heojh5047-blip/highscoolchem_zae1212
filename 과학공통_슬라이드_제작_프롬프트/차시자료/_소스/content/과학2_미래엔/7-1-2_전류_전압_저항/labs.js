/* 7-1-2 전류, 전압, 저항 — 실험실 (덱 접두어 ms2712) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const arrow = (API, par, x1, y1, x2, y2, col = '#333', w = 4) => {
    API.mk('line', {x1, y1, x2, y2, stroke: col, 'stroke-width': w}, par);
    const a = Math.atan2(y2 - y1, x2 - x1), L = 13;
    API.mk('path', {d: `M${x2} ${y2} L${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)}Z`, fill: col}, par);
  };

  window.DECK_LABS = {
    /* 전선 속 전자의 움직임 */
    ms2712wire(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      /* 회로 경로: 전지 아래 끝(80,270)에서 시작해 시계 반대 방향으로 한 바퀴, 전지 위 끝(80,170)에서 끝 */
      const P = [[80, 270], [80, 370], [480, 370], [480, 70], [80, 70], [80, 170]];
      const seg = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), TOT = seg.reduce((a, b) => a + b, 0);
      const at = s => { s = ((s % TOT) + TOT) % TOT; let k = 0; while (k < seg.length - 1 && s > seg[k]) { s -= seg[k]; k++; } const f = s / seg[k]; return [P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f]; };
      const N = 30; let es = Array.from({length: N}, (_, i) => ({s: (i + 0.5) * TOT / N, jx: 0, jy: 0}));
      let closed = false, flip = false, showArr = false, timer = null, seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('polyline', {points: P.map(p => p.join(',')).join(' '), fill: 'none', stroke: '#C98A3A', 'stroke-width': 14, 'stroke-linejoin': 'round'}, g);
        /* 스위치 (위쪽 240~320) */
        API.mk('rect', {x: 236, y: 56, width: 88, height: 28, fill: '#F6F8FB'}, g);
        API.mk('circle', {cx: 240, cy: 70, r: 7, fill: '#333'}, g); API.mk('circle', {cx: 320, cy: 70, r: 7, fill: '#333'}, g);
        API.mk('line', {x1: 240, y1: 70, x2: closed ? 320 : 308, y2: closed ? 70 : 30, stroke: '#333', 'stroke-width': 6}, g);
        T(g, 280, 110, closed ? '스위치: 닫힘' : '스위치: 열림', {size: 17, anchor: 'middle'});
        /* 전지 (왼쪽 170~270) */
        API.mk('rect', {x: 50, y: 168, width: 60, height: 104, fill: '#F6F8FB'}, g);
        const yl = flip ? 250 : 190, ys = flip ? 190 : 250;
        API.mk('line', {x1: 44, y1: yl, x2: 116, y2: yl, stroke: '#333', 'stroke-width': 5}, g);
        API.mk('line', {x1: 62, y1: ys, x2: 98, y2: ys, stroke: '#333', 'stroke-width': 11}, g);
        API.mk('line', {x1: 80, y1: 170, x2: 80, y2: Math.min(yl, ys), stroke: '#C98A3A', 'stroke-width': 6}, g);
        API.mk('line', {x1: 80, y1: Math.max(yl, ys), x2: 80, y2: 270, stroke: '#C98A3A', 'stroke-width': 6}, g);
        T(g, 126, yl + 6, '(+)극', {size: 17}); T(g, 126, ys + 6, '(−)극', {size: 17});
        T(g, 126, 300, '전지', {size: 17});
        /* 전구 (오른쪽) */
        API.mk('circle', {cx: 480, cy: 220, r: 34, fill: closed ? '#FFE27A' : '#EEF1F5', stroke: closed ? '#E0A100' : '#9AA6B2', 'stroke-width': 4}, g);
        if (closed) [[530, 220, 548, 220], [512, 180, 526, 166], [512, 260, 526, 274]].forEach(([a, b, c, d]) => API.mk('line', {x1: a, y1: b, x2: c, y2: d, stroke: '#E0A100', 'stroke-width': 4}, g));
        T(g, 430, 224, '전구', {size: 17, anchor: 'end'});
        es.forEach(e => { const [x, y] = at(e.s); API.mk('circle', {cx: x + e.jx, cy: y + e.jy, r: 6, fill: '#3E6FD0'}, g); });
        if (showArr && closed) {
          const cw = !flip; /* 전자는 경로 증가 방향(+극 쪽)으로: 기본 배치에서 아래 전선은 오른쪽으로 */
          arrow(API, g, cw ? 340 : 220, 180, cw ? 220 : 340, 180, '#3E6FD0', 4); T(g, 280, 202, '전자의 이동 방향', {size: 16, anchor: 'middle', fill: '#2A4C93'});
          arrow(API, g, cw ? 220 : 340, 140, cw ? 340 : 220, 140, '#C8323F', 4); T(g, 280, 162, '전류의 방향', {size: 16, anchor: 'middle', fill: '#C62828'});
        }
      }
      function tick(){
        es.forEach(e => {
          if (closed) { e.s += flip ? -4 : 4; e.jx *= 0.6; e.jy *= 0.6; if (e.s < 0) e.s += TOT; if (e.s > TOT) e.s -= TOT; }
          else { e.jx = Math.max(-5, Math.min(5, e.jx + (rnd() - 0.5) * 4)); e.jy = Math.max(-5, Math.min(5, e.jy + (rnd() - 0.5) * 4)); e.s += (rnd() - 0.5) * 6; }
        });
        draw();
      }
      O('sw').addEventListener('click', () => {
        closed = !closed; O('sw').textContent = closed ? '스위치 열기' : '스위치 닫기'; O('sw').classList.toggle('on', closed);
        say(closed ? '스위치를 닫았다. 전자들이 전지의 (+)극을 향해 일정한 방향으로 움직이고, 전류가 흘러 전구에 불이 켜진다.' : '스위치를 열었다. 전자들이 방향 없이 불규칙하게 움직여 전류가 흐르지 않는다.');
      });
      O('flip').addEventListener('click', () => { flip = !flip; say(`전지의 방향을 바꾸었다. ${closed ? '전자의 이동 방향도 반대로 바뀐다. 전자는 언제나 (+)극 쪽으로 이동한다.' : '스위치를 닫아 전자의 움직임을 확인해 보자.'}`); });
      O('arrow').addEventListener('click', () => { showArr = !showArr; O('arrow').classList.toggle('on', showArr); say(showArr ? (closed ? '전류의 방향(빨강)과 전자의 이동 방향(파랑)은 서로 반대이다.' : '스위치를 닫으면 방향 화살표가 보인다.') : '화살표를 숨겼다.'); });
      timer = setInterval(tick, 50);
      draw(); say('스위치가 열려 있다. 전자들은 어떻게 움직이고 있을까?');
    },

    /* 니크롬선의 전압과 전류 */
    ms2712ohm(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const R = {long: 10, short: 5}, NAME = {long: '긴 니크롬선', short: '짧은 니크롬선'}, COL = {long: '#C8323F', short: '#3E6FD0'};
      const X0 = 80, Y0 = 400, SX = 70, SY = 220;
      let wire = 'long', V = 0, pts = {long: [], short: []};
      const say = m => { O('msg').textContent = m; };
      const I = () => V / R[wire];
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        [[20, '전압계', `${V.toFixed(1)} V`], [290, '전류계', `${I().toFixed(2)} A`]].forEach(([x, nm, val]) => {
          API.mk('rect', {x, y: 14, width: 250, height: 62, rx: 12, fill: '#1F2A37'}, g);
          T(g, x + 16, 52, nm, {size: 17, fill: '#C9D3DE'}); T(g, x + 234, 56, val, {size: 28, anchor: 'end', fill: '#7CF29A', weight: 700});
        });
        T(g, 280, 100, `연결: ${NAME[wire]}`, {size: 17, anchor: 'middle', fill: COL[wire], weight: 700});
        for (let v = 1; v <= 6; v++) { API.mk('line', {x1: X0 + v * SX, y1: Y0, x2: X0 + v * SX, y2: Y0 - 6 * 0.2 * SY / 1.2 * 1.2, stroke: '#E3E8EE'}, g); T(g, X0 + v * SX, Y0 + 22, String(v), {size: 16, anchor: 'middle'}); }
        [0.4, 0.8, 1.2].forEach(i => { API.mk('line', {x1: X0, y1: Y0 - i * SY, x2: X0 + 6 * SX, y2: Y0 - i * SY, stroke: '#E3E8EE'}, g); T(g, X0 - 8, Y0 - i * SY + 6, i.toFixed(1), {size: 16, anchor: 'end'}); });
        arrow(API, g, X0, Y0, X0 + 6 * SX + 24, Y0, '#333', 3); arrow(API, g, X0, Y0, X0, Y0 - 1.2 * SY - 30, '#333', 3);
        T(g, X0 + 6 * SX + 20, Y0 - 10, '전압(V)', {size: 16, anchor: 'end'}); T(g, X0 + 8, Y0 - 1.2 * SY - 22, '전류(A)', {size: 16});
        ['long', 'short'].forEach(k => {
          const p = pts[k];
          if (p.length >= 3) { const vm = Math.max(...p.map(q => q[0])); API.mk('line', {x1: X0, y1: Y0, x2: X0 + vm * SX, y2: Y0 - vm / R[k] * SY, stroke: COL[k], 'stroke-width': 3, 'stroke-opacity': 0.6}, g); }
          p.forEach(([v, i]) => API.mk('circle', {cx: X0 + v * SX, cy: Y0 - i * SY, r: 7, fill: COL[k]}, g));
        });
        API.mk('circle', {cx: X0 + V * SX, cy: Y0 - I() * SY, r: 10, fill: 'none', stroke: COL[wire], 'stroke-width': 3}, g);
      }
      const setV = v => { V = Math.max(0, Math.min(6, v)); draw(); say(`전압 ${V} V → 전류 ${I().toFixed(2)} A. 기록을 눌러 그래프에 점을 찍자.`); };
      const pick = k => {
        if (V !== 0) return say('니크롬선을 바꾸기 전에 전압을 0으로 낮추자. (안전 수칙)');
        wire = k; O('long').classList.toggle('on', k === 'long'); O('short').classList.toggle('on', k === 'short'); draw(); say(`${NAME[k]}을 연결했다. 전압을 올려 보자.`);
      };
      O('long').addEventListener('click', () => pick('long'));
      O('short').addEventListener('click', () => pick('short'));
      O('up').addEventListener('click', () => setV(V + 1));
      O('down').addEventListener('click', () => setV(V - 1));
      O('rec').addEventListener('click', () => {
        const p = pts[wire];
        if (V === 0) return say('전압을 올린 뒤 기록하자.');
        if (p.some(q => q[0] === V)) return say('이 전압은 이미 기록했다. 다른 전압으로 바꾸어 보자.');
        p.push([V, I()]); draw();
        const both = pts.long.length >= 3 && pts.short.length >= 3;
        say(both ? '두 그래프 모두 원점을 지나는 직선이다(전류 ∝ 전압). 같은 전압에서 짧은 니크롬선의 전류가 더 크다 → 저항이 작다.'
          : p.length >= 3 ? `${NAME[wire]}: 전압이 2배, 3배가 되면 전류도 2배, 3배가 된다. 다른 니크롬선도 측정해 보자(전압을 0으로 낮춘 뒤).` : `기록했다 (${V} V, ${I().toFixed(2)} A). 전압을 바꾸어 더 기록하자.`);
      });
      O('reset').addEventListener('click', () => { V = 0; wire = 'long'; pts = {long: [], short: []}; O('long').classList.add('on'); O('short').classList.remove('on'); draw(); say('긴 니크롬선이 연결되어 있다. 전압을 1 V씩 올리며 기록해 보자.'); });
      O('long').classList.add('on'); draw(); say('긴 니크롬선이 연결되어 있다. 전압을 1 V씩 올리며 기록해 보자.');
    }
  };
})();

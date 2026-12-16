/* 5-1-2 탄성력 — 실험실 (덱 접두어 ms1512) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const arrow = (API, g, x1, y1, x2, y2, col, w) => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 10 + w * 2;
    API.mk('line', {x1, y1, x2: x2 - Math.cos(a) * L * 0.6, y2: y2 - Math.sin(a) * L * 0.6, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, g);
    API.mk('path', {d: `M${x2} ${y2} L${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)} Z`, fill: col}, g);
  };
  /* 지그재그 용수철: (x1,y1)→(x2,y2), n번 꺾임, 폭 w */
  const coil = (API, g, x1, y1, x2, y2, n, w, col) => {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux;
    let d = `M${x1} ${y1} L${x1 + ux * 8} ${y1 + uy * 8}`;
    for (let k = 0; k < n; k++) { const t = 8 + (L - 16) * (k + 0.5) / n, s = k % 2 ? -w : w; d += ` L${x1 + ux * t + px * s} ${y1 + uy * t + py * s}`; }
    d += ` L${x2 - ux * 8} ${y2 - uy * 8} L${x2} ${y2}`;
    API.mk('path', {d, stroke: col || '#3B4A5E', 'stroke-width': 4, fill: 'none', 'stroke-linejoin': 'round'}, g);
  };

  window.DECK_LABS = {
    /* 용수철로 쏘아 올린 탁구공(164쪽 해 보기). 높이 = 6 × (압축 길이)² cm는 수업용 값이다. */
    ms1512ball(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const GND = 400, TOP = 320, H = c => 6 * c * c;
      let c = 2, y = null, timer = null, rec = {};
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 260, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        for (let k = 0; k <= 150; k += 50) { const yy = TOP - 14 - k * 1.6; API.mk('line', {x1: 40, y1: yy, x2: 250, y2: yy, stroke: '#E1E6EC', 'stroke-width': 1.5}, g); T(g, 36, yy + 6, `${k}`, {size: 16, anchor: 'end'}); }
        T(g, 44, 30, '높이(cm)', {size: 16});
        API.mk('rect', {x: 90, y: GND, width: 100, height: 18, rx: 4, fill: '#5B6B7F'}, g);
        const top = y === null ? TOP + c * 10 : TOP;
        coil(API, g, 140, GND, 140, top, 10, 16);
        API.mk('rect', {x: 115, y: top - 6, width: 50, height: 6, rx: 2, fill: '#3B4A5E'}, g);
        const by = y === null ? top - 20 : y;
        API.mk('circle', {cx: 140, cy: by, r: 14, fill: '#FFFFFF', stroke: '#E07A3F', 'stroke-width': 3}, g);
        if (y === null) { arrow(API, g, 200, top - 70, 200, top - 10, '#1F6FD1', 5); T(g, 212, top - 36, `${c} cm 누름`, {size: 16, fill: '#1F5FB4', weight: 700}); }
        /* 기록 */
        API.mk('rect', {x: 290, y: 10, width: 260, height: 420, rx: 14, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 420, 42, '압축한 길이와 올라간 높이', {size: 17, anchor: 'middle', weight: 700});
        for (let k = 1; k <= 5; k++) {
          const yy = 60 + k * 66, h = rec[k];
          T(g, 300, yy + 6, `${k} cm`, {size: 17, weight: 700});
          API.mk('rect', {x: 350, y: yy - 14, width: 180, height: 28, rx: 6, fill: '#F6F8FB'}, g);
          if (h !== undefined) { API.mk('rect', {x: 350, y: yy - 14, width: h / 150 * 180, height: 28, rx: 6, fill: '#E07A3F', opacity: .8}, g); T(g, 356 + Math.min(130, h / 150 * 180), yy + 6, `${h} cm`, {size: 16, weight: 700}); }
        }
      }
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      const set = dc => { stop(); c = Math.max(1, Math.min(5, c + dc)); y = null; draw(); say(`용수철을 ${c} cm 눌렀다. 손 놓기를 누르자.`); };
      O('m').addEventListener('click', () => set(-1));
      O('p').addEventListener('click', () => set(1));
      O('go').addEventListener('click', () => {
        if (timer) return say('탁구공이 날아가는 중이다.');
        if (y !== null) return say('다시 누를 길이를 정하자.');
        const h = H(c), y0 = TOP - 20, peak = y0 - h * 1.6; let t = 0; const N = 26;
        y = y0;
        timer = setInterval(() => {
          t++; const s = t <= N ? t / N : 2 - t / N;
          y = y0 + (peak - y0) * (1 - (1 - s) * (1 - s)); draw();
          if (t >= 2 * N) { stop(); y = null; rec[c] = h; draw(); y = 0;
            const n = Object.keys(rec).length;
            say(n >= 3 ? `${c} cm 눌렀을 때 ${h} cm 올라갔다. 압축한 길이가 길수록 탁구공이 더 높이 올라간다.` : `${c} cm 눌렀을 때 ${h} cm 올라갔다. 누르는 길이를 바꿔 다시 해 보자.`); }
        }, 30);
      });
      O('reset').addEventListener('click', () => { stop(); c = 2; y = null; rec = {}; draw(); say('누를 길이를 정하고 손 놓기를 누르자.'); });
      draw(); say('누를 길이를 정하고 손 놓기를 누르자.');
    },

    /* 탄성력의 방향(165쪽 그림 Ⅴ-7). 1단계 = 3 cm, 1 N은 수업용 눈금이다. */
    ms1512dir(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      let d = 0;
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 40, y: 120, width: 30, height: 160, fill: '#5B6B7F'}, g);
        API.mk('line', {x1: 280, y1: 110, x2: 280, y2: 290, stroke: '#9AA6B2', 'stroke-width': 2, 'stroke-dasharray': '5 6'}, g);
        T(g, 280, 100, '처음 위치', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        const end = 280 + d * 40;
        coil(API, g, 70, 200, end, 200, 12, 22);
        API.mk('circle', {cx: end + 18, cy: 200, r: 18, fill: '#F3C9A8', stroke: '#C79A6B', 'stroke-width': 2}, g);
        T(g, 280, 44, d === 0 ? '용수철이 원래 길이이다' : d > 0 ? `${d * 3} cm 늘어남` : `${-d * 3} cm 줄어듦`, {size: 20, anchor: 'middle', weight: 700});
        if (d) {
          const s = Math.sign(d), m = Math.abs(d);
          const hx = end + 18;
          if (s > 0) arrow(API, g, hx, 150, hx + m * 50, 150, '#1F6FD1', 6); else arrow(API, g, hx + 20 + m * 50, 150, hx + 20, 150, '#1F6FD1', 6);
          T(g, s > 0 ? hx + m * 25 : hx + 20 + m * 25, 134, `손이 ${s > 0 ? '당기는' : '미는'} 힘 ${m} N`, {size: 17, anchor: 'middle', weight: 700, fill: '#1F5FB4'});
          arrow(API, g, end + 18, 262, end + 18 - s * m * 50, 262, '#E35D5B', 6);
          T(g, end + 18 - s * m * 25, 296, `탄성력 ${m} N`, {size: 17, anchor: 'middle', weight: 700, fill: '#C62828'});
        }
        T(g, 280, 400, '탄성력: 원래 모양으로 되돌아가려는 방향', {size: 17, anchor: 'middle', fill: '#3B4A5E'});
      }
      const upd = () => {
        draw();
        if (!d) return say('용수철이 원래 길이이다. 탄성력이 작용하지 않는다.');
        const m = Math.abs(d);
        say(d > 0 ? `오른쪽으로 당기면 탄성력은 왼쪽으로 ${m} N. 많이 늘일수록 탄성력이 커진다.` : `왼쪽으로 밀면 탄성력은 오른쪽으로 ${m} N. 많이 줄일수록 탄성력이 커진다.`);
      };
      O('pull').addEventListener('click', () => { d = Math.min(3, d + 1); upd(); });
      O('push').addEventListener('click', () => { d = Math.max(-3, d - 1); upd(); });
      O('reset').addEventListener('click', () => { d = 0; upd(); say('손을 뗐다. 용수철이 원래 길이로 되돌아왔다.'); });
      upd();
    },

    /* 과1-탐09 가상 힘 센서. 4 cm당 1.5 N(지도서 예시 결과)을 그대로 썼다. */
    ms1512sensor(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const F = x => x * 0.375, X0 = 70, L0 = 150, PX = 8;
      let x = 0, rec = {};
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 190, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 24, y: 50, width: 46, height: 70, rx: 6, fill: '#C79A6B'}, g);
        const end = X0 + L0 + x * PX;
        coil(API, g, X0, 85, end, 85, 14, 14);
        API.mk('rect', {x: end, y: 68, width: 64, height: 34, rx: 6, fill: '#1F6FD1'}, g);
        T(g, end + 32, 91, `${F(x).toFixed(1)} N`, {size: 16, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        if (x) { arrow(API, g, end + 64, 60, end + 64 + 20 + x * 3, 60, '#2E9E6A', 4); T(g, end + 64 + 24 + x * 3, 66, '당기는 힘', {size: 16, fill: '#1B5E20', weight: 700}); arrow(API, g, end, 116, end - 20 - x * 3, 116, '#E35D5B', 4); T(g, end - 26 - x * 3, 122, '탄성력', {size: 16, anchor: 'end', fill: '#C62828', weight: 700}); }
        /* 자 */
        API.mk('rect', {x: X0, y: 134, width: 400, height: 30, fill: '#FFF3D6', stroke: '#E0B070', 'stroke-width': 1.5}, g);
        for (let k = 0; k <= 50; k++) { const xx = X0 + k * PX; API.mk('line', {x1: xx, y1: 134, x2: xx, y2: k % 5 ? 142 : 150, stroke: '#8D5A3B', 'stroke-width': 1}, g); if (k % 10 === 0) T(g, xx, 162, String(k), {size: 16, anchor: 'middle'}); }
        API.mk('line', {x1: X0 + L0, y1: 40, x2: X0 + L0, y2: 134, stroke: '#9AA6B2', 'stroke-width': 2, 'stroke-dasharray': '4 5'}, g);
        T(g, X0 + L0, 34, '처음 끝', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        T(g, 540, 190, `늘어난 길이 ${x} cm`, {size: 17, anchor: 'end', weight: 700});
        /* 표 */
        API.mk('rect', {x: 10, y: 212, width: 230, height: 218, rx: 12, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 30, 240, '늘어난 길이', {size: 16, weight: 700}); T(g, 220, 240, '힘(N)', {size: 16, weight: 700, anchor: 'end'});
        [4, 8, 12, 16, 20].forEach((v, k) => { const yy = 272 + k * 32; T(g, 30, yy, `${v} cm`, {size: 17}); T(g, 220, yy, rec[v] !== undefined ? rec[v].toFixed(1) : '·', {size: 17, anchor: 'end', weight: 700, fill: '#1F5FB4'}); });
        /* 그래프 */
        const GX = v => 300 + v * 11.5, GY = f => 400 - f * 22;
        API.mk('path', {d: 'M300 220 L300 400 L545 400', stroke: '#3B4A5E', 'stroke-width': 2.5, fill: 'none'}, g);
        [0, 4, 8, 12, 16, 20].forEach(v => T(g, GX(v), 420, String(v), {size: 16, anchor: 'middle'}));
        [0, 3, 6].forEach(f => T(g, 294, GY(f) + 6, String(f), {size: 16, anchor: 'end'}));
        T(g, 308, 228, '힘(N)', {size: 16});
        const pts = Object.keys(rec).map(Number).sort((a, b) => a - b);
        if (pts.length >= 4) API.mk('line', {x1: GX(0), y1: GY(0), x2: GX(20), y2: GY(F(20)), stroke: '#E35D5B', 'stroke-width': 2.5, 'stroke-dasharray': '6 5'}, g);
        pts.forEach(v => API.mk('circle', {cx: GX(v), cy: GY(rec[v]), r: 6, fill: '#1F6FD1'}, g));
      }
      const set = dx => { x = Math.max(0, Math.min(20, x + dx)); draw(); say(`${x} cm 늘였다. 힘 센서: ${F(x).toFixed(1)} N. 기록하기를 누르자.`); };
      O('p').addEventListener('click', () => set(4));
      O('m').addEventListener('click', () => set(-4));
      O('rec').addEventListener('click', () => {
        if (!x) return say('먼저 용수철을 늘이자.');
        rec[x] = F(x); draw();
        const n = Object.keys(rec).length;
        say(n >= 4 ? `${n}개를 기록했다. 점들이 원점을 지나는 직선 위에 있다 — 탄성력은 늘어난 길이에 비례한다.` : `${x} cm → ${F(x).toFixed(1)} N 기록. 더 늘여서 기록해 보자.`);
      });
      O('reset').addEventListener('click', () => { x = 0; rec = {}; draw(); say('힘 센서를 4 cm씩 당기며 기록하자.'); });
      draw(); say('힘 센서를 4 cm씩 당기며 기록하자.');
    }
  };
})();

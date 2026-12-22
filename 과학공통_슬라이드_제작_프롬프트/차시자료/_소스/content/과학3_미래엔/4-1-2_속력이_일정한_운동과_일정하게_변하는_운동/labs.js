/* 4-1-2 속력이 일정한 운동과 일정하게 변하는 운동 — 실험실 (덱 접두어 ms3412) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const line = (API, g, x1, y1, x2, y2, col, w, dash) => API.mk('line', Object.assign({x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, dash ? {'stroke-dasharray': dash} : {}), g);
  function axes(API, T, g, ox, oy, w, h, tmax, ymax, yt, ylab){
    const X = t => ox + t * w / tmax, Y = v => oy - v * h / ymax;
    line(API, g, ox, oy, ox + w + 10, oy, API.COL.ink, 2.5); line(API, g, ox, oy, ox, oy - h - 10, API.COL.ink, 2.5);
    for (let t = 0; t <= tmax; t++) { line(API, g, X(t), oy, X(t), oy + 6, API.COL.ink, 2); T(g, X(t), oy + 24, String(t), {size: 16, anchor: 'middle'}); }
    yt.forEach(v => { line(API, g, ox - 6, Y(v), ox, Y(v), API.COL.ink, 2); T(g, ox - 9, Y(v) + 6, String(v), {size: 16, anchor: 'end'}); if (v) line(API, g, ox, Y(v), ox + w, Y(v), '#C9D3DE', 1, '4 4'); });
    T(g, ox - 30, oy - h - 18, ylab, {size: 16, fill: '#5B6B7F'});
    T(g, ox + w + 10, oy + 44, '시간(s)', {size: 16, anchor: 'end', fill: '#5B6B7F'});
    return [X, Y];
  }

  window.DECK_LABS = {
    /* 등속 운동 시뮬레이션 */
    ms3412uni(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let v = 2, t = 0, ghost = null;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 30, `속력 ${v} m/s · 지난 시간 ${t}초 · 이동 거리 ${v * t} m`, {size: 19, anchor: 'middle', weight: 700});
        const [X1, Y1] = axes(API, T, g, 60, 360, 190, 260, 4, 20, [0, 5, 10, 15, 20], '이동 거리(m)');
        const [X2, Y2] = axes(API, T, g, 340, 360, 190, 260, 4, 5, [0, 1, 2, 3, 4, 5], '속력(m/s)');
        if (ghost) {
          line(API, g, X1(0), Y1(0), X1(4), Y1(4 * ghost), '#9AA5B1', 3, '6 5');
          line(API, g, X2(0), Y2(ghost), X2(4), Y2(ghost), '#9AA5B1', 3, '6 5');
        }
        if (t > 0) {
          API.mk('rect', {x: X2(0), y: Y2(v), width: X2(t) - X2(0), height: Y2(0) - Y2(v), fill: '#2F6FD0', opacity: 0.18}, g);
          line(API, g, X1(0), Y1(0), X1(t), Y1(v * t), '#E0663D', 4);
          line(API, g, X2(0), Y2(v), X2(t), Y2(v), '#E0663D', 4);
          for (let i = 0; i <= t; i++) { API.mk('circle', {cx: X1(i), cy: Y1(v * i), r: 5, fill: '#E0663D'}, g); }
          T(g, (X2(0) + X2(t)) / 2, Y2(v / 2) + 6, `${v * t} m`, {size: 16, anchor: 'middle', weight: 700, fill: '#2F6FD0'});
        }
      }
      const setV = d => {
        const nv = Math.min(5, Math.max(1, v + d));
        if (t === 4) ghost = v;
        v = nv; t = 0; draw(); say(`속력을 ${v} m/s로 정했다. 1초 지나기를 눌러 보자.` + (ghost ? ` (회색 점선: 앞의 ${ghost} m/s)` : ''));
      };
      O('v-').addEventListener('click', () => setV(-1));
      O('v+').addEventListener('click', () => setV(1));
      O('run').addEventListener('click', () => {
        if (t >= 4) { say('4초가 끝났다. 속력을 바꾸어 다시 해 보자.'); return; }
        t++; draw();
        if (t < 4) say(`${t}초: 1초마다 ${v} m씩 늘어 이동 거리 ${v * t} m. 시간–속력 그래프는 ${v} m/s에서 시간축과 나란하다.`);
        else say(`4초 끝: 이동 거리 ${v * 4} m = ${v} m/s × 4 s = 색칠한 넓이. 시간–이동 거리 그래프의 기울기 = ${v} m/s.`);
      });
      O('reset').addEventListener('click', () => { v = 2; t = 0; ghost = null; draw(); say('처음 상태. 속력을 정하고 1초 지나기를 눌러 보자.'); });
      draw(); say('속력을 정하고 1초 지나기를 눌러 보자.');
    },

    /* 빗면을 오르내리는 수레 */
    ms3412ramp(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let mode = 'down', t = 0;
      const say = s => { O('msg').textContent = s; };
      const sp = k => mode === 'down' ? 2 * k : 10 - 2 * k;
      const pos = k => mode === 'down' ? k * k : 10 * k - k * k;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const col = mode === 'down' ? '#2F6FD0' : '#C0392B';
        T(g, 20, 28, mode === 'down' ? '빗면을 내려가는 수레 (1초마다 위치)' : '빗면을 올라가는 수레 (1초마다 위치)', {size: 16, weight: 700, fill: '#5B6B7F'});
        const PX = m => 40 + m * 19;
        line(API, g, 30, 90, 530, 90, '#5B6B7F', 3);
        [0, 5, 10, 15, 20, 25].forEach(m => { line(API, g, PX(m), 84, PX(m), 96, '#5B6B7F', 2); T(g, PX(m), 116, m + ' m', {size: 16, anchor: 'middle', fill: '#5B6B7F'}); });
        for (let k = 0; k <= t; k++) {
          const x = PX(pos(k)), last = k === t;
          API.mk('rect', {x: x - 12, y: 58, width: 24, height: 14, rx: 3, fill: col, opacity: last ? 1 : 0.45}, g);
          API.mk('circle', {cx: x - 6, cy: 76, r: 4, fill: '#2E2E2E', opacity: last ? 1 : 0.45}, g);
          API.mk('circle', {cx: x + 6, cy: 76, r: 4, fill: '#2E2E2E', opacity: last ? 1 : 0.45}, g);
        }
        const [X, Y] = axes(API, T, g, 120, 380, 340, 200, 5, 10, [0, 2, 4, 6, 8, 10], '속력(m/s)');
        if (t > 0) line(API, g, X(0), Y(sp(0)), X(t), Y(sp(t)), col, 4);
        for (let k = 0; k <= t; k++) API.mk('circle', {cx: X(k), cy: Y(sp(k)), r: 5.5, fill: col}, g);
      }
      const start = m => { mode = m; t = 0; draw(); say(m === 'down' ? '빗면 위에서 수레를 가만히 놓았다(처음 속력 0). 1초 지나기를 눌러 보자.' : '수레를 10 m/s로 빗면 위쪽으로 밀어 올렸다. 1초 지나기를 눌러 보자.'); };
      O('down').addEventListener('click', () => start('down'));
      O('up').addEventListener('click', () => start('up'));
      O('run').addEventListener('click', () => {
        if (t >= 5) { say(mode === 'down' ? '5초가 끝났다(정지 범퍼). 다시 하려면 내려가기나 올라가기를 누르자.' : '수레가 멈췄다. 다시 하려면 내려가기나 올라가기를 누르자.'); return; }
        t++; draw();
        const gap = pos(t) - pos(t - 1);
        if (mode === 'down') say(`${t}초: 속력 ${sp(t)} m/s (1초마다 2 m/s씩 증가). 이번 1초 동안 ${gap} m 이동 — 간격이 점점 넓어진다.`);
        else say(`${t}초: 속력 ${sp(t)} m/s (1초마다 2 m/s씩 감소). 이번 1초 동안 ${gap} m 이동 — 간격이 점점 좁아진다.` + (t === 5 ? ' 속력이 0이 되어 멈췄다.' : ''));
      });
      start('down');
    }
  };
})();

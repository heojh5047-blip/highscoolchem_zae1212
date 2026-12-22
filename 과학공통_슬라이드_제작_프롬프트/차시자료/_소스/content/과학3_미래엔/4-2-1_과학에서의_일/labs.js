/* 4-2-1 과학에서의 일 — 실험실 (덱 접두어 ms3421) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const line = (API, g, x1, y1, x2, y2, col, w, dash) => API.mk('line', Object.assign({x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, dash ? {'stroke-dasharray': dash} : {}), g);
  function arrow(API, g, x1, y1, x2, y2, col, w){
    line(API, g, x1, y1, x2, y2, col, w);
    const a = Math.atan2(y2 - y1, x2 - x1), h = 8 + w * 2;
    API.mk('path', {d: `M${x2} ${y2} L${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} L${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)} Z`, fill: col}, g);
  }
  const RED = '#C62828', BLUE = '#2F6FD0';

  window.DECK_LABS = {
    /* 일을 했을까? */
    ms3421judge(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      // F, M: 화살표 방향 [dx, dy] 또는 null
      const C = [
        {n: '책상을 밀어 옮길 때', F: [1, 0], M: [1, 0], w: true, r: '힘의 방향(오른쪽)으로 책상이 이동했다.'},
        {n: '수레를 밀고 갈 때', F: [1, 0], M: [1, 0], w: true, r: '힘의 방향으로 수레가 이동했다.'},
        {n: '화분을 들어 올릴 때', F: [0, -1], M: [0, -1], w: true, r: '위로 힘을 주어 화분이 위로 이동했다.'},
        {n: '가방을 들고 앞으로 걸어갈 때', F: [0, -1], M: [1, 0], w: false, r: '힘(위쪽)과 이동 방향(앞쪽)이 수직이다.'},
        {n: '역기를 들고 서 있을 때', F: [0, -1], M: null, w: false, r: '힘은 주지만 역기가 이동하지 않았다(이동 거리 0).'},
        {n: '고정된 벽을 밀 때', F: [1, 0], M: null, w: false, r: '힘은 주지만 벽이 이동하지 않았다(이동 거리 0).'},
        {n: '빙판 위에서 밀어 둔 상자가 미끄러질 때', F: null, M: [1, 0], w: false, r: '상자는 이동하지만 사람이 힘을 주고 있지 않다(힘 0).'}
      ];
      let i = 0, shown = false;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        const c = C[i];
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 40, `${i + 1}/${C.length}  ${c.n}`, {size: 20, anchor: 'middle', weight: 700});
        line(API, g, 40, 330, 520, 330, '#5B6B7F', 3);
        const bx = 230, by = 230;
        API.mk('rect', {x: bx, y: by, width: 100, height: 100, rx: 4, fill: i === 5 ? '#9AA5B1' : '#D9B27C', stroke: '#8A6A3E', 'stroke-width': 2}, g);
        if (i === 5) API.mk('rect', {x: bx + 100, y: 120, width: 30, height: 210, fill: '#9AA5B1'}, g);
        const cx = bx + 50, cy = by + 50;
        if (c.F) arrow(API, g, cx, cy, cx + c.F[0] * 140, cy + c.F[1] * 140, RED, 5); else T(g, cx, by - 20, '힘 없음', {size: 18, anchor: 'middle', fill: RED, weight: 700});
        if (c.M) arrow(API, g, cx - c.M[0] * 120 + (c.M[1] ? 120 : 0), 380 + (c.M[1] ? -250 : 0), cx + c.M[0] * 150 + (c.M[1] ? 120 : 0), 380 + (c.M[1] ? -380 : 0), BLUE, 5);
        else T(g, cx, 380, '이동 없음', {size: 18, anchor: 'middle', fill: BLUE, weight: 700});
        API.mk('rect', {x: 30, y: 400, width: 14, height: 14, fill: RED}, g); T(g, 50, 413, '힘', {size: 16});
        API.mk('rect', {x: 90, y: 400, width: 14, height: 14, fill: BLUE}, g); T(g, 110, 413, '이동', {size: 16});
        if (shown) {
          API.mk('rect', {x: 360, y: 386, width: 180, height: 40, rx: 10, fill: c.w ? '#2E9E6A' : '#C0392B'}, g);
          T(g, 450, 413, c.w ? '일을 했다' : '일을 하지 않았다', {size: 18, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        }
      }
      const go = d => { i = (i + d + C.length) % C.length; shown = false; draw(); say('화살표를 보고 일을 했는지 생각한 뒤 판정을 눌러 보자.'); };
      O('prev').addEventListener('click', () => go(-1));
      O('next').addEventListener('click', () => go(1));
      O('judge').addEventListener('click', () => { shown = true; draw(); const c = C[i]; say(`${c.w ? '일을 했다' : '일을 하지 않았다'}: ${c.r}`); });
      go(0);
    },

    /* 일의 양 */
    ms3421work(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let F = 20, s = 2;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        // 위: 상자 미는 모습
        const ox = 60, px = m => ox + m * 80;
        line(API, g, 30, 120, 530, 120, '#5B6B7F', 3);
        API.mk('rect', {x: px(0) - 30, y: 70, width: 60, height: 50, rx: 3, fill: '#E9D3AE', stroke: '#8A6A3E', 'stroke-width': 1.5, 'stroke-dasharray': '4 3'}, g);
        API.mk('rect', {x: px(s) - 30, y: 70, width: 60, height: 50, rx: 3, fill: '#D9B27C', stroke: '#8A6A3E', 'stroke-width': 2}, g);
        arrow(API, g, px(s) - 30 - 50 - F, 95, px(s) - 32, 95, RED, 3 + F / 12);
        T(g, px(s) - 60 - F / 2, 60, `${F} N`, {size: 18, anchor: 'middle', weight: 700, fill: RED});
        arrow(API, g, px(0), 145, px(s), 145, BLUE, 3);
        T(g, (px(0) + px(s)) / 2, 172, `${s} m`, {size: 18, anchor: 'middle', weight: 700, fill: BLUE});
        // 아래: 힘–이동 거리 그래프
        const gx = 110, gy = 400, X = m => gx + m * 70, Y = f => gy - f * 3.6;
        API.mk('rect', {x: X(0), y: Y(F), width: X(s) - X(0), height: Y(0) - Y(F), fill: '#2E9E6A', opacity: 0.25}, g);
        line(API, g, X(0), Y(F), X(s), Y(F), RED, 4);
        line(API, g, gx, gy, X(5) + 12, gy, API.COL.ink, 2.5); line(API, g, gx, gy, gx, Y(50) - 10, API.COL.ink, 2.5);
        for (let m = 0; m <= 5; m++) { line(API, g, X(m), gy, X(m), gy + 6, API.COL.ink, 2); T(g, X(m), gy + 24, String(m), {size: 16, anchor: 'middle'}); }
        [0, 10, 20, 30, 40, 50].forEach(f => { line(API, g, gx - 6, Y(f), gx, Y(f), API.COL.ink, 2); T(g, gx - 10, Y(f) + 6, String(f), {size: 16, anchor: 'end'}); });
        T(g, gx - 20, Y(50) - 16, '힘(N)', {size: 16, fill: '#5B6B7F'});
        T(g, X(5) + 12, gy + 24, '거리(m)', {size: 16, fill: '#5B6B7F'});
        T(g, (X(0) + X(s)) / 2, (Y(F) + gy) / 2 + 7, `${F * s} J`, {size: 20, anchor: 'middle', weight: 700, fill: '#1E7A4E'});
      }
      const upd = () => { draw(); say(`일 = ${F} N × ${s} m = ${F * s} J. 그래프에서 색칠한 직사각형의 넓이와 같다.`); };
      O('f-').addEventListener('click', () => { F = Math.max(10, F - 10); upd(); });
      O('f+').addEventListener('click', () => { F = Math.min(50, F + 10); upd(); });
      O('s-').addEventListener('click', () => { s = Math.max(1, s - 1); upd(); });
      O('s+').addEventListener('click', () => { s = Math.min(5, s + 1); upd(); });
      upd();
    }
  };
})();

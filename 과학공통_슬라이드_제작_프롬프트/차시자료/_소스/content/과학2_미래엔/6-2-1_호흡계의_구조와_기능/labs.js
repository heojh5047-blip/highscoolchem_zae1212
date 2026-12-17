/* 6-2-1 호흡계의 구조와 기능 — 실험실 (덱 접두어 ms2621) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 호흡운동 모형 */
    ms2621model(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let p = 0.3, body = false, timer = null, last = 0; /* last: 1 들숨 동작, -1 날숨 동작 */
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const G = API.mk('g', {transform: 'translate(0,28)'}, g);
        const top = 110 - 30 * p;
        /* 지퍼백(연결 부분) */
        API.mk('rect', {x: 150, y: top + 100, width: 220, height: 220 - (top + 100) + 110, fill: '#E6EBF1', stroke: '#B8C2CC', 'stroke-width': 1.5}, G);
        /* 아래 컵(고정) */
        API.mk('path', {d: 'M158 220 L362 220 L372 330 L148 330 Z', fill: '#FFFFFF', 'fill-opacity': 0.6, stroke: '#6B7785', 'stroke-width': 3}, G);
        /* 위 컵(움직임) */
        API.mk('path', {d: `M190 ${top} L330 ${top} L355 ${top + 120} L165 ${top + 120} Z`, fill: '#FFFFFF', 'fill-opacity': 0.7, stroke: '#3B4A5E', 'stroke-width': 3}, G);
        if (body) for (let k = 0; k < 4; k++) { const y = top + 25 + k * 24; API.mk('path', {d: `M${172 + k * 3} ${y + 10} Q 260 ${y - 8} ${348 - k * 3} ${y + 10}`, stroke: '#9AA6B2', 'stroke-width': 5, fill: 'none'}, G); }
        /* 빨대 + 풍선 */
        const by = top + 95, rb = 16 + 24 * p;
        API.mk('path', {d: `M260 ${top - 45} L260 ${top + 50} M260 ${top + 50} L225 ${by} M260 ${top + 50} L295 ${by}`, stroke: '#3E7CC9', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round'}, G);
        [225, 295].forEach(x => API.mk('ellipse', {cx: x, cy: by + rb, rx: rb * 0.85, ry: rb, fill: '#F4A6A6', stroke: '#B85450', 'stroke-width': 2.5}, G));
        /* 고무 막 */
        const ctl = 330 - 60 + 120 * p;
        API.mk('path', {d: `M148 330 Q 260 ${ctl} 372 330`, stroke: '#E0A100', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round'}, G);
        /* 공기 화살표 */
        if (last) {
          const y1 = last > 0 ? top - 95 : top - 50, y2 = last > 0 ? top - 52 : top - 95, col = last > 0 ? '#2E7D32' : '#B0202F';
          API.mk('line', {x1: 230, y1, x2: 230, y2, stroke: col, 'stroke-width': 5}, G);
          API.mk('path', {d: last > 0 ? `M220 ${y2 - 10} L230 ${y2 + 4} L240 ${y2 - 10} Z` : `M220 ${y2 + 10} L230 ${y2 - 4} L240 ${y2 + 10} Z`, fill: col}, G);
          T(G, 205, (y1 + y2) / 2 + 6, '공기', {size: 16, anchor: 'end', fill: col, weight: 700});
        }
        /* 이름표 */
        const L = body ? ['갈비뼈', '숨관', '허파', '가로막', '흉강'] : ['플라스틱 컵', '빨대', '작은 고무풍선', '고무 막', '컵 속의 공간'];
        const PT = [[340, top + 60], [262, top - 20], [312, by + rb], [330, 345], [190, 260]];
        const LY = [top + 60, top - 20, by + rb, 372, 262];
        L.forEach((s, k) => {
          const [px, py] = PT[k], ly = LY[k];
          if (k === 4) { API.mk('line', {x1: 190, y1: 262, x2: 120, y2: 262, stroke: '#6B7785', 'stroke-width': 1.5}, G); T(G, 112, 268, s, {size: 17, anchor: 'end', weight: body ? 700 : 400}); return; }
          API.mk('line', {x1: px, y1: py, x2: 420, y2: ly, stroke: '#6B7785', 'stroke-width': 1.5}, G);
          T(G, 426, ly + 6, s, {size: 17, weight: body ? 700 : 400});
        });
        T(g, 280, 420, last > 0 ? '부피 커짐 → 압력 낮아짐 → 공기 들어옴' : last < 0 ? '부피 작아짐 → 압력 높아짐 → 공기 나감' : '버튼을 눌러 움직여 보자.', {size: 17, anchor: 'middle', fill: last > 0 ? '#2E7D32' : last < 0 ? '#B0202F' : '#55606E', weight: 700});
      }
      function go(to){
        if (timer) clearInterval(timer);
        last = to > p ? 1 : -1;
        timer = setInterval(() => { p += (to - p) * 0.25; if (Math.abs(to - p) < 0.01) { p = to; clearInterval(timer); timer = null; } draw(); }, 40);
      }
      O('in').addEventListener('click', () => { if (p >= 0.99) return say('이미 최대로 당겼다. 이번에는 고무 막을 올려 보자.'); go(1);
        say(body ? '들숨: 갈비뼈가 올라가고 가로막이 내려가 흉강·허파의 부피가 커지고 압력이 낮아져 공기가 허파로 들어온다.' : '컵 속 공간의 부피가 커져 압력이 낮아지고, 바깥 공기가 들어와 작은 고무풍선이 부푼다.'); });
      O('out').addEventListener('click', () => { if (p <= 0.01) return say('이미 최대로 올렸다. 이번에는 고무 막을 당겨 보자.'); go(0);
        say(body ? '날숨: 갈비뼈가 내려가고 가로막이 올라가 흉강·허파의 부피가 작아지고 압력이 높아져 공기가 몸 밖으로 나간다.' : '컵 속 공간의 부피가 작아져 압력이 높아지고, 풍선 속 공기가 나가 작은 고무풍선이 쪼그라든다.'); });
      O('body').addEventListener('click', () => { body = !body; O('body').classList.toggle('on', body); O('body').textContent = body ? '모형으로 보기' : '우리 몸으로 보기'; draw();
        say(body ? '모형의 각 부분을 우리 몸의 이름으로 바꿔 보았다.' : '모형의 이름으로 돌아왔다.'); });
      draw(); say('컵과 고무 막을 움직여 작은 고무풍선의 변화를 관찰해 보자.');
    },

    /* 기체 교환 방향 예상하기 */
    ms2621gas(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let pl = -1, parts = [], timer = null, done = false;
      const say = m => { O('msg').textContent = m; };
      const J = k => (Math.sin(k * 12.9898) * 43758.5453) % 1;
      const layout = (zs, seed) => { const c = [0, 0]; return zs.map((z, k) => { const n = c[z]++, sl = (n * 5 + seed) % 24; return [72 + (sl % 8) * 59 + J(k + seed) * 14, (z ? 262 : 72) + Math.floor(sl / 8) * 42 + J(k * 3 + seed) * 10]; }); };
      function setup(){
        parts = []; done = false;
        /* 산소: 허파꽈리는 위쪽에 많음, 조직세포는 모세혈관(아래)에 많음 */
        const oTop = pl === 0 ? 8 : 2, cTop = pl === 0 ? 2 : 7;
        for (let k = 0; k < 10; k++) parts.push({t: 'O', z: k < oTop ? 0 : 1});
        for (let k = 0; k < 9; k++) parts.push({t: 'C', z: k < cTop ? 0 : 1});
        const P = layout(parts.map(q => q.z), 0); parts.forEach((q, k) => { q.xy = P[k]; });
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        if (pl < 0) { T(g, 280, 220, '허파꽈리 또는 조직세포를 골라 보자.', {size: 20, anchor: 'middle', fill: '#55606E'}); return; }
        API.mk('rect', {x: 30, y: 40, width: 500, height: 150, rx: 20, fill: pl === 0 ? '#FDECEE' : '#E7F5EC', stroke: pl === 0 ? '#B85450' : '#2E9E6A', 'stroke-width': 3}, g);
        API.mk('rect', {x: 30, y: 230, width: 500, height: 150, rx: 40, fill: '#F8C9CF', stroke: '#C8323F', 'stroke-width': 3}, g);
        T(g, 44, 32, pl === 0 ? '허파꽈리 (들이쉰 공기)' : '조직세포', {size: 18, weight: 700});
        T(g, 44, 404, '모세혈관 (혈액 흐름 →)', {size: 18, weight: 700, fill: '#B0202F'});
        parts.forEach(q => {
          API.mk('circle', {cx: q.xy[0], cy: q.xy[1], r: 10, fill: q.t === 'O' ? '#C8323F' : '#55606E', stroke: '#FFFFFF', 'stroke-width': 2}, g);
        });
        API.mk('circle', {cx: 360, cy: 425, r: 8, fill: '#C8323F'}, g); T(g, 374, 431, '산소', {size: 16});
        API.mk('circle', {cx: 430, cy: 425, r: 8, fill: '#55606E'}, g); T(g, 444, 431, '이산화 탄소', {size: 16});
      }
      function exchange(){
        const tgt = parts.map((q, k) => {
          let z = q.z;
          if (pl === 0) z = q.t === 'O' ? (k % 10 < 9 ? 1 : 0) : (k % 10 < 7 ? 0 : 1);
          else z = q.t === 'O' ? (k % 10 < 8 ? 0 : 1) : (k % 10 < 8 ? 1 : 0);
          return z;
        });
        const TP = layout(tgt, 3);
        const from = parts.map(q => q.xy.slice());
        let f = 0;
        timer = setInterval(() => {
          f = Math.min(1, f + 0.05);
          parts.forEach((q, k) => { q.xy = [from[k][0] + (TP[k][0] - from[k][0]) * f, from[k][1] + (TP[k][1] - from[k][1]) * f]; });
          draw();
          if (f >= 1) { clearInterval(timer); timer = null; done = true; }
        }, 40);
      }
      [0, 1].forEach(k => O('p' + k).addEventListener('click', () => {
        if (timer) return;
        pl = k; [0, 1].forEach(j => O('p' + j).classList.toggle('on', j === k)); setup(); draw();
        say(k === 0 ? '들이쉰 공기가 허파꽈리에 있다. 산소는 어느 쪽으로 이동할까?' : '산소를 실은 혈액이 조직세포에 왔다. 산소는 어느 쪽으로 이동할까?');
      }));
      const predict = toCap => {
        if (timer) return;
        if (pl < 0) return say('먼저 장소를 골라 보자.');
        if (done) { setup(); draw(); }
        const ok = (pl === 0) === toCap;
        exchange();
        say((ok ? '맞았다! ' : '아쉽다. ') + (pl === 0 ? '산소는 허파꽈리에서 모세혈관으로, 이산화 탄소는 모세혈관에서 허파꽈리로 이동한다.' : '산소는 모세혈관에서 조직세포로, 이산화 탄소는 조직세포에서 모세혈관으로 이동한다.'));
      };
      O('a').addEventListener('click', () => predict(true));
      O('b').addEventListener('click', () => predict(false));
      draw(); say('허파꽈리 또는 조직세포를 골라 보자.');
    }
  };
})();

/* 7-1-1 태양계 구성 천체 — 실험실 (덱 접두어 ms1711) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 228–231쪽 탐구 정리: 특징 → 천체 맞히기. */
    ms1711who(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const KN = ['태양', '행성', '왜소 행성', '소행성', '혜성', '위성'];
      const KC = ['#C98A00', '#1F6FD1', '#7E57C2', '#8D5A3B', '#2A9D8F', '#5B6B7E'];
      const Q = [
        ['태양계에서 유일하게 스스로 빛을 낸다', '스스로 빛', 0],
        ['행성 주위를 공전한다', '행성 주위 공전', 5],
        ['주로 화성과 목성 궤도 사이에서 공전한다', '화성–목성 사이', 3],
        ['얼음과 먼지로 이루어져 있다', '얼음과 먼지', 4],
        ['둥글지만 행성보다 질량과 크기가 작다', '둥글지만 작음', 2],
        ['수성부터 해왕성까지 8개가 있다', '8개', 1],
        ['태양에 가까워지면 태양 반대쪽으로 꼬리가 생긴다', '꼬리', 4],
        ['모양이 불규칙하고 크기가 다양하다', '불규칙한 모양', 3],
        ['태양계의 중심에 있고 주로 수소와 헬륨이다', '중심·수소·헬륨', 0],
        ['명왕성과 세레스가 여기에 속한다', '명왕성·세레스', 2],
        ['달과 이오가 여기에 속한다', '달·이오', 5],
        ['태양 주위를 공전하는 둥근 천체로, 지구도 그중 하나다', '지구도 포함', 1]
      ];
      let i = 0, sc = 0, done = false, res = [];
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        if (i < Q.length) {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#FFF8EC', stroke: '#E0B070', 'stroke-width': 2}, g);
          T(g, 28, 42, `특징 ${i + 1} / ${Q.length}`, {size: 17, weight: 700, fill: '#8D5A3B'});
          T(g, 28, 78, Q[i][0], {size: Q[i][0].length > 24 ? 18 : 20, weight: 700});
          if (done) T(g, 28, 108, `→ ${KN[Q[i][2]]}`, {size: 18, weight: 700, fill: KC[Q[i][2]]});
        } else {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#E3F4EA', stroke: '#2E9E6A', 'stroke-width': 2}, g);
          T(g, 280, 62, `${sc} / ${Q.length}`, {size: 36, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 100, sc >= 10 ? '태양계 천체의 특징을 잘 알고 있다.' : '틀린 천체의 특징을 다시 살펴보자.', {size: 18, anchor: 'middle'});
        }
        KN.forEach((nm, k) => {
          const x = 10 + (k % 3) * 182, y = 134 + Math.floor(k / 3) * 150;
          API.mk('rect', {x, y, width: 174, height: 142, rx: 12, fill: '#FFFFFF', stroke: KC[k], 'stroke-width': 2}, g);
          T(g, x + 87, y + 28, nm, {size: 18, anchor: 'middle', weight: 700, fill: KC[k]});
          let row = 0;
          res.forEach((r, q) => { if (Q[q][2] !== k) return; T(g, x + 12, y + 62 + row * 30, `${r ? '✓' : '✗'} ${Q[q][1]}`, {size: 17, fill: r ? '#1B5E20' : '#C62828'}); row++; });
        });
      }
      const pick = k => {
        if (i >= Q.length) return say('모두 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 특징으로 넘어가자.');
        done = true; const ok = k === Q[i][2]; res[i] = ok; if (ok) sc++; draw();
        say(ok ? `정답! ${KN[k]}의 특징이다.` : `아쉽다. 이것은 ${KN[Q[i][2]]}의 특징이다.`);
      };
      KN.forEach((_, k) => O(`k${k}`).addEventListener('click', () => pick(k)));
      O('nx').addEventListener('click', () => {
        if (i >= Q.length) return say('모두 풀었다.');
        if (!done) return say('먼저 천체를 고르자.');
        i++; done = false; draw(); say(i >= Q.length ? `끝! ${Q.length}개 중 ${sc}개를 맞혔다.` : `특징 ${i + 1}이다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('특징을 읽고 어떤 천체인지 고르자.'); });
      draw(); say('특징을 읽고 어떤 천체인지 고르자.');
    },

    /* 232–233쪽 과1-탐13 천체 망원경 조작. 경통을 움직이면 파인더 속 천체는 반대로 움직인다. */
    ms1711scope(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const NM = {moon: '달', jup: '목성', sat: '토성'}, ST = {moon: [90, -60], jup: [-75, 45], sat: [60, 75]};
      const NOTE = {moon: '어두운 부분과 밝은 부분, 크기가 다양한 운석 구덩이가 보인다.', jup: '적도와 나란한 줄무늬와 주위의 작은 위성들이 보인다.', sat: '뚜렷한 고리와 희미한 줄무늬가 보인다.'};
      let obj = 'moon', dx = 90, dy = -60, looked = false, seen = {};
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const ok = () => Math.abs(dx) <= 15 && Math.abs(dy) <= 15;
      function body(par, cx, cy, s){
        if (obj === 'moon') {
          API.mk('circle', {cx, cy, r: 30 * s, fill: '#3B4A5E'}, par);
          API.mk('path', {d: `M${cx} ${cy - 30 * s} A${30 * s} ${30 * s} 0 0 1 ${cx} ${cy + 30 * s} Z`, fill: '#E8E4D4'}, par);
          if (s > 1) [[10, -12, 4], [18, 8, 6], [6, 16, 3], [22, -4, 3], [12, 2, 2.5]].forEach(([a, b, r]) => API.mk('circle', {cx: cx + a * s, cy: cy + b * s, r: r * s, fill: '#C8C2B0'}, par));
        } else if (obj === 'jup') {
          API.mk('circle', {cx, cy, r: 18 * s, fill: '#D9A066'}, par);
          if (s > 1) { [-8, -2, 6].forEach(o => API.mk('rect', {x: cx - 17 * s, y: cy + o * s, width: 34 * s, height: 2.5 * s, fill: '#B5651D'}, par)); [-34, -26, 28, 40].forEach(o => API.mk('circle', {cx: cx + o * s, cy, r: 1.6 * s, fill: '#FFFFFF'}, par)); }
        } else {
          API.mk('ellipse', {cx, cy, rx: 34 * s, ry: 9 * s, fill: 'none', stroke: '#E8D3A0', 'stroke-width': 3 * s}, par);
          API.mk('circle', {cx, cy, r: 15 * s, fill: '#E8C98A'}, par);
          if (s > 1) API.mk('rect', {x: cx - 14 * s, y: cy - 2 * s, width: 28 * s, height: 2 * s, fill: '#C9A65A'}, par);
          API.mk('path', {d: `M${cx - 34 * s} ${cy} A${34 * s} ${9 * s} 0 0 0 ${cx + 34 * s} ${cy}`, fill: 'none', stroke: '#E8D3A0', 'stroke-width': 3 * s}, par);
        }
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#0F1A2E'}, g);
        /* 파인더 */
        T(g, 150, 46, '파인더 시야', {size: 17, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        API.mk('circle', {cx: 150, cy: 200, r: 130, fill: '#14213D', stroke: '#8D9AA8', 'stroke-width': 4}, g);
        [[40, 90], [210, 120], [90, 290], [230, 280], [170, 110]].forEach(([x, y]) => API.mk('circle', {cx: x + 10, cy: y, r: 1.6, fill: '#FFFFFF'}, g));
        if (Math.hypot(dx, dy) < 120) body(g, 150 + dx, 200 + dy, obj === 'moon' ? .5 : .6);
        API.mk('line', {x1: 20, y1: 200, x2: 280, y2: 200, stroke: '#E35D5B', 'stroke-width': 1.5}, g);
        API.mk('line', {x1: 150, y1: 70, x2: 150, y2: 330, stroke: '#E35D5B', 'stroke-width': 1.5}, g);
        /* 접안렌즈 */
        T(g, 420, 46, '접안렌즈 시야', {size: 17, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        API.mk('circle', {cx: 420, cy: 200, r: 110, fill: '#050A14', stroke: '#8D9AA8', 'stroke-width': 4}, g);
        if (looked && ok()) body(g, 420, 200, obj === 'moon' ? 2.8 : 2.4);
        else T(g, 420, 206, looked ? '아무것도 안 보인다' : '아직 보지 않음', {size: 17, anchor: 'middle', fill: '#8D9AA8'});
        API.mk('rect', {x: 20, y: 352, width: 520, height: 68, rx: 10, fill: '#FFFFFF'}, g);
        T(g, 34, 380, `관측 대상: ${NM[obj]} · ${ok() ? '파인더 중앙에 있음' : '중앙에서 벗어남'}`, {size: 17, weight: 700, fill: ok() ? '#2E7D32' : '#C62828'});
        T(g, 34, 408, looked && ok() ? NOTE[obj] : '십자선 중앙에 맞춘 뒤 접안렌즈로 보자.', {size: 16});
      }
      const sel = k => { obj = k; [dx, dy] = ST[k]; looked = false; draw(); say(`${NM[k]}을(를) 골랐다. 화살표로 경통을 움직여 십자선 중앙에 맞추자.`); };
      const mv = (ax, ay) => { dx -= ax * 15; dy -= ay * 15; looked = false; draw(); say(ok() ? '중앙에 맞았다! 접안렌즈로 보기를 누르자.' : '경통을 움직이면 시야 속 천체는 반대쪽으로 움직인다.'); };
      ['moon', 'jup', 'sat'].forEach(k => O(k).addEventListener('click', () => sel(k)));
      O('l').addEventListener('click', () => mv(-1, 0)); O('r').addEventListener('click', () => mv(1, 0));
      O('u').addEventListener('click', () => mv(0, -1)); O('d').addEventListener('click', () => mv(0, 1));
      O('look').addEventListener('click', () => {
        looked = true; draw();
        if (!ok()) return say('천체가 파인더 중앙에 없어 접안렌즈에 보이지 않는다. 먼저 중앙에 맞추자.');
        seen[obj] = 1; say(`${NM[obj]}: ${NOTE[obj]}` + (Object.keys(seen).length >= 3 ? ' 세 천체를 모두 관측했다!' : ''));
      });
      draw(); say('달을 골랐다. 화살표로 경통을 움직여 십자선 중앙에 맞추자.');
    },

    /* 234쪽 해 보기. 반지름·질량은 지구 = 1, 위성 수는 2025년 NASA 발표 기준(지도서 자료). */
    ms1711graph(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const P = ['수성', '금성', '지구', '화성', '목성', '토성', '천왕성', '해왕성'];
      const D = [[0.38, 0.95, 1, 0.53, 11.21, 9.45, 4.01, 3.88], [0.06, 0.82, 1, 0.11, 317.8, 95.2, 14.5, 17.1], [0, 0, 1, 2, 95, 274, 28, 16]];
      const GN = ['반지름 (지구 = 1)', '질량 (지구 = 1)', '위성 수 (개)'], COLS = ['#7A6A5A', '#C98A3B', '#1F6FD1', '#C0532B', '#B5651D', '#B8962E', '#2A9D8F', '#2B6CB0'];
      let gi = 0, grp = Array(8).fill(0), checked = false;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const fmt = v => v >= 10 ? `${Math.round(v)}` : `${v}`;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 250, rx: 12, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 24, 38, GN[gi], {size: 18, weight: 700});
        const mx = Math.max(...D[gi]);
        API.mk('line', {x1: 30, y1: 222, x2: 540, y2: 222, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        P.forEach((p, k) => {
          const x = 44 + k * 62, h = D[gi][k] / mx * 160;
          API.mk('rect', {x, y: 222 - h, width: 40, height: Math.max(h, 1), fill: COLS[k]}, g);
          T(g, x + 20, 216 - h, fmt(D[gi][k]), {size: 16, anchor: 'middle', weight: 700});
          T(g, x + 20, 246, p, {size: 16, anchor: 'middle'});
        });
        /* 분류 칩 */
        T(g, 24, 288, '행성을 눌러 집단을 바꾸자 (미분류 → 가 → 나)', {size: 16, fill: '#5B6B7E'});
        P.forEach((p, k) => {
          const x = 14 + k * 67, f = ['#FFFFFF', '#E8EEFB', '#FDECEA'][grp[k]], s = ['#9AA6B2', '#1F6FD1', '#C62828'][grp[k]];
          const chip = API.mk('g', {'data-p': k, style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y: 298, width: 61, height: 50, rx: 10, fill: f, stroke: s, 'stroke-width': 2}, chip);
          T(chip, x + 30, 320, p, {size: 16, anchor: 'middle', weight: 700});
          T(chip, x + 30, 341, ['·', '가', '나'][grp[k]], {size: 16, anchor: 'middle', weight: 700, fill: s});
          chip.addEventListener('click', () => { grp[k] = (grp[k] + 1) % 3; checked = false; draw(); say(`${p} → ${['미분류', '집단 가', '집단 나'][grp[k]]}`); });
        });
        API.mk('rect', {x: 10, y: 360, width: 540, height: 70, rx: 10, fill: '#F6F8FB', stroke: '#C8D0D8'}, g);
        const A = P.filter((_, k) => grp[k] === 1).join(', ') || '·', B = P.filter((_, k) => grp[k] === 2).join(', ') || '·';
        T(g, 24, 388, `가: ${A}`, {size: 16, fill: '#1F5FB4'});
        T(g, 24, 414, `나: ${B}`, {size: 16, fill: '#C62828'});
      }
      [0, 1, 2].forEach(k => O(`g${k}`).addEventListener('click', () => { gi = k; draw(); say(`${GN[k]} 그래프다. ` + ['목성·토성의 반지름이 지구의 약 10배다.', '목성의 질량은 지구의 약 318배다.', '목성형 행성은 위성이 매우 많다.'][k]); }));
      O('ck').addEventListener('click', () => {
        if (grp.includes(0)) return say('아직 분류하지 않은 행성이 있다.');
        const a = grp.slice(0, 4), b = grp.slice(4);
        const good = a.every(v => v === a[0]) && b.every(v => v === b[0]) && a[0] !== b[0];
        checked = true; draw();
        if (!good) return say('다시 보자. 반지름·질량이 작은 행성끼리, 큰 행성끼리 묶어 보자.');
        const small = a[0] === 1 ? '가' : '나', big = small === '가' ? '나' : '가';
        say(`정답! 집단 ${small}(수성·금성·지구·화성)는 질량과 반지름이 작고 위성이 없거나 적다 → 지구형 행성. 집단 ${big}(목성·토성·천왕성·해왕성)는 크고 위성이 많다 → 목성형 행성.`);
      });
      O('reset').addEventListener('click', () => { gi = 0; grp = Array(8).fill(0); checked = false; draw(); say('그래프를 비교하고 행성을 두 집단으로 나누자.'); });
      draw(); say('그래프를 비교하고 행성을 두 집단으로 나누자.');
    }
  };
})();

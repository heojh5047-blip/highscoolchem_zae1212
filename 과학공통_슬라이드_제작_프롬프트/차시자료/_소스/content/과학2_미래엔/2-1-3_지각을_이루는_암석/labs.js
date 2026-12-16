/* 2-1-3 지각을 이루는 암석 — 실험실 (덱 접두어 ms2213) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  /* 결정 무늬: 의사 난수로 매번 같은 모양 */
  const rnd = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;
  function grains(API, g, cx, cy, R, n, size, cols, seed){
    const r = rnd(seed);
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * (R - size), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, s = size * (0.6 + r() * 0.6);
      API.mk('rect', {x: x - s / 2, y: y - s / 2, width: s, height: s * (0.7 + r() * 0.5), fill: cols[i % cols.length], transform: `rotate(${Math.floor(r() * 90)} ${x} ${y})`}, g); }
  }

  window.DECK_LABS = {
    /* 67쪽 그림 Ⅱ-10: 식는 곳(속도) → 결정 크기, 광물 색 → 암석 색 */
    ms2213cool(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const kc = API.mk('clipPath', {id: 'ms2213k'}, svg); API.mk('circle', {cx: 410, cy: 150, r: 103}, kc);
      const NAME = {surfdark: '현무암', surflight: '유문암', deepdark: '반려암', deeplight: '화강암'};
      let where = null, tone = null, grow = 0, timer = null;
      const say = s => { O('msg').textContent = s; };
      const on = () => { ['surf', 'deep'].forEach(k => O(k).classList.toggle('on', k === where)); ['dark', 'light'].forEach(k => O(k).classList.toggle('on', k === tone)); };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        API.mk('rect', {x: 20, y: 20, width: 230, height: 70, fill: '#DCEEFB'}, g);
        API.mk('rect', {x: 20, y: 90, width: 230, height: 330, fill: '#C9B79A'}, g);
        API.mk('path', {d: 'M80 90 L120 40 L150 40 L190 90 Z', fill: '#8D6E63'}, g);
        API.mk('path', {d: 'M130 90 L130 330', stroke: '#E35D5B', 'stroke-width': 8}, g);
        API.mk('ellipse', {cx: 135, cy: 350, rx: 80, ry: 40, fill: '#E35D5B', stroke: where === 'deep' ? '#C62828' : 'none', 'stroke-width': 4}, g);
        API.mk('path', {d: 'M120 40 q-30 20 -60 48 M150 40 q30 20 60 48', fill: 'none', stroke: where === 'surf' ? '#C62828' : '#E35D5B', 'stroke-width': where === 'surf' ? 8 : 4}, g);
        T(g, 135, 356, '마그마', {size: 17, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        T(g, 30, 112, '지표', {size: 16, fill: '#3B4A5E'}); T(g, 30, 410, '지하 깊은 곳', {size: 16, fill: '#3B4A5E'});
        /* 결과 표본 */
        const CX = 410, CY = 150, R = 105;
        API.mk('circle', {cx: CX, cy: CY, r: R, fill: tone === 'dark' ? '#4A4A4A' : tone === 'light' ? '#E6E0D8' : '#F1F3F5', stroke: '#5B6B8E', 'stroke-width': 3}, g);
        if (where && tone && grow > 0) { const big = where === 'deep', sz = (big ? 26 : 6) * grow, kg = API.mk('g', {'clip-path': 'url(#ms2213k)'}, g);
          grains(API, kg, CX, CY, R, big ? 34 : 260, sz, tone === 'dark' ? ['#2A2A2A', '#6A6A6A', '#2F3F2F', '#E6E0D8'] : ['#F4D6CC', '#FFFFFF', '#CFC8BF', '#3A3A3A'], 7); }
        if (!where || !tone) T(g, CX, CY + 6, '조건을 고르자', {size: 18, anchor: 'middle', fill: '#5B6B8E'});
        if (grow >= 1) T(g, CX, CY + R + 34, NAME[where + tone], {size: 26, anchor: 'middle', weight: 700, fill: '#C62828'});
        /* 2×2 분류표 */
        const GX = 300, GY = 310; [['작다', 'surf'], ['크다', 'deep']].forEach(([lab, w], r) => [['어둡다', 'dark'], ['밝다', 'light']].forEach(([lc, t], c) => {
          const hit = grow >= 1 && where === w && tone === t;
          API.mk('rect', {x: GX + 70 + c * 90, y: GY + 18 + r * 52, width: 86, height: 48, rx: 8, fill: hit ? '#FDECEA' : '#F6F8FB', stroke: hit ? '#C62828' : '#C8D0D8', 'stroke-width': hit ? 3 : 1}, g);
          T(g, GX + 113 + c * 90, GY + 49 + r * 52, NAME[w + t], {size: 17, anchor: 'middle', weight: hit ? 700 : 400}); }));
        T(g, GX + 115, GY + 10, '어둡다', {size: 16, anchor: 'middle'}); T(g, GX + 205, GY + 10, '밝다', {size: 16, anchor: 'middle'});
        T(g, GX + 62, GY + 48, '결정 작다', {size: 16, anchor: 'end'}); T(g, GX + 62, GY + 100, '결정 크다', {size: 16, anchor: 'end'});
      }
      const pick = (k, v) => { if (timer) return; if (k === 'w') where = v; else tone = v; grow = 0; on(); draw(); say(where && tone ? '식히기를 눌러 보자.' : '식는 곳과 광물의 색을 모두 고르자.'); };
      ['surf', 'deep'].forEach(v => O(v).addEventListener('click', () => pick('w', v)));
      ['dark', 'light'].forEach(v => O(v).addEventListener('click', () => pick('t', v)));
      O('go').addEventListener('click', () => {
        if (!where || !tone) { say('식는 곳과 광물의 색을 먼저 고르자.'); return; }
        if (timer) return; grow = 0; const steps = where === 'deep' ? 40 : 10; let i = 0;
        say(where === 'deep' ? '지하 깊은 곳에서 천천히 식는 중… 결정이 크게 자란다.' : '지표에서 빠르게 식는 중…');
        timer = setInterval(() => { i++; grow = i / steps; draw(); if (i >= steps) { clearInterval(timer); timer = null; grow = 1; draw();
          say(`${NAME[where + tone]}: ${where === 'deep' ? '천천히 식어 결정이 크다(심성암)' : '빨리 식어 결정이 작다(화산암)'}, ${tone === 'dark' ? '어두운색' : '밝은색'}.`); } }, 40);
      });
      on(); draw(); say('식는 곳과 광물의 색을 고르자.');
    },

    /* 70쪽 탐구(과2-탐03). 특징 문구는 지도서 결과 예시. */
    ms2213sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const R = [
        {n: '화강암', k: 'ig', base: '#E6E0D8', lens: ['알갱이가 크다', '밝은 바탕에 검은 반점', '단단하다'], acid: false},
        {n: '현무암', k: 'ig', base: '#4A4A4A', lens: ['알갱이가 작다', '어두운색', '표면에 구멍이 있다'], acid: false},
        {n: '역암', k: 'sed', base: '#C9B79A', lens: ['표면이 거칠고 울퉁불퉁', '자갈이 드러나 있다', '모래도 보인다'], acid: false},
        {n: '사암', k: 'sed', base: '#D8C29A', lens: ['촉감이 까칠까칠', '모래로 이루어져 있다'], acid: false},
        {n: '편마암', k: 'met', base: '#5A5A5A', lens: ['색이 어둡다', '어두운색·밝은색 줄무늬가', '교대로 나타난다'], acid: false},
        {n: '대리암', k: 'met', base: '#F2F0EC', lens: ['색이 밝다', '작은 알갱이가 반짝인다'], acid: true}];
      const KN = {ig: '화성암', sed: '퇴적암', met: '변성암'};
      let i = 0, seen = {}, done = {};
      const say = s => { O('msg').textContent = s; };
      function sample(CX, CY, RR){
        const s = R[i], cg = API.mk('g', {'clip-path': 'url(#ms2213c)'}, g);
        API.mk('circle', {cx: CX, cy: CY, r: RR, fill: s.base, stroke: '#5B6B8E', 'stroke-width': 3}, cg);
        if (i === 0) grains(API, cg, CX, CY, RR, 40, 22, ['#F4D6CC', '#FFFFFF', '#2A2A2A', '#CFC8BF'], 3);
        if (i === 1) { grains(API, cg, CX, CY, RR, 200, 5, ['#3A3A3A', '#5A5A5A'], 5); [[-30, -20], [20, 30], [40, -40], [-40, 40]].forEach(([dx, dy]) => API.mk('circle', {cx: CX + dx, cy: CY + dy, r: 7, fill: '#222222'}, cg)); }
        if (i === 2) { grains(API, cg, CX, CY, RR, 160, 4, ['#B8A580', '#DCCDB0'], 9); const r = rnd(11); for (let k = 0; k < 12; k++) { const a = r() * 6.28, d = r() * (RR - 24); API.mk('ellipse', {cx: CX + Math.cos(a) * d, cy: CY + Math.sin(a) * d, rx: 12 + r() * 10, ry: 9 + r() * 6, fill: ['#8D8A88', '#A98B6B', '#6E6A66'][k % 3], stroke: '#5B5048'}, cg); } }
        if (i === 3) grains(API, cg, CX, CY, RR, 300, 4, ['#C4AE84', '#E8D6B0', '#B09870'], 13);
        if (i === 4) for (let k = -5; k <= 5; k++) API.mk('path', {d: `M${CX - RR} ${CY + k * 18} q${RR / 2} -14 ${RR} 0 t${RR} 0`, fill: 'none', stroke: k % 2 ? '#E6E0D8' : '#2A2A2A', 'stroke-width': 8}, cg);
        if (i === 5) grains(API, cg, CX, CY, RR, 120, 7, ['#FFFFFF', '#DAD7D2'], 17);
      }
      const clip = API.mk('clipPath', {id: 'ms2213c'}, svg); API.mk('circle', {cx: 130, cy: 140, r: 108}, clip);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        sample(130, 140, 108);
        T(g, 130, 274, done[i] ? `${i + 1}번 · ${R[i].n}` : `${i + 1}번 표본`, {size: 20, anchor: 'middle', weight: 700, fill: done[i] ? '#C62828' : API.COL.ink});
        if (seen[i + 'acid'] && R[i].acid) [[-20, -60], [10, -70], [30, -50], [-5, -45]].forEach(([dx, dy]) => API.mk('circle', {cx: 130 + dx, cy: 140 + dy, r: 8, fill: '#FFFFFF', stroke: '#7FB3E0', 'stroke-width': 2}, g));
        T(g, 270, 50, '관찰 기록', {size: 18, weight: 700});
        let y = 84; if (seen[i + 'lens']) R[i].lens.forEach(s => { T(g, 270, y, `· ${s}`, {size: 17}); y += 28; });
        if (seen[i + 'acid']) T(g, 270, y, `· 염산: ${R[i].acid ? '흰색 거품 발생' : '변화 없음'}`, {size: 17, fill: R[i].acid ? '#C62828' : API.COL.ink});
        [['ig', 20], ['sed', 200], ['met', 380]].forEach(([k, x]) => { API.mk('rect', {x, y: 300, width: 160, height: 128, rx: 10, fill: '#FFFFFF', stroke: '#9AA6B2', 'stroke-width': 2}, g);
          T(g, x + 80, 326, KN[k], {size: 18, anchor: 'middle', weight: 700});
          R.map((s, j) => [s, j]).filter(([s, j]) => done[j] && s.k === k).forEach(([s, j], m) => T(g, x + 80, 360 + m * 30, `${j + 1} ${s.n}`, {size: 17, anchor: 'middle'})); });
      }
      O('lens').addEventListener('click', () => { seen[i + 'lens'] = 1; draw(); say('돋보기로 관찰했다. 특징을 읽어 보자.'); });
      O('acid').addEventListener('click', () => { seen[i + 'acid'] = 1; draw(); say(R[i].acid ? '흰색 거품이 생긴다!' : '반응이 없다.'); });
      ['ig', 'sed', 'met'].forEach(k => O(k).addEventListener('click', () => {
        if (done[i]) { say('이미 분류했다. 다음 표본을 보자.'); return; }
        if (!seen[i + 'lens']) { say('먼저 돋보기로 관찰하자.'); return; }
        if (k === R[i].k) { done[i] = 1; draw(); say(`정답! ${i + 1}번은 ${KN[k]}인 ${R[i].n}이다.`); }
        else say(`${KN[k]}의 특징과 맞는지 다시 생각해 보자.`);
      }));
      O('nx').addEventListener('click', () => { i = (i + 1) % R.length; draw(); say(`${i + 1}번 표본을 관찰하자.`); });
      O('reset').addEventListener('click', () => { i = 0; seen = {}; done = {}; draw(); say('1번 표본을 돋보기로 관찰하자.'); });
      draw(); say('1번 표본을 돋보기로 관찰하자.');
    },

    /* 71쪽 그림 Ⅱ-15 암석의 순환 */
    ms2213cycle(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const P = {sedi: ['퇴적물', 280, 60, '#C98B4E'], sed: ['퇴적암', 470, 180, '#E9A23B'], met: ['변성암', 410, 340, '#8E44AD'], mag: ['마그마', 150, 340, '#C62828'], ig: ['화성암', 90, 180, '#5B6B8E']};
      const MV = {sedi: {comp: 'sed'}, sed: {break: 'sedi', heat: 'met', melt: 'mag'}, met: {break: 'sedi', melt: 'mag'}, mag: {cool: 'ig'}, ig: {break: 'sedi', heat: 'met', melt: 'mag'}};
      const PN = {break: '잘게 부서짐', comp: '다져지고 굳어짐', heat: '열과 압력', melt: '녹음', cool: '식어서 굳어짐'};
      let cur = 'mag', path = ['mag'];
      const say = s => { O('msg').textContent = s; };
      function arrow(a, b, col, w){ const [, x1, y1] = P[a], [, x2, y2] = P[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        const sx = x1 + ux * 62, sy = y1 + uy * 30, ex = x2 - ux * 62, ey = y2 - uy * 30;
        API.mk('line', {x1: sx, y1: sy, x2: ex, y2: ey, stroke: col, 'stroke-width': w}, g);
        API.mk('path', {d: `M${ex} ${ey} L${ex - ux * 14 - uy * 7} ${ey - uy * 14 + ux * 7} L${ex - ux * 14 + uy * 7} ${ey - uy * 14 - ux * 7} Z`, fill: col}, g); }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        Object.entries(MV).forEach(([a, m]) => Object.values(m).forEach(b => arrow(a, b, '#E3E8EE', 3)));
        for (let k = 1; k < path.length; k++) arrow(path[k - 1], path[k], '#2E9E6A', 5);
        Object.entries(P).forEach(([k, [n, x, y, c]]) => { API.mk('rect', {x: x - 60, y: y - 26, width: 120, height: 52, rx: 26, fill: k === cur ? c : '#FFFFFF', stroke: c, 'stroke-width': 3}, g);
          T(g, x, y + 7, n, {size: 20, anchor: 'middle', weight: 700, fill: k === cur ? '#FFFFFF' : c}); });
        T(g, 280, 200, `이동 ${path.length - 1}번`, {size: 20, anchor: 'middle', weight: 700});
        T(g, 280, 230, path.length > 1 ? `방금: ${P[path[path.length - 2]][0]} → ${P[cur][0]}` : '마그마에서 출발', {size: 17, anchor: 'middle', fill: '#5B6B8E'});
        const vis = new Set(path).size; T(g, 280, 420, `가 본 상태 ${vis} / 5`, {size: 17, anchor: 'middle', fill: vis === 5 ? '#2E7D32' : '#5B6B8E', weight: 700});
      }
      Object.keys(PN).forEach(p => O(p).addEventListener('click', () => {
        const nx = MV[cur][p];
        if (!nx) { say(`${P[cur][0]} 상태에서는 ‘${PN[p]}’ 과정이 바로 일어날 수 없다.`); return; }
        const before = new Set(path).size; cur = nx; path.push(nx); draw();
        const vis = new Set(path).size;
        say(`${PN[p]} → ${P[nx][0]}${vis === 5 && before < 5 ? ' · 다섯 상태를 모두 가 봤다!' : ''}`);
      }));
      O('reset').addEventListener('click', () => { cur = 'mag'; path = ['mag']; draw(); say('마그마에서 출발! 알맞은 과정을 골라 보자.'); });
      draw(); say('마그마에서 출발! 알맞은 과정을 골라 보자.');
    }
  };
})();

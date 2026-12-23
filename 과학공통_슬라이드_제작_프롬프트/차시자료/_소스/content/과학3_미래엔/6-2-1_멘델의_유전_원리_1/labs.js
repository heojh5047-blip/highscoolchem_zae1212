/* 6-2-1 멘델의 유전 원리 (1) — 실험실 (덱 접두어 ms3621) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const YE = '#F2C94C', GN = '#7BC47F';
  function pea(API, g, x, y, r, wr, col = YE){
    if (!wr) return API.mk('circle', {cx: x, cy: y, r, fill: col, stroke: '#8A6D1F', 'stroke-width': 2}, g);
    const pts = []; for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, rr = r * (0.86 + 0.12 * Math.sin(i * 2.3) + 0.05 * Math.cos(i * 5.1)); pts.push(`${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`); }
    return API.mk('polygon', {points: pts.join(' '), fill: col, stroke: '#8A6D1F', 'stroke-width': 2}, g);
  }

  window.DECK_LABS = {

    /* 교배 */
    ms3621cross(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let st = 0;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 20, 50, '어버이', {size: 18, weight: 700}); pea(API, g, 200, 45, 24, false); T(g, 270, 53, '×', {size: 26, anchor: 'middle'}); pea(API, g, 340, 45, 24, true);
        T(g, 200, 92, '순종 둥근', {size: 15, anchor: 'middle', fill: '#5B6B7F'}); T(g, 340, 92, '순종 주름진', {size: 15, anchor: 'middle', fill: '#5B6B7F'});
        if (st >= 1) {
          T(g, 20, 145, '잡종 1대', {size: 18, weight: 700});
          for (let i = 0; i < 8; i++) pea(API, g, 140 + i * 48, 140, 18, false);
          T(g, 280, 182, '모두 둥근 모양', {size: 17, anchor: 'middle', fill: '#2F6FD0', weight: 700});
        }
        if (st >= 2) {
          T(g, 20, 225, '잡종 2대', {size: 18, weight: 700});
          // 40개 표본: 30 둥근 + 10 주름진 (섞어서)
          const order = [0,0,1,0,0,0,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1,0,0,1,0,0,0,0,1,0,0,0,0,1,0,0,1,0];
          order.forEach((w, i) => pea(API, g, 140 + (i % 10) * 40, 220 + Math.floor(i / 10) * 38, 15, !!w));
          T(g, 280, 400, '멘델이 얻은 잡종 2대: 둥근 5474개, 주름진 1850개', {size: 17, anchor: 'middle'});
          T(g, 280, 428, '5474 ÷ 1850 ≈ 2.96 → 약 3 : 1', {size: 19, anchor: 'middle', weight: 700, fill: '#C62828'});
        }
      }
      const say = s => { O('msg').textContent = s; };
      O('p').addEventListener('click', () => { st = Math.max(st, 1); draw(); say('잡종 1대는 모두 둥글다. 주름진 형질은 사라진 걸까?'); });
      O('f2').addEventListener('click', () => { if (st < 1) return say('먼저 어버이를 교배해 잡종 1대를 얻자.'); st = 2; draw(); say('주름진 완두가 다시 나타났다! 둥근 : 주름진 ≈ 3 : 1. 잡종 1대 속에 주름진 유전 인자가 숨어 있었다.'); });
      O('rs').addEventListener('click', () => { st = 0; draw(); say('어버이를 교배해 보자.'); });
      draw(); say('어버이를 교배해 보자.');
    },

    /* 동전 던지기 */
    ms3621coin(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let c = {RR: 0, Rr: 0, rr: 0}, last = null, seed = 7;
      const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const n = c.RR + c.Rr + c.rr;
        T(g, 280, 36, `던진 횟수 ${n}번`, {size: 20, anchor: 'middle', weight: 700});
        if (last) { [[200, last[0]], [360, last[1]]].forEach(([x, a]) => { API.mk('circle', {cx: x, cy: 85, r: 30, fill: '#F7D774', stroke: '#B8860B', 'stroke-width': 3}, g); T(g, x, 94, a, {size: 26, anchor: 'middle', weight: 700}); }); T(g, 280, 94, '+', {size: 26, anchor: 'middle'}); }
        const max = Math.max(1, c.RR, c.Rr, c.rr), base = 330;
        [['RR', '#E0B400'], ['Rr', '#F2C94C'], ['rr', '#B9A58A']].forEach(([k, col], i) => {
          const x = 90 + i * 140, h = c[k] / max * 180;
          API.mk('rect', {x, y: base - h, width: 80, height: h, fill: col, rx: 4}, g);
          T(g, x + 40, base + 26, k, {size: 20, anchor: 'middle', weight: 700});
          T(g, x + 40, base - h - 8, `${c[k]}`, {size: 18, anchor: 'middle'});
        });
        API.mk('line', {x1: 60, y1: base, x2: 500, y2: base, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        if (n) { const r = v => (v / n * 4).toFixed(2); T(g, 280, 395, `RR : Rr : rr ≈ ${r(c.RR)} : ${r(c.Rr)} : ${r(c.rr)}`, {size: 18, anchor: 'middle'}); T(g, 280, 425, `둥근 : 주름진 ≈ ${((c.RR + c.Rr) / Math.max(1, c.rr)).toFixed(2)} : 1`, {size: 19, anchor: 'middle', weight: 700, fill: '#C62828'}); }
      }
      const toss = k => () => {
        for (let i = 0; i < k; i++) { const a = rnd() < .5 ? 'R' : 'r', b = rnd() < .5 ? 'R' : 'r'; last = [a, b]; const gt = a === b ? a + b : 'Rr'; c[gt]++; }
        draw(); const n = c.RR + c.Rr + c.rr;
        O('msg').textContent = n < 50 ? `${last[0]}와 ${last[1]}가 만나 ${last[0] === last[1] ? last[0] + last[1] : 'Rr'}. 아직 횟수가 적어 비율이 들쭉날쭉하다.` : '횟수가 많아질수록 RR : Rr : rr은 1 : 2 : 1, 둥근 : 주름진은 3 : 1에 가까워진다.';
      };
      [1, 10, 100, 1000].forEach(k => O('t' + k).addEventListener('click', toss(k)));
      O('rs').addEventListener('click', () => { c = {RR: 0, Rr: 0, rr: 0}; last = null; draw(); O('msg').textContent = '동전을 던져 보자.'; });
      draw(); O('msg').textContent = '동전을 던져 보자.';
    },

    /* 퍼넷 */
    ms3621punnett(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const GT = ['YY', 'Yy', 'yy']; let a = 1, b = 2;
      const norm = s => s.split('').sort((p, q) => (p === 'Y' ? 0 : 1) - (q === 'Y' ? 0 : 1)).join('');
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 34, `${GT[a]} × ${GT[b]}`, {size: 24, anchor: 'middle', weight: 700});
        const ga = GT[a].split(''), gb = GT[b].split(''), x0 = 150, y0 = 70, w = 110, h = 80;
        gb.forEach((q, j) => { API.mk('circle', {cx: x0 + 60 + j * w + w / 2 - 5, cy: y0 + 20, r: 19, fill: '#FFF8E1', stroke: '#E0B400', 'stroke-width': 2}, g); T(g, x0 + 60 + j * w + w / 2 - 5, y0 + 27, q, {size: 20, anchor: 'middle', weight: 700}); });
        const cnt = {};
        ga.forEach((p, i) => {
          API.mk('circle', {cx: x0 + 25, cy: y0 + 60 + i * h + h / 2 - 5, r: 19, fill: '#FFF8E1', stroke: '#E0B400', 'stroke-width': 2}, g); T(g, x0 + 25, y0 + 67 + i * h + h / 2 - 5, p, {size: 20, anchor: 'middle', weight: 700});
          gb.forEach((q, j) => {
            const k = norm(p + q); cnt[k] = (cnt[k] || 0) + 1;
            const x = x0 + 60 + j * w, y = y0 + 50 + i * h;
            API.mk('rect', {x, y, width: w - 10, height: h - 10, rx: 8, fill: k.includes('Y') ? '#FFF1B8' : '#E0F2E1', stroke: '#B8C2CC'}, g);
            pea(API, g, x + 30, y + 35, 15, false, k.includes('Y') ? YE : GN); T(g, x + 66, y + 42, k, {size: 19, anchor: 'middle', weight: 700});
          });
        });
        const gtxt = ['YY', 'Yy', 'yy'].filter(k => cnt[k]).map(k => `${k} ${cnt[k]}`).join(' : ');
        const gcd = (p, q) => q ? gcd(q, p % q) : p, yel0 = (cnt.YY || 0) + (cnt.Yy || 0), grn0 = cnt.yy || 0, d = gcd(yel0, grn0) || 1, yel = yel0 / d, grn = grn0 / d;
        T(g, 280, 360, `유전자형  ${gtxt}`, {size: 19, anchor: 'middle'});
        T(g, 280, 395, `표현형  노란색 : 초록색 = ${yel} : ${grn}`, {size: 20, anchor: 'middle', weight: 700, fill: '#C62828'});
        T(g, 280, 425, '(생식세포 조합 4칸 기준)', {size: 14, anchor: 'middle', fill: '#5B6B7F'});
        root.querySelectorAll('.ms3621-btns .btn').forEach(el => el.classList.toggle('on', el.dataset.o === 'a' + a || el.dataset.o === 'b' + b));
        O('msg').textContent = grn === 0 ? '자손이 모두 노란색이다.' : yel === 0 ? '자손이 모두 초록색이다.' : `노란색과 초록색이 ${yel} : ${grn}로 나온다.`;
      }
      [0, 1, 2].forEach(k => { O('a' + k).addEventListener('click', () => { a = k; draw(); }); O('b' + k).addEventListener('click', () => { b = k; draw(); }); });
      draw();
    }
  };
})();

/* 6-2-2 멘델의 유전 원리 (2) — 실험실 (덱 접두어 ms3622) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const YE = '#F2C94C', GN = '#7BC47F';
  function pea(API, g, x, y, r, ph){
    const wr = ph[0] === 'r', col = ph[1] === 'Y' ? YE : GN;
    if (!wr) return API.mk('circle', {cx: x, cy: y, r, fill: col, stroke: '#8A6D1F', 'stroke-width': 2}, g);
    const pts = []; for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, rr = r * (0.86 + 0.12 * Math.sin(i * 2.3) + 0.05 * Math.cos(i * 5.1)); pts.push(`${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`); }
    return API.mk('polygon', {points: pts.join(' '), fill: col, stroke: '#8A6D1F', 'stroke-width': 2}, g);
  }
  const mkRnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const NAME = {RY: '둥글고 노란색', Ry: '둥글고 초록색', rY: '주름지고 노란색', ry: '주름지고 초록색'};
  const PH = ['RY', 'Ry', 'rY', 'ry'];

  window.DECK_LABS = {

    /* 생식세포 만들기 */
    ms3622gam(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg), rnd = mkRnd(11);
      let c = {RY: 0, Ry: 0, rY: 0, ry: 0}, last = null;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const cx = 150, cy = 130;
        API.mk('circle', {cx, cy, r: 95, fill: '#E3F4EA', stroke: '#2E9E6A', 'stroke-width': 3}, g);
        API.mk('line', {x1: cx, y1: 42, x2: cx, y2: 218, stroke: '#9AA5B1', 'stroke-dasharray': '5 5'}, g);
        const flip = last === 1;
        const L = [['R', flip ? 'y' : 'Y'], ['r', flip ? 'Y' : 'y']];
        L.forEach((side, s) => side.forEach((a, j) => {
          const x = cx + (s ? 22 : -38), y = 70 + j * 70;
          API.mk('rect', {x, y, width: 16, height: 52, rx: 8, fill: j ? '#5B8DD6' : '#E57373'}, g);
          T(g, x + 8, y + 32, a, {size: 17, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        }));
        T(g, cx, 248, last === null ? '감수 1분열 중기' : `배열 ${flip ? '②' : '①'} → ${L[0].join('')}, ${L[1].join('')}`, {size: 18, anchor: 'middle', weight: 700});
        const n = c.RY + c.Ry + c.rY + c.ry, max = Math.max(1, ...Object.values(c)), base = 400;
        PH.forEach((k, i) => {
          const x = 300 + i * 62, h = c[k] / max * 270;
          API.mk('rect', {x, y: base - h, width: 46, height: h, rx: 4, fill: ['#E0B400', '#7BC47F', '#E8A86B', '#9AA5B1'][i]}, g);
          T(g, x + 23, base + 24, k, {size: 18, anchor: 'middle', weight: 700}); T(g, x + 23, base - h - 6, String(c[k]), {size: 16, anchor: 'middle'});
        });
        API.mk('line', {x1: 290, y1: base, x2: 545, y2: base, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        T(g, 150, 300, `생식세포 ${n}개`, {size: 20, anchor: 'middle', weight: 700});
        if (n) T(g, 150, 335, '종류별 비율 ≈', {size: 16, anchor: 'middle', fill: '#5B6B7F'}), T(g, 150, 362, PH.map(k => (c[k] / n * 4).toFixed(2)).join(' : '), {size: 18, anchor: 'middle', fill: '#C62828', weight: 700});
      }
      const div = k => () => {
        for (let i = 0; i < k; i++) { last = rnd() < .5 ? 0 : 1; if (last) { c.Ry += 2; c.rY += 2; } else { c.RY += 2; c.ry += 2; } }
        draw();
        O('msg').textContent = k === 1 ? `배열 ${last ? '②' : '①'}: 이 세포는 ${last ? 'Ry와 rY' : 'RY와 ry'} 생식세포를 2개씩 만든다. 배열은 무작위로 정해진다.` : '세포가 많아지면 두 배열이 비슷하게 일어나 RY : Ry : rY : ry가 1 : 1 : 1 : 1에 가까워진다.';
      };
      O('d1').addEventListener('click', div(1)); O('d50').addEventListener('click', div(50));
      O('rs').addEventListener('click', () => { c = {RY: 0, Ry: 0, rY: 0, ry: 0}; last = null; draw(); O('msg').textContent = '세포를 분열시켜 보자.'; });
      draw(); O('msg').textContent = '세포를 분열시켜 보자.';
    },

    /* 16칸 */
    ms3622grid(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const G4 = ['RY', 'Ry', 'rY', 'ry']; let sel = null;
      const srt = s => s.split('').sort((a, b) => (a === a.toUpperCase() ? 0 : 1) - (b === b.toUpperCase() ? 0 : 1)).join('');
      const match = ph => !sel ? false : sel.length === 2 ? ph === sel : ph.includes(sel);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const x0 = 100, y0 = 70, w = 108, h = 88; let cnt = 0;
        G4.forEach((a, i) => {
          API.mk('circle', {cx: x0 + w * i + w / 2, cy: 34, r: 20, fill: '#FFF8E1', stroke: '#E0B400', 'stroke-width': 2}, g); T(g, x0 + w * i + w / 2, 40, a, {size: 16, anchor: 'middle', weight: 700});
          API.mk('circle', {cx: 60, cy: y0 + h * i + h / 2, r: 20, fill: '#FFF8E1', stroke: '#E0B400', 'stroke-width': 2}, g); T(g, 60, y0 + h * i + h / 2 + 6, a, {size: 16, anchor: 'middle', weight: 700});
          G4.forEach((b, j) => {
            const ph = (a[0] + b[0]).includes('R') ? 'R' : 'r', ph2 = (a[1] + b[1]).includes('Y') ? 'Y' : 'y', P = ph + ph2, hit = match(P); if (hit) cnt++;
            const x = x0 + w * j, y = y0 + h * i;
            API.mk('rect', {x: x + 3, y: y + 3, width: w - 6, height: h - 6, rx: 8, fill: hit ? '#FFE08A' : '#FFFFFF', stroke: hit ? '#E07B39' : '#C8D0DA', 'stroke-width': hit ? 3 : 1.5}, g);
            pea(API, g, x + w / 2, y + 32, 16, P);
            T(g, x + w / 2, y + 72, srt(a[0] + b[0]) + srt(a[1] + b[1]), {size: 16, anchor: 'middle'});
          });
        });
        return cnt;
      }
      const lab = {RY: '둥글고 노란색', Ry: '둥글고 초록색', rY: '주름지고 노란색', ry: '주름지고 초록색', R: '둥근 모양', Y: '노란색'};
      ['RY', 'Ry', 'rY', 'ry', 'R', 'Y'].forEach(k => O(k).addEventListener('click', () => {
        sel = k; const n = draw();
        root.querySelectorAll('.ms3622-btns .btn').forEach(b => b.classList.toggle('on', b.dataset.o === k));
        O('msg').textContent = `${lab[k]}: 16칸 중 ${n}칸` + (k.length === 1 ? ` → ${n} : ${16 - n} = 3 : 1. 한 형질만 보면 분리의 법칙대로 3 : 1이다.` : `. 네 표현형은 9 : 3 : 3 : 1이다.`);
      }));
      draw(); O('msg').textContent = '표현형을 골라 보자.';
    },

    /* 자손 기르기 */
    ms3622sim(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg), rnd = mkRnd(5);
      let mode = 'self', n = 160, c = null;
      const gam = () => (rnd() < .5 ? 'R' : 'r') + (rnd() < .5 ? 'Y' : 'y');
      function grow(){
        c = {RY: 0, Ry: 0, rY: 0, ry: 0};
        for (let i = 0; i < n; i++) { const a = gam(), b = mode === 'self' ? gam() : 'ry'; const P = ((a[0] + b[0]).includes('R') ? 'R' : 'r') + ((a[1] + b[1]).includes('Y') ? 'Y' : 'y'); c[P]++; }
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 36, `${mode === 'self' ? 'RrYy 자가수분' : 'RrYy × rryy'} · 자손 ${n}개`, {size: 20, anchor: 'middle', weight: 700});
        const max = Math.max(1, ...Object.values(c)), base = 330, mn = Math.min(...Object.values(c).filter(v => v > 0));
        PH.forEach((k, i) => {
          const x = 50 + i * 125, h = c[k] / max * 220;
          API.mk('rect', {x, y: base - h, width: 80, height: h, rx: 4, fill: ['#E0B400', '#7BC47F', '#E8A86B', '#9AA5B1'][i]}, g);
          T(g, x + 40, base - h - 8, String(c[k]), {size: 18, anchor: 'middle', weight: 700});
          pea(API, g, x + 40, base + 28, 14, k); T(g, x + 40, base + 62, NAME[k], {size: 15, anchor: 'middle'});
        });
        const tot = PH.reduce((s, k) => s + c[k], 0), unit = c.ry || 1;
        T(g, 280, 425, `비율 ≈ ${PH.map(k => (c[k] / unit).toFixed(1)).join(' : ')}  (주름지고 초록색 = 1)`, {size: 17, anchor: 'middle', fill: '#C62828', weight: 700});
        root.querySelectorAll('.ms3622-btns .btn').forEach(b => b.classList.toggle('on', b.dataset.o === mode || b.dataset.o === 'n' + n));
        O('msg').textContent = (mode === 'self' ? '예상 비율은 9 : 3 : 3 : 1이다.' : '예상 비율은 1 : 1 : 1 : 1이다.') + (n < 100 ? ' 자손 수가 적으면 예상과 차이가 크다.' : ' 자손이 많을수록 예상 비율에 가까워진다.');
      }
      const run = () => { grow(); draw(); };
      O('self').addEventListener('click', () => { mode = 'self'; run(); }); O('test').addEventListener('click', () => { mode = 'test'; run(); });
      [16, 160, 1600].forEach(k => O('n' + k).addEventListener('click', () => { n = k; run(); }));
      run();
    }
  };
})();

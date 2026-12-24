/* 6-2-4 유전 현상 모의 활동 하기 — 실험실 (덱 접두어 ms3624) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const mkRnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const ph = (a, b) => [a.includes('A') ? '미맹 아님' : '미맹', b.includes('B') ? '젖은 귀지' : '마른 귀지'];
  const sortG = (x, y) => [x, y].sort((p, q) => (p === p.toLowerCase()) - (q === q.toLowerCase())).join('');

  window.DECK_LABS = {

    ms3624spin(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let rnd = mkRnd(20241), kids = [], last = null;
      const WH = [['어머니 미맹', 'A', 'a', 70, 110], ['어머니 귀지', 'B', 'b', 200, 110], ['아버지 미맹', 'A', 'a', 360, 110], ['아버지 귀지', 'b', 'b', 490, 110]];
      function wheel(x, y, l, r, pick, label){
        API.mk('path', {d: `M${x} ${y - 50} A50 50 0 0 0 ${x} ${y + 50} Z`, fill: pick === 0 ? '#E57373' : '#F3C7C7', stroke: '#FFFFFF', 'stroke-width': 3}, g);
        API.mk('path', {d: `M${x} ${y + 50} A50 50 0 0 0 ${x} ${y - 50} Z`, fill: pick === 1 ? '#5B8DD6' : '#C9D8F0', stroke: '#FFFFFF', 'stroke-width': 3}, g);
        T(g, x - 25, y + 8, l, {size: 24, anchor: 'middle', weight: 700, fill: '#FFFFFF'}); T(g, x + 25, y + 8, r, {size: 24, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        T(g, x, y - 62, label, {size: 16, anchor: 'middle'});
        if (pick != null) { const px = x + (pick === 0 ? -25 : 25); API.mk('circle', {cx: px, cy: y, r: 19, fill: 'none', stroke: '#1F2A37', 'stroke-width': 3}, g); T(g, x, y + 78, `→ ${pick === 0 ? l : r}`, {size: 18, anchor: 'middle', weight: 700, fill: '#C62828'}); }
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        WH.forEach((w, i) => wheel(w[3], w[4], w[1], w[2], last ? last[i] : null, w[0]));
        API.mk('line', {x1: 280, y1: 40, x2: 280, y2: 200, stroke: '#B8C2CC', 'stroke-dasharray': '6 5'}, g);
        T(g, 20, 222, '태어난 동생', {size: 18, weight: 700});
        T(g, 20, 248, '번호', {size: 16, fill: '#5B6B7F'}); T(g, 90, 248, '유전자형', {size: 16, fill: '#5B6B7F'}); T(g, 230, 248, '표현형', {size: 16, fill: '#5B6B7F'});
        kids.slice(-6).forEach((k, i) => {
          const y = 278 + i * 26, n = kids.length - Math.min(6, kids.length) + i + 1;
          T(g, 20, y, `${n}`, {size: 17}); T(g, 90, y, `${k[0]} ${k[1]}`, {size: 17, weight: 700}); T(g, 230, y, ph(k[0], k[1]).join(', '), {size: 17});
        });
      }
      O('spin').addEventListener('click', () => {
        last = WH.map(() => rnd() < 0.5 ? 0 : 1);
        const gm = WH.map((w, i) => w[1 + last[i]]);
        const a = sortG(gm[0], gm[2]), b = sortG(gm[1], gm[3]); kids.push([a, b]); draw();
        const same = kids.length > 1 && ph(...kids[kids.length - 2]).join() === ph(a, b).join();
        O('msg').textContent = `어머니 생식세포 ${gm[0]}${gm[1]}, 아버지 생식세포 ${gm[2]}${gm[3]} → 동생 ${a} ${b} (${ph(a, b).join(', ')})` + (kids.length > 1 ? (same ? ' · 바로 앞 동생과 표현형이 같다.' : ' · 바로 앞 동생과 표현형이 다르다.') : '');
      });
      O('reset').addEventListener('click', () => { rnd = mkRnd(20241); kids = []; last = null; draw(); O('msg').textContent = '돌림판을 돌려 보자.'; });
      draw(); O('msg').textContent = '돌림판을 돌려 보자.';
    },

    ms3624many(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const K = ['미맹 아님 · 젖은', '미맹 아님 · 마른', '미맹 · 젖은', '미맹 · 마른'], TH = [3, 3, 1, 1];
      let rnd = mkRnd(7331), cnt = [0, 0, 0, 0];
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const N = cnt.reduce((s, v) => s + v, 0);
        T(g, 280, 34, `태어난 자녀 ${N}명`, {size: 20, anchor: 'middle', weight: 700});
        const x0 = 70, base = 340, H = 250;
        API.mk('line', {x1: 50, y1: base, x2: 540, y2: base, stroke: '#1F2A37', 'stroke-width': 2}, g);
        K.forEach((k, i) => {
          const x = x0 + i * 120, th = TH[i] / 8, re = N ? cnt[i] / N : 0;
          API.mk('rect', {x, y: base - th * H / 0.5, width: 40, height: th * H / 0.5, fill: '#D8DEE6'}, g);
          API.mk('rect', {x: x + 44, y: base - re * H / 0.5, width: 40, height: re * H / 0.5, fill: '#5B8DD6'}, g);
          T(g, x + 42, base + 26, k.split(' · ')[0], {size: 16, anchor: 'middle'}); T(g, x + 42, base + 48, k.split(' · ')[1] + ' 귀지', {size: 16, anchor: 'middle'});
          T(g, x + 64, base - re * H / 0.5 - 8, N ? `${cnt[i]}` : '', {size: 16, anchor: 'middle', weight: 700, fill: '#2F5FA8'});
        });
        API.mk('rect', {x: 330, y: 56, width: 18, height: 18, fill: '#D8DEE6'}, g); T(g, 354, 71, '이론 비율', {size: 16});
        API.mk('rect', {x: 440, y: 56, width: 18, height: 18, fill: '#5B8DD6'}, g); T(g, 464, 71, '모의 결과', {size: 16});
        T(g, 280, 425, '이론 비율 3 : 3 : 1 : 1', {size: 18, anchor: 'middle', weight: 700, fill: '#C62828'});
      }
      function run(n){
        for (let i = 0; i < n; i++) {
          const A = rnd() < 0.5 || rnd() < 0.5; // 어머니 A 또는 아버지 A가 하나라도 있으면 미맹 아님
          const B = rnd() < 0.5;                // 어머니 B(아버지는 b만)
          cnt[(A ? 0 : 2) + (B ? 0 : 1)]++;
        }
        draw();
        const N = cnt.reduce((s, v) => s + v, 0), e = cnt.map(v => (v / N * 8).toFixed(1));
        O('msg').textContent = `지금까지 ${N}명: ${cnt.join(' : ')} (약 ${e.join(' : ')}). ` + (N >= 500 ? '자녀 수가 많을수록 3 : 3 : 1 : 1에 가까워진다.' : '자녀 수가 적으면 이론 비율과 차이가 클 수 있다.');
      }
      [10, 100, 1000].forEach(n => O('n' + n).addEventListener('click', () => run(n)));
      O('reset').addEventListener('click', () => { rnd = mkRnd(7331); cnt = [0, 0, 0, 0]; draw(); O('msg').textContent = '자녀 수를 골라 보자.'; });
      draw(); O('msg').textContent = '자녀 수를 골라 보자.';
    }
  };
})();

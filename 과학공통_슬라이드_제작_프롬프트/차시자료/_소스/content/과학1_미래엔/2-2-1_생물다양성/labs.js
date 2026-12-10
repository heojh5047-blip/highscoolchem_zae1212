/* 2-2-1 생물다양성 — 실험실 (덱 접두어 ms1221) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 지도서 139쪽 참고 자료(감자마름병과 감자 품종)를 바탕으로 한 수업용 모형. 품종 A만 병에 약하다고 정했다. */
    ms1221potato(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const VC = ['#C9A227', '#B0306A', '#6D4C41', '#7A5AB8'], VN = ['A', 'B', 'C', 'D'];
      let v = 1, ill = false;
      const g = API.mk('g', {}, svg);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 360, rx: 12, fill: '#8D6E63'}, g);
        let alive = 0;
        for (let i = 0; i < 36; i++) {
          const r = Math.floor(i / 6), c = i % 6, x = 50 + c * 92, y = 34 + r * 58, k = (r + c) % v, dead = ill && k === 0;
          if (!dead) alive++;
          API.mk('path', {d: `M${x} ${y + 10} Q${x - 22} ${y - 18} ${x} ${y - 22} Q${x + 22} ${y - 18} ${x} ${y + 10} Z`, fill: dead ? '#A1887F' : '#3FA34D', stroke: dead ? '#5D4037' : '#1B5E20', 'stroke-width': 2}, g);
          API.mk('ellipse', {cx: x, cy: y + 18, rx: 14, ry: 9, fill: dead ? '#5D4037' : VC[k]}, g);
          if (dead) API.mk('path', {d: `M${x - 12} ${y - 14} L${x + 12} ${y + 8} M${x + 12} ${y - 14} L${x - 12} ${y + 8}`, stroke: '#3E2723', 'stroke-width': 3}, g);
        }
        for (let k = 0; k < v; k++) { API.mk('ellipse', {cx: 20 + k * 120, cy: 386, rx: 12, ry: 8, fill: VC[k]}, g); T(g, 38 + k * 120, 392, `품종 ${VN[k]}${k === 0 ? '(병에 약함)' : ''}`, {size: 16}); }
        T(g, 10, 426, `살아 있는 감자 ${alive}/36`, {size: 19, weight: 700, fill: alive === 0 ? '#C2416B' : '#2E7D32'});
        ['v1', 'v2', 'v4'].forEach(id => O(id).classList.toggle('on', id === 'v' + v));
        O('ill').classList.toggle('on', ill);
        O('msg').textContent = !ill ? `품종 ${v}가지를 고루 심었다. 병이 돌면 어떻게 될까?`
          : v === 1 ? '모든 감자가 같은 품종이라 병에 모두 약하다. 밭 전체가 죽었다!'
          : `병에 약한 품종 A만 죽고 ${alive}포기가 살아남았다. 같은 종류 안의 특징(변이)이 다양할수록 환경 변화에도 살아남는 생물이 있다.`;
      }
      [1, 2, 4].forEach(n => O('v' + n).addEventListener('click', () => { v = n; ill = false; draw(); }));
      O('ill').addEventListener('click', () => { ill = true; draw(); });
      O('reset').addEventListener('click', () => { ill = false; draw(); });
      draw();
    },

    /* 해 보기(53쪽) 섬 가·나의 새 무리. 살아남는 비율(1.3, 1.0, 0.6)은 정성적 수업용 값이다. */
    ms1221beak(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const B = ['크고 두꺼운 부리', '중간 부리', '길고 단단한 부리'], BC = ['#C26A00', '#9AA6B2', '#1F6FD1'];
      const F = {a: [1.3, 1.0, 0.6], b: [0.6, 1.0, 1.3]};
      let isl = 'a', n = [30, 30, 30], gen = 0;
      const g = API.mk('g', {}, svg);
      function bird(x, y, k){
        API.mk('circle', {cx: x, cy: y, r: 22, fill: '#5B6B7F'}, g);
        API.mk('circle', {cx: x + 6, cy: y - 6, r: 3, fill: '#FFFFFF'}, g);
        const d = [`M${x + 18} ${y - 10} L${x + 40} ${y} L${x + 18} ${y + 12} Z`, `M${x + 20} ${y - 5} L${x + 40} ${y} L${x + 20} ${y + 6} Z`, `M${x + 20} ${y - 3} L${x + 58} ${y} L${x + 20} ${y + 3} Z`][k];
        API.mk('path', {d, fill: '#E8833A'}, g);
      }
      function draw(){
        g.innerHTML = '';
        T(g, 10, 28, `섬 ${isl === 'a' ? '가: 크고 단단한 씨앗이 많다' : '나: 나무 속에 작은 곤충이 많다'}`, {size: 19, weight: 700});
        T(g, 550, 28, `${gen}세대`, {size: 19, anchor: 'end', weight: 700, fill: '#2E7D32'});
        const tot = n.reduce((a, b) => a + b, 0);
        n.forEach((c, k) => {
          const y = 60 + k * 110, w = 300 * c / tot;
          bird(50, y + 34, k);
          T(g, 120, y + 16, B[k], {size: 18, weight: 700, fill: BC[k]});
          API.mk('rect', {x: 120, y: y + 28, width: 300, height: 34, rx: 6, fill: '#EEF1F4'}, g);
          API.mk('rect', {x: 120, y: y + 28, width: Math.max(w, 2), height: 34, rx: 6, fill: BC[k]}, g);
          T(g, 430, y + 52, `${Math.round(100 * c / tot)} %`, {size: 18, weight: 700});
        });
        O('ia').classList.toggle('on', isl === 'a'); O('ib').classList.toggle('on', isl === 'b');
        const best = isl === 'a' ? 0 : 2, share = n[best] / tot;
        O('msg').textContent = gen === 0 ? '처음 무리에는 세 가지 부리(변이)가 고르게 섞여 있다. 세대를 지나 보자.'
          : share > 0.85 ? `${gen}세대 뒤 대부분이 ${B[best]}를 가졌다. 환경에 알맞은 변이를 가진 새가 더 많이 살아남아 자손을 남겼다.`
          : `${B[best]}를 가진 새가 먹이를 먹기 쉬워 더 많이 살아남는다. 비율이 점점 늘어난다.`;
      }
      function step(){ const f = F[isl]; n = n.map((c, k) => c * f[k]); const t = n.reduce((a, b) => a + b, 0); n = n.map(c => c * 90 / t); gen++; }
      const reset = () => { n = [30, 30, 30]; gen = 0; draw(); };
      O('ia').addEventListener('click', () => { isl = 'a'; reset(); });
      O('ib').addEventListener('click', () => { isl = 'b'; reset(); });
      O('gen').addEventListener('click', () => { step(); draw(); });
      O('run').addEventListener('click', () => { for (let i = 0; i < 10; i++) step(); draw(); });
      O('reset').addEventListener('click', reset);
      draw();
    }
  };
})();

/* 2-1-4 광물과 암석의 활용 — 실험실 (덱 접두어 ms2214) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 73쪽 그림 Ⅱ-16 광물과 암석의 활용 */
    ms2214use(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const SRC = {iron: '자철석·적철석', cu: '황동석', qz: '석영', au: '금', gr: '화강암', mb: '대리암', gn: '편마암'};
      const ITEMS = [
        {n: '전선', a: 'cu', why: '황동석에서 얻은 구리는 전기가 잘 통한다.'},
        {n: '철근·건축 재료', a: 'iron', why: '자철석·적철석에서 얻은 철은 단단하고 튼튼하다.'},
        {n: '태양 전지판', a: 'qz', why: '석영은 전자 기기 부품과 태양 전지판의 재료가 된다.'},
        {n: '반지', a: 'au', why: '금은 장신구를 만드는 재료가 된다.'},
        {n: '건물 외벽', a: 'gr', why: '화강암은 단단하여 건축물에 쓰인다.'},
        {n: '조각상', a: 'mb', why: '대리암은 조각상을 만드는 재료가 된다.'},
        {n: '정원석', a: 'gn', why: '편마암은 정원을 꾸미는 정원석에 쓰인다.'}];
      let i = 0, ok = {}, tries = 0;
      const say = s => { O('msg').textContent = s; };
      function pic(n, cx, cy){
        const P = (d, o) => API.mk('path', Object.assign({d}, o), g), Rc = (x, y, w, h, o) => API.mk('rect', Object.assign({x, y, width: w, height: h}, o), g);
        if (n === 0) { P(`M${cx - 150} ${cy + 20} q75 -90 150 -20 t150 -20`, {fill: 'none', stroke: '#C8743A', 'stroke-width': 14, 'stroke-linecap': 'round'}); P(`M${cx - 150} ${cy + 50} q75 -90 150 -20 t150 -20`, {fill: 'none', stroke: '#5B6B8E', 'stroke-width': 8, 'stroke-linecap': 'round'}); }
        if (n === 1) for (let k = 0; k < 5; k++) Rc(cx - 140, cy - 70 + k * 30, 280, 12, {rx: 6, fill: '#7D8794'});
        if (n === 2) { Rc(cx - 120, cy - 70, 240, 140, {fill: '#2D4C7A', stroke: '#5B6B8E', 'stroke-width': 4}); for (let k = 1; k < 4; k++) P(`M${cx - 120 + k * 60} ${cy - 70} v140`, {stroke: '#9DB8DE', 'stroke-width': 2}); P(`M${cx - 120} ${cy} h240`, {stroke: '#9DB8DE', 'stroke-width': 2}); }
        if (n === 3) { API.mk('circle', {cx, cy, r: 60, fill: 'none', stroke: '#E9B949', 'stroke-width': 18}, g); API.mk('circle', {cx, cy: cy - 66, r: 14, fill: '#9DD5F0', stroke: '#5B6B8E', 'stroke-width': 2}, g); }
        if (n === 4) { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) Rc(cx - 140 + c * 70 + (r % 2) * 35 - 17, cy - 75 + r * 38, 68, 36, {fill: '#D9D4CE', stroke: '#5B6B8E', 'stroke-width': 2}); }
        if (n === 5) { API.mk('circle', {cx, cy: cy - 50, r: 30, fill: '#F2F0EC', stroke: '#9AA6B2', 'stroke-width': 3}, g); P(`M${cx - 40} ${cy + 80} L${cx - 30} ${cy - 18} L${cx + 30} ${cy - 18} L${cx + 40} ${cy + 80} Z`, {fill: '#F2F0EC', stroke: '#9AA6B2', 'stroke-width': 3}); }
        if (n === 6) { const dome = `M${cx - 130} ${cy + 60} q20 -110 130 -110 q110 0 130 110 Z`; P(dome, {fill: '#6A6A6A', stroke: '#5B6B8E', 'stroke-width': 3});
          const cp = API.mk('clipPath', {id: 'ms2214d'}, g); API.mk('path', {d: dome}, cp); const sg = API.mk('g', {'clip-path': 'url(#ms2214d)'}, g);
          for (let k = 0; k < 4; k++) API.mk('path', {d: `M${cx - 110 + k * 8} ${cy + 40 - k * 22} q55 -20 110 0 t110 0`, fill: 'none', stroke: '#E6E0D8', 'stroke-width': 6}, sg); }
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 40, `${i + 1} / ${ITEMS.length} · ${ITEMS[i].n}`, {size: 22, anchor: 'middle', weight: 700});
        pic(i, 280, 160);
        if (ok[i]) { API.mk('rect', {x: 150, y: 262, width: 260, height: 48, rx: 24, fill: '#E8F5EE', stroke: '#2E9E6A', 'stroke-width': 2}, g); T(g, 280, 294, `재료: ${SRC[ITEMS[i].a]}`, {size: 20, anchor: 'middle', weight: 700, fill: '#2E7D32'}); }
        else T(g, 280, 294, '재료는 무엇일까?', {size: 20, anchor: 'middle', fill: '#5B6B8E'});
        ITEMS.forEach((it, k) => { const x = 40 + k * 80; API.mk('circle', {cx: x, cy: 360, r: 22, fill: ok[k] ? '#2E9E6A' : k === i ? '#FFFFFF' : '#E3E8EE', stroke: k === i ? '#2E9E6A' : 'none', 'stroke-width': 3}, g); T(g, x, 367, String(k + 1), {size: 18, anchor: 'middle', weight: 700, fill: ok[k] ? '#FFFFFF' : API.COL.ink}); });
        T(g, 280, 420, `맞힌 개수 ${Object.keys(ok).length} / ${ITEMS.length}`, {size: 18, anchor: 'middle', weight: 700, fill: '#5B6B8E'});
      }
      Object.keys(SRC).forEach(k => O(k).addEventListener('click', () => {
        if (ok[i]) { say('이미 맞혔다. 다음 물건을 보자.'); return; }
        tries++;
        if (k === ITEMS[i].a) { ok[i] = 1; draw(); say(`정답! ${ITEMS[i].why}${Object.keys(ok).length === ITEMS.length ? ' 모두 맞혔다!' : ''}`); }
        else say(`${SRC[k]}: 다른 곳에 주로 쓰인다. 물건의 성질을 생각해 보자.`);
      }));
      O('nx').addEventListener('click', () => { i = (i + 1) % ITEMS.length; draw(); say(`${ITEMS[i].n}의 재료를 골라 보자.`); });
      O('reset').addEventListener('click', () => { i = 0; ok = {}; tries = 0; draw(); say(`${ITEMS[0].n}의 재료를 골라 보자.`); });
      draw(); say(`${ITEMS[0].n}의 재료를 골라 보자.`);
    },

    /* 어림 모형(제작자 설정): 매장량 100, 첫해 사용량 2, 해마다 사용량 4 % 증가, 재활용한 만큼 새로 캐는 양이 준다. */
    ms2214reserve(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const COL = {0: '#C62828', 30: '#E9A23B', 60: '#2E9E6A'}, X0 = 70, Y0 = 370, W = 450, H = 300, YR = 80;
      const sim = r => { let R = 100, u = 2; const pts = [[0, 100]]; let end = null;
        for (let t = 1; t <= YR; t++) { R -= u * (1 - r / 100); u *= 1.04; if (R <= 0 && end === null) { end = t; R = 0; } pts.push([t, Math.max(R, 0)]); if (R <= 0) break; } return {pts, end}; };
      let rate = null, runs = {}, timer = null;
      const say = s => { O('msg').textContent = s; };
      const sx = t => X0 + t / YR * W, sy = v => Y0 - v / 100 * H;
      function draw(anim){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        for (let v = 0; v <= 100; v += 25) { API.mk('line', {x1: X0, y1: sy(v), x2: X0 + W, y2: sy(v), stroke: '#E3E8EE'}, g); T(g, X0 - 10, sy(v) + 6, String(v), {size: 16, anchor: 'end'}); }
        for (let t = 0; t <= YR; t += 20) T(g, sx(t), Y0 + 26, String(t), {size: 16, anchor: 'middle'});
        API.mk('line', {x1: X0, y1: Y0, x2: X0 + W, y2: Y0, stroke: '#3B4A5E', 'stroke-width': 2}, g); API.mk('line', {x1: X0, y1: Y0, x2: X0, y2: sy(100), stroke: '#3B4A5E', 'stroke-width': 2}, g);
        T(g, X0 + W, Y0 + 54, '시간(년)', {size: 16, anchor: 'end'}); T(g, X0 - 50, 46, '남은 매장량', {size: 16});
        Object.entries(runs).forEach(([r, n]) => { const s = sim(+r), pts = s.pts.slice(0, n);
          if (pts.length > 1) API.mk('polyline', {points: pts.map(([t, v]) => `${sx(t)},${sy(v)}`).join(' '), fill: 'none', stroke: COL[r], 'stroke-width': +r === rate ? 5 : 3}, g);
          if (n >= s.pts.length) { const k = [0, 30, 60].indexOf(+r); API.mk('line', {x1: 360, y1: 74 + k * 30, x2: 390, y2: 74 + k * 30, stroke: COL[r], 'stroke-width': 5}, g);
            T(g, 400, 80 + k * 30, `재활용 ${r} %: ${s.end ? s.end + '년' : '남음'}`, {size: 17, weight: 700, fill: COL[r]}); } });
      }
      [0, 30, 60].forEach(r => O('r' + r).addEventListener('click', () => { if (timer) return; rate = r; [0, 30, 60].forEach(q => O('r' + q).classList.toggle('on', q === r)); say(`재활용 ${r} %를 골랐다. 시간을 흐르게 해 보자.`); }));
      O('run').addEventListener('click', () => {
        if (rate === null) { say('재활용 비율을 먼저 고르자.'); return; }
        if (timer) return; const s = sim(rate); runs[rate] = 1;
        timer = setInterval(() => { runs[rate]++; draw(); if (runs[rate] >= s.pts.length) { clearInterval(timer); timer = null;
          say(s.end ? `재활용 ${rate} %: 약 ${s.end}년 뒤 매장량이 바닥난다.${rate < 60 ? ' 재활용을 늘리면?' : ''}` : `재활용 ${rate} %: ${YR}년 동안 매장량이 남아 있다.`); } }, 30);
      });
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } runs = {}; rate = null; [0, 30, 60].forEach(q => O('r' + q).classList.remove('on')); draw(); say('재활용 비율을 고르고 시간을 흐르게 해 보자.'); });
      draw(); say('재활용 비율을 고르고 시간을 흐르게 해 보자.');
    }
  };
})();

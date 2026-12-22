/* 4-3-2 역학적 에너지 보존 — 실험실 (덱 접두어 ms3432) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const line = (API, g, x1, y1, x2, y2, col, w, dash) => API.mk('line', Object.assign({x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, dash ? {'stroke-dasharray': dash} : {}), g);
  const EPC = '#2F6FD0', EKC = '#2E9E6A';

  window.DECK_LABS = {
    /* 쇠구슬 떨어뜨리기 */
    ms3432tube(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const MS = [10, 5, 20];                      // g
      const NA = [0.01, 0.01, -0.02, 0.0, 0.02], NB = [-0.01, 0.02, 0.0, -0.02, 0.01];   // 정해진 측정 오차
      let mi = 0, ta = [], tb = [];
      const say = s => { O('msg').textContent = s; };
      const VA = Math.sqrt(2 * 9.8 * 0.5), VB = Math.sqrt(2 * 9.8 * 1);
      const avg = a => a.reduce((s, v) => s + v, 0) / a.length;
      const f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const Y = cm => 380 - cm * 3.2;
        API.mk('rect', {x: 50, y: Y(100) - 10, width: 26, height: 330, rx: 4, fill: '#EAF4FF', stroke: '#7FA7D6', 'stroke-width': 2}, g);
        [['O', 100], ['A', 50], ['B', 0]].forEach(([n, cm]) => { T(g, 92, Y(cm) + 6, `${n} ${cm} cm`, {size: 15}); if (cm < 100) API.mk('rect', {x: 40, y: Y(cm) - 6, width: 46, height: 12, rx: 3, fill: '#2E9E6A'}, g); });
        API.mk('circle', {cx: 63, cy: ta.length && ta.length === tb.length ? Y(0) + 14 : Y(100), r: 7, fill: '#7A7A7A'}, g);
        const m = MS[mi] / 1000, x0 = 170;
        T(g, x0, 34, `쇠구슬 ${MS[mi]} g = ${m} kg`, {size: 17, weight: 700});
        T(g, x0, 64, '회', {size: 15, weight: 700}); T(g, x0 + 60, 64, 'A 속력', {size: 15, weight: 700}); T(g, x0 + 150, 64, 'B 속력', {size: 15, weight: 700});
        for (let i = 0; i < 5; i++) { T(g, x0, 90 + i * 24, (i + 1) + '회', {size: 15}); if (ta[i] !== undefined) { T(g, x0 + 60, 90 + i * 24, f2(ta[i]), {size: 15}); T(g, x0 + 150, 90 + i * 24, f2(tb[i]), {size: 15}); } }
        if (ta.length === 5) {
          const va = avg(ta), vb = avg(tb);
          T(g, x0, 210, '평균', {size: 15, weight: 700}); T(g, x0 + 60, 210, f2(va), {size: 15, weight: 700}); T(g, x0 + 150, 210, f2(vb), {size: 15, weight: 700});
          const rows = [['O', 1, 0], ['A', 0.5, va], ['B', 0, vb]];
          T(g, x0, 250, '지점', {size: 15, weight: 700}); T(g, x0 + 60, 250, '위치E', {size: 15, weight: 700, fill: EPC}); T(g, x0 + 150, 250, '운동E', {size: 15, weight: 700, fill: EKC}); T(g, x0 + 240, 250, '역학적E (J)', {size: 15, weight: 700});
          rows.forEach(([n, h, v], i) => { const ep = 9.8 * m * h, ek = 0.5 * m * v * v, y = 278 + i * 28;
            T(g, x0, y, n, {size: 15}); T(g, x0 + 60, y, f3(ep), {size: 15, fill: EPC}); T(g, x0 + 150, y, f3(ek), {size: 15, fill: EKC}); T(g, x0 + 240, y, f3(ep + ek), {size: 15, weight: 700}); });
        }
      }
      O('drop').addEventListener('click', () => {
        if (ta.length >= 5) { say('5회 측정을 마쳤다. 초기화하거나 구슬을 바꿔 보자.'); return; }
        const i = ta.length; ta.push(VA + NA[i]); tb.push(VB + NB[i]); draw();
        if (ta.length < 5) say(`${i + 1}회: A ${f2(ta[i])} m/s, B ${f2(tb[i])} m/s. 5회까지 반복하자.`);
        else say('평균 속력으로 에너지를 구했다. 세 지점의 역학적 에너지가 거의 같다 → 역학적 에너지 보존.');
      });
      O('reset').addEventListener('click', () => { ta = []; tb = []; draw(); say('O 지점에 구슬을 올려 두었다.'); });
      O('mass').addEventListener('click', () => { mi = (mi + 1) % MS.length; ta = []; tb = []; draw(); say(`${MS[mi]} g 구슬로 바꾸었다. 속력은 질량과 관계없이 같을까?`); });
      draw(); say('떨어뜨리기를 눌러 1회 측정해 보자.');
    },

    /* 단진자 */
    ms3432pend(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const HS = [0.2, 0.45, 0.8], Lm = 1.6, PX = 110;  // 실 길이 1.6 m, 1 m = 130 px
      const SEQ = [-1, -0.6, 0, 0.6, 1, 0.6, 0, -0.6];  // 최대 각에 대한 비율
      let hi = 1, k = 0;
      const say = s => { O('msg').textContent = s; };
      function state(){
        const h0 = HS[hi], th0 = Math.acos(1 - h0 / Lm), th = th0 * SEQ[k], h = Lm * (1 - Math.cos(th));
        return {h0, th, h, ep: 9.8 * h, ek: 9.8 * (h0 - h)};
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const s = state(), px = 200, py = 40;
        line(API, g, 100, py, 260, py, '#5B6B7F', 4);
        const bx = px + Math.sin(s.th) * Lm * PX, by = py + Math.cos(s.th) * Lm * PX;
        const low = py + Lm * PX;
        line(API, g, 40, low + 16, 330, low + 16, '#9AA5B1', 1.5, '5 4'); T(g, 40, low + 38, '기준면(최저점)', {size: 14, fill: '#5B6B7F'});
        line(API, g, 40, low + 16 - s.h0 * PX, 330, low + 16 - s.h0 * PX, '#C62828', 1.5, '4 4'); T(g, 330, low + 36 - s.h0 * PX, `처음 높이 ${s.h0} m`, {size: 14, fill: '#C62828', anchor: 'end'});
        line(API, g, px, py, bx, by, API.COL.ink, 2);
        API.mk('circle', {cx: bx, cy: by, r: 16, fill: '#E0663D', stroke: '#2E2E2E', 'stroke-width': 1.5}, g);
        // 막대
        const x0 = 370, yb = 330, mx = 9.8 * 0.8, H = 230, bh = e => e / mx * H;
        line(API, g, x0 - 6, yb, x0 + 180, yb, API.COL.ink, 2);
        [[s.ep, EPC, '위치'], [s.ek, EKC, '운동'], [s.ep + s.ek, '#5B4FB5', '역학적']].forEach(([e, c, n], i) => {
          API.mk('rect', {x: x0 + i * 60, y: yb - bh(e), width: 44, height: bh(e), fill: c}, g);
          T(g, x0 + 22 + i * 60, yb + 22, n, {size: 15, anchor: 'middle', fill: c, weight: 700});
          T(g, x0 + 22 + i * 60, yb - bh(e) - 6, e.toFixed(1), {size: 14, anchor: 'middle'});
        });
        T(g, x0, 384, '(J, 추 1 kg)', {size: 14, fill: '#5B6B7F'});
        T(g, x0, 410, `속력 ${Math.sqrt(2 * s.ek).toFixed(2)} m/s`, {size: 16, weight: 700});
      }
      O('step').addEventListener('click', () => {
        k = (k + 1) % SEQ.length; draw(); const r = Math.abs(SEQ[k]);
        if (r === 1) say('최고점: 순간 멈춤 → 운동 에너지 0, 위치 에너지 최대. 처음과 같은 높이까지 올라간다.');
        else if (r === 0) say('최저점: 위치 에너지 0, 운동 에너지와 속력 최대. 역학적 에너지는 그대로이다.');
        else say('중간 지점: 위치 에너지와 운동 에너지의 합(역학적 에너지)은 처음과 같다.');
      });
      O('h').addEventListener('click', () => { hi = (hi + 1) % HS.length; k = 0; draw(); const h0 = HS[hi]; say(`처음 높이 ${h0} m. 최저점에서의 속력을 예측해 보자: ½ × 1 × v² = 9.8 × 1 × ${h0}`); });
      draw(); say('처음 높이에서 추를 가만히 놓았다. 추 움직이기를 눌러 보자.');
    }
  };
})();

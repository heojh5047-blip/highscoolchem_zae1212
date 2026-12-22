/* 4-2-2 일과 에너지의 관계 — 실험실 (덱 접두어 ms3422) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const line = (API, g, x1, y1, x2, y2, col, w, dash) => API.mk('line', Object.assign({x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, dash ? {'stroke-dasharray': dash} : {}), g);
  const r3 = v => (Math.round(v * 1000) / 1000).toString();

  window.DECK_LABS = {
    /* 가상 힘 측정기로 추 들어 올리기 */
    ms3422lift(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const W = [1.11, 2.0, 4.9];          // 추의 무게(N)
      let k = 0, h = 0;                     // h: cm
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const Y = cm => 380 - cm * 7;       // 추 바닥면 위치
        API.mk('rect', {x: 40, y: 380, width: 220, height: 14, fill: '#9AA5B1'}, g);
        API.mk('rect', {x: 200, y: Y(30) - 10, width: 26, height: Y(0) - Y(30) + 10, rx: 3, fill: '#F6E7B6', stroke: '#B08A2E', 'stroke-width': 2}, g);
        for (let cm = 0; cm <= 30; cm += 5) { line(API, g, 200, Y(cm), cm % 10 ? 210 : 216, Y(cm), '#6E4E22', 1.5); if (cm % 10 === 0 && cm) T(g, 232, Y(cm) + 6, String(cm), {size: 16, fill: '#6E4E22'}); }
        T(g, 232, Y(30) - 18, '(cm)', {size: 15, fill: '#6E4E22'});
        const wy = Y(h) - 40, mh = 50;
        API.mk('rect', {x: 100, y: wy - 120, width: 80, height: 60, rx: 8, fill: '#FFFFFF', stroke: API.COL.ink, 'stroke-width': 2}, g);
        T(g, 140, wy - 82, W[k].toFixed(2) + ' N', {size: 18, anchor: 'middle', weight: 700});
        line(API, g, 140, wy - 60, 140, wy, '#5B6B7F', 2);
        line(API, g, 140, wy - 120, 140, wy - 150, '#5B6B7F', 2);
        API.mk('rect', {x: 115, y: wy, width: 50, height: 40, rx: 6, fill: '#5B6B7F', stroke: '#2E2E2E', 'stroke-width': 2}, g);
        void mh;
        // 오른쪽: 한 일과 위치 에너지
        const work = W[k] * h / 100;
        T(g, 300, 60, `추의 무게: ${W[k].toFixed(2)} N`, {size: 18, weight: 700});
        T(g, 300, 92, `올라간 높이: ${h} cm = ${(h / 100).toFixed(2)} m`, {size: 18});
        T(g, 300, 124, `한 일: ${r3(work)} J`, {size: 18, weight: 700, fill: '#C62828'});
        const BX = 330, BY = 380, maxJ = 1.5, bh = j => j / maxJ * 200;
        API.mk('rect', {x: BX, y: BY - bh(work), width: 70, height: bh(work), fill: '#C62828', opacity: 0.8}, g);
        API.mk('rect', {x: BX + 100, y: BY - bh(work), width: 70, height: bh(work), fill: '#2F6FD0', opacity: 0.8}, g);
        line(API, g, BX - 10, BY, BX + 180, BY, API.COL.ink, 2);
        T(g, BX + 35, BY + 24, '한 일', {size: 16, anchor: 'middle'});
        T(g, BX + 135, BY + 24, '위치 에너지', {size: 16, anchor: 'middle'});
        T(g, BX + 135, BY + 44, '증가량', {size: 16, anchor: 'middle'});
        T(g, BX + 85, BY - bh(work) - 10, '=', {size: 22, anchor: 'middle', weight: 700});
      }
      O('up').addEventListener('click', () => {
        if (h >= 30) { say('30 cm까지 올렸다. 추를 바꾸거나 바닥으로 내려 보자.'); return; }
        h += 5; draw();
        say(`${W[k].toFixed(2)} N × ${(h / 100).toFixed(2)} m = ${r3(W[k] * h / 100)} J. 중력에 대해서 한 일만큼 추의 위치 에너지가 늘었다.`);
      });
      O('kind').addEventListener('click', () => { k = (k + 1) % W.length; h = 0; draw(); say(`무게 ${W[k].toFixed(2)} N인 추로 바꾸었다(바닥에서 시작). 무거울수록 같은 높이에서 한 일이 크다.`); });
      O('reset').addEventListener('click', () => { h = 0; draw(); say('추를 바닥(기준면)에 놓았다. 위치 에너지 0.'); });
      draw(); say('5 cm 올리기를 눌러 천천히 들어 올려 보자.');
    },

    /* 운동 에너지 비교 */
    ms3422ke(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let m = 1, v = 1;
      const say = s => { O('msg').textContent = s; };
      const E = (mm, vv) => 0.5 * mm * vv * vv;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        // 수레
        line(API, g, 30, 140, 530, 140, '#5B6B7F', 3);
        const w = 50 + m * 20;
        API.mk('rect', {x: 90, y: 140 - 22 - m * 12, width: w, height: 12 + m * 12, rx: 5, fill: '#3E7CC2'}, g);
        API.mk('circle', {cx: 104, cy: 130, r: 9, fill: '#2E2E2E'}, g); API.mk('circle', {cx: 90 + w - 14, cy: 130, r: 9, fill: '#2E2E2E'}, g);
        T(g, 90 + w / 2, 140 - 30 - m * 12, `${m} kg`, {size: 18, anchor: 'middle', weight: 700});
        const ax = 90 + w + 16;
        line(API, g, ax, 110, ax + v * 60, 110, '#2E9E6A', 5);
        API.mk('path', {d: `M${ax + v * 60 + 12} 110 L${ax + v * 60} 102 L${ax + v * 60} 118 Z`, fill: '#2E9E6A'}, g);
        T(g, ax + v * 30, 96, `${v} m/s`, {size: 18, anchor: 'middle', weight: 700, fill: '#2E9E6A'});
        // 막대
        const e = E(m, v), e0 = E(1, 1), max = E(3, 4);
        const BX = 60, BY = 230, bw = l => l / max * 440;
        T(g, BX, BY - 14, '운동 에너지', {size: 17, weight: 700});
        API.mk('rect', {x: BX, y: BY, width: bw(e0), height: 34, fill: '#9AA5B1'}, g);
        T(g, BX + bw(e0) + 8, BY + 24, '처음 0.5 J', {size: 16, fill: '#5B6B7F'});
        API.mk('rect', {x: BX, y: BY + 50, width: Math.max(2, bw(e)), height: 44, fill: '#E0663D'}, g);
                const inside = bw(e) > 300; T(g, inside ? BX + bw(e) - 10 : BX + bw(e) + 8, BY + 80, `${e} J`, {size: 20, weight: 700, fill: inside ? '#FFFFFF' : '#B5442A', anchor: inside ? 'end' : 'start'});
        T(g, 280, 380, `½ × ${m} kg × (${v} m/s)² = ${e} J`, {size: 20, anchor: 'middle', weight: 700});
        T(g, 280, 412, `처음의 ${e / e0}배 (질량 ${m}배 × 속력² ${v * v}배)`, {size: 18, anchor: 'middle', fill: '#5B6B7F'});
      }
      const upd = () => { draw(); say(`질량 ${m}배, 속력 ${v}배 → 운동 에너지 ${m * v * v}배. 속력이 2배가 되면 4배, 3배가 되면 9배이다.`); };
      O('m-').addEventListener('click', () => { m = Math.max(1, m - 1); upd(); });
      O('m+').addEventListener('click', () => { m = Math.min(3, m + 1); upd(); });
      O('v-').addEventListener('click', () => { v = Math.max(1, v - 1); upd(); });
      O('v+').addEventListener('click', () => { v = Math.min(4, v + 1); upd(); });
      upd();
    }
  };
})();

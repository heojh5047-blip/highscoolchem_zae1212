/* 5-1-1 힘의 표현과 중력 — 실험실 (덱 접두어 ms1511) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const arrow = (API, g, x1, y1, x2, y2, col, w) => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 10 + w * 2;
    API.mk('line', {x1, y1, x2: x2 - Math.cos(a) * L * 0.6, y2: y2 - Math.sin(a) * L * 0.6, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, g);
    API.mk('path', {d: `M${x2} ${y2} L${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)} Z`, fill: col}, g);
  };

  window.DECK_LABS = {
    /* 힘 화살표 그리기(157쪽). 문제 4개는 수업용으로 만들었다. 1 N = 40 px(모눈 한 칸). */
    ms1511arrow(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const P = [[220, 300], [340, 300], [280, 250]], PN = ['왼쪽 면', '오른쪽 면', '윗면'];
      const D = [[1, 0], [-1, 0], [0, -1], [0, 1]], DN = ['오른쪽', '왼쪽', '위쪽', '아래쪽'];
      const Q = [
        ['상자의 왼쪽 면을 오른쪽으로 3 N의 힘으로 민다.', 0, 0, 3],
        ['상자의 오른쪽 면을 오른쪽으로 2 N의 힘으로 당긴다.', 1, 0, 2],
        ['상자의 윗면을 위쪽으로 4 N의 힘으로 끌어 올린다.', 2, 2, 4],
        ['상자의 오른쪽 면을 왼쪽으로 5 N의 힘으로 민다.', 1, 1, 5]
      ];
      let q = 0, p = null, d = null, f = 1, ok = [];
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 54, rx: 10, fill: '#FFF8EC', stroke: '#E0B070', 'stroke-width': 2}, g);
        T(g, 24, 44, q < Q.length ? `${q + 1}. ${Q[q][0]}` : `끝! ${ok.filter(Boolean).length} / ${Q.length} 문제를 맞혔다.`, {size: 19, weight: 700});
        for (let x = 20; x <= 540; x += 40) API.mk('line', {x1: x, y1: 74, x2: x, y2: 430, stroke: '#E1E6EC', 'stroke-width': 1}, g);
        for (let y = 90; y <= 430; y += 40) API.mk('line', {x1: 10, y1: y, x2: 550, y2: y, stroke: '#E1E6EC', 'stroke-width': 1}, g);
        API.mk('rect', {x: 10, y: 350, width: 540, height: 80, fill: '#C8D0D8', opacity: .5}, g);
        API.mk('rect', {x: 220, y: 250, width: 120, height: 100, rx: 6, fill: '#E0B070', stroke: '#8D5A3B', 'stroke-width': 2}, g);
        T(g, 280, 338, '상자', {size: 18, anchor: 'middle', weight: 700, fill: '#5D4037'});
        P.forEach((pt, k) => API.mk('circle', {cx: pt[0], cy: pt[1], r: p === k ? 9 : 6, fill: p === k ? '#1B2430' : '#FFFFFF', stroke: '#1B2430', 'stroke-width': 2}, g));
        if (p !== null && d !== null) {
          const [x, y] = P[p];
          arrow(API, g, x, y, x + D[d][0] * f * 40, y + D[d][1] * f * 40, '#E35D5B', 6);
          T(g, x + D[d][0] * f * 20 + (D[d][1] ? 14 : 0), y + D[d][1] * f * 20 + (D[d][0] ? -14 : 0), `${f} N`, {size: 18, weight: 700, fill: '#C62828', anchor: D[d][1] ? 'start' : 'middle'});
        }
        T(g, 540, 422, '모눈 한 칸 = 1 N', {size: 16, anchor: 'end', fill: '#3B4A5E'});
      }
      [0, 1, 2].forEach(k => O('p' + k).addEventListener('click', () => { p = k; draw(); say(`작용점: ${PN[k]}`); }));
      [0, 1, 2, 3].forEach(k => O('d' + k).addEventListener('click', () => { d = k; draw(); say(`방향: ${DN[k]}`); }));
      O('pl').addEventListener('click', () => { f = Math.min(5, f + 1); draw(); say(`크기: ${f} N`); });
      O('m').addEventListener('click', () => { f = Math.max(1, f - 1); draw(); say(`크기: ${f} N`); });
      O('ck').addEventListener('click', () => {
        if (q >= Q.length) return say('모든 문제를 풀었다. 다음 문제를 누르면 처음부터 다시 한다.');
        if (p === null || d === null) return say('작용점과 방향을 먼저 고르자.');
        const [, qp, qd, qf] = Q[q], bad = [];
        if (p !== qp) bad.push(`작용점은 ${PN[qp]}`);
        if (d !== qd) bad.push(`방향은 ${DN[qd]}`);
        if (f !== qf) bad.push(`크기는 ${qf} N(${qf}칸)`);
        ok[q] = !bad.length;
        say(bad.length ? `다시 보자: ${bad.join(', ')}이다.` : '정답! 작용점·방향·크기를 모두 바르게 나타냈다. 다음 문제로 가자.');
      });
      O('nx').addEventListener('click', () => {
        if (q >= Q.length) { q = 0; ok = []; } else q++;
        p = null; d = null; f = 1; draw();
        say(q < Q.length ? '작용점, 방향, 크기를 정하자.' : `끝! ${ok.filter(Boolean).length} / ${Q.length} 문제를 맞혔다.`);
      });
      draw(); say('작용점, 방향, 크기를 정하자.');
    },

    /* 나란한 두 힘의 합력(158–159쪽 디지털 해 보기). 1 N = 30 px. */
    ms1511net(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      let a = 2, ad = -1, b = 3, bd = 1, show = false, bx = 0, timer = null;
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      const net = () => a * ad + b * bd;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 10, y: 260, width: 540, height: 10, fill: '#9AA6B2'}, g);
        const cx = 280 + bx, L = cx - 40, R = cx + 40;
        API.mk('rect', {x: L, y: 180, width: 80, height: 80, rx: 6, fill: '#E0B070', stroke: '#8D5A3B', 'stroke-width': 2}, g);
        const draw1 = (m, dr, y, col, nm) => {
          if (!m) { T(g, cx, y + 6, `${nm} 0 N`, {size: 16, anchor: 'middle', fill: col}); return; }
          const x0 = dr > 0 ? R : L, x1 = x0 + dr * m * 30;
          arrow(API, g, x0, y, x1, y, col, 6);
          T(g, (x0 + x1) / 2, y - 12, `${nm} ${m} N`, {size: 17, weight: 700, fill: col, anchor: 'middle'});
        };
        draw1(a, ad, 205, '#1F6FD1', '파랑');
        draw1(b, bd, 245, '#2E9E6A', '초록');
        T(g, 30, 44, `파랑: ${a} N ${ad > 0 ? '오른쪽' : '왼쪽'}   ·   초록: ${b} N ${bd > 0 ? '오른쪽' : '왼쪽'}`, {size: 18, weight: 700});
        T(g, 30, 74, ad === bd ? '두 힘이 같은 방향' : '두 힘이 반대 방향', {size: 17, fill: '#5B6B7F'});
        if (show) {
          const n = net();
          T(g, 30, 320, '합력(알짜힘)', {size: 18, weight: 700, fill: '#C62828'});
          if (n) { arrow(API, g, cx, 350, cx + n * 30, 350, '#E35D5B', 7); T(g, cx + n * 30 + (n > 0 ? 10 : -10), 356, `${Math.abs(n)} N`, {size: 18, weight: 700, fill: '#C62828', anchor: n > 0 ? 'start' : 'end'}); }
          else { API.mk('circle', {cx, cy: 350, r: 8, fill: '#E35D5B'}, g); T(g, cx, 396, '0 N — 힘의 평형', {size: 20, weight: 700, anchor: 'middle', fill: '#C62828'}); }
        }
      }
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      const ch = fn => () => { stop(); fn(); show = false; bx = 0; draw(); say(`파랑 ${a} N, 초록 ${b} N. 합력 보기를 누르자.`); };
      O('a-').addEventListener('click', ch(() => { a = Math.max(0, a - 1); }));
      O('a+').addEventListener('click', ch(() => { a = Math.min(5, a + 1); }));
      O('b-').addEventListener('click', ch(() => { b = Math.max(0, b - 1); }));
      O('b+').addEventListener('click', ch(() => { b = Math.min(5, b + 1); }));
      O('af').addEventListener('click', ch(() => { ad = -ad; }));
      O('bf').addEventListener('click', ch(() => { bd = -bd; }));
      O('go').addEventListener('click', () => {
        stop(); show = true; bx = 0; draw();
        const n = net(), dir = n > 0 ? '오른쪽' : '왼쪽';
        if (!n) return say(a || b ? `크기가 같은 두 힘이 반대 방향으로 작용한다. 알짜힘이 0이므로 힘의 평형 — 상자는 움직이지 않는다.` : '작용하는 힘이 없다. 상자는 그대로이다.');
        if (!a || !b) say(`힘이 하나뿐이다. 합력은 ${Math.abs(n)} N, ${dir}.`);
        else if (ad === bd) say(`같은 방향: ${a} N + ${b} N = ${a + b} N, 방향은 ${dir}.`);
        else say(`반대 방향: ${Math.max(a, b)} N − ${Math.min(a, b)} N = ${Math.abs(n)} N, 방향은 큰 힘 쪽인 ${dir}.`);
        let k = 0; timer = setInterval(() => { k++; bx = Math.max(-70, Math.min(70, n * k * k * 0.12)); draw(); if (k >= 16 || Math.abs(bx) >= 70) stop(); }, 60);
      });
      O('reset').addEventListener('click', () => { stop(); a = 2; ad = -1; b = 3; bd = 1; show = false; bx = 0; draw(); say('두 힘의 크기와 방향을 바꾸고 합력 보기를 누르자.'); });
      draw(); say('두 힘의 크기와 방향을 바꾸고 합력 보기를 누르자.');
    },

    /* 중력의 방향(160–161쪽). 지구 크기와 공 위치는 그림용으로 정했다. */
    ms1511grav(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const CX = 280, CY = 235, R = 120, ANG = [-90, 0, 90, 180, -45, 135], NM = ['북쪽', '동쪽', '남쪽', '서쪽', '북동쪽', '남서쪽'];
      let pos = null, r = 185, timer = null, done = new Set();
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      const pt = (k, rr) => { const a = ANG[k] * Math.PI / 180; return [CX + rr * Math.cos(a), CY + rr * Math.sin(a)]; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#0F1A2B'}, g);
        API.mk('circle', {cx: CX, cy: CY, r: R, fill: '#3E7CC0'}, g);
        API.mk('path', {d: `M${CX - 70} ${CY - 40} q30 -40 70 -10 q30 30 60 0 q20 40 -20 60 q-50 20 -110 -50z`, fill: '#6FBF73'}, g);
        API.mk('circle', {cx: CX, cy: CY, r: 6, fill: '#FFFFFF'}, g);
        T(g, CX + 10, CY + 24, '지구 중심', {size: 16, fill: '#FFFFFF'});
        done.forEach(k => { const [x1, y1] = pt(k, 185), [x2, y2] = pt(k, R + 8); API.mk('line', {x1, y1, x2, y2, stroke: '#F2C94C', 'stroke-width': 3, 'stroke-dasharray': '6 6'}, g); API.mk('line', {x1: x2, y1: y2, x2: CX, y2: CY, stroke: '#F2C94C', 'stroke-width': 1.5, 'stroke-dasharray': '3 6', opacity: .6}, g); });
        ANG.forEach((_, k) => { const [x, y] = pt(k, 185); API.mk('circle', {cx: x, cy: y, r: 5, fill: pos === k ? '#F2C94C' : '#5B6B7F'}, g); });
        if (pos !== null) {
          const [x, y] = pt(pos, r);
          API.mk('circle', {cx: x, cy: y, r: 11, fill: '#E07A3F', stroke: '#FFFFFF', 'stroke-width': 2}, g);
          const [ax, ay] = pt(pos, r - 16), [bx, by] = pt(pos, r - 56);
          if (r > R + 30) arrow(API, g, ax, ay, bx, by, '#E35D5B', 4);
        }
        T(g, 30, 44, `공을 놓아 본 곳: ${done.size} / 6`, {size: 18, weight: 700, fill: '#FFFFFF'});
      }
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      ANG.forEach((_, k) => O('q' + k).addEventListener('click', () => { stop(); pos = k; r = 185; draw(); say(`${NM[k]} 하늘에서 공을 들고 있다. 공 놓기를 누르자.`); }));
      O('go').addEventListener('click', () => {
        if (pos === null) return say('먼저 공을 놓을 곳을 고르자.');
        if (timer) return say('떨어지는 중이다.');
        r = 185; let v = 0;
        timer = setInterval(() => {
          v += 0.6; r = Math.max(R + 11, r - v); draw();
          if (r <= R + 11) {
            stop(); done.add(pos); draw();
            say(done.size >= 3 ? `${NM[pos]}에서도 지구 중심 쪽으로 떨어졌다. 지구 어디에서 놓아도 공은 지구 중심 방향으로 떨어진다 — 중력의 방향은 지구 중심 방향이다.` : `${NM[pos]}에서 놓은 공은 지구 중심 쪽으로 떨어졌다. 다른 곳에서도 놓아 보자.`);
          }
        }, 40);
      });
      O('reset').addEventListener('click', () => { stop(); pos = null; r = 185; done = new Set(); draw(); say('공을 놓을 곳을 고르자.'); });
      draw(); say('공을 놓을 곳을 고르자.');
    },

    /* 천체별 무게(162–163쪽). 달은 지구의 1/6, 화성 3.7, 목성 24.8 N/kg은 어림값이다. */
    ms1511moon(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const B = [['지구', 9.8, '#3E7CC0'], ['달', 9.8 / 6, '#9AA6B2'], ['화성', 3.7, '#D9653B'], ['목성', 24.8, '#C9A27E']];
      let m = 6, e = 0;
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      const W = k => m * B[k][1];
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 40, `${B[e][0]}에서 재기 · 질량 ${m} kg`, {size: 20, anchor: 'middle', weight: 700, fill: '#1B2430'});
        /* 용수철저울 */
        API.mk('rect', {x: 50, y: 60, width: 60, height: 20, rx: 4, fill: '#5B6B7F'}, g);
        const len = 40 + Math.min(180, W(e) * 0.75);
        let d = 'M80 80'; for (let k = 0; k < 10; k++) d += ` L${k % 2 ? 66 : 94} ${80 + (k + 0.5) * len / 10}`; d += ` L80 ${80 + len}`;
        API.mk('path', {d, stroke: '#3B4A5E', 'stroke-width': 3, fill: 'none'}, g);
        API.mk('rect', {x: 55, y: 80 + len, width: 50, height: 44, rx: 6, fill: '#E0B070'}, g);
        T(g, 80, 108 + len, `${m} kg`, {size: 16, anchor: 'middle', weight: 700});
        T(g, 80, 400, '용수철저울', {size: 16, anchor: 'middle'});
        T(g, 80, 424, `무게 ${W(e).toFixed(1)} N`, {size: 18, anchor: 'middle', weight: 700, fill: '#C62828'});
        /* 윗접시저울 */
        API.mk('path', {d: 'M170 360 L250 360 L240 330 L180 330 Z', fill: '#5B6B7F'}, g);
        API.mk('rect', {x: 165, y: 318, width: 90, height: 12, rx: 4, fill: '#9AA6B2'}, g);
        API.mk('rect', {x: 185, y: 276, width: 50, height: 42, rx: 6, fill: '#E0B070'}, g);
        T(g, 210, 400, '윗접시저울', {size: 16, anchor: 'middle'});
        T(g, 210, 424, `질량 ${m} kg`, {size: 18, anchor: 'middle', weight: 700, fill: '#1F5FB4'});
        /* 막대그래프 */
        T(g, 420, 80, '같은 물체의 무게(N)', {size: 16, anchor: 'middle', weight: 700});
        B.forEach((b, k) => {
          const h = W(k) / 250 * 260, x = 300 + k * 64;
          API.mk('rect', {x, y: 370 - h, width: 46, height: h, rx: 4, fill: b[2], opacity: k === e ? 1 : .45, stroke: k === e ? '#1B2430' : 'none', 'stroke-width': 2}, g);
          T(g, x + 23, 366 - h, W(k).toFixed(1), {size: 16, anchor: 'middle', weight: k === e ? 700 : 400});
          T(g, x + 23, 394, b[0], {size: 16, anchor: 'middle', weight: k === e ? 700 : 400});
        });
        API.mk('line', {x1: 292, y1: 370, x2: 550, y2: 370, stroke: '#3B4A5E', 'stroke-width': 2}, g);
      }
      const upd = () => { draw(); say(`${B[e][0]}에서 질량 ${m} kg인 물체의 무게는 ${W(e).toFixed(1)} N이다. 질량은 어디서나 ${m} kg 그대로이다.`); };
      O('m-').addEventListener('click', () => { m = Math.max(1, m - 1); upd(); });
      O('m+').addEventListener('click', () => { m = Math.min(10, m + 1); upd(); });
      B.forEach((_, k) => O('e' + k).addEventListener('click', () => { e = k; upd(); }));
      upd();
    }
  };
})();

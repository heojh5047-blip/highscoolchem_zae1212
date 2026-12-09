/* 2-2-2 전기 에너지의 생산 — 실험실 (덱 접두어 is2222) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const NC = '#D7263D', SC = '#1F6FD1', CU = '#C26A00';

  window.DECK_LABS = {
    /* 탐구 통2-탐08(교과서 102–103쪽). 자석·코일의 움직임에 따른 검류계 바늘의 움직임을 정성적으로 보인다.
       바늘 기울기 ∝ 자석과 코일의 상대 속도(가까워지면 오른쪽, 멀어지면 왼쪽으로 정함). */
    is2222gal(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), I = k => $(`[data-i="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const CASES = [
        {n: '둘 다 정지', m: 0, c: 0},
        {n: '자석을 코일 쪽으로', m: 1, c: 0},
        {n: '자석을 코일에서 멀리', m: -1, c: 0},
        {n: '코일을 자석 쪽으로', m: 0, c: -1},
        {n: '코일을 자석에서 멀리', m: 0, c: 1},
        {n: '둘 다 같은 방향·같은 속력', m: 1, c: 1}];
      let k = 0;
      const g = API.mk('g', {}, svg);
      function say(rel, sp){
        const c = CASES[k];
        O('msg').textContent = rel === 0
          ? (c.m === 0 && c.c === 0 ? '자석과 코일이 모두 정지 → 코일을 통과하는 자기장의 세기가 일정하다 → 전류가 흐르지 않는다.'
            : '둘 다 움직이지만 사이 간격이 그대로이다 → 코일을 통과하는 자기장의 세기가 변하지 않아 전류가 흐르지 않는다. 움직임이 아니라 ‘상대 운동’이 중요하다.')
          : rel > 0 ? `자석의 N극과 코일이 가까워진다 → 코일을 통과하는 자기장의 세기 증가 → 유도 전류가 흘러 바늘이 한쪽으로 움직인다${sp > 1 ? '(빠를수록 크게)' : ''}.`
          : `자석의 N극과 코일이 멀어진다 → 코일을 통과하는 자기장의 세기 감소 → 유도 전류가 반대 방향으로 흘러 바늘이 반대쪽으로 움직인다${sp > 1 ? '(빠를수록 크게)' : ''}.`;
      }
      function draw(){
        const c = CASES[k], sp = +I('v').value, rel = (c.m - c.c);
        O('v').textContent = sp === 1 ? '느리게' : sp === 2 ? '보통' : '빠르게';
        say(rel, sp);
        O('cs').querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', +b.dataset.k === k));
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#F7F9FB'}, g);
        const mx = 90, cx = 330, cy = 150;
        // 자석
        API.mk('rect', {x: mx, y: cy - 22, width: 70, height: 44, fill: SC}, g); API.mk('rect', {x: mx + 70, y: cy - 22, width: 70, height: 44, fill: NC}, g);
        T(g, mx + 35, cy + 7, 'S', {size: 20, anchor: 'middle', weight: 700, fill: '#FFFFFF'}); T(g, mx + 105, cy + 7, 'N', {size: 20, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        // 자기장선
        [-14, 0, 14].forEach(d => API.mk('path', {d: `M${mx + 140} ${cy + d} Q${mx + 200} ${cy + d * 3.2} ${cx + 10} ${cy + d * 2.2}`, fill: 'none', stroke: '#8C99A6', 'stroke-width': 1.8, 'stroke-dasharray': '5 4'}, g));
        // 코일
        for (let i = 0; i < 7; i++) API.mk('ellipse', {cx: cx + i * 12, cy, rx: 9, ry: 46, fill: 'none', stroke: CU, 'stroke-width': 3.5}, g);
        T(g, cx + 36, cy - 60, '코일', {size: 18, anchor: 'middle', weight: 700, fill: CU});
        T(g, mx + 70, cy - 34, '막대자석', {size: 18, anchor: 'middle', weight: 700});
        // 움직임 화살표
        const L = 30 + sp * 18;
        if (c.m) API.arrow(g, mx + 70, cy + 44, mx + 70 + c.m * L, cy + 44, '#1B2430', 4);
        if (c.c) API.arrow(g, cx + 36, cy + 66, cx + 36 + c.c * L, cy + 66, CU, 4);
        T(g, mx + 70, cy + 82, c.m ? '운동' : '정지', {size: 17, anchor: 'middle', fill: API.COL.muted});
        T(g, cx + 36, cy + 102, c.c ? '운동' : '정지', {size: 17, anchor: 'middle', fill: API.COL.muted});
        // 전선과 검류계
        API.mk('path', {d: `M${cx} ${cy + 46} L${cx} 330 L230 330`, fill: 'none', stroke: '#5B6B7F', 'stroke-width': 3}, g);
        API.mk('path', {d: `M${cx + 72} ${cy + 46} L${cx + 72} 330 L330 330`, fill: 'none', stroke: '#5B6B7F', 'stroke-width': 3}, g);
        const gx = 280, gy = 340;
        API.mk('path', {d: `M${gx - 70} ${gy} A70 70 0 0 1 ${gx + 70} ${gy} Z`, fill: '#FFFFFF', stroke: '#1B2430', 'stroke-width': 3}, g);
        for (let t = -3; t <= 3; t++) { const a = (-90 + t * 18) * Math.PI / 180; API.mk('line', {x1: gx + 56 * Math.cos(a), y1: gy + 56 * Math.sin(a), x2: gx + 64 * Math.cos(a), y2: gy + 64 * Math.sin(a), stroke: '#1B2430', 'stroke-width': 2}, g); }
        const ang = (-90 + Math.max(-3, Math.min(3, rel * sp)) * 18) * Math.PI / 180;
        API.mk('line', {x1: gx, y1: gy, x2: gx + 58 * Math.cos(ang), y2: gy + 58 * Math.sin(ang), stroke: NC, 'stroke-width': 4, 'stroke-linecap': 'round'}, g);
        API.mk('circle', {cx: gx, cy: gy, r: 6, fill: '#1B2430'}, g);
        T(g, gx, gy + 28, '검류계', {size: 18, anchor: 'middle', weight: 700});
        T(g, 20, 34, c.n, {size: 21, weight: 700});
        T(g, 20, 424, rel === 0 ? '바늘: 움직이지 않음' : rel > 0 ? '바늘: 오른쪽으로 움직임' : '바늘: 왼쪽으로 움직임', {size: 18, weight: 700, fill: rel ? NC : API.COL.muted});
      }
      CASES.forEach((c, i) => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.k = i; b.textContent = c.n; b.addEventListener('click', () => { k = i; draw(); }); O('cs').appendChild(b); });
      I('v').addEventListener('input', draw);
      draw();
    },

    /* 발전기(교과서 106–107쪽). 자석이 회전하면 고정된 코일을 통과하는 자기장의 세기가 주기적으로 변하고
       유도 전류의 방향이 바뀐다(간이 발전기의 LED가 켜졌다 꺼졌다 반복). 그래프는 정성적 모식이다. */
    is2222gen(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), I = k => $(`[data-i="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const g = API.mk('g', {}, svg);
      function say(th, cur){
        O('msg').textContent = Math.abs(Math.sin(th)) < .35
          ? '자기장의 세기가 거의 변하지 않는 순간 → 유도 전류가 거의 없어 LED가 꺼진다.'
          : `자석이 돌며 코일을 통과하는 자기장의 세기가 ${Math.sin(th) > 0 ? '감소' : '증가'}한다 → 유도 전류가 흘러 LED가 켜진다. 회전할수록 전류의 방향이 바뀌며 켜졌다 꺼졌다를 반복한다. 빠르게 돌릴수록 유도 전류가 세다.`;
      }
      function draw(){
        const deg = +I('a').value, th = deg * Math.PI / 180, sp = +I('s').value;
        O('a').textContent = `${deg}°`; O('s').textContent = sp === 1 ? '느리게' : sp === 2 ? '보통' : '빠르게';
        const cur = Math.sin(th) * sp / 3;
        say(th, cur);
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#F7F9FB'}, g);
        const cx = 150, cy = 150;
        // 고정 코일(위)
        API.mk('rect', {x: cx - 40, y: 30, width: 80, height: 30, rx: 6, fill: '#FDEBD6', stroke: CU, 'stroke-width': 3}, g);
        for (let i = 0; i < 6; i++) API.mk('line', {x1: cx - 34 + i * 13, y1: 30, x2: cx - 30 + i * 13, y2: 60, stroke: CU, 'stroke-width': 2.5}, g);
        T(g, cx, 22, '고정된 코일', {size: 17, anchor: 'middle', weight: 700, fill: CU});
        // 회전 자석
        const ux = Math.sin(th), uy = -Math.cos(th);
        API.mk('circle', {cx, cy, r: 75, fill: 'none', stroke: '#C9D1DB', 'stroke-width': 2, 'stroke-dasharray': '6 5'}, g);
        const p = (d, w) => `${cx + ux * d - uy * w},${cy + uy * d + ux * w}`;
        API.mk('polygon', {points: [p(0, -16), p(60, -16), p(60, 16), p(0, 16)].join(' '), fill: NC}, g);
        API.mk('polygon', {points: [p(0, -16), p(-60, -16), p(-60, 16), p(0, 16)].join(' '), fill: SC}, g);
        T(g, cx + ux * 40, cy + uy * 40 + 6, 'N', {size: 18, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        T(g, cx - ux * 40, cy - uy * 40 + 6, 'S', {size: 18, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        API.mk('circle', {cx, cy, r: 6, fill: '#1B2430'}, g);
        T(g, cx, cy + 96, '회전하는 자석', {size: 17, anchor: 'middle', weight: 700});
        // LED
        const on = Math.abs(Math.sin(th)) >= .35;
        API.mk('circle', {cx: 380, cy: 100, r: 26, fill: on ? '#FFD34D' : '#E3E8EE', 'fill-opacity': on ? .45 + .55 * sp / 3 : 1, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        if (on) for (let k2 = 0; k2 < 8; k2++) { const a = k2 * Math.PI / 4; API.mk('line', {x1: 380 + 34 * Math.cos(a), y1: 100 + 34 * Math.sin(a), x2: 380 + 46 * Math.cos(a), y2: 100 + 46 * Math.sin(a), stroke: '#E0A100', 'stroke-width': 3}, g); }
        T(g, 380, 168, on ? 'LED 켜짐' : 'LED 꺼짐', {size: 18, anchor: 'middle', weight: 700, fill: on ? '#B8860B' : API.COL.muted});
        API.mk('path', {d: `M${cx + 40} 45 L340 45 L360 80`, fill: 'none', stroke: '#5B6B7F', 'stroke-width': 2.5}, g);
        // 그래프
        const X0 = 50, Y0 = 350, W = 480, H = 60;
        API.mk('line', {x1: X0, y1: Y0, x2: X0 + W, y2: Y0, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        API.mk('line', {x1: X0, y1: Y0 - H - 10, x2: X0, y2: Y0 + H + 10, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        T(g, X0 + 8, Y0 - H - 12, '유도 전류', {size: 16, weight: 700, fill: NC});
        T(g, X0 + W, Y0 - 12, '회전각', {size: 16, anchor: 'end'});
        const pts = []; for (let d = 0; d <= deg; d += 4) pts.push(`${X0 + d / 720 * W},${(Y0 - Math.sin(d * Math.PI / 180) * sp / 3 * H).toFixed(1)}`);
        if (pts.length > 1) API.mk('polyline', {points: pts.join(' '), fill: 'none', stroke: NC, 'stroke-width': 3}, g);
        API.mk('circle', {cx: X0 + deg / 720 * W, cy: Y0 - cur * H, r: 6, fill: NC}, g);
        [360, 720].forEach(d => T(g, X0 + d / 720 * W, Y0 + 24, `${d}°`, {size: 16, anchor: d === 720 ? 'end' : 'middle'}));
      }
      I('a').addEventListener('input', draw); I('s').addEventListener('input', draw);
      draw();
    }
  };
})();

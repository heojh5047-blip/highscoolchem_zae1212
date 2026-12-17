/* 3-2-1 파동의 발생과 전달 — 실험실 (덱 접두어 ms2321) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const darr = (API, g, x1, y1, x2, y2, col) => { API.mk('line', {x1, y1, x2, y2, stroke: col, 'stroke-width': 3}, g);
    [[x1, y1, x2, y2], [x2, y2, x1, y1]].forEach(([a, b, c, d]) => { const L = Math.hypot(c - a, d - b), ux = (c - a) / L, uy = (d - b) / L;
      API.mk('path', {d: `M${c} ${d} L${c - ux * 12 - uy * 6} ${d - uy * 12 + ux * 6} L${c - ux * 12 + uy * 6} ${d - uy * 12 - ux * 6} Z`, fill: col}, g); }); };

  window.DECK_LABS = {
    /* 120쪽 해 보기: 파동의 움직임 */
    ms2321tank(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const X0 = 70, Y0 = 210, V = 4, WL = 120, AMP = 26, BX = 360; let t = 0, pulses = [], cont = null, timer = null, trace = false, tr = [], passed = false;
      const say = s => { O('msg').textContent = s; };
      const surf = x => { let y = 0; const u0 = x - X0;
        pulses.forEach(p0 => { const u = (t - p0) * V - u0; if (u > 0 && u < WL) y += -AMP * Math.sin(2 * Math.PI * u / WL); });
        if (cont != null) { const u = (t - cont) * V - u0; if (u > 0) y += -AMP * Math.sin(2 * Math.PI * u / WL); }
        return Y0 + y; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F7F9FC'}, g);
        let d = `M30 ${surf(30)}`; for (let x = 32; x <= 530; x += 2) d += ` L${x} ${surf(x)}`;
        API.mk('path', {d: d + ' L530 390 L30 390 Z', fill: '#BFDDF5'}, g);
        API.mk('path', {d: d, fill: 'none', stroke: '#1F6FB2', 'stroke-width': 3}, g);
        API.mk('line', {x1: 30, y1: Y0, x2: 530, y2: Y0, stroke: '#9AA6B2', 'stroke-width': 1.5, 'stroke-dasharray': '6 5'}, g);
        API.mk('path', {d: 'M30 100 L30 390 L530 390 L530 100', fill: 'none', stroke: '#5B6B8E', 'stroke-width': 5}, g);
        const sy = surf(X0); API.mk('rect', {x: X0 - 5, y: sy - 120, width: 10, height: 118, rx: 3, fill: '#A1887F'}, g);
        T(g, X0, sy - 130, '나무 막대', {size: 16, anchor: 'middle'});
        if (trace) tr.forEach(y => API.mk('circle', {cx: BX, cy: y, r: 3, fill: '#E53935', opacity: 0.35}, g));
        const by = surf(BX); API.mk('circle', {cx: BX, cy: by - 14, r: 14, fill: '#FFFFFF', stroke: '#F57C00', 'stroke-width': 3}, g);
        T(g, BX + 22, by - 20, '탁구공', {size: 16, weight: 700, fill: '#E65100'});
        API.mk('line', {x1: BX, y1: 400, x2: BX, y2: 430, stroke: '#3B4A5E', 'stroke-width': 2}, g); T(g, BX + 8, 426, '처음 위치', {size: 16, fill: '#3B4A5E'});
        T(g, 520, 40, '수조 앞면에서 본 모습', {size: 16, anchor: 'end', weight: 700, fill: '#3B4A5E'});
        if (pulses.length || cont != null) darr(API, g, 120, 70, 240, 70, '#1F6FB2'), T(g, 250, 76, '물결의 진행', {size: 16, fill: '#1F6FB2'});
      }
      const tick = () => { t++; const by = surf(BX) - 14; if (trace || true) tr.push(by); if (tr.length > 400) tr.shift();
        pulses = pulses.filter(p0 => (t - p0) * V - (530 - X0) < WL);
        if (!passed && pulses.length && pulses.some(p0 => (t - p0) * V - (BX - X0) > WL)) { passed = true; say('물결은 지나갔지만 탁구공은 오른쪽으로 밀려가지 않고 제자리에서 위아래로만 움직였다.'); }
        draw(); if (!pulses.length && cont == null) { clearInterval(timer); timer = null; } };
      const run = () => { if (!timer) timer = setInterval(tick, 30); };
      O('press').addEventListener('click', () => { pulses.push(t); passed = false; run(); say('수면을 한 번 눌렀다 놓았다. 물결이 오른쪽으로 퍼져 나간다. 탁구공을 잘 보자.'); });
      O('cont').addEventListener('click', () => { if (cont == null) { cont = t; O('cont').classList.add('on'); run(); say('수면을 계속 눌렀다 놓는다. 물결이 계속 퍼져 나가도 탁구공은 제자리에서 오르내린다.'); }
        else { cont = null; O('cont').classList.remove('on'); say('계속 누르기를 멈추었다.'); } });
      O('trace').addEventListener('click', () => { trace = !trace; O('trace').classList.toggle('on', trace); draw(); say(trace ? '빨간 점은 탁구공이 지나간 자리이다. 점들이 세로 한 줄로만 찍힌다 → 위아래 진동!' : '자취 표시를 껐다.'); });
      O('reset').addEventListener('click', () => { clearInterval(timer); timer = null; t = 0; pulses = []; cont = null; tr = []; passed = false; O('cont').classList.remove('on'); draw(); say('수면이 잔잔하다. 나무 막대로 수면을 눌러 보자.'); });
      draw(); say('수면이 잔잔하다. 나무 막대로 수면을 눌러 보자.');
    },

    /* 121쪽: 파동의 요소 */
    ms2321parts(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const C = 20, YC = 200, XS = 40; let A = 3, L = 12, lab = true, quiz = -1, qShow = false;
      const QS = [[2, 10], [4, 14], [1, 8], [3, 16]];
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        for (let x = 20; x <= 540; x += C) API.mk('line', {x1: x, y1: 60, x2: x, y2: 360, stroke: '#E3E8EE', 'stroke-width': 1}, g);
        for (let y = 60; y <= 360; y += C) API.mk('line', {x1: 20, y1: y, x2: 540, y2: y, stroke: '#E3E8EE', 'stroke-width': 1}, g);
        API.mk('line', {x1: 20, y1: YC, x2: 540, y2: YC, stroke: '#9AA6B2', 'stroke-width': 2, 'stroke-dasharray': '7 5'}, g);
        let d = ''; for (let x = XS; x <= 520; x += 2) d += `${x === XS ? 'M' : 'L'}${x} ${YC - A * C * Math.sin(2 * Math.PI * (x - XS) / (L * C))}`;
        API.mk('path', {d, fill: 'none', stroke: '#1F6FB2', 'stroke-width': 4}, g);
        T(g, 20, 34, '모눈 한 칸 = 1 cm', {size: 16, fill: '#5B6B8E'});
        const c1 = XS + L * C / 4, c2 = c1 + L * C, tr = XS + 3 * L * C / 4;
        if (lab && !(quiz >= 0 && !qShow)) {
          T(g, c1, YC - A * C - 12, '마루', {size: 16, anchor: 'middle', weight: 700, fill: '#C62828'});
          T(g, tr, YC + A * C + 24, '골', {size: 16, anchor: 'middle', weight: 700, fill: '#1F6FB2'});
          if (c2 <= 520) { darr(API, g, c1, 80 - 0, c2, 80, '#E53935'); [c1, c2].forEach(x => API.mk('line', {x1: x, y1: 84, x2: x, y2: YC - A * C, stroke: '#E53935', 'stroke-width': 1.5, 'stroke-dasharray': '4 4'}, g)); T(g, (c1 + c2) / 2, 74, `파장 ${L} cm`, {size: 17, anchor: 'middle', weight: 700, fill: '#C62828'}); }
          darr(API, g, tr + 26, YC, tr + 26, YC + A * C, '#2E9E6A'); T(g, tr + 36, YC + A * C / 2 + 6, `진폭 ${A} cm`, {size: 17, weight: 700, fill: '#2E7D32'});
          T(g, 536, YC - 8, '진동 중심', {size: 16, anchor: 'end', fill: '#5B6B8E'});
        }
        T(g, 20, 400, quiz >= 0 ? `문제 ${quiz + 1}: 이 파동의 파장과 진폭은 몇 cm일까?` : `현재: 파장 ${L} cm, 진폭 ${A} cm`, {size: 18, weight: 700});
      }
      const set = (a, l) => { quiz = -1; A = Math.max(1, Math.min(6, a)); L = Math.max(6, Math.min(20, l)); draw(); say(`진폭 ${A} cm, 파장 ${L} cm인 파동이다. 진폭은 위아래 높이, 파장은 반복되는 길이와 관계있다.`); };
      O('a-').addEventListener('click', () => set(A - 1, L)); O('a+').addEventListener('click', () => set(A + 1, L));
      O('l-').addEventListener('click', () => set(A, L - 2)); O('l+').addEventListener('click', () => set(A, L + 2));
      O('lab').addEventListener('click', () => { lab = !lab; O('lab').classList.toggle('on', lab); draw(); say(lab ? '마루, 골, 파장, 진폭 이름표를 보여 준다.' : '이름표를 숨겼다. 모눈으로 직접 재어 보자.'); });
      O('quiz').addEventListener('click', () => {
        if (quiz >= 0 && !qShow) { qShow = true; draw(); say(`정답: 파장 ${L} cm(마루에서 이웃한 마루까지), 진폭 ${A} cm(진동 중심에서 마루까지).`); return; }
        quiz = (quiz + 1) % QS.length; qShow = false; [A, L] = QS[quiz]; draw(); say('모눈을 세어 파장과 진폭을 구해 보자. 다시 누르면 정답이 나온다.'); });
      O('lab').classList.add('on'); draw(); say('진폭 3 cm, 파장 12 cm인 파동이다. 버튼으로 바꾸어 보자.');
    },

    /* 121쪽: 주기와 진동수 */
    ms2321freq(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const NM = {1: '느리게', 2: '보통', 4: '빠르게'}; let f = 1, tt = 0, timer = null, pts = [];
      const say = s => { O('msg').textContent = s; };
      const GX = 170, GW = 360, YC = 200, AM = 70;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F7F9FC'}, g);
        API.mk('rect', {x: 30, y: 60, width: 110, height: 280, rx: 10, fill: '#DCEEFB'}, g);
        API.mk('line', {x1: 30, y1: YC, x2: 140, y2: YC, stroke: '#9AA6B2', 'stroke-dasharray': '6 5'}, g);
        const by = YC - AM * Math.sin(2 * Math.PI * f * tt);
        API.mk('circle', {cx: 85, cy: by, r: 16, fill: '#FFFFFF', stroke: '#F57C00', 'stroke-width': 3}, g);
        T(g, 85, 370, '탁구공', {size: 16, anchor: 'middle', weight: 700});
        API.mk('line', {x1: GX, y1: 60, x2: GX, y2: 340, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        API.mk('line', {x1: GX, y1: YC, x2: GX + GW, y2: YC, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        for (let k = 0; k <= 4; k++) { const x = GX + GW * k / 4; API.mk('line', {x1: x, y1: YC - 5, x2: x, y2: YC + 5, stroke: '#3B4A5E'}, g); T(g, x, YC + 160, `${k / 4}`, {size: 16, anchor: 'middle'}); }
        T(g, GX + GW, YC + 186, '시간(초)', {size: 16, anchor: 'end'}); T(g, GX + 8, 56, '위치', {size: 16});
        if (pts.length > 1) API.mk('path', {d: pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' '), fill: 'none', stroke: '#E53935', 'stroke-width': 3}, g);
        const n = Math.floor(f * tt + 1e-6);
        T(g, 30, 34, `진동 횟수: ${n}번`, {size: 18, weight: 700}); T(g, 530, 34, `${tt.toFixed(2)}초 (느린 화면)`, {size: 17, anchor: 'end', fill: '#5B6B8E'});
      }
      ['f1', 'f2', 'f4'].forEach(k => O(k).addEventListener('click', () => { if (timer) return; f = +k.slice(1); ['f1', 'f2', 'f4'].forEach(j => O(j).classList.toggle('on', j === k)); tt = 0; pts = []; draw(); say(`‘${NM[f]}’을 골랐다. ‘1초 관찰’을 눌러 진동 횟수를 세어 보자.`); }));
      O('go').addEventListener('click', () => { if (timer) return; tt = 0; pts = []; say('관찰 중… 탁구공이 몇 번 오르내리는지 세어 보자.');
        timer = setInterval(() => { tt = Math.min(1, tt + 0.01); pts.push([GX + GW * tt, YC - AM * Math.sin(2 * Math.PI * f * tt)]); draw();
          if (tt >= 1) { clearInterval(timer); timer = null; say(`1초 동안 ${f}번 진동했다 → 진동수 ${f} Hz, 주기 ${f === 1 ? '1' : f === 2 ? '0.5' : '0.25'}초. 진동수가 클수록 주기는 짧다.`); } }, 30); });
      draw(); say('‘느리게’가 선택되어 있다. ‘1초 관찰’을 눌러 보자.');
    }
  };
})();

/* 3-1-2 물체를 보는 과정과 평면거울의 상 — 실험실 (덱 접두어 ms2312) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const arrow = (API, g, x1, y1, x2, y2, col, w, dash) => { const a = {x1, y1, x2, y2, stroke: col, 'stroke-width': w}; if (dash) a['stroke-dasharray'] = dash; API.mk('line', a, g);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    API.mk('path', {d: `M${mx + ux * 9} ${my + uy * 9} L${mx - ux * 7 - uy * 7} ${my - uy * 7 + ux * 7} L${mx - ux * 7 + uy * 7} ${my - uy * 7 - ux * 7} Z`, fill: col}, g); };
  const eyeAt = (API, g, x, y, look) => { API.mk('ellipse', {cx: x, cy: y, rx: 22, ry: 13, fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 3}, g); API.mk('circle', {cx: x + (look || -6), cy: y + 1, r: 6, fill: '#3B4A5E'}, g); };

  window.DECK_LABS = {
    /* 102–103쪽: 물체를 보는 과정 */
    ms2312see(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let sc = 'book', on = true, path = false, wrong = false;
      const say = s => { O('msg').textContent = s; };
      const S = {
        book: {name: '책', src: [110, 70], seg: [[[110, 70], [300, 300]], [[300, 300], [470, 190]]], eye: [470, 190], srcName: '전등'},
        fish: {name: '물고기', src: [156, 70], seg: [[[156, 70], [230, 180]], [[230, 180], [300, 330]], [[300, 330], [370, 180]], [[370, 180], [440, 80]]], eye: [440, 80], srcName: '전등'},
        moon: {name: '달', src: [60, 330], seg: [[[60, 330], [300, 100]], [[300, 100], [470, 330]]], eye: [470, 330], srcName: '태양'}
      };
      function draw(){
        g.innerHTML = ''; const s = S[sc], dark = !on;
        const bg = sc === 'moon' ? '#141B2B' : (dark ? '#1E2533' : '#FFF7DF');
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: bg}, g);
        const ink = (sc === 'moon' || dark) ? '#E6EEF6' : API.COL.ink;
        if (sc === 'book') {
          API.mk('line', {x1: 110, y1: 0, x2: 110, y2: 52, stroke: '#5B6B8E', 'stroke-width': 3}, g);
          API.mk('circle', {cx: 110, cy: 70, r: 18, fill: on ? '#F6C343' : '#4A5468'}, g);
          API.mk('rect', {x: 180, y: 320, width: 240, height: 16, fill: dark ? '#2B3447' : '#C98B4E'}, g);
          API.mk('rect', {x: 260, y: 300, width: 80, height: 20, fill: dark ? '#2B3447' : '#4F8FD6'}, g);
          eyeAt(API, g, 470, 190, -6);
          T(g, 110, 120, '전등', {size: 16, anchor: 'middle', fill: ink}); T(g, 300, 360, '책', {size: 16, anchor: 'middle', fill: ink}); T(g, 470, 226, '눈', {size: 16, anchor: 'middle', fill: ink});
        } else if (sc === 'fish') {
          API.mk('circle', {cx: 156, cy: 70, r: 18, fill: on ? '#F6C343' : '#4A5468'}, g);
          API.mk('rect', {x: 160, y: 180, width: 260, height: 220, fill: dark ? '#22304A' : '#CFE6F7'}, g);
          API.mk('path', {d: 'M160 150 L160 400 L420 400 L420 150', fill: 'none', stroke: '#5B6B8E', 'stroke-width': 5}, g);
          API.mk('path', {d: 'M276 330 q24 -18 48 0 q-24 18 -48 0 Z M324 330 l16 -11 l0 22 Z', fill: dark ? '#3A4256' : '#F6A623'}, g);
          [230, 370].forEach(x => API.mk('line', {x1: x, y1: 130, x2: x, y2: 240, stroke: '#9AA6B2', 'stroke-width': 1.5, 'stroke-dasharray': '5 5'}, g));
          eyeAt(API, g, 440, 80, -5);
          T(g, 156, 118, '전등', {size: 16, anchor: 'middle', fill: ink}); T(g, 300, 372, '물고기', {size: 16, anchor: 'middle', fill: ink}); T(g, 470, 70, '눈', {size: 16, fill: ink});
          T(g, 430, 176, '공기', {size: 16, fill: ink}); T(g, 430, 200, '물', {size: 16, fill: ink});
        } else {
          [[120, 40], [200, 70], [420, 50], [500, 120], [380, 200], [140, 180]].forEach(([x, y]) => API.mk('circle', {cx: x, cy: y, r: 2, fill: '#E6EEF6'}, g));
          API.mk('circle', {cx: 60, cy: 330, r: 40, fill: on ? '#F6C343' : '#4A5468'}, g);
          API.mk('circle', {cx: 300, cy: 100, r: 30, fill: on ? '#ECEFF3' : '#2B3447'}, g);
          API.mk('rect', {x: 380, y: 370, width: 180, height: 70, fill: '#2E4A3A'}, g);
          eyeAt(API, g, 470, 330, -5);
          T(g, 60, 392, '태양', {size: 16, anchor: 'middle', fill: ink}); T(g, 300, 152, '달', {size: 16, anchor: 'middle', fill: ink}); T(g, 470, 300, '눈', {size: 16, anchor: 'middle', fill: ink});
        }
        if (on && !path && !wrong) { const [sx, sy] = s.src; for (let a = 0; a < 360; a += 30) API.mk('line', {x1: sx, y1: sy, x2: sx + 60 * Math.cos(a * Math.PI / 180), y2: sy + 60 * Math.sin(a * Math.PI / 180), stroke: '#F6C343', 'stroke-width': 2, opacity: 0.6}, g); }
        if (path && on) s.seg.forEach(([[x1, y1], [x2, y2]], k) => { arrow(API, g, x1, y1, x2, y2, '#E53935', 4); T(g, (x1 + x2) / 2 + 10, (y1 + y2) / 2 - 10, `${k + 1}`, {size: 17, weight: 700, fill: '#E53935'}); });
        if (wrong) { const [ex, ey] = s.eye, [tx, ty] = s.seg[s.seg.length - 1][0];
          arrow(API, g, ex, ey, tx, ty, '#9AA6B2', 3, '8 6');
          const mx = (ex + tx) / 2, my = (ey + ty) / 2; API.mk('path', {d: `M${mx - 18} ${my - 18} L${mx + 18} ${my + 18} M${mx + 18} ${my - 18} L${mx - 18} ${my + 18}`, stroke: '#C62828', 'stroke-width': 6}, g); }
        T(g, 544, 30, `장면: ${s.name}`, {size: 18, anchor: 'end', weight: 700, fill: ink});
      }
      const btns = ['book', 'fish', 'moon'];
      btns.forEach(k => O(k).addEventListener('click', () => { sc = k; on = true; path = false; wrong = false; O('light').textContent = '광원 끄기'; btns.forEach(b => O(b).classList.toggle('on', b === k)); draw(); say(`${({book: '책을', fish: '물고기를', moon: '달을'})[k]} 보는 장면이다. ‘경로 보기’를 눌러 보자.`); }));
      O('path').addEventListener('click', () => { path = true; wrong = false; draw();
        if (!on) { say(`${S[sc].srcName}의 빛이 없어 물체에서 반사되는 빛이 없다. 그래서 보이지 않는다.`); return; }
        say(sc === 'book' ? '전등에서 나온 빛이 책에서 반사되어 눈으로 들어온다.' : sc === 'fish' ? '전등 빛이 수면에서 굴절 → 물고기에서 반사 → 수면에서 굴절하여 눈으로 들어온다.' : '태양에서 나온 빛이 달에서 반사되어 눈으로 들어온다.'); });
      O('light').addEventListener('click', () => { on = !on; wrong = false; O('light').textContent = on ? '광원 끄기' : '광원 켜기'; draw();
        say(on ? '광원을 켰다. 다시 ‘경로 보기’를 눌러 보자.' : `${S[sc].srcName}의 빛이 없으면 ${S[sc].name}에서 반사되어 눈에 들어오는 빛도 없다. 그래서 보이지 않는다.`); });
      O('wrong').addEventListener('click', () => { wrong = true; path = false; draw(); say('아니다! 눈에서는 빛이 나가지 않는다. 빛은 광원에서 나와 물체를 거쳐 눈으로 들어온다.'); });
      draw(); say('책을 보는 장면이다. ‘경로 보기’를 눌러 보자.');
    },

    /* 104쪽 해 보기: 평면거울에 의한 상의 특징 */
    ms2312grid(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const MY = 210, C = 30, X = 180, SM = 460, GR = 340; let d = 3, dots = [], put = false;
      const say = s => { O('msg').textContent = s; };
      const pin = (x, col, dash, op) => { const a = {d: `M${x} ${GR} L${x} ${GR - 80}`, stroke: col, 'stroke-width': 5, fill: 'none', opacity: op}; if (dash) a['stroke-dasharray'] = dash; API.mk('path', a, g);
        const c = {cx: x, cy: GR - 88, r: 10, fill: dash ? 'none' : col, stroke: col, 'stroke-width': 3, opacity: op}; if (dash) c['stroke-dasharray'] = '4 3'; API.mk('circle', c, g); };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 360, height: 440, rx: 14, fill: '#FBFDF6'}, g);
        for (let x = 0; x <= 360; x += C) API.mk('line', {x1: x, y1: 0, x2: x, y2: 440, stroke: '#CFE3C6', 'stroke-width': 1}, g);
        for (let y = 0; y <= 440; y += C) API.mk('line', {x1: 0, y1: y, x2: 360, y2: y, stroke: '#CFE3C6', 'stroke-width': 1}, g);
        API.mk('rect', {x: 20, y: MY - 4, width: 320, height: 8, fill: '#BFD9EE', stroke: '#5B6B8E', 'stroke-width': 2}, g);
        T(g, 344, MY - 12, '거울(기준선)', {size: 16, anchor: 'end', weight: 700, fill: '#3B4A5E'});
        T(g, 12, 24, '위에서 본 모습', {size: 16, weight: 700});
        dots.forEach(k => API.mk('circle', {cx: X, cy: MY - k * C, r: 5, fill: '#2B2B2B'}, g));
        API.mk('circle', {cx: X, cy: MY - d * C, r: 13, fill: 'none', stroke: '#E53935', 'stroke-width': 3, 'stroke-dasharray': '5 4', opacity: 0.6}, g);
        if (put) { API.mk('circle', {cx: X, cy: MY - d * C, r: 13, fill: '#1F6FB2', opacity: 0.85}, g); T(g, X + 22, MY - d * C + 6, '(나)', {size: 16, weight: 700, fill: '#1F6FB2'}); }
        else T(g, X + 22, MY - d * C + 6, '상', {size: 16, weight: 700, fill: '#C62828'});
        API.mk('circle', {cx: X, cy: MY + d * C, r: 13, fill: '#E53935'}, g); T(g, X + 22, MY + d * C + 6, '(가)', {size: 16, weight: 700, fill: '#C62828'});
        API.mk('line', {x1: X - 40, y1: MY + 6, x2: X - 40, y2: MY + d * C, stroke: '#5B6B8E', 'stroke-width': 2}, g); T(g, X - 48, MY + d * C / 2 + 6, `${d}칸`, {size: 16, anchor: 'end', fill: '#3B4A5E'});
        if (dots.includes(d)) { API.mk('line', {x1: X - 40, y1: MY - 6, x2: X - 40, y2: MY - d * C, stroke: '#5B6B8E', 'stroke-width': 2}, g); T(g, X - 48, MY - d * C / 2 + 6, `${d}칸`, {size: 16, anchor: 'end', fill: '#3B4A5E'}); }
        /* 옆에서 본 모습 */
        API.mk('rect', {x: 372, y: 0, width: 188, height: 440, rx: 14, fill: '#F7F9FC'}, g);
        T(g, 384, 24, '옆에서 본 모습', {size: 16, weight: 700});
        API.mk('line', {x1: 380, y1: GR, x2: 552, y2: GR, stroke: '#5B6B8E', 'stroke-width': 2}, g);
        API.mk('rect', {x: SM - 3, y: 150, width: 6, height: GR - 150, fill: '#BFD9EE', stroke: '#5B6B8E'}, g);
        pin(SM - d * 12, '#E53935', null, 1); pin(SM + d * 12, '#E53935', '6 4', 0.6); if (put) pin(SM + d * 12, '#1F6FB2', null, 0.85);
        T(g, 384, 372, '기록', {size: 16, weight: 700});
        const rec = dots.slice(-2);
        rec.forEach((k, i) => T(g, 384, 396 + i * 22, `물체 ${k}칸 → 상 ${k}칸`, {size: 16, fill: '#3B4A5E'}));
      }
      const move = v => { const n = Math.max(1, Math.min(6, v)); if (n === d) { say(n === 1 ? '더 가까이 놓을 수 없다.' : '더 멀리 놓을 수 없다.'); return; } d = n; put = false; draw(); say(`(가)를 거울에서 ${d}칸 떨어뜨렸다. 거울 뒤쪽에 상이 보인다. 점을 찍어 보자.`); };
      O('near').addEventListener('click', () => move(d - 1)); O('far').addEventListener('click', () => move(d + 1));
      O('dot').addEventListener('click', () => { if (!dots.includes(d)) dots.push(d); draw(); say(`점을 찍었다. 물체–거울 ${d}칸, 거울–상 ${d}칸으로 두 거리가 같다.`); });
      O('put').addEventListener('click', () => { put = true; draw(); say('(나)를 상의 위치에 세우니 상과 꼭 겹친다. 상의 크기는 물체의 크기와 같다.'); });
      O('reset').addEventListener('click', () => { d = 3; dots = []; put = false; draw(); say('처음 상태이다. (가)를 옮기며 상의 위치를 찾아보자.'); });
      draw(); say('(가)가 거울에서 3칸 떨어져 있다. 반투명 거울 뒤쪽에 상이 보인다.');
    },

    /* 105쪽 그림 III-6: 평면거울에서 상이 생기는 원리 */
    ms2312ray(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const MX = 330, OBJS = [[200, 230], [250, 170]], EYES = [[100, 110], [90, 350], [180, 60]];
      let st = 0, oi = 0, ei = 0;
      const say = s => { O('msg').textContent = s; };
      const MSG = ['물체, 평면거울, 눈이 있다. ‘다음 단계’를 눌러 보자.',
        '➊ 물체에서 반사된 빛이 거울에 도달하여 반사 법칙에 따라 반사된다. 그중 일부가 눈으로 들어온다.',
        '➋ 눈으로 들어온 반사 광선을 거울 뒤쪽으로 연장하면 한 점에서 만난다.',
        '➌ 눈은 연장선이 만난 점에서 빛이 오는 것으로 인식한다. 이곳이 상의 위치이다. 물체–거울 거리 = 거울–상 거리.'];
      function draw(){
        g.innerHTML = '';
        const [ox, oy] = OBJS[oi], [ex, ey] = EYES[ei], ix = 2 * MX - ox, iy = oy;
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F7F9FC'}, g);
        API.mk('rect', {x: MX, y: 20, width: 230, height: 400, fill: '#E9EEF4'}, g);
        API.mk('rect', {x: MX - 4, y: 20, width: 10, height: 400, fill: '#BFD9EE', stroke: '#5B6B8E', 'stroke-width': 2}, g);
        T(g, MX + 14, 44, '거울 뒤쪽', {size: 16, fill: '#5B6B8E'}); T(g, MX - 10, 436, '평면거울', {size: 16, anchor: 'end', weight: 700, fill: '#3B4A5E'});
        if (st >= 1) {
          for (let y = 50; y <= 400; y += 50) { API.mk('line', {x1: ox, y1: oy, x2: MX, y2: y, stroke: '#F4A6A3', 'stroke-width': 1.5}, g);
            const dx = MX - ix, dy = y - iy, L = Math.hypot(dx, dy); API.mk('line', {x1: MX, y1: y, x2: MX + dx / L * 260, y2: y + dy / L * 260, stroke: '#F4A6A3', 'stroke-width': 1.5}, g); }
        }
        const hits = [ey - 12, ey + 12].map(py => [MX, iy + (py - iy) * (MX - ix) / (ex - ix), ex, py]);
        if (st >= 1) hits.forEach(([mx, my, px, py]) => { arrow(API, g, ox, oy, mx, my, '#E53935', 3); arrow(API, g, mx, my, px, py, '#E53935', 3); });
        if (st >= 2) hits.forEach(([mx, my]) => API.mk('line', {x1: mx, y1: my, x2: ix, y2: iy, stroke: '#2E9E6A', 'stroke-width': 2.5, 'stroke-dasharray': '7 5'}, g));
        API.mk('circle', {cx: ox, cy: oy, r: 11, fill: '#E53935'}, g); T(g, ox, oy - 20, '물체', {size: 16, anchor: 'middle', weight: 700, fill: '#C62828'});
        if (st >= 3) {
          API.mk('circle', {cx: ix, cy: iy, r: 11, fill: 'none', stroke: '#E53935', 'stroke-width': 3, 'stroke-dasharray': '4 3'}, g); T(g, ix, iy - 20, '상', {size: 16, anchor: 'middle', weight: 700, fill: '#C62828'});
          const yy = Math.min(oy + 60, 405);
          API.mk('line', {x1: ox, y1: yy, x2: MX, y2: yy, stroke: '#3B4A5E', 'stroke-width': 2}, g); API.mk('line', {x1: MX + 6, y1: yy, x2: ix, y2: yy, stroke: '#3B4A5E', 'stroke-width': 2}, g);
          T(g, (ox + MX) / 2, yy - 8, `${(MX - ox) / 10}칸`, {size: 16, anchor: 'middle', fill: '#3B4A5E'}); T(g, (MX + ix) / 2, yy - 8, `${(ix - MX) / 10}칸`, {size: 16, anchor: 'middle', fill: '#3B4A5E'});
        } else if (st === 2) API.mk('circle', {cx: ix, cy: iy, r: 6, fill: '#2E9E6A'}, g);
        eyeAt(API, g, ex, ey, 6); T(g, ex, ey - 22, '눈', {size: 16, anchor: 'middle', weight: 700});
        T(g, 16, 30, `단계 ${st} / 3`, {size: 17, weight: 700});
      }
      O('next').addEventListener('click', () => { if (st === 3) { say('마지막 단계이다. 눈이나 물체를 옮겨 보자.'); return; } st++; draw(); say(MSG[st]); });
      O('reset').addEventListener('click', () => { st = 0; oi = 0; ei = 0; draw(); say(MSG[0]); });
      O('eye').addEventListener('click', () => { ei = (ei + 1) % EYES.length; draw();
        say(st >= 2 ? '눈의 위치를 바꾸어도 연장선은 같은 점에서 만난다. 상의 위치는 그대로이다.' : '눈을 옮겼다. 단계를 끝까지 넘겨 상의 위치를 확인해 보자.'); });
      O('obj').addEventListener('click', () => { oi = (oi + 1) % OBJS.length; draw();
        say(st >= 3 ? `물체가 거울에서 ${(MX - OBJS[oi][0]) / 10}칸 떨어지니 상도 거울 뒤쪽 ${(MX - OBJS[oi][0]) / 10}칸에 생긴다.` : '물체를 옮겼다. 단계를 넘겨 상의 위치를 찾아보자.'); });
      draw(); say(MSG[0]);
    }
  };
})();

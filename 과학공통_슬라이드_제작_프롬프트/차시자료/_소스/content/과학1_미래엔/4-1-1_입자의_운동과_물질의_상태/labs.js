/* 4-1-1 입자의 운동과 물질의 상태 — 실험실 (덱 접두어 ms1411) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const rng = seed => { let r = seed; return () => { r = (r * 16807) % 2147483647; return r / 2147483647; }; };

  window.DECK_LABS = {
    /* 탐구(116–117쪽, 과1-탐06) 가상 실험. 입자의 움직임을 무작위 걸음으로 단순화했다. 실제 확산은 훨씬 오래 걸린다. */
    ms1411diff(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const TMAX = 220, CX = 280, CY = 240, R = 175;
      let mode = null, t = 0, timer = null, rand = rng(11), P = [], dots = [], order = [];
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      function init(){
        rand = rng(11); t = 0; order = [];
        if (mode === 0) P = Array.from({length: 70}, () => ({x: CX + (rand() - 0.5) * 40, y: 380 + (rand() - 0.5) * 16}));
        else if (mode === 1) {
          P = Array.from({length: 60}, () => ({x: CX + (rand() - 0.5) * 16, y: CY + (rand() - 0.5) * 16}));
          dots = [];
          for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.3; dots.push({x: CX + Math.cos(a) * 70, y: CY + Math.sin(a) * 70, ring: 0, on: false}); }
          for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; dots.push({x: CX + Math.cos(a) * 135, y: CY + Math.sin(a) * 135, ring: 1, on: false}); }
        } else P = [];
      }
      function draw(){
        g.innerHTML = '';
        O('m0').classList.toggle('on', mode === 0); O('m1').classList.toggle('on', mode === 1);
        if (mode === null) { T(g, 280, 230, '탐구를 먼저 고르자', {size: 20, anchor: 'middle', fill: '#5B6B7F'}); return; }
        if (mode === 0) {
          API.mk('rect', {x: 60, y: 70, width: 440, height: 340, fill: '#E6F2FB'}, g);
          API.mk('path', {d: 'M60 40 L60 410 L500 410 L500 40', fill: 'none', stroke: '#5B6B7F', 'stroke-width': 5}, g);
          P.forEach(p => API.mk('circle', {cx: p.x, cy: p.y, r: 6, fill: '#6A3FB5'}, g));
          T(g, 280, 30, '비커 속 물 (젓지 않음)', {size: 18, anchor: 'middle', fill: '#5B6B7F'});
        } else {
          API.mk('circle', {cx: CX, cy: CY, r: R, fill: '#FFFFFF', stroke: '#9AA6B2', 'stroke-width': 5}, g);
          dots.forEach(d => API.mk('circle', {cx: d.x, cy: d.y, r: 16, fill: d.on ? '#F2CC4E' : '#3BA55C', stroke: '#FFFFFF', 'stroke-width': 2}, g));
          P.forEach(p => API.mk('circle', {cx: p.x, cy: p.y, r: 4, fill: '#B5651D'}, g));
          API.mk('circle', {cx: CX, cy: CY, r: 10, fill: 'none', stroke: '#B5651D', 'stroke-width': 2, 'stroke-dasharray': '3 3'}, g);
          T(g, 10, 30, '● BTB 방울', {size: 17, fill: '#2E7D32'});
          T(g, 10, 54, '· 아세트산 입자', {size: 17, fill: '#8A4A10'});
        }
        API.mk('rect', {x: 360, y: 418, width: 180, height: 12, rx: 6, fill: '#E3E7EC'}, g);
        API.mk('rect', {x: 360, y: 418, width: 180 * t / TMAX, height: 12, rx: 6, fill: '#1F6FD1'}, g);
        T(g, 350, 430, '시간', {size: 16, anchor: 'end', fill: '#5B6B7F'});
      }
      function step(){
        const sz = mode === 0 ? 24 : 8;
        P.forEach(p => {
          p.x += (rand() - 0.5) * 2 * sz; p.y += (rand() - 0.5) * 2 * sz;
          if (mode === 0) { p.x = Math.max(68, Math.min(492, p.x)); p.y = Math.max(78, Math.min(402, p.y)); }
          else { const dx = p.x - CX, dy = p.y - CY, d = Math.hypot(dx, dy); if (d > R - 8) { p.x = CX + dx / d * (R - 8); p.y = CY + dy / d * (R - 8); } }
        });
        if (mode === 1) dots.forEach((d, i) => { if (!d.on && P.some(p => Math.hypot(p.x - d.x, p.y - d.y) < 20)) { d.on = true; order.push(i); } });
        t++; draw();
        if (t >= TMAX) { clearInterval(timer); timer = null; finish(); }
      }
      function finish(){
        if (mode === 0) {
          const top = P.filter(p => p.y < 240).length;
          say(`물을 젓지 않았는데도 잉크 입자가 위쪽까지 퍼졌다(위쪽 절반에 ${top}개). 잉크 입자가 스스로 움직이기 때문이다.`);
        } else {
          const inner = dots.filter(d => d.ring === 0 && d.on).length, outer = dots.filter(d => d.ring === 1 && d.on).length;
          const firstOuter = order.findIndex(i => dots[i].ring === 1), lastInner = order.map(i => dots[i].ring).lastIndexOf(0);
          const inFirst = firstOuter === -1 || lastInner < firstOuter || inner >= 5;
          say(`안쪽 BTB ${inner}/6, 바깥쪽 ${outer}/10이 노랗게 변했다. ${inFirst ? '중앙에 가까운 방울부터' : '대체로 가까운 방울부터'} 변했다. 아세트산 입자가 스스로 움직여 사방으로 퍼지기 때문이다.`);
        }
      }
      [0, 1].forEach(k => O('m' + k).addEventListener('click', () => {
        if (timer) return say('실험이 진행 중이다. 끝난 뒤 바꾸자.');
        mode = k; init(); draw();
        say(k === 0 ? '탐구 1: 비커 바닥 쪽에 잉크를 천천히 넣었다. 시작을 누르자.' : '탐구 2: 페트리 접시 중앙에 식초를 떨어뜨리고 뚜껑을 덮었다. 시작을 누르자.');
      }));
      O('go').addEventListener('click', () => {
        if (mode === null) return say('먼저 탐구 1 또는 탐구 2를 고르자.');
        if (timer) return say('관찰 중이다.');
        init(); draw(); say('관찰 중… 젓지 않고 지켜보자.');
        timer = setInterval(step, 40);
      });
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } mode = null; init(); draw(); say('탐구를 고르고 시작을 누르자.'); });
      draw(); say('탐구를 고르고 시작을 누르자.');
    },

    /* 해 보기(118쪽) 가상 실험. 질량 감소를 지수 함수로 단순화했고, 바름 넓이·바람에 따른 증발 속도는 수업용 값이다. */
    ms1411evap(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const M0 = 2.00, TMIN = 10, AREA = [1, 0.35], WIND = [1, 1.8], K = 0.06;
      let sp = null, wd = null, t = 0, timer = null, rand = rng(5), fly = [], runs = {};
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      const kk = () => K * AREA[sp] * WIND[wd];
      const mass = tt => M0 * Math.exp(-kk() * tt);
      const GX = tt => 320 + tt * 20, GY = m => 250 - m * 90;
      const NAME = (a, b) => `${['넓게', '뭉침'][a]}·${['바람 없음', '바람'][b]}`;
      function draw(){
        g.innerHTML = '';
        ['s0', 's1'].forEach((k, i) => O(k).classList.toggle('on', sp === i));
        ['w0', 'w1'].forEach((k, i) => O(k).classList.toggle('on', wd === i));
        /* 저울 */
        API.mk('rect', {x: 20, y: 330, width: 260, height: 70, rx: 10, fill: '#3B4A5E'}, g);
        API.mk('rect', {x: 90, y: 345, width: 120, height: 40, rx: 6, fill: '#C9F2D3'}, g);
        const m = sp === null || wd === null ? M0 : mass(t / 10);
        T(g, 150, 374, `${m.toFixed(2)} g`, {size: 22, anchor: 'middle', weight: 700, fill: '#1B5E20'});
        API.mk('rect', {x: 40, y: 312, width: 220, height: 18, rx: 4, fill: '#C8D0D8'}, g);
        API.mk('ellipse', {cx: 150, cy: 308, rx: 100, ry: 8, fill: '#F4EEDF', stroke: '#C9B98F', 'stroke-width': 2}, g);
        if (sp !== null) {
          const left = m / M0;
          if (sp === 0) API.mk('ellipse', {cx: 150, cy: 304, rx: 86, ry: 3 + 3 * left, fill: '#9FD8B3', opacity: 0.5 + 0.5 * left}, g);
          else API.mk('ellipse', {cx: 150, cy: 300, rx: 20 + 10 * left, ry: 6 + 6 * left, fill: '#9FD8B3', opacity: 0.5 + 0.5 * left}, g);
        }
        fly.forEach(f => API.mk('circle', {cx: f.x, cy: f.y, r: 6, fill: '#2E9E6A', opacity: Math.max(0.15, f.y / 300)}, g));
        if (wd === 1) { T(g, 26, 120, '바람 →', {size: 18, fill: '#1F6FD1', weight: 700}); }
        /* 그래프 */
        API.mk('path', {d: `M320 60 L320 250 L545 250`, fill: 'none', stroke: '#3B4A5E', 'stroke-width': 2.5}, g);
        T(g, 326, 54, '질량(g)', {size: 16, fill: '#5B6B7F'});
        T(g, 430, 274, '시간(분)', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        T(g, 320, 270, '0', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        [1, 2].forEach(v => T(g, 312, GY(v) + 6, `${v}`, {size: 16, anchor: 'end', fill: '#5B6B7F'}));
        T(g, GX(10), 270, '10', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        const COL = {'0,0': '#2E9E6A', '1,0': '#8E44AD', '0,1': '#1F6FD1', '1,1': '#E07A3F'};
        Object.entries(runs).forEach(([key, arr]) => {
          if (arr.length < 2) return;
          API.mk('polyline', {points: arr.map(([tt, mm]) => `${GX(tt)},${GY(mm)}`).join(' '), fill: 'none', stroke: COL[key], 'stroke-width': 3.5}, g);
        });
        /* 결과 표 */
        let y = 300;
        T(g, 320, y, '10분 뒤 질량', {size: 17, weight: 700}); y += 4;
        Object.entries(runs).forEach(([key, arr]) => {
          const [a, b] = key.split(',').map(Number), last = arr[arr.length - 1];
          if (last[0] < TMIN) return;
          y += 26;
          API.mk('rect', {x: 320, y: y - 13, width: 14, height: 14, fill: COL[key]}, g);
          T(g, 342, y, `${NAME(a, b)}: ${last[1].toFixed(2)} g`, {size: 17});
        });
      }
      function tick(){
        t++;
        const key = `${sp},${wd}`, tt = t / 10;
        runs[key].push([tt, mass(tt)]);
        const n = Math.round(kk() * 20 + rand());
        for (let k = 0; k < n; k++) fly.push({x: sp === 0 ? 70 + rand() * 160 : 130 + rand() * 40, y: 296, vx: (wd ? 3 : 0) + (rand() - 0.5) * 2});
        fly.forEach(f => { f.y -= 7; f.x += f.vx; });
        fly = fly.filter(f => f.y > 70 && f.x < 290);
        draw();
        if (tt >= TMIN) {
          clearInterval(timer); timer = null; fly = []; draw();
          const m = mass(TMIN), done = Object.values(runs).filter(a => a[a.length - 1][0] >= TMIN).length;
          say(`10분 뒤 질량 ${M0.toFixed(2)} g → ${m.toFixed(2)} g (${(M0 - m).toFixed(2)} g 줄었다). 소독제 입자가 기체가 되어 공기 중으로 날아갔다.${done >= 2 ? ' 그래프로 다른 조건과 비교해 보자.' : ''}`);
        }
      }
      ['s0', 's1'].forEach((k, i) => O(k).addEventListener('click', () => { if (timer) return say('관찰 중이다.'); sp = i; t = 0; draw(); say(i === 0 ? '거름종이에 넓게 펴 발랐다.' : '거름종이 한곳에 뭉쳐 두었다.'); }));
      ['w0', 'w1'].forEach((k, i) => O(k).addEventListener('click', () => { if (timer) return say('관찰 중이다.'); wd = i; t = 0; draw(); say(i === 0 ? '바람이 없는 곳에 두었다.' : '선풍기 바람을 쐬게 했다.'); }));
      O('go').addEventListener('click', () => {
        if (sp === null || wd === null) return say('먼저 바르는 방법과 바람 여부를 고르자.');
        if (timer) return say('관찰 중이다.');
        t = 0; fly = []; rand = rng(5); runs[`${sp},${wd}`] = [[0, M0]]; draw(); say('관찰 중… 저울의 숫자를 보자.');
        timer = setInterval(tick, 60);
      });
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } sp = null; wd = null; t = 0; fly = []; runs = {}; draw(); say('조건을 고르고 관찰 시작을 누르자.'); });
      draw(); say('조건을 고르고 관찰 시작을 누르자.');
    },

    /* 물질의 상태(120–121쪽) 입자 모형. 입자 수와 빠르기는 수업용으로 정했다. */
    ms1411state(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const INFO = [
        ['고체', '#1F6FD1', ['거리: 매우 가깝다', '배열: 규칙적', '운동: 제자리에서 진동'], '모양·부피 일정'],
        ['액체', '#2E9E6A', ['거리: 고체보다 멀다', '배열: 고체보다 불규칙', '운동: 비교적 자유롭게'], '모양 변함·부피 일정'],
        ['기체', '#E07A3F', ['거리: 매우 멀다', '배열: 매우 불규칙', '운동: 더욱 자유롭게'], '모양·부피 모두 변함']
      ];
      let st = null, wide = false, top = 90, P = [], rand = rng(3), timer = null;
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      const box = () => wide ? {x0: 20, x1: 330, y0: 250, y1: 410} : {x0: 100, x1: 250, y0: top, y1: 410};
      function init(){
        rand = rng(3); P = [];
        const b = box();
        if (st === 0) { for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) P.push({hx: b.x0 + 30 + c * 30, hy: b.y1 - 20 - r * 30}); P.forEach(p => { p.x = p.hx; p.y = p.hy; }); }
        if (st === 1) { const cols = Math.floor((b.x1 - b.x0 - 20) / 30); for (let k = 0; k < 12; k++) P.push({x: b.x0 + 26 + (k % cols) * 30 + (rand() - 0.5) * 6, y: b.y1 - 20 - Math.floor(k / cols) * 28}); }
        if (st === 2) { for (let k = 0; k < 8; k++) P.push({x: b.x0 + 20 + rand() * (b.x1 - b.x0 - 40), y: b.y0 + 20 + rand() * (b.y1 - b.y0 - 40), a: rand() * 6.28}); }
      }
      function liquidTop(){ const b = box(); return b.y1 - 12 * 1500 / (b.x1 - b.x0); }
      function draw(){
        g.innerHTML = '';
        ['p0', 'p1', 'p2'].forEach((k, i) => O(k).classList.toggle('on', st === i));
        O('box').textContent = wide ? '처음 용기로 옮기기' : '넓은 용기로 옮기기';
        const b = box();
        API.mk('path', {d: `M${b.x0} ${wide ? b.y0 : 60} L${b.x0} ${b.y1} L${b.x1} ${b.y1} L${b.x1} ${wide ? b.y0 : 60}`, fill: 'none', stroke: '#5B6B7F', 'stroke-width': 5}, g);
        if (wide) API.mk('line', {x1: b.x0, y1: b.y0, x2: b.x1, y2: b.y0, stroke: '#5B6B7F', 'stroke-width': 4}, g);
        else { API.mk('rect', {x: b.x0 + 3, y: top - 14, width: b.x1 - b.x0 - 6, height: 14, fill: '#9AA6B2'}, g); API.mk('rect', {x: (b.x0 + b.x1) / 2 - 6, y: 30, width: 12, height: top - 44, fill: '#9AA6B2'}, g); }
        if (st === null) { T(g, 175, 240, '상태를 고르자', {size: 18, anchor: 'middle', fill: '#5B6B7F'}); }
        else {
          const c = INFO[st][1];
          if (st === 1) API.mk('rect', {x: b.x0 + 3, y: liquidTop(), width: b.x1 - b.x0 - 6, height: b.y1 - liquidTop() - 3, fill: '#E3F4EA'}, g);
          P.forEach(p => API.mk('circle', {cx: p.x, cy: p.y, r: 12, fill: c}, g));
          T(g, 360, 90, INFO[st][0], {size: 30, weight: 700, fill: c});
          INFO[st][2].forEach((s, i) => T(g, 360, 140 + i * 36, s, {size: 19}));
          T(g, 360, 260, INFO[st][3], {size: 19, weight: 700, fill: '#3B4A5E'});
          if (!wide) T(g, 360, 300, `부피 칸 ${Math.round((410 - top) / 32)}`, {size: 17, fill: '#5B6B7F'});
        }
      }
      function step(){
        if (st === null) return;
        const b = box();
        if (st === 0) P.forEach(p => { p.x = p.hx + (rand() - 0.5) * 4; p.y = p.hy + (rand() - 0.5) * 4; });
        if (st === 1) { const lt = liquidTop(); P.forEach(p => { p.x += (rand() - 0.5) * 8; p.y += (rand() - 0.5) * 8; p.x = Math.max(b.x0 + 14, Math.min(b.x1 - 14, p.x)); p.y = Math.max(lt + 12, Math.min(b.y1 - 14, p.y)); });
          for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const dx = P[j].x - P[i].x, dy = P[j].y - P[i].y, d = Math.hypot(dx, dy) || 1; if (d < 25) { const f = (25 - d) / 2 / d; P[i].x -= dx * f; P[i].y -= dy * f; P[j].x += dx * f; P[j].y += dy * f; } } }
        if (st === 2) P.forEach(p => {
          p.a += (rand() - 0.5) * 0.4; p.x += Math.cos(p.a) * 7; p.y += Math.sin(p.a) * 7;
          if (p.x < b.x0 + 14 || p.x > b.x1 - 14) { p.a = Math.PI - p.a; p.x = Math.max(b.x0 + 14, Math.min(b.x1 - 14, p.x)); }
          if (p.y < b.y0 + 14 || p.y > b.y1 - 14) { p.a = -p.a; p.y = Math.max(b.y0 + 14, Math.min(b.y1 - 14, p.y)); }
        });
        draw();
      }
      const MSG = ['고체: 입자가 매우 가깝게 규칙적으로 배열되어 제자리에서 진동한다.', '액체: 입자가 고체보다 불규칙하게 배열되어 비교적 자유롭게 움직인다.', '기체: 입자 사이가 매우 멀고 용기 전체를 자유롭게 날아다닌다.'];
      ['p0', 'p1', 'p2'].forEach((k, i) => O(k).addEventListener('click', () => { st = i; top = 90; init(); draw(); say(MSG[i]); }));
      O('box').addEventListener('click', () => {
        if (st === null) return say('먼저 상태를 고르자.');
        wide = !wide; top = 90; init(); draw();
        if (!wide) return say('처음 용기로 다시 옮겼다.');
        say(['고체는 넓은 용기로 옮겨도 모양과 부피가 그대로다.', '액체는 넓은 용기 바닥을 따라 모양이 바뀌지만, 차지하는 부피는 그대로다.', '기체는 넓은 용기 전체로 퍼져 모양과 부피가 모두 바뀐다.'][st]);
      });
      O('push').addEventListener('click', () => {
        if (st === null) return say('먼저 상태를 고르자.');
        if (wide) return say('피스톤은 처음 용기에만 있다. 처음 용기로 옮기자.');
        if (st === 2) {
          if (top >= 250) return say('더 누르기 어렵다. 처음으로를 눌러 다시 해 보자.');
          top = Math.min(250, top + 80); P.forEach(p => { p.y = Math.max(top + 14, p.y); }); draw();
          return say('기체는 입자 사이 거리가 멀어 피스톤이 쑥 들어간다. 부피가 줄었다!');
        }
        say(st === 0 ? '고체는 입자 사이가 매우 가까워 눌러도 부피가 거의 변하지 않는다.' : '액체도 입자 사이가 가까워 눌러도 부피가 거의 변하지 않는다.');
      });
      O('reset').addEventListener('click', () => { st = null; wide = false; top = 90; P = []; draw(); say('상태를 고르고, 용기를 바꾸거나 피스톤을 눌러 보자.'); });
      draw(); say('상태를 고르고, 용기를 바꾸거나 피스톤을 눌러 보자.');
      timer = setInterval(step, 60);
    }
  };
})();

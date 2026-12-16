/* 4-1-2 물질의 상태 변화 — 실험실 (덱 접두어 ms1412) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const rng = seed => { let r = seed; return () => { r = (r * 16807) % 2147483647; return r / 2147483647; }; };
  const arrow = (API, g, x1, y1, x2, y2, col, w) => {
    API.mk('line', {x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, g);
    const a = Math.atan2(y2 - y1, x2 - x1), L = 8 + w * 2;
    API.mk('path', {d: `M${x2} ${y2} L${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)} Z`, fill: col}, g);
  };
  const NAMES = ['융해', '응고', '기화', '액화', '승화(고체 → 기체)', '승화(기체 → 고체)'];

  window.DECK_LABS = {
    /* 상태 변화 이름 맞히기. 현상 8가지는 교과서 예와 수업용 예를 섞었다. */
    ms1412name(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['아이스크림이 녹아 흘러내린다.', 0], ['물이 얼어 고드름이 생긴다.', 1], ['젖은 빨래가 마른다.', 2], ['이른 새벽 풀잎에 이슬이 맺힌다.', 3],
        ['드라이아이스가 녹은 흔적 없이 작아진다.', 4], ['추운 겨울 나뭇잎에 서리가 생긴다.', 5], ['녹은 촛농이 식어서 굳는다.', 1], ['찬물이 든 컵 표면에 물방울이 맺힌다.', 3]
      ];
      /* 고체(S)·액체(L)·기체(G) 위치와 각 상태 변화 화살표 */
      const ARW = [[130, 300, 235, 205], [255, 225, 150, 320], [325, 205, 430, 300], [410, 320, 305, 225], [150, 350, 410, 350], [410, 390, 150, 390]];
      const LBL = [[160, 245], [235, 290], [400, 245], [330, 290], [280, 340], [280, 420]];
      let i = 0, sc = 0, done = false, res = [], pick = null;
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        for (let k = 0; k < 8; k++) {
          const f = res[k] === undefined ? '#FFFFFF' : res[k] ? '#2E9E6A' : '#E35D5B';
          API.mk('rect', {x: 10 + k * 68, y: 6, width: 60, height: 24, rx: 6, fill: f, stroke: '#9AA6B2', 'stroke-width': k === i && i < 8 ? 3 : 1.5}, g);
        }
        for (let k = 0; k < 6; k++) O('c' + k).classList.toggle('on', pick === k);
        if (i >= 8) {
          T(g, 280, 200, `${sc} / 8`, {size: 48, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 250, sc >= 7 ? '상태 변화를 잘 구분했다.' : '틀린 현상은 그림을 보며 다시 확인하자.', {size: 20, anchor: 'middle'});
          return;
        }
        API.mk('rect', {x: 10, y: 42, width: 540, height: 80, rx: 12, fill: '#FFF8EC', stroke: '#E0B070', 'stroke-width': 2}, g);
        T(g, 28, 72, `현상 ${i + 1}`, {size: 17, weight: 700, fill: '#8D5A3B'});
        T(g, 28, 106, Q[i][0], {size: 22, weight: 700});
        [[80, 330, '고체', '#1F6FD1', '#E8EEFB'], [280, 190, '액체', '#2E9E6A', '#E3F4EA'], [480, 330, '기체', '#E07A3F', '#FCE9D9']].forEach(([x, y, n, c, f]) => {
          API.mk('rect', {x: x - 55, y: y - 26, width: 110, height: 52, rx: 12, fill: f, stroke: c, 'stroke-width': 3}, g);
          T(g, x, y + 8, n, {size: 21, anchor: 'middle', weight: 700, fill: c});
        });
        ARW.forEach((a, k) => {
          const hot = done && k === Q[i][1], bad = done && k === pick && pick !== Q[i][1];
          arrow(API, g, ...a, hot ? '#2E7D32' : bad ? '#C62828' : '#C8D0D8', hot || bad ? 6 : 3);
          if (done && (hot || bad)) T(g, LBL[k][0], LBL[k][1], NAMES[k], {size: 18, anchor: 'middle', weight: 700, fill: hot ? '#2E7D32' : '#C62828'});
        });
      }
      for (let k = 0; k < 6; k++) O('c' + k).addEventListener('click', () => {
        if (i >= 8) return say('8가지를 모두 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 현상으로 넘어가자.');
        pick = k; done = true; const ok = k === Q[i][1]; res[i] = ok; if (ok) sc++; draw();
        say(ok ? `정답! ${NAMES[k]}이다.` : `아쉽다. ${NAMES[k]}가 아니라 ${NAMES[Q[i][1]]}이다. 초록 화살표를 보자.`);
      });
      O('nx').addEventListener('click', () => {
        if (i >= 8) return say('8가지를 모두 풀었다.');
        if (!done) return say('먼저 상태 변화의 이름을 고르자.');
        i++; done = false; pick = null; draw(); say(i >= 8 ? `끝! 8가지 중 ${sc}가지를 맞혔다.` : `현상 ${i + 1}이다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; pick = null; draw(); say('현상을 읽고 상태 변화의 이름을 고르자.'); });
      draw(); say('현상을 읽고 상태 변화의 이름을 고르자.');
    },

    /* 탐구(128–129쪽, 과1-탐07) 가상 실험. 질량과 높이 변화, 병 표면 물기의 질량(0.06 g)은 수업용 값이다. 물은 비교용으로 덧붙였다. */
    ms1412oil(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const SUB = [{n: '올리브유', j: '를', m: 12.48, h0: 150, h1: 128, liq: '#E8C547', sol: '#F3DE8A'}, {n: '물', j: '을', m: 12.86, h0: 150, h1: 172, liq: '#8EC5EC', sol: '#D7EEFA'}];
      let s = null, m1 = null, m2 = null, frozen = false, wet = false, f = 0, timer = null, read = null;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        ['o0', 'o1'].forEach((k, i) => O(k).classList.toggle('on', s === i));
        if (s === null) { T(g, 280, 220, '물질을 먼저 고르자', {size: 20, anchor: 'middle', fill: '#5B6B7F'}); return; }
        const S = SUB[s], h = S.h0 + (S.h1 - S.h0) * f, B = 330;
        if (f > 0) { API.mk('rect', {x: 40, y: 170, width: 200, height: 175, rx: 10, fill: '#EEF3F8', stroke: '#9AA6B2', 'stroke-width': 3}, g); T(g, 140, 368, '얼음 + 소금', {size: 17, anchor: 'middle', fill: '#5B6B7F'}); }
        API.mk('rect', {x: 95, y: B - h, width: 90, height: h, fill: f >= 1 ? S.sol : S.liq}, g);
        API.mk('rect', {x: 90, y: 110, width: 100, height: 224, rx: 10, fill: 'none', stroke: '#5B6B7F', 'stroke-width': 4}, g);
        API.mk('rect', {x: 100, y: 92, width: 80, height: 20, rx: 4, fill: '#3B4A5E'}, g);
        API.mk('rect', {x: 186, y: B - S.h0 - 3, width: 26, height: 6, fill: '#E35D5B'}, g);
        T(g, 218, B - S.h0 + (s === 0 ? -4 : 18), '처음', {size: 16, fill: '#C62828'});
        if (f >= 1) { API.mk('rect', {x: 186, y: B - S.h1 - 3, width: 26, height: 6, fill: '#1F6FD1'}, g); T(g, 218, B - S.h1 + (s === 0 ? 18 : -4), '얼린 후', {size: 16, fill: '#1F5FB4'}); }
        if (frozen && wet) [[100, 150], [170, 210], [120, 270], [176, 300]].forEach(([x, y]) => API.mk('circle', {cx: x, cy: y, r: 5, fill: '#5B9BD5', opacity: 0.8}, g));
        /* 저울 */
        API.mk('rect', {x: 330, y: 330, width: 210, height: 64, rx: 10, fill: '#3B4A5E'}, g);
        API.mk('rect', {x: 370, y: 344, width: 130, height: 38, rx: 6, fill: '#C9F2D3'}, g);
        T(g, 435, 371, read === null ? '0.00 g' : `${read.toFixed(2)} g`, {size: 22, anchor: 'middle', weight: 700, fill: '#1B5E20'});
        /* 기록 */
        T(g, 330, 40, `${S.n} 기록`, {size: 19, weight: 700});
        T(g, 330, 76, `얼리기 전 질량: ${m1 === null ? '?' : m1.toFixed(2) + ' g'}`, {size: 18});
        T(g, 330, 108, `얼린 후 질량: ${m2 === null ? '?' : m2.toFixed(2) + ' g'}`, {size: 18});
        T(g, 330, 140, `부피: ${f >= 1 ? (s === 0 ? '줄어듦' : '늘어남') : '?'}`, {size: 18});
        /* 입자 모형 */
        API.mk('rect', {x: 330, y: 170, width: 210, height: 130, rx: 10, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        const solid = f >= 1, gap = s === 1 && solid ? 34 : 26;
        for (let k = 0; k < 8; k++) {
          const x = solid ? 360 + (k % 4) * gap : 352 + [0, 40, 78, 120, 18, 60, 100, 150][k];
          const y = solid ? 270 - Math.floor(k / 4) * gap : 230 + [0, 18, -6, 14, 44, 38, 50, 36][k];
          API.mk('circle', {cx: x, cy: y, r: 10, fill: s === 0 ? '#C99A06' : '#1F6FD1'}, g);
        }
        T(g, 435, 192, solid ? '얼린 후 입자 배열' : '얼리기 전 입자 배열', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
      }
      ['o0', 'o1'].forEach((k, i) => O(k).addEventListener('click', () => {
        if (timer) return say('얼리는 중이다.');
        s = i; m1 = m2 = read = null; frozen = wet = false; f = 0; draw(); say(`${SUB[i].n}${SUB[i].j} 병에 넣고 색 테이프로 높이를 표시했다. 먼저 질량을 재자.`);
      }));
      O('w').addEventListener('click', () => {
        if (s === null) return say('먼저 물질을 고르자.');
        if (timer) return say('얼리는 중이다.');
        if (!frozen) { m1 = read = SUB[s].m; draw(); return say(`얼리기 전 질량은 ${m1.toFixed(2)} g이다. 이제 얼려 보자.`); }
        read = SUB[s].m + (wet ? 0.06 : 0);
        if (wet) { draw(); return say(`${read.toFixed(2)} g? 처음보다 0.06 g 크다. 병 표면에 수증기가 액화한 물기 때문이다. 물기를 닦고 다시 재자.`); }
        m2 = read; draw();
        say(`얼린 후 질량은 ${m2.toFixed(2)} g으로 처음과 같다. 부피는 ${s === 0 ? '줄었다. 입자가 규칙적으로 배열되고 거리가 가까워졌기 때문이다.' : '오히려 늘었다! 물은 얼 때 부피가 늘어나는 예외이다.'}`);
      });
      O('fz').addEventListener('click', () => {
        if (s === null) return say('먼저 물질을 고르자.');
        if (m1 === null) return say('먼저 얼리기 전 질량을 재자.');
        if (frozen || timer) return say('이미 얼렸다.');
        read = null; say('얼음과 소금을 섞은 비커에 넣어 얼리는 중…');
        timer = setInterval(() => {
          f = Math.min(1, f + 0.05); draw();
          if (f >= 1) { clearInterval(timer); timer = null; frozen = wet = true; draw(); say(`다 얼었다. 액면이 ${s === 0 ? '내려갔다' : '올라갔다'}. 다른 색 테이프로 표시했다. 이제 질량을 재자.`); }
        }, 80);
      });
      O('dry').addEventListener('click', () => {
        if (!frozen) return say('아직 닦을 물기가 없다. 먼저 얼려 보자.');
        if (!wet) return say('이미 물기를 닦았다.');
        wet = false; draw(); say('병 표면의 물기를 닦았다. 바로 질량을 재자.');
      });
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } s = null; m1 = m2 = read = null; frozen = wet = false; f = 0; draw(); say('물질을 고르고 순서대로 실험하자.'); });
      draw(); say('물질을 고르고 순서대로 실험하자.');
    },

    /* 입자 모형(130–131쪽). 실린더 속 입자 12개의 배열과 피스톤 높이(부피)는 수업용으로 정했다. */
    ms1412model(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const ST = ['고체', '액체', '기체'], TOP = [318, 286, 70], VOL = ['작다', '조금 크다', '매우 크다'];
      const LIQ = [[110, 385], [140, 372], [172, 388], [206, 376], [238, 386], [268, 370], [122, 350], [156, 342], [190, 356], [222, 340], [256, 352], [186, 316]];
      const GAS = [[100, 110], [190, 90], [270, 130], [130, 190], [230, 200], [90, 270], [180, 260], [270, 290], [120, 350], [220, 340], [280, 380], [160, 395]];
      const pos = st => st === 0 ? Array.from({length: 12}, (_, k) => [135 + (k % 4) * 30, 385 - Math.floor(k / 4) * 30]) : (st === 1 ? LIQ : GAS).map(p => [...p]);
      let a = null, b = null, cur = 0, P = pos(0), top = TOP[0], timer = null, anim = 0, rand = rng(9), from = null, to = null, fromTop = 0;
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      const name = (x, y) => ({'0,1': 0, '1,0': 1, '1,2': 2, '2,1': 3, '0,2': 4, '2,0': 5})[`${x},${y}`];
      function draw(){
        g.innerHTML = '';
        [0, 1, 2].forEach(k => { O('a' + k).classList.toggle('on', a === k); O('b' + k).classList.toggle('on', b === k); });
        API.mk('path', {d: 'M60 40 L60 410 L310 410 L310 40', fill: 'none', stroke: '#5B6B7F', 'stroke-width': 5}, g);
        API.mk('rect', {x: 64, y: top - 16, width: 242, height: 16, fill: '#9AA6B2'}, g);
        API.mk('rect', {x: 178, y: 10, width: 14, height: Math.max(0, top - 26), fill: '#9AA6B2'}, g);
        const col = ['#1F6FD1', '#2E9E6A', '#E07A3F'][cur];
        const jig = anim ? 0 : [1.5, 4, 7][cur];
        P.forEach(([x, y]) => API.mk('circle', {cx: x + (rand() - 0.5) * jig, cy: y + (rand() - 0.5) * jig, r: 13, fill: col}, g));
        T(g, 340, 70, `지금 상태: ${ST[cur]}`, {size: 22, weight: 700, fill: col});
        T(g, 340, 120, '입자 수: 12개', {size: 19});
        T(g, 340, 156, '질량: 10.0 g', {size: 19});
        T(g, 340, 192, `부피: ${VOL[cur]}`, {size: 19});
        T(g, 340, 228, `입자 크기: 그대로`, {size: 19});
        API.mk('rect', {x: 340, y: 260, width: 200, height: 14, rx: 7, fill: '#E3E7EC'}, g);
        API.mk('rect', {x: 340, y: 260, width: 200 * (410 - top) / 340, height: 14, rx: 7, fill: col}, g);
        T(g, 340, 296, '부피 막대', {size: 16, fill: '#5B6B7F'});
      }
      function frame(){
        if (anim) {
          anim++; const t = Math.min(1, anim / 30), e = t * t * (3 - 2 * t);
          P = from.map((p, k) => [p[0] + (to[k][0] - p[0]) * e, p[1] + (to[k][1] - p[1]) * e]);
          top = fromTop + (TOP[b] - fromTop) * e;
          if (t >= 1) { anim = 0; cur = b; P = to; top = TOP[b]; finish(); }
        }
        draw();
      }
      function finish(){
        const k = name(a, b), up = [0, 2, 4].includes(k);
        say(`${NAMES[k]}: 입자 배열이 ${up ? '불규칙해지고 입자 사이 거리가 멀어져 부피가 늘어났다' : '규칙적으로 변하고 입자 사이 거리가 가까워져 부피가 줄었다'}. 입자 수와 질량은 그대로다.`);
      }
      [0, 1, 2].forEach(k => {
        O('a' + k).addEventListener('click', () => { if (anim) return; a = k; cur = k; P = pos(k); top = TOP[k]; draw(); say(`처음 상태: ${ST[k]}. 이제 나중 상태를 고르자.`); });
        O('b' + k).addEventListener('click', () => { if (anim) return; b = k; draw(); say(`나중 상태: ${ST[k]}. 상태 변화를 누르자.`); });
      });
      O('go').addEventListener('click', () => {
        if (a === null || b === null) return say('처음 상태와 나중 상태를 모두 고르자.');
        if (a === b) return say('처음과 나중 상태를 다르게 고르자.');
        if (anim) return;
        cur = a; from = pos(a); to = pos(b); fromTop = TOP[a]; P = from; anim = 1; say(`${NAMES[name(a, b)]} 중…`);
      });
      O('reset').addEventListener('click', () => { a = b = null; cur = 0; P = pos(0); top = TOP[0]; anim = 0; draw(); say('처음과 나중 상태를 고르고 상태 변화를 누르자.'); });
      draw(); say('처음과 나중 상태를 고르고 상태 변화를 누르자.');
      timer = setInterval(frame, 50);
    }
  };
})();

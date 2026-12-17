/* 7-M 대단원 Ⅶ 마무리 — 실험실 (덱 접두어 ms279) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };

  window.DECK_LABS = {
    /* 로봇 설계도: 장소 · 작업 · 서보 전동기 부품 */
    ms279robot(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const PL = ['교실', '급식실', '운동장'], JOB = ['물체 집기', '물체 이동', '속도 조절'];
      const PART = {hand: '집게 손', arm: '관절 팔', body: '높이 조절 몸통', wheel: '바퀴'};
      const NEED = {0: ['hand', 'arm'], 1: ['wheel'], 2: ['wheel']};
      let pl = -1, job = -1, on = {};
      const say = m => { O('msg').textContent = m; };
      const C = '#5B6B7F', SV = '#C8323F';
      function servo(x, y){ API.mk('circle', {cx: x, cy: y, r: 9, fill: SV}, g); }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const bx = 60, by = on.body ? 120 : 160, bh = on.body ? 190 : 150;
        API.mk('rect', {x: bx, y: by, width: 120, height: bh, rx: 16, fill: '#FFFFFF', stroke: C, 'stroke-width': 4}, g);
        API.mk('rect', {x: bx + 20, y: by - 70, width: 80, height: 60, rx: 12, fill: '#DCE6F7', stroke: C, 'stroke-width': 4}, g);
        API.mk('circle', {cx: bx + 45, cy: by - 40, r: 8, fill: '#3E6FD0'}, g); API.mk('circle', {cx: bx + 75, cy: by - 40, r: 8, fill: '#3E6FD0'}, g);
        if (on.body) { API.mk('line', {x1: bx + 60, y1: by + bh - 60, x2: bx + 60, y2: by + bh - 10, stroke: C, 'stroke-width': 6}, g); servo(bx + 60, by + bh - 60); }
        const sx = bx + 120, sy = by + 30;
        if (on.arm) { API.mk('polyline', {points: `${sx},${sy} ${sx + 60},${sy + 30} ${sx + 110},${sy - 10}`, fill: 'none', stroke: '#B8682E', 'stroke-width': 10, 'stroke-linejoin': 'round'}, g); servo(sx, sy); servo(sx + 60, sy + 30); }
        else API.mk('line', {x1: sx, y1: sy, x2: sx + 70, y2: sy + 40, stroke: '#B8682E', 'stroke-width': 10, 'stroke-linecap': 'round'}, g);
        const hx = on.arm ? sx + 110 : sx + 70, hy = on.arm ? sy - 10 : sy + 40;
        if (on.hand) { API.mk('path', {d: `M${hx},${hy} l18,-16 M${hx},${hy} l18,16`, stroke: C, 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none'}, g); servo(hx, hy); }
        const fy = by + bh;
        if (on.wheel) { [bx + 25, bx + 95].forEach(x => { API.mk('circle', {cx: x, cy: fy + 26, r: 24, fill: C}, g); servo(x, fy + 26); }); }
        else API.mk('rect', {x: bx + 10, y: fy, width: 100, height: 20, fill: C}, g);
        T(g, 20, 30, '● 서보 전동기', {size: 16, fill: SV, weight: 700});
        const parts = Object.keys(PART).filter(k => on[k]).map(k => PART[k]);
        T(g, 350, 60, '설계 요약', {size: 18, weight: 700});
        T(g, 350, 92, `장소: ${pl < 0 ? '?' : PL[pl]}`, {size: 17});
        T(g, 350, 120, `작업: ${job < 0 ? '?' : JOB[job]}`, {size: 17});
        T(g, 350, 148, `부품: ${parts.length ? '' : '?'}`, {size: 17});
        parts.forEach((p, i) => T(g, 370, 174 + i * 26, '· ' + p, {size: 17}));
        T(g, 350, 300, `서보 전동기 ${countServo()}개`, {size: 17, fill: SV, weight: 700});
      }
      const countServo = () => (on.body ? 1 : 0) + (on.arm ? 2 : 0) + (on.hand ? 1 : 0) + (on.wheel ? 2 : 0);
      function check(){
        draw();
        [0, 1, 2].forEach(i => { O('p' + i).classList.toggle('on', pl === i); O('j' + i).classList.toggle('on', job === i); });
        Object.keys(PART).forEach(k => O(k).classList.toggle('on', !!on[k]));
        if (pl < 0 || job < 0) return say('장소와 작업을 먼저 골라 보자.');
        const miss = NEED[job].filter(k => !on[k]);
        if (miss.length) { const L = miss.map(k => PART[k]).join(', '); return say(`${jo(JOB[job], '을', '를')} 하려면 ${jo(L, '이', '가')} 필요할 것 같다.`); };
        say(`${PL[pl]}에서 ${jo(JOB[job], '을', '를')} 하는 로봇 완성! 서보 전동기 ${countServo()}개가 각 부분을 원하는 각도와 속도로 움직인다.`);
      }
      [0, 1, 2].forEach(i => { O('p' + i).addEventListener('click', () => { pl = i; check(); }); O('j' + i).addEventListener('click', () => { job = i; check(); }); });
      Object.keys(PART).forEach(k => O(k).addEventListener('click', () => { on[k] = !on[k]; check(); }));
      draw(); say('장소와 작업을 고르고, 부품을 눌러 로봇을 완성하자.');
    },

    ms279ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['마찰할 때 전자를 얻은 물체는 (−)전기를 띤다.', true, '전자를 얻으면 (−)전기, 잃으면 (+)전기를 띤다.'],
        ['정전기 유도가 일어날 때 원자핵이 이동한다.', false, '원자핵은 움직이지 않고 전자만 이동한다.'],
        ['전류는 전자의 이동 방향과 같은 방향으로 흐른다.', false, '전류는 (+)극 → (−)극, 전자는 그 반대로 이동한다.'],
        ['전압이 일정할 때 저항이 크면 전류가 작다.', true, '전류의 세기는 저항에 반비례한다.'],
        ['가정의 전기 기구는 병렬로 연결되어 있다.', true, '병렬이라 각 기구에 같은 전압이 걸리고 따로 켜고 끌 수 있다.'],
        ['직렬연결에서 전구 하나가 꺼져도 나머지는 켜져 있다.', false, '직렬에서는 길이 하나라 모두 꺼진다.'],
        ['소비 전력의 단위는 W(와트)이다.', true, '1 W는 1초 동안 1 J의 전기 에너지를 사용한다는 뜻이다.'],
        ['자기장의 방향은 나침반 바늘의 S극이 가리키는 방향이다.', false, '자기장의 방향은 N극이 가리키는 방향이다.'],
        ['전류의 세기가 셀수록 코일이 받는 힘이 크다.', true, '전류가 셀수록, 자기장이 셀수록 힘이 크다.'],
        ['전자석 기중기는 코일이 받는 힘을 이용한 예이다.', false, '전자석은 전류가 만드는 자기장을 이용한다. 전동기가 코일이 받는 힘의 예이다.']
      ];
      let i = 0, sc = 0, done = false, res = [];
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function wrap(s, n){ const out = []; let cur = ''; s.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; }
      function draw(){
        g.innerHTML = '';
        for (let k = 0; k < 10; k++) {
          const f = res[k] === undefined ? '#FFFFFF' : res[k] ? '#2E9E6A' : '#E35D5B';
          API.mk('rect', {x: 10 + k * 54, y: 10, width: 46, height: 30, rx: 6, fill: f, stroke: '#9AA6B2', 'stroke-width': k === i && i < 10 ? 3 : 1.5}, g);
        }
        T(g, 10, 76, `점수 ${sc} / 10`, {size: 20, weight: 700});
        if (i >= 10) {
          T(g, 280, 220, `${sc}점!`, {size: 48, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 270, sc >= 8 ? 'Ⅶ 단원을 잘 정리했다.' : '틀린 내용은 교과서에서 다시 찾아보자.', {size: 20, anchor: 'middle'});
          return;
        }
        API.mk('rect', {x: 10, y: 100, width: 540, height: 210, rx: 14, fill: '#F6F8FB', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 30, 140, `${i + 1}번`, {size: 19, weight: 700, fill: '#5B6B7F'});
        wrap(Q[i][0], 20).forEach((ln, k) => T(g, 30, 190 + k * 38, ln, {size: 24, weight: 700}));
        if (done) {
          const ok = res[i];
          T(g, 280, 372, `정답: ${Q[i][1] ? 'O' : 'X'}`, {size: 30, anchor: 'middle', weight: 700, fill: ok ? '#2E7D32' : '#C62828'});
          T(g, 280, 414, Q[i][2], {size: 18, anchor: 'middle'});
        }
      }
      const ans = v => {
        if (i >= 10) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 답했다. 다음 문제로 넘어가자.');
        done = true; const ok = v === Q[i][1]; res[i] = ok; if (ok) sc++; draw();
        say(ok ? `정답! ${Q[i][2]}` : `아쉽다. ${Q[i][2]}`);
      };
      O('o').addEventListener('click', () => ans(true));
      O('x').addEventListener('click', () => ans(false));
      O('nx').addEventListener('click', () => {
        if (i >= 10) return say('다 풀었다.');
        if (!done) return say('먼저 O 또는 X를 고르자.');
        i++; done = false; draw(); say(i >= 10 ? `끝! 10문제 중 ${sc}문제를 맞혔다.` : `${i + 1}번 문제다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('문장을 읽고 O 또는 X를 고르자.'); });
      draw(); say('문장을 읽고 O 또는 X를 고르자.');
    },
  };
})();

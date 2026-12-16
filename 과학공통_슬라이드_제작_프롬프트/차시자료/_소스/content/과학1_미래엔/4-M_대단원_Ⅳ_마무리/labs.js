/* 4-M 대단원 Ⅳ 마무리 — 실험실 (덱 접두어 ms149) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 대단원 9–10번 가열 곡선. 구간을 차례로 짚으며 상태를 고른다. */
    ms149curve(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const SEG = [[60, 230, 140, 160], [140, 160, 230, 160], [230, 160, 330, 70], [330, 70, 450, 70], [450, 70, 530, 40]];
      const LB = ['(가)', '(나)', '(다)', '(라)', '(마)'], ST = ['고체', '고체 + 액체', '액체', '액체 + 기체', '기체'];
      const COL = ['#1F6FD1', '#2E9E6A', '#E07A3F'];
      let i = 0, tick = 0, wrong = 0;
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      /* 상태별 입자 배치(작은 상자 안 좌표) */
      const PART = k => {
        const sol = [[18, 78], [36, 78], [54, 78], [72, 78], [18, 60], [36, 60], [54, 60], [72, 60]].map(p => [...p, 0]);
        const liq = [[16, 80], [34, 74], [52, 80], [72, 76], [24, 58], [46, 56], [66, 60], [40, 38]].map(p => [...p, 1]);
        const gas = [[16, 20], [70, 28], [40, 50], [20, 72], [74, 70], [48, 14], [30, 34], [62, 50]].map(p => [...p, 2]);
        if (k === 0) return sol; if (k === 2) return liq; if (k === 4) return gas;
        if (k === 1) return [...sol.slice(0, 4), ...liq.slice(4)];
        return [...liq.slice(0, 4), ...gas.slice(0, 2), ...gas.slice(4, 6)];
      };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 270, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('path', {d: 'M50 30 L50 250 L545 250', stroke: '#3B4A5E', 'stroke-width': 3, fill: 'none'}, g);
        T(g, 545, 274, '가열 시간', {size: 16, anchor: 'end'});
        T(g, 58, 32, '온도', {size: 16});
        SEG.forEach((s, k) => {
          const on = k === i && i < 5, done = k < i;
          API.mk('line', {x1: s[0], y1: s[1], x2: s[2], y2: s[3], stroke: done ? '#2E9E6A' : on ? (tick % 2 ? '#E35D5B' : '#F2A49F') : '#C8D0D8', 'stroke-width': on ? 9 : 6, 'stroke-linecap': 'round'}, g);
          T(g, (s[0] + s[2]) / 2, Math.min(s[1], s[3]) - 16, LB[k], {size: 18, anchor: 'middle', weight: 700, fill: on ? '#C62828' : '#3B4A5E'});
        });
        for (let k = 0; k < 5; k++) {
          const x = 14 + k * 108;
          API.mk('rect', {x, y: 296, width: 100, height: 134, rx: 10, fill: '#FFFFFF', stroke: k < i ? '#2E9E6A' : '#C8D0D8', 'stroke-width': 2}, g);
          T(g, x + 50, 318, LB[k], {size: 17, anchor: 'middle', weight: 700});
          if (k < i) {
            PART(k).forEach(p => API.mk('circle', {cx: x + 4 + p[0], cy: 314 + p[1], r: 8, fill: COL[p[2]]}, g));
            T(g, x + 50, 422, ST[k], {size: 16, anchor: 'middle', weight: 700, fill: '#1B5E20'});
          } else T(g, x + 50, 375, '?', {size: 30, anchor: 'middle', weight: 700, fill: '#9AA6B2'});
        }
      }
      for (let k = 0; k < 5; k++) O('s' + k).addEventListener('click', () => {
        if (i >= 5) return say(`다 맞혔다! (틀린 횟수 ${wrong}번) 상태가 변하는 구간은 (나)와 (라)이다.`);
        if (k === i) {
          i++; draw();
          say(i >= 5 ? `완성! 온도가 일정한 (나)·(라)에서는 두 상태가 함께 있다. 틀린 횟수 ${wrong}번.` : `정답! ${LB[i - 1]}는 ${ST[i - 1]}. 이제 ${LB[i]} 구간이다.`);
        } else {
          wrong++;
          say(i === 1 || i === 3 ? `아쉽다. ${LB[i]}는 온도가 일정한 구간이다. 상태가 변하는 중이면 두 상태가 함께 있다.` : `아쉽다. ${LB[i]}는 온도가 오르는 구간이다. 한 가지 상태만 있다.`);
        }
      });
      O('reset').addEventListener('click', () => { i = 0; wrong = 0; draw(); say('(가) 구간의 상태를 고르자.'); });
      draw(); say('(가) 구간의 상태를 고르자.');
      setInterval(() => { tick++; if (i < 5) draw(); }, 500);
    },

    /* Ⅳ 단원 OX. 문장은 교과서 본문을 바탕으로 새로 만들었다. */
    ms149ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['향수 냄새가 퍼지는 것은 입자가 스스로 운동하기 때문이다.', true, '입자가 스스로 운동하여 퍼지는 확산이다.'],
        ['증발은 액체 내부에서도 활발하게 일어나는 현상이다.', false, '증발은 액체 표면에서 기체로 변하는 현상이다.'],
        ['고체는 입자 배열이 규칙적이고 입자 사이 거리가 가깝다.', true, '그래서 모양과 부피가 일정하다.'],
        ['액체는 담는 그릇에 따라 부피가 달라진다.', false, '액체는 모양은 변하지만 부피는 일정하다.'],
        ['상태가 변해도 물질의 질량은 변하지 않는다.', true, '입자의 종류와 개수가 그대로이기 때문이다.'],
        ['서리가 생기는 것은 기체에서 고체로의 승화이다.', true, '수증기가 바로 얼음 알갱이가 된다.'],
        ['물이 끓는 동안에는 온도가 계속 올라간다.', false, '흡수한 열에너지가 기화에 쓰여 온도가 일정하다.'],
        ['물이 얼 때는 열에너지를 방출한다.', true, '응고할 때 열에너지를 방출한다.'],
        ['땀이 마를 때 시원한 것은 열에너지 방출 때문이다.', false, '기화하며 열에너지를 흡수하기 때문이다.'],
        ['눈이 오는 날 포근한 것은 열에너지 방출 때문이다.', true, '수증기가 얼음으로 승화하며 방출한다.']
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
          T(g, 280, 270, sc >= 8 ? 'Ⅳ 단원을 잘 정리했다.' : '틀린 내용은 교과서에서 다시 찾아보자.', {size: 20, anchor: 'middle'});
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
    }
  };
})();

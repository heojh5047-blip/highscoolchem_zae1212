/* 3-M 대단원 Ⅲ 마무리 — 실험실 (덱 접두어 ms139) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 창의 활동(106–107쪽) 불편함의 원인 찾기. 상황 1–3은 교과서, 4–6은 수업용으로 덧붙인 예이다. */
    ms139fix(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const C = ['전도', '대류', '복사', '비열', '열팽창'], GA = ['가', '가', '가', '이', '이'];
      const S = [
        ['뚝배기에 물을 넣어 끓였더니 끓기까지 시간이 너무 오래 걸린다.', 3, '뚝배기는 비열이 커서 천천히 데워진다.', '물을 빨리 끓일 때는 비열이 작은 금속 냄비를 쓴다.'],
        ['뜨거운 코코아를 금속 숟가락으로 저었더니 손잡이가 금방 뜨거워진다.', 0, '금속은 열을 잘 전도한다.', '손잡이가 나무나 플라스틱인 숟가락을 쓴다.'],
        ['천장에 있는 난방기를 켰는데도 발이 시리다.', 1, '데워진 공기는 위로 올라가 위에 머문다.', '난방기는 아래쪽에 두거나 바람을 아래로 보낸다.'],
        ['바닥 가까이에 둔 냉방기를 켰는데 방 위쪽은 계속 덥다.', 1, '차가운 공기는 아래로 내려가 아래에 머문다.', '냉방기는 높은 곳에 두어 방 전체에 대류가 일어나게 한다.'],
        ['여름 오후, 햇빛이 드는 창가 자리가 유난히 덥다.', 2, '햇빛의 열이 물질 없이 바로 전달된다.', '커튼이나 블라인드로 햇빛을 가린다.'],
        ['유리병의 금속 뚜껑이 꽉 끼어 잘 열리지 않는다.', 4, '금속이 유리보다 열팽창 정도가 크다.', '뚜껑 부분을 뜨거운 물에 잠시 담갔다가 연다.']
      ];
      let i = 0, sc = 0, done = false, res = [], pick = null;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function wrap(s, n){ const out = []; let cur = ''; s.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; }
      function draw(){
        g.innerHTML = '';
        for (let k = 0; k < 6; k++) {
          const f = res[k] === undefined ? '#FFFFFF' : res[k] ? '#2E9E6A' : '#E35D5B';
          API.mk('rect', {x: 10 + k * 90, y: 10, width: 82, height: 30, rx: 6, fill: f, stroke: '#9AA6B2', 'stroke-width': k === i && i < 6 ? 3 : 1.5}, g);
        }
        T(g, 10, 76, `맞힌 상황 ${sc} / 6`, {size: 20, weight: 700});
        C.forEach((_, k) => O('c' + k).classList.toggle('on', pick === k));
        if (i >= 6) {
          T(g, 280, 220, `${sc} / 6`, {size: 48, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 270, '찾은 개선점을 열 사용 설명서에 넣어 보자.', {size: 20, anchor: 'middle'});
          return;
        }
        API.mk('rect', {x: 10, y: 96, width: 540, height: 150, rx: 14, fill: '#FFF8EC', stroke: '#E0B070', 'stroke-width': 2}, g);
        T(g, 30, 130, `상황 ${i + 1}`, {size: 19, weight: 700, fill: '#8D5A3B'});
        wrap(S[i][0], 22).forEach((ln, k) => T(g, 30, 172 + k * 34, ln, {size: 22, weight: 700}));
        if (done) {
          const ok = res[i];
          API.mk('rect', {x: 10, y: 262, width: 540, height: 168, rx: 14, fill: ok ? '#E3F4EA' : '#FDE8E8', stroke: ok ? '#2E7D32' : '#C62828', 'stroke-width': 2}, g);
          T(g, 30, 298, `원인: ${C[S[i][1]]}`, {size: 22, weight: 700, fill: ok ? '#2E7D32' : '#C62828'});
          wrap(S[i][2], 26).forEach((ln, k) => T(g, 30, 332 + k * 28, ln, {size: 19}));
          wrap('개선: ' + S[i][3], 26).forEach((ln, k) => T(g, 30, 372 + k * 28, ln, {size: 19, weight: 700}));
        }
      }
      C.forEach((c, k) => O('c' + k).addEventListener('click', () => {
        if (i >= 6) return say('6가지 상황을 모두 살펴봤다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 상황으로 넘어가자.');
        pick = k; done = true; const ok = k === S[i][1]; res[i] = ok; if (ok) sc++; draw();
        say(ok ? `정답! ‘${c}’ 때문이다. ${S[i][3]}` : `아쉽다. ‘${c}’${GA[k]} 아니라 ‘${C[S[i][1]]}’ 때문이다. ${S[i][2]}`);
      }));
      O('nx').addEventListener('click', () => {
        if (i >= 6) return say('6가지 상황을 모두 살펴봤다.');
        if (!done) return say('먼저 원인이 되는 열의 개념을 고르자.');
        i++; done = false; pick = null; draw(); say(i >= 6 ? `끝! 6가지 중 ${sc}가지의 원인을 찾았다.` : `상황 ${i + 1}이다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; pick = null; draw(); say('상황을 읽고 원인이 되는 열의 개념을 고르자.'); });
      draw(); say('상황을 읽고 원인이 되는 열의 개념을 고르자.');
    },

    /* Ⅲ 단원 OX 퀴즈 — 교과서 본문 내용으로 만든 수업용 문항 */
    ms139ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['입자 운동이 활발할수록 온도가 높다.', true, '온도는 입자 운동이 활발한 정도를 나타낸다.'],
        ['열은 온도가 낮은 물체에서 높은 물체로 이동한다.', false, '열은 고온에서 저온으로 이동한다.'],
        ['열평형 상태에서는 두 물체의 온도가 같다.', true, '온도가 같아지면 열이 더 이동하지 않는다.'],
        ['고체에서는 주로 전도로 열이 이동한다.', true, '입자의 운동이 이웃 입자에 차례로 전달된다.'],
        ['대류는 입자가 직접 이동하며 열을 전달한다.', true, '액체·기체에서 입자가 직접 이동한다.'],
        ['복사는 물질이 있어야만 열을 전달한다.', false, '복사는 물질 없이도 열을 전달한다.'],
        ['비열이 큰 물질은 온도가 쉽게 변한다.', false, '비열이 크면 온도가 잘 변하지 않는다.'],
        ['물은 식용유보다 비열이 크다.', true, '물의 비열은 매우 큰 편이다.'],
        ['열팽창은 입자의 크기가 커져서 생긴다.', false, '입자 사이의 거리가 멀어져 생긴다.'],
        ['바이메탈은 열팽창 정도가 다른 두 금속을 붙인 것이다.', true, '가열하면 덜 늘어나는 쪽으로 휜다.']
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
          T(g, 280, 270, sc >= 8 ? 'Ⅲ 단원을 잘 정리했다.' : '틀린 내용은 교과서에서 다시 찾아보자.', {size: 20, anchor: 'middle'});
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

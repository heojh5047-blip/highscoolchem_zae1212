/* 3-M 대단원 Ⅲ 마무리 — 실험실 (덱 접두어 ms239) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    ms239ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['빛이 반사할 때 입사각과 반사각은 항상 같다.', true, '이것을 반사 법칙이라고 한다.'],
        ['빛은 서로 다른 물질의 경계면에서도 항상 곧게 나아간다.', false, '경계면에서 진행 방향이 꺾이는 것을 굴절이라고 한다.'],
        ['우리 눈에서 나온 빛이 물체에 닿아야 물체를 볼 수 있다.', false, '물체에서 나오거나 반사된 빛이 눈에 들어와야 보인다.'],
        ['평면거울에 비친 상은 물체와 크기가 같다.', true, '좌우가 바뀌어 보이고 거울에서의 거리도 같다.'],
        ['볼록 거울은 넓은 범위를 비추어 자동차 측면 거울에 쓰인다.', true, '상이 작고 바로 서 보인다.'],
        ['오목 렌즈는 원시 교정용 안경에 이용된다.', false, '오목 렌즈는 근시, 볼록 렌즈는 원시 교정에 쓰인다.'],
        ['빨간색 빛과 초록색 빛을 합성하면 노란색 빛이 된다.', true, '빨강+파랑은 자홍, 초록+파랑은 청록이다.'],
        ['흰 종이에 빨간색 빛만 비추면 빨간색으로 보인다.', true, '흰 종이는 모든 색의 빛을 반사한다.'],
        ['파동이 전달될 때 매질도 파동과 함께 이동한다.', false, '매질은 제자리에서 진동하고 에너지가 전달된다.'],
        ['진동수가 클수록 높은 소리가 난다.', true, '진폭은 소리의 세기, 파형은 음색과 관련된다.']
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
    },
    ms239pix(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const NAME = {'100': '빨간색', '010': '초록색', '001': '파란색', '110': '노란색', '101': '자홍색', '011': '청록색', '111': '흰색', '000': '검은색'};
      const HEX = {'100': '#FF0000', '010': '#00FF00', '001': '#0000FF', '110': '#FFFF00', '101': '#FF00FF', '011': '#00FFFF', '111': '#FFFFFF', '000': '#000000'};
      const TGT = ['110', '101', '011', '111', '001'];
      let on = {R: 0, G: 0, B: 0}, t = 0, ok = 0, chk = false;
      const say = m => { O('msg').textContent = m; }, key = () => `${on.R}${on.G}${on.B}`;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 20, 36, `목표 ${t + 1} / ${TGT.length}`, {size: 18, weight: 700, fill: '#5B6B7F'});
        T(g, 540, 36, `맞힌 수 ${ok}`, {size: 18, weight: 700, anchor: 'end'});
        T(g, 110, 80, '목표 색', {size: 20, weight: 700, anchor: 'middle'});
        API.mk('rect', {x: 40, y: 96, width: 140, height: 110, rx: 12, fill: HEX[TGT[t]], stroke: '#5B6B7F', 'stroke-width': 2}, g);
        T(g, 110, 236, NAME[TGT[t]], {size: 22, weight: 700, anchor: 'middle'});
        T(g, 400, 80, '화소 (확대)', {size: 20, weight: 700, anchor: 'middle'});
        API.mk('rect', {x: 300, y: 96, width: 200, height: 140, rx: 12, fill: '#111111'}, g);
        [['R', '#FF0000'], ['G', '#00FF00'], ['B', '#0000FF']].forEach(([c, f], k) => {
          API.mk('rect', {x: 320 + k * 60, y: 110, width: 40, height: 112, rx: 6, fill: f, opacity: on[c] ? 1 : 0.12}, g); });
        T(g, 280, 290, '멀리서 본 화면', {size: 20, weight: 700, anchor: 'middle'});
        API.mk('rect', {x: 180, y: 304, width: 200, height: 110, rx: 12, fill: HEX[key()], stroke: '#5B6B7F', 'stroke-width': 2}, g);
        if (chk) T(g, 400, 366, key() === TGT[t] ? '성공!' : '다시!', {size: 26, weight: 700, fill: key() === TGT[t] ? '#2E7D32' : '#C62828'});
      }
      ['R', 'G', 'B'].forEach(c => O(c).addEventListener('click', () => {
        on[c] = 1 - on[c]; chk = false; draw();
        say(`지금 화면은 ${NAME[key()]}으로 보인다.`);
      }));
      O('chk').addEventListener('click', () => {
        if (chk) return say('이미 확인했다. 다음 색으로 넘어가자.');
        chk = true; const good = key() === TGT[t]; if (good) ok++; draw();
        say(good ? `정답! ${NAME[TGT[t]]}을 만들었다.` : `지금은 ${NAME[key()]}이다. 필요한 화소를 다시 생각해 보자.`);
      });
      O('nx').addEventListener('click', () => {
        t = (t + 1) % TGT.length; on = {R: 0, G: 0, B: 0}; chk = false; draw();
        say(`${NAME[TGT[t]]}을 만들어 보자.`);
      });
      draw(); say(`${NAME[TGT[0]]}을 만들어 보자.`);
    }
  };
})();

/* 5-2-4 호르몬 관련 질병 조사하기 — 실험실 (덱 접두어 ms3524) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {

    /* 호르몬 관련 질병 분류 */
    ms3524dis(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const D = [
        ['거인증', '성장호르몬', 1, '성장기에 성장호르몬이 너무 많이 분비된다.', '비정상적으로 키가 많이 자란다.'],
        ['당뇨병', '인슐린', 0, '인슐린이 부족하거나 제대로 작용하지 못한다.', '갈증, 오줌 양 증가, 잦은 배고픔'],
        ['말단비대증', '성장호르몬', 1, '성장기 이후에 성장호르몬이 너무 많이 분비된다.', '입술·코가 두꺼워지고 손발이 커진다.'],
        ['갑상샘기능저하증', '타이록신', 0, '타이록신이 너무 적게 분비된다.', '세포호흡이 줄어 쉽게 피로하고 추위를 탄다.'],
        ['소인증', '성장호르몬', 0, '성장호르몬이 너무 적게 분비된다.', '뼈와 근육의 발달이 미흡해 키가 잘 자라지 않는다.'],
        ['갑상샘기능항진증', '타이록신', 1, '타이록신이 너무 많이 분비된다.', '세포호흡이 지나쳐 더위를 타고 체중이 준다.']
      ];
      let di = 0, placed = [], last = null;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        if (di < D.length) {
          const d = D[di];
          API.mk('rect', {x: 30, y: 20, width: 500, height: 110, rx: 14, fill: '#FFF6D6', stroke: '#E0B400', 'stroke-width': 2}, g);
          T(g, 280, 56, `${di + 1} / ${D.length}  ${d[0]}`, {size: 22, anchor: 'middle', weight: 700});
          T(g, 280, 86, `관련 호르몬: ${d[1]}`, {size: 17, anchor: 'middle', fill: '#5B6B7F'});
          T(g, 280, 114, `증상: ${d[4]}`, {size: 16, anchor: 'middle'});
        } else T(g, 280, 80, '모든 질병을 분류했다!', {size: 22, anchor: 'middle', weight: 700, fill: '#2E9E6A'});
        const box = (x, title, col, k) => {
          API.mk('rect', {x, y: 150, width: 240, height: 270, rx: 14, fill: '#FFFFFF', stroke: col, 'stroke-width': 2}, g);
          T(g, x + 120, 180, title, {size: 18, anchor: 'middle', weight: 700, fill: col});
          placed.filter(p => D[p][2] === k).forEach((p, j) => { API.mk('rect', {x: x + 20, y: 196 + j * 52, width: 200, height: 42, rx: 10, fill: k ? '#FDE2E2' : '#E3F0FF'}, g); T(g, x + 120, 223 + j * 52, D[p][0], {size: 17, anchor: 'middle', weight: 700}); });
        };
        box(30, '너무 많이 분비', '#C62828', 1); box(290, '너무 적게 분비', '#1E88E5', 0);
      }
      const pick = k => {
        if (di >= D.length) { say('처음으로를 눌러 다시 해 보자.'); return; }
        const d = D[di];
        if (d[2] !== k) { say(`다시 생각해 보자. ${d[1]} 분비량이 많을 때와 적을 때 증상이 어떻게 다를지 떠올려 보자.`); return; }
        placed.push(di); last = di; draw(); say(`정답! ${d[3]}`);
      };
      O('many').addEventListener('click', () => pick(1));
      O('few').addEventListener('click', () => pick(0));
      O('nx').addEventListener('click', () => { if (last !== di && di < D.length) { say('먼저 분류해 보자.'); return; } di++; draw(); say(di >= D.length ? '모두 분류했다. 호르몬은 많아도, 적어도 질병이 생긴다.' : '많아서일까, 적어서일까?'); });
      O('reset').addEventListener('click', () => { di = 0; placed = []; last = null; draw(); say('많아서일까, 적어서일까?'); });
      draw(); say('많아서일까, 적어서일까?');
    },

    /* ○× 퀴즈 */
    ms3524ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['가지돌기는 다른 뉴런이나 반응 기관으로 자극을 전달한다.', false, '가지돌기는 자극을 받아들이고, 축삭돌기가 전달한다.'],
        ['연합뉴런은 자극을 분석하고 판단하여 명령을 내린다.', true, '연합뉴런은 뇌와 척수에 밀집되어 있다.'],
        ['소뇌는 몸의 균형을 유지한다.', true, '소뇌는 근육 운동을 조절하고 균형을 유지한다.'],
        ['심장박동과 호흡운동은 대뇌가 조절한다.', false, '숨골이 조절한다.'],
        ['무조건반사는 의식적 반응보다 빠르다.', true, '대뇌를 거치지 않아 경로가 짧다.'],
        ['무릎반사의 중추는 대뇌이다.', false, '무릎반사의 중추는 척수이다.'],
        ['호르몬은 신경보다 신호를 빠르게 전달한다.', false, '호르몬은 느리지만 넓은 범위에서 효과가 오래 간다.'],
        ['인슐린은 간에서 포도당을 글라이코젠으로 합성하게 한다.', true, '그래서 혈당량이 감소한다.'],
        ['더울 때 피부 근처 혈관이 수축한다.', false, '더울 때는 확장되어 열 방출량이 증가한다.'],
        ['성장호르몬이 너무 적게 분비되면 소인증이 생길 수 있다.', true, '너무 많으면 거인증, 말단비대증이 생길 수 있다.']
      ];
      let i = 0, sc = 0, ans = null;
      const say = m => { O('msg').textContent = m; };
      function wrap(s, n){ const out = []; let line = ''; s.split(' ').forEach(w => { if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w; }); out.push(line.trim()); return out; }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        if (i >= Q.length) { T(g, 280, 190, `${Q.length}문제 중 ${sc}문제 정답!`, {size: 30, anchor: 'middle', weight: 700, fill: '#2E7D32'}); T(g, 280, 240, '처음으로를 눌러 다시 도전해 보자.', {size: 18, anchor: 'middle'}); return; }
        T(g, 280, 40, `문제 ${i + 1} / ${Q.length}   ·   점수 ${sc}`, {size: 17, anchor: 'middle', fill: '#5B6B7F'});
        API.mk('rect', {x: 30, y: 60, width: 500, height: 150, rx: 14, fill: '#FFF6D8', stroke: '#E0B84A', 'stroke-width': 3}, g);
        const ls = wrap(Q[i][0], 22); ls.forEach((l, j) => T(g, 280, 135 - (ls.length - 1) * 16 + j * 32, l, {size: 22, anchor: 'middle', weight: 700}));
        [['○', 150, true], ['×', 410, false]].forEach(([s, x, v]) => {
          const hit = ans !== null && v === Q[i][1];
          API.mk('circle', {cx: x, cy: 310, r: 70, fill: hit ? '#E3F4E8' : '#FFFFFF', stroke: hit ? '#2E9E6A' : '#B8C2CC', 'stroke-width': 4}, g);
          T(g, x, 336, s, {size: 72, anchor: 'middle', weight: 700, fill: v ? '#2F6FD0' : '#C62828'});
        });
      }
      const pick = v => () => {
        if (i >= Q.length) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (ans !== null) return say('다음 문제를 눌러 넘어가자.');
        ans = v; const ok = v === Q[i][1]; if (ok) sc++; draw();
        say((ok ? '정답! ' : `아쉽다. 정답은 ${Q[i][1] ? '○' : '×'}. `) + Q[i][2]);
      };
      O('yes').addEventListener('click', pick(true)); O('no').addEventListener('click', pick(false));
      O('nx').addEventListener('click', () => { if (ans === null && i < Q.length) return say('먼저 ○나 ×를 골라 보자.'); i++; ans = null; draw(); say(i >= Q.length ? `끝! ${sc}문제를 맞혔다.` : '○일까, ×일까?'); });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; ans = null; draw(); say('○일까, ×일까?'); });
      draw(); say('○일까, ×일까?');
    },
  };
})();

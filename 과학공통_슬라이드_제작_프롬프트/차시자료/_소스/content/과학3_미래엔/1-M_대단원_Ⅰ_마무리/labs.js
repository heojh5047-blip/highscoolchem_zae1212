/* 1-M 대단원 Ⅰ 마무리 — 실험실 (덱 접두어 ms319) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* ○× 퀴즈 */
    ms319ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['종이가 타서 재가 되는 것은 물리 변화이다.', false, '연소로 새로운 물질이 생기는 화학 변화이다.'],
        ['화학 변화가 일어나면 원자의 배열이 달라진다.', true, '원자의 배열이 달라져 성질이 다른 새로운 물질이 생긴다.'],
        ['화학 반응식에서 계수의 비는 입자 수의 비와 같다.', true, '예) 질소 + 수소 → 암모니아 반응에서 분자 수의 비는 계수의 비 1 : 3 : 2와 같다.'],
        ['뚜껑을 연 병에서 기체가 발생하면 질량 보존 법칙이 성립하지 않는다.', false, '빠져나간 기체까지 생각하면 질량 보존 법칙은 성립한다.'],
        ['구리와 산소는 4 : 1의 질량비로 반응한다.', true, '산화 구리(Ⅱ)에서 구리 : 산소 = 4 : 1.'],
        ['수증기를 구성하는 수소와 산소의 질량비는 1 : 16이다.', false, '수소 : 산소 = (1×2) : (16×1) = 1 : 8.'],
        ['수소와 산소는 2 : 1의 부피비로 반응한다.', true, '수소 : 산소 : 수증기 = 2 : 1 : 2.'],
        ['흡열 반응이 일어나면 주변의 온도가 높아진다.', false, '주변에서 열에너지를 흡수하므로 낮아진다.'],
        ['손난로는 철과 산소가 반응할 때 방출하는 열에너지를 이용한다.', true, '철의 산화는 발열 반응이다.'],
        ['제빵 소다로 빵이 부푸는 것은 발열 반응 때문이다.', false, '탄산수소 나트륨이 열에너지를 흡수해 분해되는 흡열 반응이다.']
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

/* 3-M 대단원 Ⅲ 마무리 — 실험실 (덱 접두어 ms339) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* ○× 퀴즈 */
    ms339ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['지구의 물은 대부분 해수이다.', true, '해수가 약 97.52 %로 수권의 대부분을 차지한다.'],
        ['육지의 물 중 가장 많은 것은 지하수이다.', false, '육지의 물 중 가장 많은 것은 빙하(1.72 %)이다.'],
        ['지하수는 강수량이 적은 시기에도 비교적 안정적으로 쓸 수 있다.', true, '천천히 흐르거나 고여 있어 가뭄에도 이용할 수 있다.'],
        ['수온 약층에서는 대류가 활발하게 일어난다.', false, '따뜻한 물이 위, 차가운 물이 아래에 있어 안정하므로 대류가 거의 없다.'],
        ['바람이 강할수록 혼합층이 두꺼워진다.', true, '바람이 해수를 깊이까지 섞기 때문이다.'],
        ['염분 35 psu인 해수 1000 g에는 염류 35 g이 녹아 있다.', true, '염분은 해수 1000 g에 녹은 염류의 g 수이다.'],
        ['해수가 얼면 남은 해수의 염분은 낮아진다.', false, '순수한 물만 얼고 염류는 남으므로 염분이 높아진다.'],
        ['우리나라 주변 바다의 표층 염분은 여름철이 겨울철보다 높다.', false, '강수량이 많은 여름철에 표층 염분이 더 낮다.'],
        ['표층 해류는 주로 대기 대순환의 바람 때문에 생긴다.', true, '무역풍, 편서풍 같은 바람이 해수를 끌고 간다.'],
        ['쿠로시오 해류는 고위도에서 저위도로 흐르는 차가운 해류이다.', false, '쿠로시오 해류는 저위도에서 고위도로 흐르는 따뜻한 해류이다.']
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

/* 4-M 대단원 Ⅳ 마무리 — 실험실 (덱 접두어 ms349) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* ○× 퀴즈 */
    ms349ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['속력은 단위 시간 동안 이동한 거리이다.', true, '속력 = 이동 거리 ÷ 걸린 시간이다.'],
        ['등속 운동을 하는 물체의 시간–속력 그래프는 원점을 지나는 기울어진 직선이다.', false, '속력이 일정하므로 시간축에 나란한 직선이다.'],
        ['시간–속력 그래프 아래의 넓이는 이동 거리를 나타낸다.', true, '속력 × 시간 = 이동 거리이다.'],
        ['자유 낙하 하는 물체의 속력은 1초마다 9.8 m/s씩 증가한다.', true, '중력만 받아 속력이 일정하게 증가한다.'],
        ['진공에서는 무거운 물체가 가벼운 물체보다 먼저 떨어진다.', false, '공기 저항이 없으면 질량과 관계없이 동시에 떨어진다.'],
        ['물체를 들고 수평으로 걸어가면 과학에서의 일을 한 것이다.', false, '힘의 방향과 이동 방향이 수직이면 한 일은 0이다.'],
        ['중력에 의한 위치 에너지는 9.8 × 질량 × 높이로 구한다.', true, '단위는 J이다.'],
        ['속력이 2배가 되면 운동 에너지도 2배가 된다.', false, '운동 에너지는 속력의 제곱에 비례하므로 4배가 된다.'],
        ['위로 던진 공이 올라갈 때 운동 에너지가 위치 에너지로 전환된다.', true, '높이는 높아지고 속력은 느려진다.'],
        ['공기 저항과 마찰이 없으면 역학적 에너지는 일정하게 보존된다.', true, '위치 에너지 + 운동 에너지 = 일정']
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

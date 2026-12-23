/* 5-M 대단원 Ⅴ 마무리 — 실험실 (덱 접두어 ms359) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {

    /* ○× 퀴즈 */
    ms359ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['홍채는 동공의 크기를 조절하여 눈으로 들어오는 빛의 양을 조절한다.', true, '밝은 곳에서는 동공이 작아진다.'],
        ['귓속뼈의 진동은 반고리관으로 전달된다.', false, '귓속뼈의 진동은 달팽이관으로 전달된다.'],
        ['맛세포는 기체 상태의 화학 물질을 받아들인다.', false, '맛세포는 액체 상태, 후각세포는 기체 상태의 화학 물질을 받아들인다.'],
        ['감각점이 많은 부위일수록 자극에 민감하다.', true, '손가락 끝, 입술 등에 감각점이 많다.'],
        ['말초신경계는 감각신경과 운동신경으로 이루어진다.', true, '연합뉴런이 밀집한 곳은 중추신경계이다.'],
        ['체온 조절의 중추는 중간뇌이다.', false, '체온 조절의 중추는 사이뇌이다.'],
        ['재채기와 딸꾹질의 중추는 숨골이다.', true, '숨골은 침 분비도 조절한다.'],
        ['호르몬은 혈액을 따라 이동하여 모든 기관에 똑같이 작용한다.', false, '호르몬은 특정 세포나 기관에 작용한다.'],
        ['글루카곤은 간에서 글라이코젠을 포도당으로 분해하게 한다.', true, '그래서 혈당량이 증가한다.'],
        ['추울 때는 피부 근처 혈관이 확장된다.', false, '추울 때는 혈관이 수축해 열 방출량이 줄어든다.']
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

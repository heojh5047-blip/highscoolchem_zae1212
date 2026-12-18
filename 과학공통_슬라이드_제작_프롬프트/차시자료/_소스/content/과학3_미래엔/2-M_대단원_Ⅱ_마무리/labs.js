/* 2-M 대단원 Ⅱ 마무리 — 실험실 (덱 접두어 ms329) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* ○× 퀴즈 */
    ms329ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['성층권에서는 높이 올라갈수록 기온이 낮아진다.', false, '성층권은 오존층이 자외선을 흡수해 높이 올라갈수록 기온이 높아진다.'],
        ['기상 현상은 대류권에서 나타난다.', true, '대류권에는 수증기가 있고 대류가 일어나 기상 현상이 나타난다.'],
        ['대기가 없다면 지구는 지금보다 높은 온도에서 복사 평형을 이룬다.', false, '온실 효과가 없어 지금보다 낮은 온도(약 −18 ℃)에서 복사 평형을 이룬다.'],
        ['우리나라 부근의 지상에서는 주로 편서풍이 분다.', true, '위도 30°~60°에서는 편서풍이 분다.'],
        ['기온이 낮아지면 포화 수증기량이 증가한다.', false, '기온이 높을수록 포화 수증기량이 많다.'],
        ['공기가 상승하면 단열 팽창하여 기온이 낮아진다.', true, '상승한 공기는 부피가 커지며 기온이 낮아진다.'],
        ['병합설은 0 ℃보다 낮은 구름에서 비가 내리는 과정을 설명한다.', false, '병합설은 0 ℃보다 높은 구름, 빙정설이 0 ℃보다 낮은 구름이다.'],
        ['온난 전선은 전선면의 기울기가 완만하고 층운형 구름이 생긴다.', true, '넓은 범위에 지속적인 비가 내린다.'],
        ['북반구 고기압에서는 바람이 시계 반대 방향으로 불어 나간다.', false, '고기압에서는 시계 방향으로 불어 나간다.'],
        ['우리나라 겨울철에는 시베리아 기단의 영향으로 춥고 건조하다.', true, '고위도 대륙에서 만들어진 한랭 건조한 기단이다.']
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

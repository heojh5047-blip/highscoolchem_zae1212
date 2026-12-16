/* 2-2-1 풍화와 토양의 생성 — 실험실 (덱 접두어 ms2221) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 78쪽 그림 Ⅱ-17: 물이 얼어 부피가 커지며 틈이 넓어진다. 쪼개지는 횟수(4번)는 제작자 설정. */
    ms2221freeze(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const N = 4; let st = 'empty', n = 0;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        const night = st === 'ice';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: night ? '#2B3A55' : '#DCEEFB'}, g);
        if (night) API.mk('circle', {cx: 480, cy: 60, r: 24, fill: '#F4F1D0'}, g); else API.mk('circle', {cx: 480, cy: 60, r: 26, fill: '#F6C343'}, g);
        API.mk('rect', {x: 0, y: 380, width: 560, height: 60, fill: '#8D7B68'}, g);
        const split = n >= N, w = 4 + n * 7, d = 90 + n * 40, cx = 280, top = 120, gap = split ? 26 : 0;
        /* 왼쪽·오른쪽 조각 */
        API.mk('path', {d: `M90 380 L110 ${top} L${cx - w / 2 - gap} ${top} L${cx - 3 - gap} ${top + d} L${cx - gap} 380 Z`, fill: '#B8B0A6', stroke: '#5B6B8E', 'stroke-width': 3}, g);
        API.mk('path', {d: `M${cx + gap} 380 L${cx + 3 + gap} ${top + d} L${cx + w / 2 + gap} ${top} L450 ${top} L470 380 Z`, fill: '#B8B0A6', stroke: '#5B6B8E', 'stroke-width': 3}, g);
        if (!split && n < N) API.mk('path', {d: `M${cx - 3} ${top + d} L${cx} 380 L${cx + 3} ${top + d}`, fill: 'none', stroke: '#5B6B8E', 'stroke-width': 2, 'stroke-dasharray': '4 4'}, g);
        if (!split && st !== 'empty') {
          const ice = st === 'ice', ew = ice ? w + 6 : w;
          API.mk('path', {d: `M${cx - ew / 2} ${top + 14} L${cx - 3} ${top + d} L${cx + 3} ${top + d} L${cx + ew / 2} ${top + 14} Z`, fill: ice ? '#E8F4FD' : '#4A90D9', stroke: ice ? '#7FB3E0' : 'none', 'stroke-width': 2}, g);
          if (ice) { [[-1], [1]].forEach(([s]) => { const x1 = cx + s * (ew / 2 + 4), x2 = x1 + s * 30, y = top + 40;
            API.mk('line', {x1, y1: y, x2, y2: y, stroke: '#C62828', 'stroke-width': 4}, g); API.mk('path', {d: `M${x2} ${y} l${-s * 12} -7 l0 14 Z`, fill: '#C62828'}, g); }); }
        }
        T(g, 30, 40, `얼고 녹은 횟수: ${n}번`, {size: 20, weight: 700, fill: night ? '#FFFFFF' : API.COL.ink});
        T(g, 30, 70, st === 'empty' ? '틈: 비어 있음' : st === 'water' ? '틈: 물' : '틈: 얼음(부피 증가)', {size: 18, fill: night ? '#FFFFFF' : API.COL.ink});
        if (split) T(g, 280, 420, '암석이 쪼개졌다!', {size: 22, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
      }
      O('water').addEventListener('click', () => {
        if (n >= N) { say('이미 쪼개졌다. 처음으로를 눌러 다시 해 보자.'); return; }
        if (st === 'ice') { say('지금은 얼음 상태다. 먼저 녹여 보자.'); return; }
        if (st === 'water') { say('틈에 이미 물이 차 있다. 얼려 보자.'); return; }
        st = 'water'; draw(); say('빗물이 암석의 틈으로 스며들었다.');
      });
      O('freeze').addEventListener('click', () => {
        if (n >= N) { say('이미 쪼개졌다. 처음으로를 눌러 다시 해 보자.'); return; }
        if (st !== 'water') { say(st === 'ice' ? '이미 얼어 있다. 녹여 보자.' : '틈에 물이 없으면 얼 것이 없다.'); return; }
        st = 'ice'; n++; draw();
        if (n >= N) { st = 'empty'; draw(); say(`얼고 녹기를 ${n}번 되풀이하자 틈이 넓어지다가 결국 암석이 쪼개졌다!`); }
        else say(`밤: 물이 얼어 부피가 커지며 틈을 밀어낸다. 틈이 조금 넓어졌다. (${n}번)`);
      });
      O('thaw').addEventListener('click', () => {
        if (n >= N) { say('이미 쪼개졌다. 처음으로를 눌러 다시 해 보자.'); return; }
        if (st !== 'ice') { say('녹일 얼음이 없다.'); return; }
        st = 'water'; draw(); say('낮: 얼음이 녹았다. 넓어진 틈으로 물이 더 깊이 스며든다.');
      });
      O('reset').addEventListener('click', () => { st = 'empty'; n = 0; draw(); say('물 스며들기부터 시작하자.'); });
      draw(); say('물 스며들기부터 시작하자.');
    },

    /* 79쪽 그림 Ⅱ-18 토양이 만들어지는 과정 */
    ms2221soil(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const NM = {R: '풍화를 받지 않은 암석', C: '암석 조각과 모래', A: '식물이 자랄 수 있는 층', B: '빗물에 녹은 물질과 진흙'};
      const FILL = {R: '#8D8A88', C: '#C9B79A', A: '#6B4F3A', B: '#B07D52'};
      const STEPS = [
        [['R', 150, 420]],
        [['C', 150, 280], ['R', 280, 420]],
        [['A', 150, 220], ['C', 220, 330], ['R', 330, 420]],
        [['A', 150, 205], ['B', 205, 265], ['C', 265, 340], ['R', 340, 420]]];
      const ORD = {R: 1, C: 2, A: 3, B: 4};
      let s = 0;
      const say = m => { O('msg').textContent = m; };
      function draw(rain){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        API.mk('rect', {x: 20, y: 20, width: 280, height: 130, fill: '#DCEEFB'}, g);
        STEPS[s].forEach(([k, y1, y2]) => {
          API.mk('rect', {x: 20, y: y1, width: 280, height: y2 - y1, fill: FILL[k]}, g);
          if (k === 'C' || k === 'R') { const r = k === 'C' ? 7 : 16; for (let i = 0; i < 6; i++) API.mk('circle', {cx: 45 + i * 45, cy: (y1 + y2) / 2 + (i % 2 ? 8 : -8), r, fill: k === 'C' ? '#8D8A88' : '#7A7775', opacity: 0.8}, g); }
          API.mk('circle', {cx: 276, cy: (y1 + y2) / 2, r: 15, fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 2}, g);
          T(g, 276, (y1 + y2) / 2 + 6, String(ORD[k]), {size: 17, anchor: 'middle', weight: 700});
          T(g, 312, (y1 + y2) / 2 + 6, NM[k], {size: 17});
        });
        if (s >= 2) for (let i = 0; i < 5; i++) { const x = 50 + i * 55; API.mk('path', {d: `M${x} 150 l0 -34 M${x} 124 q-14 -8 -18 -24 M${x} 128 q14 -8 18 -22`, fill: 'none', stroke: '#2E9E6A', 'stroke-width': 4, 'stroke-linecap': 'round'}, g); }
        if (rain) { for (let i = 0; i < 12; i++) API.mk('line', {x1: 34 + i * 22, y1: 30 + (i % 3) * 20, x2: 28 + i * 22, y2: 50 + (i % 3) * 20, stroke: '#4A90D9', 'stroke-width': 3}, g);
          for (const x of [90, 160, 230]) { API.mk('line', {x1: x, y1: 170, x2: x, y2: 225, stroke: '#4A90D9', 'stroke-width': 4}, g); API.mk('path', {d: `M${x} 235 l-8 -12 l16 0 Z`, fill: '#4A90D9'}, g); } }
        T(g, 312, 40, s === 0 ? '지표로 드러난 암석' : `${s + 1}개 층`, {size: 18, weight: 700});
        T(g, 312, 66, '원 안 숫자 = 생긴 순서', {size: 16, fill: '#5B6B8E'});
      }
      O('wea').addEventListener('click', () => {
        if (s !== 0) { say(s === 1 ? '이미 풍화가 시작되었다. 다음 과정은?' : '풍화는 이미 시작되었다. 다른 과정을 골라 보자.'); return; }
        s = 1; draw(); say('지표로 드러난 암석이 풍화되어 암석 조각과 모래 등이 되었다.');
      });
      O('more').addEventListener('click', () => {
        if (s === 0) { say('먼저 암석이 풍화되기 시작해야 한다.'); return; }
        if (s >= 2) { say('식물이 자랄 수 있는 층은 이미 생겼다. 다음 과정은?'); return; }
        s = 2; draw(); say('더 잘게 부서져 식물이 자랄 수 있는 토양이 만들어졌다.');
      });
      O('rain').addEventListener('click', () => {
        if (s < 2) { say('비가 와도 아직 옮겨질 진흙이나 녹은 물질이 충분하지 않다. 풍화가 더 필요하다.'); return; }
        if (s === 3) { say('토양 단면이 완성되었다. 생긴 순서(3, 4)와 쌓인 위치를 비교해 보자.'); return; }
        s = 3; draw(true); say('빗물에 녹은 물질과 진흙이 아래로 이동하여 식물이 자라는 층 아래에 쌓였다. 4번 층은 가장 나중에 생겼지만 맨 위가 아니다!');
      });
      O('reset').addEventListener('click', () => { s = 0; draw(); say('지표로 드러난 암석이 있다. 과정을 골라 보자.'); });
      draw(); say('지표로 드러난 암석이 있다. 과정을 골라 보자.');
    }
  };
})();

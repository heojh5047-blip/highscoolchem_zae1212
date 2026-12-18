/* 2-3-3 기압과 날씨 — 실험실 (덱 접두어 ms3233) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const arrow = (API, g, x1, y1, x2, y2, col, w) => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 12 + w;
    API.mk('line', {x1, y1, x2: x2 - Math.cos(a) * L * 0.7, y2: y2 - Math.sin(a) * L * 0.7, stroke: col, 'stroke-width': w}, g);
    API.mk('path', {d: `M${x2} ${y2} L${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)} Z`, fill: col}, g);
  };

  window.DECK_LABS = {
    /* 세 자료 겹쳐 보기 */
    ms3233map(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const on = {map: true, sat: false, rad: false};
      const LP = [170, 230], HP = [420, 190];
      const PT = {pA: [195, 245, 'A'], pB: [420, 230, 'B'], pC: [290, 120, 'C']};
      let pick = null;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: on.sat ? '#26303B' : '#DDEBF6'}, g);
        API.mk('path', {d: 'M0 60 Q120 40 220 80 Q260 140 240 200 Q300 240 280 330 Q240 400 140 420 L0 420 Z', fill: on.sat ? '#3E4A57' : '#CFE3C4'}, g);
        API.mk('ellipse', {cx: 330, cy: 250, rx: 26, ry: 58, fill: on.sat ? '#4B5966' : '#B7D7A8'}, g);
        if (on.map) {
          [[50, 36], [95, 70], [140, 104]].forEach(([rx, ry], i) => API.mk('ellipse', {cx: LP[0], cy: LP[1], rx, ry, fill: 'none', stroke: on.sat ? '#C9D3DD' : '#5B6B7F', 'stroke-width': 1.5}, g));
          [[45, 34], [90, 66]].forEach(([rx, ry]) => API.mk('ellipse', {cx: HP[0], cy: HP[1], rx, ry, fill: 'none', stroke: on.sat ? '#C9D3DD' : '#5B6B7F', 'stroke-width': 1.5}, g));
          T(g, LP[0], LP[1] + 9, '저', {size: 28, anchor: 'middle', weight: 700, fill: '#E0574F'});
          T(g, HP[0], HP[1] + 9, '고', {size: 28, anchor: 'middle', weight: 700, fill: '#4D8BE0'});
          arrow(API, g, 380, 300, 330, 320, '#2E9E6A', 4); arrow(API, g, 470, 280, 400, 340, '#2E9E6A', 4); arrow(API, g, 360, 110, 300, 150, '#2E9E6A', 4);
        }
        if (on.sat) [[150, 210, 120, 80], [215, 260, 80, 60], [110, 280, 70, 50], [290, 130, 50, 26]].forEach(([cx, cy, rx, ry]) => API.mk('ellipse', {cx, cy, rx, ry, fill: '#EEF2F6', opacity: 0.9}, g));
        if (on.rad) { API.mk('ellipse', {cx: 175, cy: 235, rx: 80, ry: 52, fill: '#7CC36E', opacity: 0.85}, g); API.mk('ellipse', {cx: 180, cy: 238, rx: 42, ry: 28, fill: '#F2B84B', opacity: 0.9}, g); }
        Object.entries(PT).forEach(([k, [x, y, n]]) => {
          API.mk('circle', {cx: x, cy: y, r: 15, fill: pick === k ? '#2E2E2E' : '#FFFFFF', stroke: '#2E2E2E', 'stroke-width': 2}, g);
          T(g, x, y + 6, n, {size: 18, anchor: 'middle', weight: 700, fill: pick === k ? '#FFFFFF' : '#2E2E2E'});
        });
        T(g, 548, 428, [on.map && '일기도', on.sat && '위성', on.rad && '레이더'].filter(Boolean).join(' + ') || '자료 없음', {size: 16, anchor: 'end', fill: on.sat ? '#FFFFFF' : '#2E2E2E'});
        ['map', 'sat', 'rad'].forEach(k => O(k).classList.toggle('on', on[k]));
        Object.keys(PT).forEach(k => O(k).classList.toggle('on', pick === k));
      }
      const INFO = {map: '일기도: 서쪽에 저기압, 동쪽에 고기압이 있다. 바람은 고기압에서 저기압 쪽으로 분다.', sat: '위성 영상: 하얀 구름이 저기압 중심 부근에 많이 모여 있다.', rad: '레이더 영상: 색이 칠해진 곳에 비가 내린다. 저기압 중심 부근이다.'};
      ['map', 'sat', 'rad'].forEach(k => O(k).addEventListener('click', () => { on[k] = !on[k]; draw(); say(on[k] ? INFO[k] : '자료를 껐다.'); }));
      const ANS = {pA: 'A 지점: 저기압 중심 부근이라 상승 기류로 구름이 많고 비가 내린다.', pB: 'B 지점: 고기압 중심이라 하강 기류로 구름이 없고 맑다.', pC: 'C 지점: 구름이 조금 있지만 레이더에 비는 보이지 않는다. 흐리지만 비는 오지 않는다.'};
      Object.keys(PT).forEach(k => O(k).addEventListener('click', () => { pick = k; draw(); say(ANS[k] + ((on.sat && on.rad) ? '' : ' 위성·레이더 영상도 켜서 확인해 보자.')); }));
      draw(); say('일기도부터 보자. 위성 영상과 레이더 영상을 켜서 겹쳐 본 뒤 A~C 지점을 눌러 보자.');
    },

    /* 중위도 저기압 통과 */
    ms3233move(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const SX = 330, SY = 260, LY = 140, START = -20, DX = 60;
      let xl = START;
      const say = m => { O('msg').textContent = m; };
      const wfx = y => xl + 170 * (y - LY) / 130, cfx = y => xl - 90 * (y - LY) / 200;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#DDEBF6'}, g);
        // 따뜻한 구역
        API.mk('path', {d: `M${xl} ${LY} L${xl + 170} ${LY + 130} L${xl + 260} 440 L${xl - 140} 440 L${xl - 90} ${LY + 200} Z`, fill: '#F8E0DC', opacity: 0.9}, g);
        // 층운형 구름 띠 (온난 전선 앞)
        API.mk('path', {d: `M${xl} ${LY} L${xl + 170} ${LY + 130} L${xl + 290} ${LY + 130} L${xl + 120} ${LY - 20} Z`, fill: '#FFFFFF', opacity: 0.85}, g);
        // 적운형 구름 (한랭 전선 부근)
        API.mk('path', {d: `M${xl} ${LY} L${xl - 90} ${LY + 200} L${xl - 140} ${LY + 200} L${xl - 40} ${LY} Z`, fill: '#FFFFFF', opacity: 0.85}, g);
        API.mk('line', {x1: xl, y1: LY, x2: xl + 170, y2: LY + 130, stroke: '#C62828', 'stroke-width': 4}, g);
        API.mk('line', {x1: xl, y1: LY, x2: xl - 90, y2: LY + 200, stroke: '#2F6FD0', 'stroke-width': 4}, g);
        for (let t = 0.25; t < 1; t += 0.3) {
          const wx = xl + 170 * t, wy = LY + 130 * t; API.mk('circle', {cx: wx + 5, cy: wy - 6, r: 8, fill: '#C62828'}, g);
          const cx = xl - 90 * t, cy = LY + 200 * t; API.mk('path', {d: `M${cx} ${cy - 6} L${cx + 18} ${cy + 2} L${cx + 4} ${cy + 12} Z`, fill: '#2F6FD0'}, g);
        }
        T(g, xl, LY - 14, '저', {size: 28, anchor: 'middle', weight: 700, fill: '#C62828'});
        // 별 지점
        API.mk('path', {d: (() => { let d = ''; for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 18, a = -Math.PI / 2 + i * Math.PI / 5; d += (i ? 'L' : 'M') + (SX + r * Math.cos(a)).toFixed(1) + ' ' + (SY + r * Math.sin(a)).toFixed(1); } return d + 'Z'; })(), fill: '#F2B84B', stroke: '#2E2E2E', 'stroke-width': 2}, g);
        arrow(API, g, 420, 40, 520, 40, '#5B6B7F', 3); T(g, 470, 28, '이동 방향', {size: 16, anchor: 'middle'});
        T(g, 20, 425, '빨강: 온난 전선 · 파랑: 한랭 전선 · 흰 부분: 구름', {size: 16});
      }
      function weather(){
        const w = wfx(SY), c = cfx(SY);
        if (SX > w + 160) return '★ 지점: 아직 저기압이 멀다. 찬 공기 속에 있고 하늘이 비교적 맑다.';
        if (SX > w) return '★ 지점: 온난 전선이 다가온다. 층운형 구름이 넓게 덮여 약한 비가 오래 내린다.';
        if (SX > c) return '★ 지점: 온난 전선이 지나갔다. 따뜻한 공기 속에 들어가 기온이 높고 날씨가 갠다.';
        if (SX > c - 60) return '★ 지점: 한랭 전선이 지나간다. 적운형 구름에서 소나기가 내리고 기온이 내려간다.';
        return '★ 지점: 한랭 전선이 지나갔다. 찬 공기 속에 들어가 기온이 낮고 날씨가 맑아진다.';
      }
      O('next').addEventListener('click', () => { if (xl > 520) return say('저기압이 동쪽으로 지나갔다. 처음으로를 눌러 다시 해 보자.'); xl += DX; draw(); say(weather()); });
      O('reset').addEventListener('click', () => { xl = START; draw(); say(weather() + ' 동쪽으로 이동을 눌러 보자.'); });
      xl = START; draw(); say(weather() + ' 동쪽으로 이동을 눌러 보자.');
    }
  };
})();

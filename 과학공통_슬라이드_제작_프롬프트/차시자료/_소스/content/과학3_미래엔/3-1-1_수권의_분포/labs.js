/* 3-1-1 수권의 분포 — 실험실 (덱 접두어 ms3311) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 지구의 물이 100 L라면 */
    ms3311tank(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const W = {
        sea: {n: '해수', v: 97.52, c: '#3E7CC2', t: '해수 97.52 L: 큰 물통이 거의 가득 찬다. 짠맛이 나는 물이다.'},
        ice: {n: '빙하', v: 1.72, c: '#9FD3EC', t: '빙하 1.72 L: 큰 생수병(1.8 L) 하나쯤이다. 육지의 물 중 가장 많다.'},
        gw: {n: '지하수', v: 0.75, c: '#8A6D3B', t: '지하수 0.75 L: 작은 생수병(500 mL) 한 병 반쯤이다.'},
        rv: {n: '하천수·호수', v: 0.01, c: '#2E9E6A', t: '하천수·호수 0.01 L = 10 mL: 찻숟가락 두 번 정도뿐이다! 우리가 가장 쉽게 쓰는 물이다.'}
      };
      let pick = null;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        // 큰 물통
        API.mk('rect', {x: 40, y: 50, width: 200, height: 340, rx: 10, fill: '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 3}, g);
        const h = 334 * 0.9752;
        API.mk('rect', {x: 43, y: 387 - h, width: 194, height: h, fill: '#3E7CC2', opacity: (!pick || pick === 'sea') ? 1 : 0.35}, g);
        T(g, 140, 36, '100 L 물통', {size: 18, anchor: 'middle', weight: 700});
        T(g, 140, 230, '해수', {size: 24, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        T(g, 140, 262, '97.52 L', {size: 22, anchor: 'middle', fill: '#FFFFFF'});
        // 담수 그릇
        const items = [['ice', 290, 1.72, 160], ['gw', 380, 0.75, 110], ['rv', 470, 0.01, 30]];
        items.forEach(([k, x, v, hh]) => {
          const w = W[k], on = !pick || pick === k, top = 330 - hh;
          if (k === 'rv') { API.mk('ellipse', {cx: x, cy: 322, rx: 26, ry: 8, fill: '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 2}, g); API.mk('line', {x1: x + 24, y1: 320, x2: x + 60, y2: 300, stroke: '#5B6B7F', 'stroke-width': 4}, g); API.mk('ellipse', {cx: x, cy: 322, rx: 18, ry: 4, fill: w.c, opacity: on ? 1 : 0.35}, g); }
          else {
            API.mk('rect', {x: x - 28, y: top, width: 56, height: hh, rx: 10, fill: '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 2}, g);
            API.mk('rect', {x: x - 12, y: top - 14, width: 24, height: 16, rx: 3, fill: '#5B6B7F'}, g);
            API.mk('rect', {x: x - 26, y: top + 6, width: 52, height: hh - 8, rx: 8, fill: w.c, opacity: on ? 1 : 0.35}, g);
          }
          T(g, x, 362, w.n, {size: 17, anchor: 'middle', weight: pick === k ? 700 : 400});
          T(g, x, 386, `${v} L`, {size: 17, anchor: 'middle'});
        });
        T(g, 380, 120, '육지의 물(담수)', {size: 18, anchor: 'middle', weight: 700});
        T(g, 280, 425, '그릇 크기는 양을 어림하여 나타낸 것이다.', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        Object.keys(W).forEach(k => O(k).classList.toggle('on', pick === k));
      }
      Object.keys(W).forEach(k => O(k).addEventListener('click', () => { pick = k; draw(); say(W[k].t); }));
      draw(); say('지구의 물 전체를 100 L로 줄여 보았다. 물의 종류를 눌러 보자.');
    },

    /* 기온 상승과 빙하 */
    ms3311melt(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let st = 0; const MAX = 4;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        const f = 1 - st / MAX * 0.7;
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#E8F2FB'}, g);
        const sea = 300 - st * 8;
        API.mk('path', {d: 'M0 330 L60 300 L170 100 L280 300 L320 330 Z', fill: '#A8B59A'}, g);
        API.mk('path', {d: `M170 100 L${170 + 50 * f} ${100 + 90 * f} L${170 - 50 * f} ${100 + 90 * f} Z`, fill: '#FFFFFF', stroke: '#9FD3EC', 'stroke-width': 2}, g);
        API.mk('rect', {x: 300, y: sea, width: 260, height: 440 - sea, fill: '#3E7CC2'}, g);
        API.mk('rect', {x: 0, y: 330, width: 300, height: 110, fill: '#A8B59A'}, g);
        // 극지방 빙하(오른쪽 위 섬)
        API.mk('rect', {x: 420, y: sea - 60 * f, width: 120 * (0.4 + 0.6 * f), height: 60 * f, fill: '#FFFFFF', stroke: '#9FD3EC', 'stroke-width': 2}, g);
        T(g, 480, 80, '극지방 빙하', {size: 17, anchor: 'middle'});
        T(g, 170, 80, '높은 산의 빙하', {size: 17, anchor: 'middle'});
        if (st > 0) { const p = 'M200 200 Q260 260 330 ' + (sea + 10); API.mk('path', {d: p, fill: 'none', stroke: '#9FD3EC', 'stroke-width': 4, 'stroke-dasharray': '8 6'}, g); }
        API.mk('line', {x1: 300, y1: 300, x2: 560, y2: 300, stroke: '#2E2E2E', 'stroke-width': 1.5, 'stroke-dasharray': '6 4'}, g);
        T(g, 306, 292, '처음 해수면', {size: 16});
        T(g, 24, 40, `평균 기온 +${st} ℃`, {size: 22, weight: 700, fill: st ? '#C62828' : '#2E2E2E'});
        T(g, 24, 400, `육지의 물: ${st ? '줄어듦' : '처음 상태'}`, {size: 18, weight: 700});
        T(g, 330, 400, `바다의 물: ${st ? '늘어남' : '처음 상태'}`, {size: 18, weight: 700, fill: '#FFFFFF'});
      }
      O('up').addEventListener('click', () => {
        if (st >= MAX) return say('더 올리지 않겠다. 처음으로를 눌러 다시 해 보자.');
        st++; draw();
        say(st < MAX ? '기온이 오르자 빙하가 녹아 물이 바다로 흘러간다. 육지의 물은 줄고 해수면은 높아진다.' : '빙하가 많이 녹았다. 육지에 분포하는 물의 양이 줄고, 바다의 물이 늘어 해수면이 높아졌다.');
      });
      O('reset').addEventListener('click', () => { st = 0; draw(); say('기온 올리기를 눌러 보자.'); });
      draw(); say('기온 올리기를 눌러 보자.');
    }
  };
})();

/* 2-2-3 강수 과정 — 실험실 (덱 접두어 ms3223) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const crystal = (API, g, cx, cy, r, col) => { for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; API.mk('line', {x1: cx - r * Math.cos(a), y1: cy - r * Math.sin(a), x2: cx + r * Math.cos(a), y2: cy + r * Math.sin(a), stroke: col, 'stroke-width': 3, 'stroke-linecap': 'round'}, g); } };
  const cloud = (API, g, x0, y0, w, h, fill) => API.mk('path', {d: `M${x0} ${y0 + h} Q${x0 - 14} ${y0 + h * 0.5} ${x0 + w * 0.15} ${y0 + h * 0.35} Q${x0 + w * 0.2} ${y0} ${x0 + w * 0.45} ${y0 + h * 0.1} Q${x0 + w * 0.7} ${y0 - h * 0.05} ${x0 + w * 0.8} ${y0 + h * 0.3} Q${x0 + w + 14} ${y0 + h * 0.45} ${x0 + w} ${y0 + h} Z`, fill, stroke: '#B5C4D3', 'stroke-width': 2}, g);

  window.DECK_LABS = {
    /* 빙정설 단계 */
    ms3223ice(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let st = 0, ground = 5;
      const say = m => { O('msg').textContent = m; };
      const MSG = [
        '0 ℃보다 낮은 구름 속에 물방울과 작은 얼음 알갱이가 섞여 있다. 다음 단계를 눌러 보자.',
        '물방울에서 증발한 수증기가 얼음 알갱이에 달라붙는다.',
        '물방울은 작아지고, 얼음 알갱이는 점점 커진다.',
        '커져서 무거워진 얼음 알갱이가 아래로 떨어진다.',
        ''];
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#DDEEFB'}, g);
        cloud(API, g, 70, 30, 380, 190, '#FFFFFF');
        if (ground > 0) { API.mk('line', {x1: 20, y1: 250, x2: 540, y2: 250, stroke: '#E2622B', 'stroke-width': 2, 'stroke-dasharray': '8 5'}, g);
          T(g, 536, 242, '0 ℃', {size: 18, anchor: 'end', fill: '#E2622B'}); }
        else T(g, 536, 242, '지표까지 0 ℃보다 낮음', {size: 16, anchor: 'end', fill: '#2F6FD0'});
        T(g, 30, 60, '구름 온도', {size: 16}); T(g, 30, 82, '0 ℃보다 낮음', {size: 16, fill: '#2F6FD0'});
        const dr = st >= 2 ? 4 : 8, cr = [10, 12, 20, 26, 26][st];
        [[150, 140], [200, 110], [330, 120], [370, 170], [180, 185], [300, 190]].forEach(([x, y]) => API.mk('circle', {cx: x, cy: y, r: dr, fill: '#7FB3E6'}, g));
        if (st === 1) [[150, 140], [200, 110], [330, 120], [370, 170], [180, 185], [300, 190]].forEach(([x, y]) => {
          const dx = 260 - x, dy = 150 - y, L = Math.hypot(dx, dy);
          API.mk('line', {x1: x + dx / L * 14, y1: y + dy / L * 14, x2: x + dx / L * (L - 30), y2: y + dy / L * (L - 30), stroke: '#8A97A6', 'stroke-width': 2, 'stroke-dasharray': '4 4'}, g);
        });
        const cy = st >= 3 ? (st === 3 ? 300 : 370) : 150;
        if (st === 4 && ground > 0) API.mk('circle', {cx: 260, cy: 376, r: 14, fill: '#2F6FD0'}, g);
        else crystal(API, g, 260, cy, cr, '#2F6FD0');
        if (st >= 3) API.mk('line', {x1: 260, y1: 226, x2: 260, y2: cy - cr - 6, stroke: '#5B6B7F', 'stroke-width': 2, 'stroke-dasharray': '3 6'}, g);
        API.mk('rect', {x: 0, y: 404, width: 560, height: 36, fill: ground > 0 ? '#7CC36E' : '#EEF3F8'}, g);
        T(g, 420, 428, `지표 기온 ${ground > 0 ? '5' : '−5'} ℃`, {size: 18, weight: 700});
        // 범례
        API.mk('circle', {cx: 40, cy: 300, r: 7, fill: '#7FB3E6'}, g); T(g, 54, 306, '물방울', {size: 16});
        crystal(API, g, 40, 334, 10, '#2F6FD0'); T(g, 54, 340, '얼음 알갱이', {size: 16});
        if (st === 4) T(g, 300, 384, ground > 0 ? '비' : '눈', {size: 26, weight: 700, fill: '#2F6FD0'});
        O('warm').classList.toggle('on', ground > 0); O('cold').classList.toggle('on', ground < 0);
      }
      const fin = () => ground > 0 ? '떨어지는 동안 0 ℃보다 따뜻한 공기층을 지나며 얼음 알갱이가 녹아 비가 내렸다.' : '지표 부근까지 0 ℃보다 낮아 얼음 알갱이가 녹지 않고 눈이 내렸다.';
      O('step').addEventListener('click', () => { if (st < 4) st++; draw(); say(st === 4 ? fin() : MSG[st]); });
      O('warm').addEventListener('click', () => { ground = 5; draw(); say(st === 4 ? fin() : '지표 기온을 5 ℃로 정했다. ' + MSG[st]); });
      O('cold').addEventListener('click', () => { ground = -5; draw(); say(st === 4 ? fin() : '지표 기온을 −5 ℃로 정했다. ' + MSG[st]); });
      O('reset').addEventListener('click', () => { st = 0; draw(); say(MSG[0]); });
      draw(); say(MSG[0]);
    },

    /* 병합설 */
    ms3223merge(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const ROWS = [90, 140, 190, 240, 290];
      let y, vol, hit, out;
      const init = () => { y = 40; vol = 1; hit = [false, false, false, false, false]; out = false; };
      const say = m => { O('msg').textContent = m; };
      const r = () => 8 * Math.cbrt(vol);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#DDEEFB'}, g);
        cloud(API, g, 60, 30, 400, 310, '#FFFFFF');
        T(g, 30, 30, '구름 온도: 0 ℃보다 높음', {size: 16, fill: '#E2622B'});
        ROWS.forEach((ry, i) => { if (!hit[i]) API.mk('circle', {cx: 260 + (i % 2 ? 6 : -6), cy: ry, r: 6, fill: '#7FB3E6'}, g); });
        [[130, 150], [380, 120], [150, 260], [390, 240], [330, 300], [190, 90]].forEach(([x, yy]) => API.mk('circle', {cx: x, cy: yy, r: 6, fill: '#7FB3E6'}, g));
        API.mk('circle', {cx: 260, cy: y, r: r(), fill: '#2F6FD0'}, g);
        API.mk('rect', {x: 0, y: 404, width: 560, height: 36, fill: '#7CC36E'}, g);
        T(g, 470, 140, `크기 ×${vol}`, {size: 20, weight: 700, anchor: 'middle'});
        T(g, 470, 166, '(부피)', {size: 16, anchor: 'middle'});
        if (out) T(g, 290, 392, '비', {size: 26, weight: 700, fill: '#2F6FD0'});
      }
      O('drop').addEventListener('click', () => {
        if (out) return say('이미 비가 되어 떨어졌다. 처음으로를 눌러 다시 해 보자.');
        y += 50;
        const i = ROWS.indexOf(y);
        if (i >= 0 && !hit[i]) { hit[i] = true; vol++; draw(); return say(`작은 물방울과 부딪쳐 합쳐졌다. 물방울이 커졌다. (합쳐진 횟수 ${vol - 1})`); }
        if (y >= 340) { y = 380; out = true; draw(); return say('충분히 커져 무거워진 물방울이 구름 밖으로 떨어져 비가 되었다. 이것이 병합설이다.'); }
        draw(); say('물방울이 조금 내려왔다.');
      });
      O('reset').addEventListener('click', () => { init(); draw(); say('구름 속 물방울 하나가 조금 크다. 한 칸씩 내려 보자.'); });
      init(); draw(); say('구름 속 물방울 하나가 조금 크다. 한 칸씩 내려 보자.');
    }
  };
})();

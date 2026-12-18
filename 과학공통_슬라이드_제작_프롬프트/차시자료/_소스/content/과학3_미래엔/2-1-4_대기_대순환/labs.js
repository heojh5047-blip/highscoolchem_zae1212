/* 2-1-4 대기 대순환 — 실험실 (덱 접두어 ms3214) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const arrow = (API, g, x1, y1, x2, y2, col, w) => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 8 + w * 2;
    API.mk('line', {x1, y1, x2: x2 - Math.cos(a) * h * 0.8, y2: y2 - Math.sin(a) * h * 0.8, stroke: col, 'stroke-width': w}, g);
    API.mk('path', {d: `M${x2} ${y2} L${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} L${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)} Z`, fill: col}, g);
  };

  window.DECK_LABS = {
    /* 위도와 햇빛이 비추는 면적 */
    ms3214beam(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let lat = 0;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const cx = 280, cy = 230, bw = 100, a = lat * Math.PI / 180, len = bw / Math.cos(a);
        // 햇빛 기둥
        const tn = Math.tan(lat * Math.PI / 180);
        API.mk('polygon', {points: `${cx - bw / 2},30 ${cx + bw / 2},30 ${cx + bw / 2},${cy - bw / 2 * tn} ${cx - bw / 2},${cy + bw / 2 * tn}`, fill: '#FFD86B', opacity: 0.55}, g);
        for (let k = -1; k <= 1; k++) arrow(API, g, cx + k * 34, 36, cx + k * 34, 110, '#F5A623', 4);
        T(g, cx - bw / 2 - 12, 70, '같은 양의 햇빛', {size: 18, anchor: 'end'});
        // 기울어진 지표
        const dx = Math.cos(a), dy = Math.sin(a);
        API.mk('line', {x1: cx - 135 * dx, y1: cy + 135 * dy, x2: cx + 135 * dx, y2: cy - 135 * dy, stroke: '#8A6B4E', 'stroke-width': 10}, g);
        API.mk('line', {x1: cx - len / 2 * dx, y1: cy + len / 2 * dy, x2: cx + len / 2 * dx, y2: cy - len / 2 * dy, stroke: '#E2622B', 'stroke-width': 10}, g);
        const r = Math.cos(a);
        API.mk('rect', {x: 30, y: 356, width: 500, height: 74, rx: 10, fill: '#20303F'}, g);
        T(g, 280, 386, `위도 ${lat}° · 태양의 고도 ${90 - lat}°`, {size: 19, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        T(g, 280, 416, `비추는 면적 ${(1 / r).toFixed(2)}배 · 단위 면적당 에너지 ${r.toFixed(2)}`, {size: 18, anchor: 'middle', fill: '#7CF29A'});
      }
      const go = v => () => { lat = v; ['l0', 'l30', 'l60'].forEach(k => O(k).classList.toggle('on', k === 'l' + v)); draw();
        say(v === 0 ? '태양의 고도가 높아 햇빛이 좁은 면적에 집중된다 → 단위 면적이 받는 에너지가 많다.' : v === 30 ? '고위도로 갈수록 햇빛이 비스듬히 비춰 같은 양의 에너지가 더 넓게 퍼진다.' : '태양의 고도가 낮아 햇빛이 넓은 면적에 퍼진다 → 단위 면적이 받는 에너지가 적다(적도의 약 절반).'); };
      [0, 30, 60].forEach(v => O('l' + v).addEventListener('click', go(v)));
      go(0)(); say('위도를 바꾸어 같은 양의 햇빛이 비추는 면적을 비교하자. (춘분 무렵 정오 기준 모형)');
    },

    /* 위도별 바람과 순환 */
    ms3214wind(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Z = {
        z1: {a: 0, b: 30, nm: '북동 무역풍', msg: '적도에서 가열된 공기가 상승해 고위도로 이동하고, 위도 30° 부근에서 하강해 일부가 적도로 되돌아온다. 지표 부근에서는 북동 무역풍이 분다.'},
        z2: {a: 30, b: 60, nm: '편서풍', msg: '위도 30° 부근에서 하강한 공기의 일부가 고위도로 이동하고, 위도 60° 부근에서 극지방에서 온 공기와 만나 상승한다. 지표 부근에서는 편서풍이 분다.'},
        z3: {a: 60, b: 90, nm: '극동풍', msg: '극지방에서 하강한 찬 공기가 저위도로 이동하고 위도 60° 부근에서 상승해 일부가 극지방으로 되돌아온다. 지표 부근에서는 극동풍이 분다.'},
        kr: {a: 30, b: 60, nm: '편서풍', msg: '우리나라(약 33°–38°N)는 편서풍대에 속한다. 그래서 구름, 고기압·저기압, 황사 등이 대체로 서쪽에서 동쪽으로 이동한다.'}
      };
      let k = 'z1';
      const say = m => { O('msg').textContent = m; };
      const cx = 280, cy = 410, r = 360, Y = lat => cy - r * Math.sin(lat * Math.PI / 180), HW = lat => r * Math.cos(lat * Math.PI / 180);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#0F1E33'}, g);
        API.mk('path', {d: `M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy} Z`, fill: '#3C83C9'}, g);
        const z = Z[k];
        const band = [];
        for (let l = z.a; l <= z.b; l += 2) band.push(`${cx + HW(l)},${Y(l)}`);
        for (let l = z.b; l >= z.a; l -= 2) band.push(`${cx - HW(l)},${Y(l)}`);
        API.mk('polygon', {points: band.join(' '), fill: '#FFD86B', opacity: 0.35}, g);
        [30, 60].forEach(l => { API.mk('line', {x1: cx - HW(l), y1: Y(l), x2: cx + HW(l), y2: Y(l), stroke: '#BFD8F0', 'stroke-dasharray': '6 5', 'stroke-width': 2}, g); T(g, Math.min(cx + HW(l) + 6, 500), Y(l) - 8, l + '°N', {size: 16, fill: '#FFFFFF'}); });
        T(g, cx, Y(90) - 8, '90°N', {size: 16, anchor: 'middle', fill: '#FFFFFF'});
        const mid = (z.a + z.b) / 2, y = Y(mid), hw = HW(mid);
        [-0.55, 0, 0.55].forEach(f => {
          const x = cx + f * hw;
          if (z.nm === '편서풍') arrow(API, g, x - 34, y, x + 34, y, '#FFFFFF', 4);
          else arrow(API, g, x + 30, y - 12, x - 30, y + 12, '#FFFFFF', 4);
        });
        T(g, cx, y + 40, z.nm, {size: 22, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        if (k === 'kr') {
          const ky = Y(36), kx = cx + 0.25 * HW(36);
          API.mk('circle', {cx: kx, cy: ky, r: 8, fill: '#E35D5B', stroke: '#FFFFFF', 'stroke-width': 2}, g);
          T(g, kx + 14, ky - 10, '우리나라', {size: 17, fill: '#FFFFFF', weight: 700});
        }
      }
      ['z1', 'z2', 'z3', 'kr'].forEach(q => O(q).addEventListener('click', () => { k = q; ['z1', 'z2', 'z3', 'kr'].forEach(z => O(z).classList.toggle('on', z === k)); draw(); say(Z[k].msg); }));
      O('z1').classList.add('on'); draw(); say(Z.z1.msg);
    }
  };
})();

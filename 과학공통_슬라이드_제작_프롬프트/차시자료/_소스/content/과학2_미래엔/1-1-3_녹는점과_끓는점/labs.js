/* 1-1-3 녹는점과 끓는점 — 실험실 (덱 접두어 ms2113) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  /* 가열 곡선 공통: 온도가 오르다 상태 변화 온도(TP)에서 수평 → 다시 오른다. 오르는 빠르기·수평 길이는 양에 비례한 모형값. */
  function heat(root, API, C){
    const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
    const X0 = 70, Y0 = 370, W = 450, H = 310, px = t => X0 + t / C.tmax * W, py = v => Y0 - (v - C.ymin) / (C.ymax - C.ymin) * H;
    let s = 'a', m = 'm1', curves = [], cur = null, timer = null;
    const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
    const path = (sub, mm) => { const S = C.sub[sub], k = C.mass[mm], r = S.rate / k, t1 = (S.tp - C.t0) / r, t2 = t1 + S.plat * k, P = [];
      for (let t = 0; t <= C.tmax + 1e-9; t += 0.25) { const v = t < t1 ? C.t0 + r * t : t < t2 ? S.tp : S.tp + (t - t2) * r * (C.after ?? 1); if (v >= C.ymax) { P.push([t - (v - C.ymax) / r, C.ymax]); break; } P.push([t, v]); } return P; };
    function draw(){
      g.innerHTML = '';
      API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
      C.grid.forEach(v => { API.mk('line', {x1: X0, y1: py(v), x2: X0 + W, y2: py(v), stroke: '#E3E8EE'}, g); T(g, X0 - 8, py(v) + 6, `${v}`, {size: 16, anchor: 'end'}); });
      for (let t = 0; t <= C.tmax; t += C.tstep) T(g, px(t), Y0 + 24, `${t}`, {size: 16, anchor: 'middle'});
      API.mk('path', {d: `M${X0} ${Y0 - H} L${X0} ${Y0} L${X0 + W} ${Y0}`, fill: 'none', stroke: '#3B4A5E', 'stroke-width': 2}, g);
      T(g, X0 + W, Y0 - 10, '시간(분)', {size: 16, anchor: 'end', weight: 700}); T(g, X0 + 8, 40, '온도(℃)', {size: 16, weight: 700});
      const all = cur ? curves.concat([cur]) : curves;
      all.forEach(c => { const S = C.sub[c.s];
        API.mk('polyline', {points: c.pts.map(([t, v]) => `${px(t)},${py(v)}`).join(' '), fill: 'none', stroke: S.col, 'stroke-width': 4, 'stroke-dasharray': c.m === 'm2' ? '8 5' : ''}, g); });
      const seen = [...new Set(curves.map(c => c.s))];
      seen.forEach(k => { const S = C.sub[k]; API.mk('line', {x1: X0, y1: py(S.tp), x2: X0 + W, y2: py(S.tp), stroke: S.col, 'stroke-width': 1, 'stroke-dasharray': '3 4'}, g);
        API.mk('rect', {x: X0 + W - 150, y: py(S.tp) - 30, width: 148, height: 26, rx: 6, fill: '#FFFFFF', 'fill-opacity': 0.92}, g);
        T(g, X0 + W - 4, py(S.tp) - 10, `${S.name} ${S.tp} ℃`, {size: 17, anchor: 'end', weight: 700, fill: S.col}); });
      T(g, 300, 34, '실선', {size: 16, fill: '#5B6B8E'}); API.mk('line', {x1: 340, y1: 28, x2: 370, y2: 28, stroke: '#5B6B8E', 'stroke-width': 4}, g); T(g, 376, 34, C.mlab.m1, {size: 16, fill: '#5B6B8E'});
      T(g, 430, 34, '점선', {size: 16, fill: '#5B6B8E'}); API.mk('line', {x1: 470, y1: 28, x2: 500, y2: 28, stroke: '#5B6B8E', 'stroke-width': 4, 'stroke-dasharray': '8 5'}, g); T(g, 506, 34, C.mlab.m2, {size: 16, fill: '#5B6B8E'});
    }
    const on = () => { ['a', 'b'].forEach(k => O(k).classList.toggle('on', k === s)); ['m1', 'm2'].forEach(k => O(k).classList.toggle('on', k === m)); };
    ['a', 'b'].forEach(k => O(k).addEventListener('click', () => { s = k; on(); say(`${C.sub[k].name} ${C.mlab[m]}을 가열해 보자.`); }));
    ['m1', 'm2'].forEach(k => O(k).addEventListener('click', () => { m = k; on(); say(`${C.sub[s].name} ${C.mlab[k]}을 가열해 보자.`); }));
    const fin = () => { if (timer) { clearInterval(timer); timer = null; } if (cur) { curves.push({s: cur.s, m: cur.m, pts: cur.full}); cur = null; } };
    O('go').addEventListener('click', () => {
      fin(); const full = path(s, m); cur = {s, m, pts: [], full}; let i = 0;
      timer = setInterval(() => { i += 2; cur.pts = full.slice(0, i); draw(); if (i >= full.length) {
        fin(); draw(); const same = curves.filter(c => c.s === s), both = new Set(same.map(c => c.m)).size === 2, kinds = new Set(curves.map(c => c.s)).size === 2;
        say(both ? `${C.sub[s].name}: 양이 달라도 ${C.sub[s].tp} ℃에서 수평 — 수평에 이르는 시간만 다르다.${kinds ? ' 두 물질의 온도는 서로 다르다!' : ''}` : `${C.sub[s].name} ${C.mlab[m]}: ${C.sub[s].tp} ℃에서 온도가 일정하게 유지된다(${C.word}).`); } }, 25);
      say('가열하는 중…');
    });
    O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } cur = null; curves = []; draw(); say('물질과 양을 고르고 가열해 보자.'); });
    on(); draw(); say('물질과 양을 고르고 가열해 보자.');
  }

  window.DECK_LABS = {
    /* 24쪽 해 보기. 녹는점: 로르산 43.8 ℃, 팔미트산 62.5 ℃(교과서). */
    ms2113melt(root, API){
      heat(root, API, {t0: 25, tmax: 14, tstep: 2, ymin: 20, ymax: 90, grid: [20, 40, 60, 80], word: '녹는점', mlab: {m1: '1 g', m2: '2 g'}, mass: {m1: 1, m2: 2},
        sub: {a: {name: '로르산', tp: 43.8, rate: 12, plat: 2.4, col: '#1F6FD1'}, b: {name: '팔미트산', tp: 62.5, rate: 12, plat: 2.4, col: '#C62828'}}});
    },
    /* 26쪽 디지털 해 보기. 끓는점: 물 100 ℃, 에탄올 78 ℃(교과서). */
    ms2113boil(root, API){
      heat(root, API, {t0: 20, tmax: 20, tstep: 5, ymin: 0, ymax: 120, grid: [0, 40, 80, 120], word: '끓는점', mlab: {m1: '50 g', m2: '100 g'}, mass: {m1: 1, m2: 2}, after: 0,
        sub: {a: {name: '물', tp: 100, rate: 16, plat: 9, col: '#1F6FD1'}, b: {name: '에탄올', tp: 78, rate: 24, plat: 9, col: '#C62828'}}});
    }
  };
})();

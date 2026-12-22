/* 4-3-1 역학적 에너지 전환 — 실험실 (덱 접두어 ms3431) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const line = (API, g, x1, y1, x2, y2, col, w, dash) => API.mk('line', Object.assign({x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, dash ? {'stroke-dasharray': dash} : {}), g);
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
  function bars(API, T, g, x0, y0, ep, ek, max){
    const H = 260, bh = e => Math.max(0, e) / max * H;
    line(API, g, x0 - 10, y0, x0 + 190, y0, API.COL.ink, 2);
    API.mk('rect', {x: x0, y: y0 - bh(ep), width: 70, height: bh(ep), fill: '#2F6FD0'}, g);
    API.mk('rect', {x: x0 + 100, y: y0 - bh(ek), width: 70, height: bh(ek), fill: '#2E9E6A'}, g);
    T(g, x0 + 35, y0 + 22, '위치', {size: 16, anchor: 'middle', fill: '#2F6FD0', weight: 700});
    T(g, x0 + 135, y0 + 22, '운동', {size: 16, anchor: 'middle', fill: '#2E9E6A', weight: 700});
    T(g, x0 + 35, y0 - bh(ep) - 8, f1(ep) + ' J', {size: 16, anchor: 'middle'});
    T(g, x0 + 135, y0 - bh(ek) - 8, f1(ek) + ' J', {size: 16, anchor: 'middle'});
  }

  window.DECK_LABS = {
    /* 위로 던져 올린 공 */
    ms3431throw(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const V0 = 10, M = 1, TT = 2.0;    // 2초 뒤 제자리
      let k = 0, trail = [];
      const say = s => { O('msg').textContent = s; };
      const t = () => k * 0.2;
      const h = tt => V0 * tt - 4.9 * tt * tt, v = tt => V0 - 9.8 * tt;
      const Y = hh => 390 - hh * 60;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        line(API, g, 30, 390, 250, 390, '#5B6B7F', 3);
        for (let m = 0; m <= 5; m++) { line(API, g, 40, Y(m), 52, Y(m), '#5B6B7F', 2); if (m) T(g, 58, Y(m) + 6, m + ' m', {size: 15, fill: '#5B6B7F'}); }
        trail.forEach(([hh, up]) => API.mk('circle', {cx: up ? 140 : 190, cy: Y(hh) - 12, r: 10, fill: up ? '#E0663D' : '#3E7CC2', opacity: 0.3}, g));
        const tt = t(), hh = Math.max(0, h(tt)), vv = v(tt), up = vv > 0.001;
        API.mk('circle', {cx: up || tt === 0 ? 140 : 190, cy: Y(hh) - 12, r: 13, fill: up || tt === 0 ? '#E0663D' : '#3E7CC2', stroke: '#2E2E2E', 'stroke-width': 1.5}, g);
        T(g, 145, 28, `${tt.toFixed(1)}초 · 높이 ${f1(hh)} m · 속력 ${f1(Math.abs(vv))} m/s`, {size: 17, anchor: 'middle', weight: 700});
        bars(API, T, g, 320, 380, 9.8 * M * hh, 0.5 * M * vv * vv, 50);
      }
      O('run').addEventListener('click', () => {
        if (t() >= TT - 1e-9) { say('공이 던진 곳으로 돌아왔다. 다시 던지기를 눌러 보자.'); return; }
        const tt0 = t(); trail.push([Math.max(0, h(tt0)), v(tt0) > 0.001]); k++; draw();
        const tt = t(), vv = v(tt);
        if (Math.abs(vv) < 0.2) say('가장 높은 곳: 속력 0 → 운동 에너지 0, 위치 에너지 최대. 처음 운동 에너지가 모두 위치 에너지로 바뀌었다.');
        else if (vv > 0) say(`올라가는 중: 속력이 느려져 운동 에너지 감소, 높이가 높아져 위치 에너지 증가 → 운동 에너지가 위치 에너지로 전환.`);
        else say(`내려오는 중: 높이가 낮아져 위치 에너지 감소, 속력이 빨라져 운동 에너지 증가 → 위치 에너지가 운동 에너지로 전환.`);
      });
      O('reset').addEventListener('click', () => { k = 0; trail = []; draw(); say('10 m/s로 던진 순간: 운동 에너지 50 J, 위치 에너지 0.'); });
      draw(); say('10 m/s로 던진 순간: 운동 에너지 50 J, 위치 에너지 0. 0.2초 지나기를 눌러 보자.');
    },

    /* 롤러코스터 */
    ms3431coaster(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const M = 100;                                  // kg (가정)
      const xs = [], N = 12;
      for (let i = 0; i <= N; i++) xs.push(40 + i * 40);
      const hgt = x => 4 + 26 * Math.exp(-(((x - 60) / 70) ** 2)) + 14 * Math.exp(-(((x - 300) / 55) ** 2)) + 8 * Math.exp(-(((x - 450) / 40) ** 2));
      const H0 = hgt(40);                             // 출발 높이(m)
      const Y = hh => 230 - hh * 5.5;
      let i = 0;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        let d = '';
        for (let x = 20; x <= 540; x += 4) d += (x === 20 ? 'M' : ' L') + x + ' ' + Y(hgt(x)).toFixed(1);
        API.mk('path', {d, fill: 'none', stroke: '#5B6B7F', 'stroke-width': 5}, g);
        line(API, g, 20, Y(0), 540, Y(0), '#9AA5B1', 1.5, '5 4'); T(g, 24, Y(0) - 6, '기준면', {size: 14, fill: '#5B6B7F'});
        const x = xs[i], hh = hgt(x);
        API.mk('rect', {x: x - 18, y: Y(hh) - 20, width: 36, height: 16, rx: 5, fill: '#E0663D'}, g);
        const ep = 9.8 * M * hh / 1000, ek = 9.8 * M * (H0 - hh) / 1000;   // kJ
        // 막대(kJ)
        const bx = 140, by = 420, BH = 150, mx = 9.8 * M * H0 / 1000, bh = e => e / mx * BH;
        line(API, g, bx - 10, by, bx + 290, by, API.COL.ink, 2);
        API.mk('rect', {x: bx, y: by - bh(ep), width: 90, height: bh(ep), fill: '#2F6FD0'}, g);
        API.mk('rect', {x: bx + 150, y: by - bh(ek), width: 90, height: bh(ek), fill: '#2E9E6A'}, g);
        T(g, bx + 45, by - bh(ep) - 8, '위치 ' + f1(ep) + ' kJ', {size: 15, anchor: 'middle', fill: '#2F6FD0', weight: 700});
        T(g, bx + 195, by - bh(ek) - 8, '운동 ' + f1(ek) + ' kJ', {size: 15, anchor: 'middle', fill: '#2E9E6A', weight: 700});
        T(g, 24, 300, `높이 ${f1(hh)} m`, {size: 16, weight: 700});
      }
      const go = d => {
        const prev = hgt(xs[i]); i = Math.min(N, Math.max(0, i + d)); draw();
        const now = hgt(xs[i]);
        if (Math.abs(now - prev) < 0.05) say('높이가 거의 같아 에너지도 거의 그대로이다.');
        else if (now < prev) say('내려가는 중: 위치 에너지 감소, 운동 에너지 증가 → 위치 에너지가 운동 에너지로 전환된다.');
        else say('올라가는 중: 운동 에너지 감소, 위치 에너지 증가 → 운동 에너지가 위치 에너지로 전환된다.');
      };
      O('back').addEventListener('click', () => go(-1));
      O('fwd').addEventListener('click', () => go(1));
      draw(); say('가장 높은 출발점: 속력 0, 위치 에너지 최대. 앞으로를 눌러 보자.');
    }
  };
})();

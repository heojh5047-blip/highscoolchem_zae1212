/* 4-1-1 운동의 표현 — 실험실 (덱 접두어 ms3411) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const line = (API, g, x1, y1, x2, y2, col, w, dash) => API.mk('line', Object.assign({x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, dash ? {'stroke-dasharray': dash} : {}), g);

  window.DECK_LABS = {
    /* 가상 운동 센서 */
    ms3411sensor(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const TMAX = 8, DMAX = 24;
      let d = [0];
      const say = s => { O('msg').textContent = s; };
      const TX = m => 40 + m * 20;            // 트랙 위 위치
      const GX = t => 80 + t * 55, GY = m => 385 - m * 9;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        // 트랙
        T(g, 20, 28, '1초마다 찍은 자동차의 위치', {size: 16, weight: 700, fill: '#5B6B7F'});
        line(API, g, 30, 90, 530, 90, '#5B6B7F', 3);
        for (let m = 0; m <= DMAX; m += 4) { line(API, g, TX(m), 84, TX(m), 96, '#5B6B7F', 2); T(g, TX(m), 116, m + ' m', {size: 16, anchor: 'middle', fill: '#5B6B7F'}); }
        d.forEach((m, i) => {
          const last = i === d.length - 1;
          API.mk('circle', {cx: TX(m), cy: 66, r: 9, fill: last ? '#E0663D' : '#3E7CC2', opacity: last ? 1 : 0.55}, g);
        });
        T(g, TX(d[d.length - 1]), 46, `${d.length - 1}초`, {size: 16, anchor: 'middle', weight: 700, fill: '#E0663D'});
        // 그래프
        line(API, g, GX(0), GY(0), GX(TMAX) + 10, GY(0), API.COL.ink, 2.5);
        line(API, g, GX(0), GY(0), GX(0), GY(DMAX) - 10, API.COL.ink, 2.5);
        for (let t = 0; t <= TMAX; t += 1) { line(API, g, GX(t), GY(0), GX(t), GY(0) + 6, API.COL.ink, 2); T(g, GX(t), GY(0) + 24, String(t), {size: 16, anchor: 'middle'}); }
        for (let m = 0; m <= DMAX; m += 6) { line(API, g, GX(0) - 6, GY(m), GX(0), GY(m), API.COL.ink, 2); T(g, GX(0) - 10, GY(m) + 6, String(m), {size: 16, anchor: 'end'}); if (m) line(API, g, GX(0), GY(m), GX(TMAX), GY(m), '#C9D3DE', 1, '4 4'); }
        T(g, GX(TMAX) + 4, GY(0) + 46, '시간(초)', {size: 16, anchor: 'end', fill: '#5B6B7F'});
        T(g, GX(0) + 8, GY(DMAX) - 2, '이동 거리(m)', {size: 16, fill: '#5B6B7F'});
        if (d.length > 1) API.mk('path', {d: 'M' + d.map((m, t) => GX(t) + ' ' + GY(m)).join(' L'), fill: 'none', stroke: '#E0663D', 'stroke-width': 4, 'stroke-linejoin': 'round'}, g);
        d.forEach((m, t) => API.mk('circle', {cx: GX(t), cy: GY(m), r: 4.5, fill: '#E0663D'}, g));
      }
      const step = (v, name) => {
        if (d.length - 1 >= TMAX) { say(`${TMAX}초가 다 찼다. 처음으로를 눌러 다시 해 보자.`); return; }
        d.push(d[d.length - 1] + v); draw();
        const t = d.length - 1;
        if (v === 0) say(`${t - 1}~${t}초: 멈춤. 위치가 그대로라 그래프가 시간 축과 나란하다(기울기 0 → 속력 0).`);
        else say(`${t - 1}~${t}초: ${name}(${v} m/s). 1초 동안 ${v} m 이동 → 그래프 기울기 ${v}. 빠를수록 점 사이 간격이 넓고 그래프가 가파르다.`);
      };
      O('stop').addEventListener('click', () => step(0, '멈춤'));
      O('slow').addEventListener('click', () => step(1, '느리게'));
      O('fast').addEventListener('click', () => step(3, '빠르게'));
      O('reset').addEventListener('click', () => { d = [0]; draw(); say('처음 상태. 빠르기를 골라 1초씩 끌고 가 보자.'); });
      draw(); say('빠르기 버튼을 누를 때마다 1초 동안 그 빠르기로 움직인다.');
    },

    /* 기울기로 평균 속력 구하기 */
    ms3411slope(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const D = t => t <= 3 ? 3 * t : 9 + (t - 3);
      const X = t => 90 + t * 70, Y = m => 380 - m * 25;
      let a = 0, b = 3;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        line(API, g, X(0), Y(0), X(6) + 16, Y(0), API.COL.ink, 2.5);
        line(API, g, X(0), Y(0), X(0), Y(13), API.COL.ink, 2.5);
        for (let t = 0; t <= 6; t++) { line(API, g, X(t), Y(0), X(t), Y(0) + 6, API.COL.ink, 2); T(g, X(t), Y(0) + 26, String(t), {size: 18, anchor: 'middle'}); }
        [0, 3, 6, 9, 12].forEach(m => { line(API, g, X(0) - 6, Y(m), X(0), Y(m), API.COL.ink, 2); T(g, X(0) - 10, Y(m) + 6, String(m), {size: 18, anchor: 'end'}); if (m) line(API, g, X(0), Y(m), X(6), Y(m), '#C9D3DE', 1, '4 4'); });
        T(g, X(6) + 16, Y(0) + 50, '시간(초)', {size: 17, anchor: 'end', fill: '#5B6B7F'});
        T(g, X(0) - 50, Y(13) - 10, '이동 거리(m)', {size: 17, fill: '#5B6B7F'});
        API.mk('path', {d: `M${X(0)} ${Y(0)} L${X(3)} ${Y(9)} L${X(6)} ${Y(12)}`, fill: 'none', stroke: '#3E7CC2', 'stroke-width': 4, 'stroke-linejoin': 'round'}, g);
        const da = D(a), db = D(b);
        API.mk('path', {d: `M${X(a)} ${Y(da)} L${X(b)} ${Y(da)} L${X(b)} ${Y(db)} Z`, fill: '#E0663D', 'fill-opacity': 0.15, stroke: 'none'}, g);
        line(API, g, X(a), Y(da), X(b), Y(da), '#2E9E6A', 3);
        line(API, g, X(b), Y(da), X(b), Y(db), '#C0392B', 3);
        line(API, g, X(a), Y(da), X(b), Y(db), '#E0663D', 4);
        T(g, (X(a) + X(b)) / 2, Y(da) + 24, `${b - a}초`, {size: 18, anchor: 'middle', weight: 700, fill: '#2E9E6A'});
        T(g, X(b) + 8, (Y(da) + Y(db)) / 2 + 6, `${db - da} m`, {size: 18, weight: 700, fill: '#C0392B'});
        [a, b].forEach(t => API.mk('circle', {cx: X(t), cy: Y(D(t)), r: 7, fill: '#E0663D'}, g));
        const v = (db - da) / (b - a);
        const vs = Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0+$/, '');
        T(g, 330, 28, `${a}~${b}초: ${db - da} m ÷ ${b - a}초 = ${vs} m/s`, {size: 20, anchor: 'middle', weight: 700});
        return vs;
      }
      const upd = () => {
        const vs = draw();
        let tip = '';
        if (b <= 3) tip = ' 0~3초 구간 안이라 기울기가 크다(빠르다).';
        else if (a >= 3) tip = ' 3~6초 구간 안이라 기울기가 작다(느리다).';
        else tip = ' 빠른 구간과 느린 구간이 섞여 있어 그 사이 값이 나온다.';
        say(`${a}~${b}초 평균 속력 ${vs} m/s.${tip}`);
      };
      O('a-').addEventListener('click', () => { if (a > 0) a--; upd(); });
      O('a+').addEventListener('click', () => { if (a < b - 1) a++; upd(); });
      O('b-').addEventListener('click', () => { if (b > a + 1) b--; upd(); });
      O('b+').addEventListener('click', () => { if (b < 6) b++; upd(); });
      upd();
    }
  };
})();

/* 4-2-1 상태 변화와 열에너지 출입 — 실험실 (덱 접두어 ms1421) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const rng = seed => { let r = seed; return () => { r = (r * 16807) % 2147483647; return r / 2147483647; }; };
  const fmt = v => (Math.round(v * 10) / 10).toFixed(1);

  /* 좌표축 그리기: x0~x1, y0(아래)~y1(위), 눈금 tk = [[값, y], …] */
  const axes = (API, T, g, x0, x1, yb, yt, tk, xl) => {
    API.mk('path', {d: `M${x0} ${yt} L${x0} ${yb} L${x1} ${yb}`, stroke: '#3B4A5E', 'stroke-width': 3, fill: 'none'}, g);
    tk.forEach(([v, y]) => { API.mk('line', {x1: x0 - 5, y1: y, x2: x1, y2: y, stroke: '#E1E6EC', 'stroke-width': 1.5}, g); T(g, x0 - 8, y + 6, String(v), {size: 16, anchor: 'end'}); });
    T(g, x1, yb + 28, xl, {size: 16, anchor: 'end'});
    T(g, x0 + 6, yt - 10, '온도(℃)', {size: 16});
  };

  window.DECK_LABS = {
    /* 탐구(136–137쪽) 가상 측정. 온도 값은 수업용으로 정한 대표값이다. */
    ms1421meas(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const D = [
        {n: '얼음 녹이기', v: [-6, -4, -2, 0, 0, 0, 0, 0, 0, 0, 3, 6, 9, 12, 15], lo: -10, hi: 20, tk: [-10, 0, 10, 20], z: [3, 9], zn: '얼음이 녹는 구간', c: '#1F6FD1'},
        {n: '물 끓이기', v: [22, 35, 48, 61, 73, 85, 94, 99, 100, 100, 100, 100, 100, 100], lo: 0, hi: 120, tk: [0, 40, 80, 120], z: [8, 13], zn: '물이 끓는 구간', c: '#E35D5B'}
      ];
      const GX = t => 260 + t * 18, GY = (d, v) => 380 - (v - d.lo) / (d.hi - d.lo) * 300;
      let m = null, n = 0, timer = null;
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      function flask(d){
        API.mk('rect', {x: 10, y: 10, width: 210, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        const t = n - 1, v = t >= 0 ? d.v[t] : d.v[0];
        if (m === 0) {
          /* 찬물 비커 속 삼각 플라스크 */
          API.mk('rect', {x: 25, y: 200, width: 180, height: 200, rx: 8, fill: '#D7EEFA', stroke: '#5B6B7F', 'stroke-width': 3}, g);
          API.mk('path', {d: 'M95 150 L95 220 L55 370 L175 370 L135 220 L135 150 Z', fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 3}, g);
          /* 녹은 정도: 0(모두 얼음) ~ 1(모두 물) */
          const melt = t < d.z[0] ? 0 : t >= d.z[1] ? 1 : (t - d.z[0]) / (d.z[1] - d.z[0]);
          if (melt > 0) API.mk('path', {d: `M${67 - melt * 6} ${370 - 30 - melt * 40} L${163 + melt * 6} ${370 - 30 - melt * 40} L175 370 L55 370 Z`, fill: '#9CCBF0'}, g);
          const ice = Math.round((1 - melt) * 6);
          for (let k = 0; k < ice; k++) API.mk('rect', {x: 70 + (k % 3) * 30, y: 335 - Math.floor(k / 3) * 30, width: 26, height: 26, rx: 5, fill: '#EAF6FF', stroke: '#7FB8E3', 'stroke-width': 2}, g);
        } else {
          API.mk('path', {d: 'M95 150 L95 220 L55 370 L175 370 L135 220 L135 150 Z', fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 3}, g);
          API.mk('path', {d: 'M70 316 L160 316 L175 370 L55 370 Z', fill: '#B9DDF3'}, g);
          const boil = t >= d.z[0];
          const r = rng(7 + n);
          for (let k = 0; k < (boil ? 9 : t >= 5 ? 3 : 0); k++) API.mk('circle', {cx: 72 + r() * 86, cy: 330 + r() * 34, r: 3 + r() * 4, fill: '#FFFFFF', stroke: '#5B9BD5', 'stroke-width': 1.5}, g);
          API.mk('rect', {x: 70, y: 395, width: 90, height: 14, rx: 4, fill: '#5B6B7F'}, g);
          API.mk('path', {d: 'M100 392 q8 -22 15 -2 q7 -22 15 2 z', fill: '#F39C3D'}, g);
        }
        /* 디지털 온도계 */
        API.mk('line', {x1: 115, y1: 132, x2: 115, y2: 340, stroke: '#3B4A5E', 'stroke-width': 4}, g);
        API.mk('rect', {x: 40, y: 30, width: 150, height: 56, rx: 10, fill: '#1B2430'}, g);
        T(g, 115, 68, m === null ? '— ℃' : `${fmt(v)} ℃`, {size: 24, anchor: 'middle', weight: 700, fill: '#5BE37D'});
        T(g, 115, 120, `${Math.max(0, t)}분`, {size: 18, anchor: 'middle', weight: 700});
      }
      function draw(){
        g.innerHTML = '';
        if (m === null) {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
          T(g, 280, 210, '실험을 먼저 고르자.', {size: 22, anchor: 'middle', weight: 700});
          T(g, 280, 245, '얼음 녹이기 또는 물 끓이기', {size: 18, anchor: 'middle'});
          return;
        }
        const d = D[m];
        flask(d);
        axes(API, T, g, 250, 545, 380, 60, d.tk.map(v => [v, GY(d, v)]), '시간(분)');
        T(g, 400, 34, d.n, {size: 20, anchor: 'middle', weight: 700, fill: d.c});
        if (n >= d.v.length) {
          API.mk('rect', {x: GX(d.z[0]) - 6, y: GY(d, d.v[d.z[0]]) - 18, width: GX(d.z[1]) - GX(d.z[0]) + 12, height: 36, rx: 6, fill: '#F2C94C', opacity: .35}, g);
          T(g, (GX(d.z[0]) + GX(d.z[1])) / 2, GY(d, d.v[d.z[0]]) + (m === 0 ? -26 : 44), d.zn, {size: 17, anchor: 'middle', weight: 700, fill: '#8D5A3B'});
        }
        const pts = d.v.slice(0, n).map((v, t) => [GX(t), GY(d, v)]);
        if (pts.length > 1) API.mk('polyline', {points: pts.map(p => p.join(',')).join(' '), stroke: d.c, 'stroke-width': 3, fill: 'none'}, g);
        pts.forEach(p => API.mk('circle', {cx: p[0], cy: p[1], r: 5, fill: d.c}, g));
      }
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      ['m0', 'm1'].forEach((k, i) => O(k).addEventListener('click', () => {
        stop(); m = i; n = 0; draw(); say(`${D[i].n}를 골랐다. 측정 시작을 누르자.`);
      }));
      O('go').addEventListener('click', () => {
        if (m === null) return say('먼저 실험을 고르자.');
        if (timer) return say('측정 중이다.');
        n = 0; draw(); say('1분마다 온도를 기록하는 중…');
        timer = setInterval(() => {
          n++; draw();
          const d = D[m];
          if (n >= d.v.length) {
            stop();
            say(m === 0 ? '측정 끝! 얼음이 녹는 3–9분 동안 온도가 0 ℃로 일정했다.' : '측정 끝! 물이 끓는 8–13분 동안 온도가 100 ℃로 일정했다.');
          }
        }, 380);
      });
      O('reset').addEventListener('click', () => { stop(); m = null; n = 0; draw(); say('실험을 고르고 측정 시작을 누르자.'); });
      draw(); say('실험을 고르고 측정 시작을 누르자.');
    },

    /* 가열·냉각 곡선과 입자 모형(138–141쪽). 열에너지 눈금과 온도 구간은 수업용으로 단순화했다. */
    ms1421curve(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      /* 열에너지 E(0~100) → 온도: 고체 −20→0, 융해 0, 액체 0→100, 기화 100, 기체 100→130 */
      const TEMP = E => E <= 10 ? -20 + E * 2 : E <= 35 ? 0 : E <= 55 ? (E - 35) * 5 : E <= 85 ? 100 : 100 + (E - 85) * 2;
      let dir = 1;
      const STAGE = E => E <= 10 ? '고체' : E < 35 ? `고체 + 액체 (${dir > 0 ? '융해' : '응고'} 중)` : E < 55 ? '액체' : E === 55 ? '액체' : E < 85 ? `액체 + 기체 (${dir > 0 ? '기화' : '액화'} 중)` : '기체';
      const GX = E => 270 + E * 2.6, GY = v => 360 - (v + 20) * 1.8;
      const SOL = Array.from({length: 12}, (_, k) => [70 + (k % 4) * 30, 385 - Math.floor(k / 4) * 30]);
      const LIQ = [[50, 388], [82, 380], [114, 390], [148, 382], [180, 389], [66, 356], [100, 350], [134, 360], [168, 352], [52, 326], [120, 324], [186, 330]];
      const ORD = [11, 8, 10, 9, 4, 7, 5, 6, 0, 3, 1, 2]; // 위쪽 입자부터 상태가 바뀐다
      let E = 0, timer = null, auto = null, tick = 0;
      const P = SOL.map(p => ({x: p[0], y: p[1], vx: 0, vy: 0}));
      const r = rng(11);
      P.forEach(p => { p.vx = r() * 2 - 1; p.vy = r() * 2 - 1; });
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      function kind(k){
        const o = ORD.indexOf(k);
        const fm = E < 10 ? 0 : E >= 35 ? 1 : (E - 10) / 25, fb = E < 55 ? 0 : E >= 85 ? 1 : (E - 55) / 30;
        if (o < Math.round(fb * 12)) return 2;
        if (o < Math.round(fm * 12)) return 1;
        return 0;
      }
      function step(){
        tick++;
        P.forEach((p, k) => {
          const s = kind(k);
          if (s === 2) {
            const sp = 2 + (TEMP(E) - 100) / 30;
            p.x += p.vx * sp * 2.2; p.y += p.vy * sp * 2.2;
            if (p.x < 40 || p.x > 200) p.vx *= -1;
            if (p.y < 130 || p.y > 300) p.vy *= -1;
            p.x = Math.min(200, Math.max(40, p.x)); p.y = Math.min(300, Math.max(130, p.y));
          } else {
            const base = s === 0 ? SOL[k] : LIQ[k];
            const a = s === 0 ? 1 + (TEMP(E) + 20) / 20 : 3 + TEMP(E) / 40;
            p.x += (base[0] - p.x) * 0.3 + Math.sin(tick * 0.9 + k * 1.7) * a * 0.6;
            p.y += (base[1] - p.y) * 0.3 + Math.cos(tick * 1.1 + k * 2.3) * a * 0.6;
          }
        });
        draw();
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 220, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 120, 44, STAGE(E), {size: 17, anchor: 'middle', weight: 700, fill: '#3B4A5E'});
        T(g, 120, 72, `${fmt(TEMP(E))} ℃`, {size: 22, anchor: 'middle', weight: 700, fill: '#C62828'});
        API.mk('rect', {x: 30, y: 110, width: 180, height: 300, rx: 8, fill: '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 3}, g);
        const COL = ['#1F6FD1', '#2E9E6A', '#E07A3F'];
        P.forEach((p, k) => API.mk('circle', {cx: p.x, cy: p.y, r: 12, fill: COL[kind(k)]}, g));
        /* 그래프 */
        axes(API, T, g, 270, 545, 400, 60, [[-20, GY(-20)], [0, GY(0)], [50, GY(50)], [100, GY(100)], [130, GY(130)]], '가한 열에너지');
        const full = []; for (let e = 0; e <= 100; e += 5) full.push([GX(e), GY(TEMP(e))]);
        API.mk('polyline', {points: full.map(p => p.join(',')).join(' '), stroke: '#C8D0D8', 'stroke-width': 4, fill: 'none'}, g);
        const now = full.filter((_, i) => i * 5 <= E);
        if (now.length > 1) API.mk('polyline', {points: now.map(p => p.join(',')).join(' '), stroke: '#E35D5B', 'stroke-width': 5, fill: 'none'}, g);
        T(g, GX(22.5), GY(0) - 12, '융해', {size: 17, anchor: 'middle', weight: 700, fill: '#2E7D32'});
        T(g, GX(70), GY(100) - 12, '기화', {size: 17, anchor: 'middle', weight: 700, fill: '#B5531D'});
        API.mk('circle', {cx: GX(E), cy: GY(TEMP(E)), r: 8, fill: '#FFFFFF', stroke: '#C62828', 'stroke-width': 4}, g);
      }
      function msg(d){
        dir = d;
        const t = TEMP(E);
        if ((E > 10 && E < 35) || (E > 55 && E < 85)) return say(`${STAGE(E)} — ${dir > 0 ? '열을 흡수해도' : '열을 빼앗겨도'} 온도가 ${fmt(t)} ℃로 일정하다. ${dir > 0 ? '흡수한 열에너지가 상태 변화에 쓰인다.' : '상태가 변하며 열에너지를 방출한다.'}`);
        say(`${STAGE(E)} — 온도 ${fmt(t)} ℃. 입자 운동이 ${dir > 0 ? '활발해진다' : '둔해진다'}.`);
      }
      const stopAuto = () => { if (auto) { clearInterval(auto); auto = null; } };
      O('up').addEventListener('click', () => { stopAuto(); if (E >= 100) return say('더 이상 가열하지 않는다. 냉각 − 을 눌러 보자.'); E += 5; msg(1); });
      O('dn').addEventListener('click', () => { stopAuto(); if (E <= 0) return say('가장 차가운 고체 상태이다. 가열 + 를 눌러 보자.'); E -= 5; msg(-1); });
      O('auto').addEventListener('click', () => {
        if (auto) return say('가열 중이다.');
        auto = setInterval(() => { if (E >= 100) { stopAuto(); return say('기체가 되었다. 온도가 일정했던 두 구간을 찾아보자.'); } E += 5; msg(1); }, 350);
      });
      O('reset').addEventListener('click', () => { stopAuto(); E = 0; P.forEach((p, k) => { p.x = SOL[k][0]; p.y = SOL[k][1]; }); draw(); say('−20 ℃의 고체이다. 가열 + 를 눌러 보자.'); });
      draw(); say('−20 ℃의 고체이다. 가열 + 를 눌러 보자.');
      timer = setInterval(step, 70);
    },

    /* 해 보기(140쪽) 가상 온도 센서. 온도 값은 수업용 대표값이다. */
    ms1421freeze(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const V = [20, 14, 9, 5, 2, 0, 0, 0, 0, 0, 0, -2, -4, -6, -8];
      const ZN = [[0, 5, 'A'], [5, 10, 'B'], [10, 14, 'C']];
      const GX = t => 255 + t * 20, GY = v => 360 - (v + 10) * 9;
      let n = 0, timer = null, pick = null;
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        const t = Math.max(0, n - 1), v = V[t];
        API.mk('rect', {x: 10, y: 10, width: 210, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('path', {d: 'M25 200 L25 400 L205 400 L205 200', fill: '#EEF3F8', stroke: '#5B6B7F', 'stroke-width': 3}, g);
        const r = rng(3);
        for (let k = 0; k < 10; k++) API.mk('rect', {x: 35 + r() * 140, y: 220 + r() * 160, width: 20, height: 18, rx: 4, fill: '#FFFFFF', stroke: '#9AA6B2', 'stroke-width': 1.5}, g);
        API.mk('path', {d: 'M95 150 L95 360 Q115 385 135 360 L135 150', fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 3}, g);
        const fr = t < 5 ? 0 : t >= 10 ? 1 : (t - 5) / 5;
        API.mk('path', {d: 'M98 250 L98 360 Q115 382 132 360 L132 250 Z', fill: '#B9DDF3'}, g);
        if (fr > 0) API.mk('path', {d: `M98 ${360 - fr * 110} L98 360 Q115 382 132 360 L132 ${360 - fr * 110} Z`, fill: '#EAF6FF', stroke: '#7FB8E3', 'stroke-width': 2}, g);
        API.mk('line', {x1: 115, y1: 132, x2: 115, y2: 330, stroke: '#3B4A5E', 'stroke-width': 4}, g);
        API.mk('rect', {x: 40, y: 30, width: 150, height: 56, rx: 10, fill: '#1B2430'}, g);
        T(g, 115, 68, n === 0 ? '— ℃' : `${fmt(v)} ℃`, {size: 24, anchor: 'middle', weight: 700, fill: '#5BE37D'});
        T(g, 115, 120, `${t}분`, {size: 18, anchor: 'middle', weight: 700});
        axes(API, T, g, 250, 545, 380, 60, [[-10, GY(-10)], [0, GY(0)], [10, GY(10)], [20, GY(20)]], '시간(분)');
        const done = n >= V.length;
        if (done) ZN.forEach(([a, b, L], i) => {
          const on = pick === i;
          API.mk('rect', {x: GX(a) + 2, y: 70, width: GX(b) - GX(a) - 4, height: 300, rx: 6, fill: on ? (i === 1 ? '#2E9E6A' : '#E35D5B') : '#9AA6B2', opacity: on ? .2 : .08}, g);
          T(g, (GX(a) + GX(b)) / 2, 96, L, {size: 22, anchor: 'middle', weight: 700, fill: '#3B4A5E'});
        });
        const pts = V.slice(0, n).map((v, k) => [GX(k), GY(v)]);
        if (pts.length > 1) API.mk('polyline', {points: pts.map(p => p.join(',')).join(' '), stroke: '#1F6FD1', 'stroke-width': 3, fill: 'none'}, g);
        pts.forEach(p => API.mk('circle', {cx: p[0], cy: p[1], r: 5, fill: '#1F6FD1'}, g));
      }
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      O('go').addEventListener('click', () => {
        if (timer) return say('측정 중이다.');
        n = 0; pick = null; draw(); say('물의 온도를 측정하는 중…');
        timer = setInterval(() => { n++; draw(); if (n >= V.length) { stop(); say('측정 끝! 물이 어는 구간을 A, B, C 중에서 골라 보자.'); } }, 380);
      });
      ZN.forEach((z, i) => O('z' + i).addEventListener('click', () => {
        if (n < V.length) return say('먼저 측정을 끝까지 하자.');
        pick = i; draw();
        say(i === 1 ? '정답! B 구간은 물이 얼면서 열에너지를 방출하여 온도가 0 ℃로 일정하다.' : i === 0 ? '아쉽다. A 구간은 아직 물이 식어 가는 구간이다. 온도가 일정한 곳을 찾자.' : '아쉽다. C 구간은 다 언 얼음이 식어 가는 구간이다. 온도가 일정한 곳을 찾자.');
      }));
      O('reset').addEventListener('click', () => { stop(); n = 0; pick = null; draw(); say('측정 시작을 누르자.'); });
      draw(); say('측정 시작을 누르자.');
    }
  };
})();

/* 4-1-3 자유 낙하 운동 — 실험실 (덱 접두어 ms3413) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const line = (API, g, x1, y1, x2, y2, col, w, dash) => API.mk('line', Object.assign({x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, dash ? {'stroke-dasharray': dash} : {}), g);
  const fmt = (v, n) => v.toFixed(n);

  window.DECK_LABS = {
    /* 가상 연속 사진 */
    ms3413drop(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const KINDS = [['쇠구슬', '100 g', '#5B6B7F', '로'], ['나무 공', '30 g', '#B5833E', '으로'], ['플라스틱 공', '5 g', '#E0663D', '으로']];
      let k = 0, kind = 0;
      const say = s => { O('msg').textContent = s; };
      const pos = n => 4.9 * n * n;                // cm (n: 0.1초 단위)
      const PY = cm => 60 + cm * 2.9;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const [nm, ms, col] = KINDS[kind];
        T(g, 20, 26, `${nm} (${ms})`, {size: 17, weight: 700, fill: col});
        line(API, g, 150, 36, 150, 420, '#5B6B7F', 2.5);
        for (let cm = 0; cm <= 120; cm += 20) { line(API, g, 144, PY(cm), 156, PY(cm), '#5B6B7F', 2); T(g, 162, PY(cm) + 6, cm + ' cm', {size: 16, fill: '#5B6B7F'}); }
        for (let n = 0; n <= k; n++) {
          API.mk('circle', {cx: 100, cy: PY(pos(n)), r: 11, fill: col, opacity: n === k ? 1 : 0.45, stroke: '#2E2E2E', 'stroke-width': 1.5}, g);
          T(g, 76, PY(pos(n)) + 6 + (n === 0 ? -5 : n === 1 ? 9 : 0), (n / 10).toFixed(1) + '초', {size: 16, anchor: 'end'});
        }
        // 표
        const tx = 250, ty = 40, cw = [90, 110, 90];
        const head = ['시간(s)', '이동 거리(m)', '속력(m/s)'];
        let x = tx; head.forEach((h, i) => { T(g, x + cw[i] / 2, ty, h, {size: 16, anchor: 'middle', weight: 700}); x += cw[i]; });
        line(API, g, tx, ty + 8, tx + 290, ty + 8, '#5B6B7F', 1.5);
        for (let n = 1; n <= 5; n++) {
          const y = ty + 8 + n * 26;
          T(g, tx + cw[0] / 2, y, `${fmt((n - 1) / 10, 1)}~${fmt(n / 10, 1)}`, {size: 16, anchor: 'middle'});
          if (n <= k) {
            const dm = (pos(n) - pos(n - 1)) / 100;
            T(g, tx + cw[0] + cw[1] / 2, y, fmt(dm, 3), {size: 16, anchor: 'middle'});
            T(g, tx + cw[0] + cw[1] + cw[2] / 2, y, fmt(dm / 0.1, 2), {size: 16, anchor: 'middle', weight: 700, fill: '#C0392B'});
          }
        }
        // 그래프
        const ox = 300, oy = 395, X = t => ox + t * 440, Y = v => oy - v * 34;
        line(API, g, ox, oy, X(0.5) + 10, oy, API.COL.ink, 2.5); line(API, g, ox, oy, ox, Y(5) - 6, API.COL.ink, 2.5);
        for (let n = 0; n <= 5; n++) { line(API, g, X(n / 10), oy, X(n / 10), oy + 6, API.COL.ink, 2); T(g, X(n / 10), oy + 22, fmt(n / 10, 1), {size: 15, anchor: 'middle'}); }
        [0, 1, 2, 3, 4, 5].forEach(v => { line(API, g, ox - 5, Y(v), ox, Y(v), API.COL.ink, 2); T(g, ox - 8, Y(v) + 5, String(v), {size: 15, anchor: 'end'}); });
        T(g, ox - 4, Y(5) - 12, '속력(m/s)', {size: 15, fill: '#5B6B7F'});
        T(g, X(0.5) + 10, oy + 40, '시간(s)', {size: 15, anchor: 'end', fill: '#5B6B7F'});
        const pts = [];
        for (let n = 1; n <= k; n++) pts.push([X((n - 0.5) / 10), Y((pos(n) - pos(n - 1)) / 100 / 0.1)]);
        if (pts.length > 1) API.mk('path', {d: 'M' + pts.map(p => p.join(' ')).join(' L'), fill: 'none', stroke: '#C0392B', 'stroke-width': 3}, g);
        pts.forEach(p => API.mk('circle', {cx: p[0], cy: p[1], r: 5, fill: '#C0392B'}, g));
      }
      O('run').addEventListener('click', () => {
        if (k >= 5) { say('0.5초까지 기록했다. 공을 바꾸거나 처음으로를 눌러 보자.'); return; }
        k++; draw();
        const v = (pos(k) - pos(k - 1)) / 100 / 0.1;
        if (k === 1) say(`0~0.1초: ${fmt((pos(1)) / 100, 3)} m 이동, 속력 ${fmt(v, 2)} m/s (구간 중간인 0.05초에 표시).`);
        else say(`${fmt((k - 1) / 10, 1)}~${fmt(k / 10, 1)}초: 속력 ${fmt(v, 2)} m/s. 앞 구간보다 0.98 m/s 빨라졌다 → 1초마다 9.8 m/s씩 증가.`);
      });
      O('kind').addEventListener('click', () => { kind = (kind + 1) % 3; const keep = k; draw(); say(`${KINDS[kind][0]}(${KINDS[kind][1]})${KINDS[kind][3]} 바꾸었다. 공기 저항이 없으면 위치·속력이 앞의 공과 똑같다(지금 ${keep / 10}초까지).`); });
      O('reset').addEventListener('click', () => { k = 0; draw(); say('처음 상태. 0.1초 지나기를 눌러 보자.'); });
      draw(); say('0.1초 지나기를 눌러 공의 위치를 기록해 보자.');
    },

    /* 진공 속 vs 공기 중 */
    ms3413vac(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let air = false, t = 0;
      const H = 44.1, VF = 1.2;                    // 공기 중 깃털의 거의 일정한 속력(가정)
      const say = s => { O('msg').textContent = s; };
      const ballD = tt => Math.min(H, 4.9 * tt * tt);
      const featD = tt => air ? Math.min(H, VF * tt) : ballD(tt);
      const Y = m => 60 + m * 7.8;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 120, y: 30, width: 200, height: 400, rx: 18, fill: air ? '#FFFFFF' : '#EAF2FB', stroke: '#5B6B7F', 'stroke-width': 3}, g);
        T(g, 220, 22, air ? '공기 중' : '진공 속', {size: 18, anchor: 'middle', weight: 700});
        for (let m = 0; m <= 40; m += 10) { line(API, g, 104, Y(m), 120, Y(m), '#5B6B7F', 2); T(g, 98, Y(m) + 6, m + ' m', {size: 16, anchor: 'end', fill: '#5B6B7F'}); }
        API.mk('circle', {cx: 180, cy: Y(ballD(t)), r: 13, fill: '#5B6B7F', stroke: '#2E2E2E', 'stroke-width': 1.5}, g);
        const fy = Y(featD(t)), fx = 262;
        API.mk('path', {d: `M${fx} ${fy - 20} C${fx + 13} ${fy - 8} ${fx + 11} ${fy + 9} ${fx} ${fy + 20} C${fx - 11} ${fy + 9} ${fx - 13} ${fy - 8} ${fx} ${fy - 20} Z`, fill: '#F2E6C9', stroke: '#B08A2E', 'stroke-width': 1.5}, g);
        const vb = ballD(t) >= H ? 0 : 9.8 * t, vf = featD(t) >= H ? 0 : (air ? VF : 9.8 * t);
        T(g, 350, 70, `시간: ${t.toFixed(1)}초`, {size: 19, weight: 700});
        T(g, 350, 120, '쇠구슬', {size: 18, weight: 700, fill: '#5B6B7F'});
        T(g, 350, 148, `낙하 거리 ${ballD(t).toFixed(1)} m`, {size: 17});
        T(g, 350, 174, ballD(t) >= H ? '바닥 도착' : `속력 ${vb.toFixed(1)} m/s`, {size: 17});
        T(g, 350, 224, '깃털', {size: 18, weight: 700, fill: '#B08A2E'});
        T(g, 350, 252, `낙하 거리 ${featD(t).toFixed(1)} m`, {size: 17});
        T(g, 350, 278, featD(t) >= H ? '바닥 도착' : `속력 ${vf.toFixed(1)} m/s`, {size: 17});
      }
      const start = a => { air = a; t = 0; draw(); say(a ? '관을 공기로 채웠다. 0.5초 지나기를 눌러 보자.' : '관 속 공기를 뺐다(진공). 0.5초 지나기를 눌러 보자.'); };
      O('vac').addEventListener('click', () => start(false));
      O('air').addEventListener('click', () => start(true));
      O('run').addEventListener('click', () => {
        if (ballD(t) >= H && featD(t) >= H) { say('둘 다 바닥에 닿았다. 진공 속이나 공기 중을 다시 눌러 보자.'); return; }
        if (air && ballD(t) >= H) { t += 0.5; draw(); say(`쇠구슬은 3초에 이미 도착했다. 깃털은 공기 저항 때문에 아주 느리게(약 ${VF} m/s) 떨어지고 있다.`); return; }
        t += 0.5; draw();
        if (!air) say(ballD(t) >= H ? '3초에 쇠구슬과 깃털이 동시에 바닥에 닿았다. 진공에서는 질량과 종류에 관계없이 같이 떨어진다.' : `${t.toFixed(1)}초: 둘 다 속력 ${(9.8 * t).toFixed(1)} m/s로 나란히 떨어진다(1초마다 9.8 m/s씩 증가).`);
        else say(ballD(t) >= H ? '3초에 쇠구슬이 먼저 바닥에 닿았다. 깃털은 공기 저항을 크게 받아 한참 위에 있다.' : `${t.toFixed(1)}초: 쇠구슬은 점점 빨라지지만, 깃털은 공기 저항 때문에 거의 일정하게 느리게 떨어진다.`);
      });
      start(false);
    }
  };
})();

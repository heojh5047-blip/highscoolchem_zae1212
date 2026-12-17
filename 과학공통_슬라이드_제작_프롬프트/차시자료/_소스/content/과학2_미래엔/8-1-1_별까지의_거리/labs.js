/* 8-1-1 별까지의 거리 — 실험실 (덱 접두어 ms2811) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const BLU = '#2F6FD0', RED = '#C8323F', GRN = '#2E9E6A', INK2 = '#5B6B7F';
  const ext = (px, py, qx, qy, ty) => px + (qx - px) * (ty - py) / (qy - py);
  function star(API, par, x, y, r, c){
    const p = [];
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; p.push(`${x + rr * Math.cos(a)},${y + rr * Math.sin(a)}`); }
    return API.mk('polygon', {points: p.join(' '), fill: c || '#F2B705', stroke: '#C99400', 'stroke-width': 1.5}, par);
  }

  window.DECK_LABS = {
    /* 두 눈 시차: 팔 구부림/폄 × 왼눈/오른눈 */
    ms2811eye(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const BY = 70, EL = 250, ER = 310, EY = 400, PX = 280, ARM = {bent: 320, straight: 230};
      const SX = k => 130 + k * 50; /* 붙임딱지 1–7 */
      let arm = 'bent', closed = null;
      const rec = {bent: {}, straight: {}};
      const say = m => { O('msg').textContent = m; };
      const num = x => Math.max(1, Math.min(7, Math.round((x - 130) / 50) + 1));
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 90, y: BY - 34, width: 380, height: 14, rx: 4, fill: '#2F4F3F'}, g);
        T(g, 280, 22, '칠판', {size: 16, anchor: 'middle', fill: INK2});
        for (let k = 0; k < 7; k++) { API.mk('rect', {x: SX(k) - 16, y: BY - 16, width: 32, height: 32, rx: 6, fill: '#FFE9A8', stroke: '#E0A100', 'stroke-width': 2}, g); T(g, SX(k), BY + 6, String(k + 1), {size: 18, anchor: 'middle', weight: 700}); }
        const py = ARM[arm];
        API.mk('line', {x1: PX, y1: EY - 20, x2: PX, y2: py + 14, stroke: '#C9A27A', 'stroke-width': 10, 'stroke-linecap': 'round'}, g);
        API.mk('circle', {cx: PX, cy: py, r: 9, fill: '#E0A100', stroke: '#8A5A00', 'stroke-width': 2}, g);
        T(g, PX + 16, py + 6, '연필 끝', {size: 16});
        [[EL, 'L'], [ER, 'R']].forEach(([x, k]) => {
          const shut = closed === k;
          API.mk('ellipse', {cx: x, cy: EY, rx: 18, ry: 11, fill: shut ? '#C9CED6' : '#FFFFFF', stroke: '#333', 'stroke-width': 2}, g);
          if (!shut) API.mk('circle', {cx: x, cy: EY, r: 5, fill: '#333'}, g); else API.mk('line', {x1: x - 14, y1: EY, x2: x + 14, y2: EY, stroke: '#333', 'stroke-width': 3}, g);
        });
        T(g, EL, EY + 32, '왼쪽 눈', {size: 16, anchor: 'middle'}); T(g, ER, EY + 32, '오른쪽 눈', {size: 16, anchor: 'middle'});
        if (closed) {
          const ox = closed === 'L' ? ER : EL, col = closed === 'L' ? RED : BLU, xe = ext(ox, EY, PX, py, BY);
          API.mk('line', {x1: ox, y1: EY, x2: xe, y2: BY, stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': '7 5'}, g);
          API.mk('circle', {cx: xe, cy: BY, r: 22, fill: 'none', stroke: col, 'stroke-width': 3}, g);
        }
        const r = rec[arm];
        if (r.L && r.R) {
          const xl = ext(ER, EY, PX, py, BY), xr = ext(EL, EY, PX, py, BY);
          API.mk('line', {x1: ER, y1: EY, x2: xl, y2: BY, stroke: RED, 'stroke-width': 1.5, opacity: 0.5}, g);
          API.mk('line', {x1: EL, y1: EY, x2: xr, y2: BY, stroke: BLU, 'stroke-width': 1.5, opacity: 0.5}, g);
        }
        T(g, 16, 130, '기록', {size: 16, weight: 700});
        [['bent', '구부림'], ['straight', '폄']].forEach(([k, nm], i) => {
          const a = rec[k];
          T(g, 16, 156 + i * 24, `${nm}: ${a.L || '?'}번 / ${a.R || '?'}번`, {size: 16});
        });
        T(g, 16, 210, '(왼눈 감음 / 오른눈 감음)', {size: 16, fill: INK2});
      }
      function look(k){
        closed = k; const ox = k === 'L' ? ER : EL, n = num(ext(ox, EY, PX, ARM[arm], BY));
        rec[arm][k] = n; draw(); O('L').classList.toggle('on', k === 'L'); O('R').classList.toggle('on', k === 'R');
        const r = rec[arm];
        if (r.L && r.R) {
          const d = Math.abs(r.L - r.R);
          say(`팔을 ${arm === 'bent' ? '구부렸을' : '폈을'} 때 번호 차이: ${d}칸. ` + (rec.bent.L && rec.bent.R && rec.straight.L && rec.straight.R ? '연필이 눈에 가까울수록(팔을 구부릴수록) 번호 차이, 곧 시차가 크다.' : '팔 상태를 바꾸어 비교해 보자.'));
        } else say(`${k === 'L' ? '왼쪽' : '오른쪽'} 눈을 감으니 연필 끝이 ${n}번 붙임딱지에 겹쳐 보인다. 반대쪽 눈도 감아 보자.`);
      }
      const setArm = a => { arm = a; closed = null; O('bent').classList.toggle('on', a === 'bent'); O('straight').classList.toggle('on', a === 'straight'); O('L').classList.remove('on'); O('R').classList.remove('on'); draw(); say(a === 'bent' ? '팔을 구부렸다. 연필이 눈에 가깝다.' : '팔을 폈다. 연필이 눈에서 멀다.'); };
      O('bent').addEventListener('click', () => setArm('bent'));
      O('straight').addEventListener('click', () => setArm('straight'));
      O('L').addEventListener('click', () => look('L'));
      O('R').addEventListener('click', () => look('R'));
      setArm('bent'); say('팔을 구부린 상태다. 왼쪽 눈과 오른쪽 눈을 번갈아 감아 보자.');
    },

    /* 연주 시차: 지구 6개월 공전 */
    ms2811annual(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const SX = 280, SY = 360, R = 100, CY = 40, DIST = {near: 160, far: 260};
      let which = 'near', th = Math.PI, busy = false, marks = [];
      const say = m => { O('msg').textContent = m; };
      const earth = () => [SX + R * Math.cos(th), SY - 0.28 * R * Math.sin(th)];
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#101B33'}, g);
        API.mk('line', {x1: 20, y1: CY, x2: 540, y2: CY, stroke: '#8FA3C0', 'stroke-width': 3}, g);
        T(g, 540, CY + 26, '천구 (먼 배경 별)', {size: 16, anchor: 'end', fill: '#C9D6EA'});
        [60, 150, 410, 500].forEach(x => star(API, g, x, CY, 7, '#DDE6F5'));
        API.mk('ellipse', {cx: SX, cy: SY, rx: R, ry: 0.28 * R, fill: 'none', stroke: '#8FB3E8', 'stroke-width': 2, 'stroke-dasharray': '6 5'}, g);
        API.mk('circle', {cx: SX, cy: SY, r: 16, fill: '#F5A623'}, g); T(g, SX, SY + 46, '태양', {size: 16, anchor: 'middle', fill: '#FFFFFF'});
        const sy = SY - DIST[which];
        const [ex, ey] = earth(), xe = ext(ex, ey, SX, sy, CY);
        marks.forEach(([x, lab, col]) => { API.mk('circle', {cx: x, cy: CY, r: 8, fill: col}, g); T(g, x, CY - 14, lab, {size: 16, anchor: 'middle', fill: col, weight: 700}); });
        API.mk('line', {x1: ex, y1: ey, x2: xe, y2: CY, stroke: '#FFD166', 'stroke-width': 2, 'stroke-dasharray': '7 5'}, g);
        API.mk('circle', {cx: xe, cy: CY, r: 11, fill: 'none', stroke: '#FFD166', 'stroke-width': 3}, g);
        star(API, g, SX, sy, 14);
        T(g, SX + 20, sy + 6, which === 'near' ? '가까운 별' : '먼 별', {size: 16, fill: '#FFFFFF'});
        API.mk('circle', {cx: ex, cy: ey, r: 11, fill: '#3E8EDE', stroke: '#FFFFFF', 'stroke-width': 2}, g);
        T(g, ex, ey + 32, '지구', {size: 16, anchor: 'middle', fill: '#FFFFFF'});
        if (marks.length === 2) {
          const p = Math.atan(R / DIST[which]) * 180 / Math.PI;
          API.mk('line', {x1: SX, y1: sy, x2: SX, y2: SY, stroke: '#FF8A8A', 'stroke-width': 2}, g);
          API.mk('line', {x1: SX, y1: sy, x2: SX - R, y2: SY, stroke: '#FF8A8A', 'stroke-width': 2}, g);
          T(g, 20, 420, `모형에서 연주 시차: 약 ${p.toFixed(0)}°`, {size: 17, fill: '#FF8A8A', weight: 700});
        }
      }
      function go(){
        if (busy) return;
        if (marks.length === 2) return say('이미 6개월 관측을 마쳤다. 처음으로를 누르거나 다른 별을 골라 보자.');
        busy = true; O('go').classList.add('on');
        const sy = SY - DIST[which], [ex0, ey0] = earth();
        marks = [[ext(ex0, ey0, SX, sy, CY), 'S₁', '#7FB2FF']];
        const t0 = performance.now();
        const step = t => {
          const k = Math.min(1, (t - t0) / 2200); th = Math.PI * (1 - k); draw();
          if (k < 1) return requestAnimationFrame(step);
          const [ex, ey] = earth(); marks.push([ext(ex, ey, SX, sy, CY), 'S₂', '#FF9F9F']); draw();
          busy = false; O('go').classList.remove('on');
          say('6개월 뒤 별이 천구에서 S₁에서 S₂로 옮겨 보였다. ' + (which === 'near' ? '먼 별도 해 보고 비교하자.' : '가까운 별보다 위치 변화가 작다. 멀리 있는 별일수록 연주 시차가 작다.'));
        };
        requestAnimationFrame(step);
      }
      const reset = () => { if (busy) return; th = Math.PI; marks = []; draw(); };
      const pick = w => { if (busy) return; which = w; O('near').classList.toggle('on', w === 'near'); O('far').classList.toggle('on', w === 'far'); reset(); say(`${w === 'near' ? '가까운' : '먼'} 별을 골랐다. 6개월 공전하기를 눌러 보자.`); };
      O('near').addEventListener('click', () => pick('near'));
      O('far').addEventListener('click', () => pick('far'));
      O('go').addEventListener('click', go);
      O('reset').addEventListener('click', () => { reset(); say('지구를 처음 위치로 돌려놓았다.'); });
      pick('near');
    }
  };
})();

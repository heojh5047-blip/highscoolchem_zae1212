/* 5-1-3 마찰력과 부력 — 실험실 (덱 접두어 ms1513) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const arrow = (API, g, x1, y1, x2, y2, col, w) => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 10 + w * 2;
    API.mk('line', {x1, y1, x2: x2 - Math.cos(a) * L * 0.6, y2: y2 - Math.sin(a) * L * 0.6, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, g);
    API.mk('path', {d: `M${x2} ${y2} L${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)} Z`, fill: col}, g);
  };

  window.DECK_LABS = {
    /* 168쪽 해 보기. 미끄러지기 시작하는 각도(나무 면 20°, 사포 면 35°)는 수업용 값이다. */
    ms1513slope(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const CRIT = [20, 35], NAME = ['나무 면', '사포 면'], PX = 60, PY = 300, LEN = 420;
      let s = 0, ang = 0, slide = 0, timer = null, rec = {};
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        const r = ang * Math.PI / 180, ex = PX + LEN * Math.cos(r), ey = PY - LEN * Math.sin(r);
        API.mk('path', {d: `M${PX} ${PY} L${ex} ${ey} L${ex} ${PY} Z`, fill: '#E9EEF3'}, g);
        API.mk('line', {x1: 30, y1: PY + 6, x2: 530, y2: PY + 6, stroke: '#9AA6B2', 'stroke-width': 3}, g);
        const bd = API.mk('g', {transform: `rotate(${-ang} ${PX} ${PY})`}, g);
        API.mk('rect', {x: PX, y: PY, width: LEN, height: 14, rx: 3, fill: '#C79A6B'}, bd);
        const bx = PX + 300 - slide;
        API.mk('rect', {x: bx, y: PY - 50, width: 80, height: 50, rx: 4, fill: '#E0B070', stroke: '#8D5A3B', 'stroke-width': 2}, bd);
        if (s === 1) API.mk('rect', {x: bx, y: PY - 6, width: 80, height: 6, fill: '#7A6A55'}, bd);
        API.mk('rect', {x: PX + 120, y: PY - 26, width: 70, height: 26, rx: 5, fill: '#3B4A5E'}, bd);
        /* 경사계 */
        API.mk('rect', {x: 30, y: 26, width: 180, height: 60, rx: 10, fill: '#1B2430'}, g);
        T(g, 120, 66, `${ang}°`, {size: 30, anchor: 'middle', weight: 700, fill: '#7CE3A0'});
        T(g, 120, 104, '경사계', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        T(g, 230, 50, `아래 면: ${NAME[s]}`, {size: 18, weight: 700});
        /* 기록 */
        API.mk('rect', {x: 30, y: 340, width: 500, height: 76, rx: 10, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 280, 366, '미끄러지기 시작한 각도', {size: 16, anchor: 'middle', weight: 700});
        [0, 1].forEach(k => { T(g, 60 + k * 250, 400, NAME[k], {size: 17}); T(g, 250 + k * 250, 400, rec[k] !== undefined ? `${rec[k]}°` : '·', {size: 18, anchor: 'end', weight: 700, fill: '#1F5FB4'}); });
      }
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      const pick = k => { stop(); s = k; ang = 0; slide = 0; draw(); say(`${NAME[k]}을 아래로 놓았다. 천천히 들어 올리자.`); };
      O('s0').addEventListener('click', () => pick(0));
      O('s1').addEventListener('click', () => pick(1));
      O('go').addEventListener('click', () => {
        if (timer) return say('나무판을 들어 올리는 중이다.');
        ang = 0; slide = 0;
        timer = setInterval(() => {
          if (ang < CRIT[s]) { ang++; draw(); return; }
          slide += 12; draw();
          if (slide >= 300) {
            stop(); rec[s] = CRIT[s]; draw();
            say(rec[0] !== undefined && rec[1] !== undefined
              ? `나무 면 ${rec[0]}°, 사포 면 ${rec[1]}°. 사포 면이 더 거칠어 마찰력이 커서 더 기울여야 미끄러진다.`
              : `${NAME[s]}: ${CRIT[s]}°에서 미끄러지기 시작했다. 다른 면으로도 해 보자.`);
          }
        }, 40);
      });
      O('reset').addEventListener('click', () => { stop(); s = 0; ang = 0; slide = 0; rec = {}; draw(); say('아래로 놓을 면을 고르고 들어 올리자.'); });
      draw(); say('아래로 놓을 면을 고르고 들어 올리자.');
    },

    /* 그림 Ⅴ-10 확장. 최대 정지 마찰력 = 0.2(매끄러움)/0.5(거침) × 무게(10 N, 20 N)는 수업용 값이다. */
    ms1513fric(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const MU = [0.2, 0.5], W = [10, 20], FL = ['매끄러운', '거친'];
      let f = 0, w = 0, p = 0, moved = 0, timer = null, rec = {};
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const MAX = () => MU[f] * W[w];
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 250, rx: 14, fill: '#F6F8FB'}, g);
        const GY = 200;
        if (f) { let d = `M20 ${GY}`; for (let x = 20; x < 540; x += 10) d += ` l5 -5 l5 5`; d += ` L540 ${GY + 14} L20 ${GY + 14} Z`; API.mk('path', {d, fill: '#9AA6B2'}, g); }
        else API.mk('rect', {x: 20, y: GY, width: 520, height: 14, fill: '#B9DDF3'}, g);
        const bx = 260 + moved;
        API.mk('rect', {x: bx, y: GY - 50, width: 90, height: 50, rx: 4, fill: '#E0B070', stroke: '#8D5A3B', 'stroke-width': 2}, g);
        if (w) API.mk('rect', {x: bx, y: GY - 100, width: 90, height: 50, rx: 4, fill: '#E0B070', stroke: '#8D5A3B', 'stroke-width': 2}, g);
        const fr = moved ? MAX() : Math.min(p, MAX());
        if (p) { arrow(API, g, bx - 14 - p * 12, GY - 26, bx - 4, GY - 26, '#1F6FD1', 5); T(g, bx - 14 - p * 6, GY - 40 - (w ? 0 : 0), `미는 힘 ${p} N`, {size: 16, anchor: 'middle', weight: 700, fill: '#1F5FB4'}); }
        if (fr) { arrow(API, g, bx, GY - 6, bx - fr * 12, GY - 6, '#E35D5B', 5); T(g, bx, GY + 40, `마찰력 ${fr} N`, {size: 16, anchor: 'end', weight: 700, fill: '#C62828'}); }
        T(g, 30, 40, `${FL[f]} 바닥 · 무게 ${W[w]} N`, {size: 18, weight: 700});
        T(g, 530, 40, moved ? '움직인다!' : '멈춰 있다', {size: 18, anchor: 'end', weight: 700, fill: moved ? '#C62828' : '#2E7D32'});
        /* 기록 표 */
        API.mk('rect', {x: 10, y: 272, width: 540, height: 158, rx: 12, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 280, 300, '움직이기 시작한 미는 힘', {size: 17, anchor: 'middle', weight: 700});
        T(g, 200, 332, '도막 1개', {size: 16, anchor: 'middle', weight: 700}); T(g, 400, 332, '도막 2개', {size: 16, anchor: 'middle', weight: 700});
        [0, 1].forEach(a => { const yy = 368 + a * 40; T(g, 30, yy, `${FL[a]} 바닥`, {size: 16}); [0, 1].forEach(b => { const v = rec[`${a}${b}`]; T(g, 200 + b * 200, yy, v !== undefined ? `${v} N` : '·', {size: 17, anchor: 'middle', weight: 700, fill: '#1F5FB4'}); }); });
      }
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      const reset = () => { stop(); p = 0; moved = 0; draw(); };
      const setF = k => { f = k; reset(); say(`${FL[k]} 바닥에 놓았다. 미는 힘을 키워 보자.`); };
      const setW = k => { w = k; reset(); say(`도막 ${k + 1}개(무게 ${W[k]} N). 미는 힘을 키워 보자.`); };
      O('f0').addEventListener('click', () => setF(0));
      O('f1').addEventListener('click', () => setF(1));
      O('w0').addEventListener('click', () => setW(0));
      O('w1').addEventListener('click', () => setW(1));
      O('p').addEventListener('click', () => {
        if (moved || timer) return say('이미 움직였다. 힘 빼기를 눌러 다시 해 보자.');
        p++;
        if (p <= MAX()) { draw(); return say(`미는 힘 ${p} N — 마찰력도 ${p} N으로 같아 두 힘이 평형을 이룬다. 도막이 멈춰 있다.`); }
        rec[`${f}${w}`] = p;
        timer = setInterval(() => { moved += 8; draw(); if (moved >= 150) { stop(); } }, 30);
        const n = Object.keys(rec).length;
        say(n >= 3 ? `${p} N에서 움직였다. 바닥이 거칠수록, 물체가 무거울수록 마찰력이 커서 더 큰 힘이 필요하다.` : `${p} N에서 움직이기 시작했다. 마찰력이 버틸 수 있는 크기를 넘었다. 조건을 바꿔 보자.`);
      });
      O('reset').addEventListener('click', () => { reset(); say('미는 힘을 뺐다. 다시 1 N씩 키워 보자.'); });
      draw(); say('바닥과 무게를 고르고 미는 힘을 1 N씩 키워 보자.');
    },

    /* 과1-탐10 가상 힘 센서. 5.10/4.80/4.50 N은 지도서 예시 결과를 그대로 썼다. */
    ms1513buoy(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const V = [5.10, 4.80, 4.50], NM = ['(가) 잠기기 전', '(나) 절반', '(다) 완전히'];
      let d = 0, rec = {};
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 270, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 30, y: 30, width: 12, height: 380, fill: '#5B6B7F'}, g);
        API.mk('rect', {x: 30, y: 40, width: 140, height: 10, fill: '#5B6B7F'}, g);
        API.mk('rect', {x: 20, y: 405, width: 240, height: 12, rx: 3, fill: '#5B6B7F'}, g);
        const BT = 240, wl = 276, by = [150, 252, 310][d];
        API.mk('rect', {x: 120, y: 60, width: 60, height: 40, rx: 6, fill: '#1F6FD1'}, g);
        T(g, 150, 87, V[d].toFixed(2), {size: 16, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        API.mk('line', {x1: 150, y1: 100, x2: 150, y2: by, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        API.mk('rect', {x: 90, y: wl, width: 120, height: 124, fill: '#9CCBF0', 'fill-opacity': .85}, g);
        API.mk('path', {d: `M90 ${BT} L90 400 L210 400 L210 ${BT}`, fill: 'none', stroke: '#5B6B7F', 'stroke-width': 3}, g);
        API.mk('rect', {x: 132, y: by, width: 36, height: 48, rx: 4, fill: '#8D9AA8', stroke: '#3B4A5E', 'stroke-width': 2}, g);
        if (d) { const top = Math.max(by, wl); API.mk('rect', {x: 132, y: top, width: 36, height: by + 48 - top, fill: '#5B9BD5', 'fill-opacity': .45}, g); }
        T(g, 150, 136, NM[d], {size: 16, anchor: 'middle', weight: 700});
        /* 표 */
        API.mk('rect', {x: 292, y: 10, width: 258, height: 420, rx: 14, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 421, 44, '측정값과 부력', {size: 18, anchor: 'middle', weight: 700});
        T(g, 470, 80, '측정값', {size: 16, anchor: 'end', weight: 700}); T(g, 540, 80, '부력', {size: 16, anchor: 'end', weight: 700});
        [0, 1, 2].forEach(k => {
          const yy = 130 + k * 70, v = rec[k];
          T(g, 304, yy, NM[k].slice(0, 3), {size: 17, weight: 700});
          T(g, 470, yy, v !== undefined ? `${v.toFixed(2)} N` : '·', {size: 17, anchor: 'end', fill: '#1F5FB4', weight: 700});
          T(g, 540, yy, v !== undefined && k && rec[0] !== undefined ? (rec[0] - v).toFixed(2) : '·', {size: 17, anchor: 'end', fill: '#C62828', weight: 700});
        });
        T(g, 421, 360, '부력 = (가) − 측정값', {size: 16, anchor: 'middle', fill: '#3B4A5E'});
        T(g, 421, 392, '단위: N', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
      }
      const set = k => { d = k; draw(); say(`${NM[k]}: 힘 센서 ${V[k].toFixed(2)} N. 기록하기를 누르자.`); };
      [0, 1, 2].forEach(k => O(`d${k}`).addEventListener('click', () => set(k)));
      O('rec').addEventListener('click', () => {
        rec[d] = V[d]; draw();
        if (rec[0] === undefined) return say(`${NM[d]} 값을 기록했다. 부력을 구하려면 (가) 잠기기 전 값도 필요하다.`);
        if (Object.keys(rec).length === 3) return say('부력: 절반 0.30 N, 완전히 0.60 N. 물에 잠긴 부피가 클수록 부력이 크다.');
        say(d ? `부력 = 5.10 − ${V[d].toFixed(2)} = ${(5.10 - V[d]).toFixed(2)} N. 다른 깊이도 기록하자.` : '(가) 5.10 N은 추의 무게이다. 이제 물에 잠기게 해 보자.');
      });
      O('reset').addEventListener('click', () => { d = 0; rec = {}; draw(); say('잠기는 정도를 고르고 기록하자.'); });
      draw(); say('잠기는 정도를 고르고 기록하자.');
    }
  };
})();

/* 7-1-1 마찰 전기와 정전기 유도 — 실험실 (덱 접두어 ms2711) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  /* 전하 기호: + 빨강, − 파랑 */
  const chg = (API, par, x, y, s, r = 9) => {
    API.mk('circle', {cx: x, cy: y, r, fill: s > 0 ? '#E35D5B' : '#3E6FD0'}, par);
    API.mk('line', {x1: x - r * 0.55, y1: y, x2: x + r * 0.55, y2: y, stroke: '#FFFFFF', 'stroke-width': 2.5}, par);
    if (s > 0) API.mk('line', {x1: x, y1: y - r * 0.55, x2: x, y2: y + r * 0.55, stroke: '#FFFFFF', 'stroke-width': 2.5}, par);
  };
  const arrow = (API, par, x1, y1, x2, y2, col = '#333', w = 4) => {
    API.mk('line', {x1, y1, x2, y2, stroke: col, 'stroke-width': w}, par);
    const a = Math.atan2(y2 - y1, x2 - x1), L = 12;
    API.mk('path', {d: `M${x2} ${y2} L${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)}Z`, fill: col}, par);
  };

  window.DECK_LABS = {
    /* 빨대 마찰 전기: 위에서 본 회전 빨대 */
    ms2711straw(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const CX = 230, CY = 230;
      let charged = false, show = false, obj = null, ox = 620, ang = 0, target = 0, timer = null;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('circle', {cx: CX, cy: CY, r: 70, fill: '#E6EEF5', stroke: '#9AA6B2', 'stroke-width': 3}, g);
        T(g, CX, CY + 100, '플라스틱 통', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        const s = API.mk('g', {transform: `rotate(${ang} ${CX} ${CY})`}, g);
        API.mk('rect', {x: CX - 180, y: CY - 9, width: 360, height: 18, rx: 9, fill: '#E35D5B', stroke: '#A33', 'stroke-width': 2}, s);
        if (show && charged) [-150, -100, -50, 50, 100, 150].forEach(d => chg(API, s, CX + d, CY, -1, 8));
        T(g, 60, 40, charged ? '빨간 빨대: 털가죽으로 문지름' : '빨간 빨대: 문지르지 않음', {size: 17});
        if (obj === 'fur') {
          API.mk('rect', {x: ox, y: 100, width: 120, height: 70, rx: 22, fill: '#B98A5A', stroke: '#6B4A2B', 'stroke-width': 3}, g);
          T(g, ox + 60, 92, '털가죽', {size: 17, anchor: 'middle'});
          if (show) [[22, 125], [60, 125], [98, 125], [40, 150], [80, 150]].forEach(([dx, dy]) => chg(API, g, ox + dx, dy, 1, 8));
        }
        if (obj === 'blue') {
          API.mk('rect', {x: ox, y: 122, width: 180, height: 18, rx: 9, fill: '#3E6FD0', stroke: '#2A4C93', 'stroke-width': 2}, g);
          T(g, ox + 90, 112, '문지른 파란 빨대', {size: 17, anchor: 'middle'});
          if (show) [20, 60, 100, 140].forEach(dx => chg(API, g, ox + dx, 131, -1, 7));
        }
      }
      function bring(k){
        if (timer) return;
        if (!charged) return say('먼저 ① 빨간 빨대를 털가죽으로 문질러 보자.');
        obj = k; ox = 620; ang = 0; target = k === 'fur' ? -24 : 24;
        say(k === 'fur' ? '털가죽을 빨간 빨대의 한쪽 끝에 가까이 가져간다…' : '털가죽으로 문지른 파란 빨대를 가까이 가져간다…');
        timer = setInterval(() => {
          if (ox > 430) ox -= 10;
          else if (Math.abs(ang - target) > 0.5) ang += (target - ang) * 0.12;
          else {
            clearInterval(timer); timer = null;
            say(k === 'fur' ? '빨간 빨대가 털가죽 쪽으로 끌려 왔다. 털가죽 (+), 빨대 (−): 다른 종류의 전기 → 끌어당김.' : '빨간 빨대가 밀려났다. 두 빨대 모두 (−): 같은 종류의 전기 → 밀어냄.');
          }
          draw();
        }, 30);
      }
      O('rub').addEventListener('click', () => { if (timer) return; charged = true; obj = null; ang = 0; draw(); say('빨간 빨대를 털가죽으로 여러 번 문질렀다. 털가죽의 전자가 빨대로 이동하여 빨대는 (−)전기를 띤다.'); });
      O('fur').addEventListener('click', () => bring('fur'));
      O('blue').addEventListener('click', () => bring('blue'));
      O('show').addEventListener('click', () => { show = !show; O('show').classList.toggle('on', show); draw(); say(show ? '전하를 보여 준다. 털가죽 (+), 문지른 빨대 (−).' : '전하를 숨겼다.'); });
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } charged = false; obj = null; ang = 0; draw(); say('① 빨간 빨대를 털가죽으로 문지르는 것부터 시작하자.'); });
      draw(); say('① 빨간 빨대를 털가죽으로 문지르는 것부터 시작하자.');
    },

    /* 원자 모형으로 본 마찰: 전자 이동 세기 */
    ms2711rub(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const N = 6, MAX = 4;
      let moved = 0, apart = false, anim = null, timer = null;
      const say = m => { O('msg').textContent = m; };
      const BOX = () => apart ? [[20, 80], [330, 80]] : [[60, 80], [290, 80]];
      const slot = (bx, by, k) => [bx + 30 + (k % 4) * 46, by + 110 + Math.floor(k / 4) * 44];
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const [[fx, fy], [sx, sy]] = BOX();
        [[fx, fy, '털가죽', '#E9D3B8', N - moved], [sx, sy, '빨대', '#F4B6B2', N + moved]].forEach(([x, y, nm, col, ne], idx) => {
          API.mk('rect', {x, y, width: 210, height: 210, rx: 16, fill: col, stroke: '#555', 'stroke-width': 2}, g);
          T(g, x + 105, y - 14, nm, {size: 20, anchor: 'middle', weight: 700});
          for (let k = 0; k < N; k++) chg(API, g, x + 30 + (k % 4) * 46, y + 40 + Math.floor(k / 4) * 40, 1, 11);
          const shown = idx === 0 ? ne - (anim ? 1 : 0) : ne;
          for (let k = 0; k < shown; k++) { const [ex, ey] = slot(x, y, k); chg(API, g, ex, ey, -1, 10); }
          const net = N - ne;
          T(g, x + 105, y + 240, `(+) ${N}개, (−) ${ne}개`, {size: 18, anchor: 'middle'});
          T(g, x + 105, y + 268, net === 0 ? '전기적으로 중성' : net > 0 ? `(+)전기를 띤다` : `(−)전기를 띤다`, {size: 18, anchor: 'middle', weight: 700, fill: net === 0 ? API.COL.ink : net > 0 ? '#C62828' : '#2A4C93'});
        });
        if (anim) chg(API, g, anim[0], anim[1], -1, 10);
        if (apart && moved) { arrow(API, g, 236, 185, 290, 185, '#333', 5); arrow(API, g, 324, 185, 270, 185, '#333', 5); T(g, 280, 60, '끌어당기는 전기력', {size: 18, anchor: 'middle', weight: 700}); }
        T(g, 280, 30, `이동한 전자 ${moved}개`, {size: 18, anchor: 'middle', fill: '#5B6B7F'});
      }
      O('rub').addEventListener('click', () => {
        if (timer) return;
        if (moved >= MAX) return say('충분히 문질렀다. 떼어 놓기를 눌러 두 물체 사이의 힘을 보자.');
        apart = false;
        const [[fx, fy], [sx, sy]] = BOX(), a = slot(fx, fy, N - moved - 1), b = slot(sx, sy, N + moved);
        let t = 0;
        timer = setInterval(() => {
          t += 0.08; anim = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * 40];
          if (t >= 1){ clearInterval(timer); timer = null; anim = null; moved++; draw(); say(`전자 1개가 털가죽에서 빨대로 이동했다. 털가죽은 전자를 잃어 (+), 빨대는 전자를 얻어 (−)전기를 띤다.`); return; }
          draw();
        }, 30);
      });
      O('apart').addEventListener('click', () => {
        if (timer) return;
        apart = true; draw();
        say(moved ? '떼어 놓아도 전기는 남아 있다. 털가죽 (+)과 빨대 (−) 사이에 끌어당기는 전기력이 작용한다.' : '아직 문지르지 않아 두 물체 모두 중성이다. 전기력이 작용하지 않는다.');
      });
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } moved = 0; apart = false; anim = null; draw(); say('두 물체 모두 (+)전하와 (−)전하의 양이 같아 중성이다. 문질러 보자.'); });
      draw(); say('두 물체 모두 (+)전하와 (−)전하의 양이 같아 중성이다. 문질러 보자.');
    },

    /* 알루미늄 깡통의 정전기 유도 */
    ms2711can(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const NUC = [[-50, -45], [0, -60], [50, -45], [-62, 8], [0, 0], [62, 8], [-36, 52], [36, 52]];
      let rod = 0, t = 0, roll = 0, rodX = -200, timer = null;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 0, y: 352, width: 560, height: 18, fill: '#C9B48A'}, g);
        const cx = 340 - roll, cy = 262;
        API.mk('circle', {cx, cy, r: 90, fill: '#DDE3EA', stroke: '#7A8794', 'stroke-width': 4}, g);
        NUC.forEach(([x, y]) => chg(API, g, cx + x, cy + y, 1, 10));
        NUC.forEach(([x, y], k) => {
          const hx = cx + x + 15, hy = cy + y + 14;
          const a = (rod < 0 ? -66 + k * 19 : 114 + k * 19) * Math.PI / 180, tx = cx + 74 * Math.cos(a), ty = cy + 74 * Math.sin(a);
          const f = rod ? t : 0; chg(API, g, hx + (tx - hx) * f, hy + (ty - hy) * f, -1, 8);
        });
        T(g, cx, cy + 124, '알루미늄 깡통', {size: 17, anchor: 'middle'});
        if (rod) {
          API.mk('rect', {x: rodX, y: 250, width: 190, height: 26, rx: 13, fill: '#5B6B7F'}, g);
          [30, 70, 110, 150].forEach(d => chg(API, g, rodX + d, 263, rod, 9));
          T(g, rodX + 95, 236, rod < 0 ? '(−)대전체' : '(+)대전체', {size: 17, anchor: 'middle'});
        }
        if (rod && t >= 1) {
          T(g, cx - 70, 150, rod < 0 ? '가까운 쪽 (+)' : '가까운 쪽 (−)', {size: 17, anchor: 'middle', weight: 700, fill: rod < 0 ? '#C62828' : '#2A4C93'});
          T(g, cx + 80, 150, rod < 0 ? '먼 쪽 (−)' : '먼 쪽 (+)', {size: 17, anchor: 'middle', weight: 700, fill: rod < 0 ? '#2A4C93' : '#C62828'});
        }
      }
      function pick(s){
        if (timer) return;
        rod = s; t = 0; roll = 0; rodX = -200;
        O('neg').classList.toggle('on', s < 0); O('pos').classList.toggle('on', s > 0);
        draw(); say(`${s < 0 ? '(−)' : '(+)'}대전체를 골랐다. 가까이 가져가기를 눌러 보자.`);
      }
      O('neg').addEventListener('click', () => pick(-1));
      O('pos').addEventListener('click', () => pick(1));
      O('near').addEventListener('click', () => {
        if (timer) return;
        if (!rod) return say('먼저 (−)대전체나 (+)대전체를 골라 보자.');
        t = 0; roll = 0; rodX = -200;
        say('대전체를 깡통에 가까이 가져간다(닿지 않게)…');
        timer = setInterval(() => {
          if (rodX < 0) rodX += 12;
          else if (t < 1) t = Math.min(1, t + 0.05);
          else if (roll < 30) roll += 2;
          else {
            clearInterval(timer); timer = null;
            say(rod < 0 ? '전자가 (−)대전체에게 밀려 먼 쪽으로 이동했다. 가까운 쪽 (+) ↔ (−)대전체: 끌어당김 → 깡통이 대전체 쪽으로 굴러 온다.'
              : '전자가 (+)대전체에게 끌려 가까운 쪽으로 이동했다. 가까운 쪽 (−) ↔ (+)대전체: 끌어당김 → 이번에도 깡통이 대전체 쪽으로 굴러 온다.');
          }
          draw();
        }, 30);
      });
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } rod = 0; t = 0; roll = 0; O('neg').classList.remove('on'); O('pos').classList.remove('on'); draw(); say('대전되지 않은 깡통은 (+)전하와 (−)전하가 고르게 섞여 중성이다.'); });
      draw(); say('대전되지 않은 깡통은 (+)전하와 (−)전하가 고르게 섞여 중성이다.');
    }
  };
})();

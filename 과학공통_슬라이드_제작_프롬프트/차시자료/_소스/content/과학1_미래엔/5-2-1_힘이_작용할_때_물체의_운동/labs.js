/* 5-2-1 힘이 작용할 때 물체의 운동 — 실험실 (덱 접두어 ms1521) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const arrow = (API, g, x1, y1, x2, y2, col, w) => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 10 + w * 2;
    API.mk('line', {x1, y1, x2: x2 - Math.cos(a) * L * 0.6, y2: y2 - Math.sin(a) * L * 0.6, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, g);
    API.mk('path', {d: `M${x2} ${y2} L${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)} Z`, fill: col}, g);
  };
  /* 운동 결과 요약: 속력 비, 방향 변화(도) */
  const judge = (v0, v1, d) => {
    const sp = v1 > v0 * 1.05 ? '빨라졌다' : v1 < v0 * 0.95 ? '느려졌다' : '일정했다';
    const dr = Math.abs(d) > 3 ? '바뀌었다' : '그대로였다';
    return [sp, dr];
  };

  window.DECK_LABS = {
    /* 178쪽 해 보기(위에서 본 모습). 바람의 세기와 탁구공 속력은 수업용 값이다. */
    ms1521fan(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const WN = ['같은 방향', '반대 방향', '수직 방향', '비스듬한 방향'];
      const WA = [[0.05, 0], [-0.03, 0], [0, -0.05], [0.035, -0.035]];
      const X0 = 50, Y0 = 300, FAN = 200;
      let w = 0, pos = null, trail = [], timer = null, res = {};
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#EFE6D8'}, g);
        API.mk('rect', {x: 20, y: Y0 - 18, width: 520, height: 36, rx: 6, fill: '#FFFFFF', 'fill-opacity': .6, stroke: '#C79A6B', 'stroke-width': 2}, g);
        API.mk('line', {x1: 20, y1: Y0, x2: 540, y2: Y0, stroke: '#E0B070', 'stroke-width': 3, 'stroke-dasharray': '10 6'}, g);
        T(g, 30, Y0 + 44, '종이테이프(처음 운동 방향)', {size: 16, fill: '#8D5A3B'});
        /* 바람 영역 */
        API.mk('rect', {x: FAN, y: 170, width: 340, height: 250, fill: '#BFE0F6', 'fill-opacity': .35}, g);
        const [ax, ay] = WA[w], m = Math.hypot(ax, ay), ux = ax / m, uy = ay / m;
        for (let k = 0; k < 3; k++) { const cx = 300 + k * 80, cy = 230; arrow(API, g, cx - ux * 26, cy - uy * 26, cx + ux * 26, cy + uy * 26, '#5B9BD5', 4); }
        T(g, FAN + 10, 194, `바람: ${WN[w]}`, {size: 17, weight: 700, fill: '#1F5FB4'});
        T(g, 30, 40, '위에서 본 책상', {size: 17, weight: 700});
        trail.forEach(([x, y]) => API.mk('circle', {cx: x, cy: y, r: 3, fill: '#E07A3F', 'fill-opacity': .6}, g));
        const p = pos || [X0, Y0];
        API.mk('circle', {cx: p[0], cy: p[1], r: 12, fill: '#FFFFFF', stroke: '#E07A3F', 'stroke-width': 3}, g);
        /* 결과 */
        let row = 0;
        Object.keys(res).forEach(k => { T(g, 30, 72 + row * 26, `${WN[k]}: 속력 ${res[k][0]}, 방향 ${res[k][1]}`, {size: 16, fill: '#3B4A5E'}); row++; });
      }
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      const pick = k => { stop(); w = k; pos = null; trail = []; draw(); say(`바람을 ${WN[k]}으로 보낸다. 공 굴리기를 누르자.`); };
      [0, 1, 2, 3].forEach(k => O(`w${k}`).addEventListener('click', () => pick(k)));
      O('go').addEventListener('click', () => {
        if (timer) return say('공이 굴러가는 중이다.');
        let x = X0, y = Y0, vx = 3, vy = 0, n = 0, v0 = 3; trail = [];
        timer = setInterval(() => {
          for (let s = 0; s < 2; s++) {
            if (x > FAN) {
              if (w === 2) { const v = Math.hypot(vx, vy), h = Math.atan2(vy, vx) - 0.05 / v; vx = v * Math.cos(h); vy = v * Math.sin(h); }
              else { vx += WA[w][0]; vy += WA[w][1]; }
            }
            x += vx; y += vy; n++;
            if (n % 6 === 0) trail.push([x, y]);
          }
          pos = [x, y]; draw();
          const v = Math.hypot(vx, vy);
          if (x > 530 || y < 182 || y > 420 || v < 0.5 || n > 400) {
            stop();
            const d = Math.atan2(-vy, vx) * 180 / Math.PI;
            const r = judge(v0, v < 0.5 ? 0 : v, d); res[w] = r; draw();
            const k = Object.keys(res).length;
            say(`${WN[w]} 바람: 속력이 ${r[0]}, 운동 방향은 ${r[1]}.` + (k >= 4 ? ' 나란한 바람은 속력만, 나란하지 않은 바람은 운동 방향까지 바꾼다.' : ' 다른 방향으로도 해 보자.'));
          }
        }, 30);
      });
      O('reset').addEventListener('click', () => { stop(); w = 0; pos = null; trail = []; res = {}; draw(); say('바람의 방향을 고르고 공을 굴려 보자.'); });
      draw(); say('바람의 방향을 고르고 공을 굴려 보자.');
    },

    /* 그림 Ⅴ-16 확장. 힘은 늘 운동 방향을 기준으로 같은 각도를 유지한다(수업용 모형). */
    ms1521dir(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const A = 0.08, X0 = 200, Y0 = 340, V0 = 3;
      let ang = 90, on = true, trail = [], st = null, timer = null;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        for (let x = 40; x < 550; x += 40) API.mk('line', {x1: x, y1: 60, x2: x, y2: 430, stroke: '#E6EBF1', 'stroke-width': 1}, g);
        for (let y = 60; y < 430; y += 40) API.mk('line', {x1: 10, y1: y, x2: 550, y2: y, stroke: '#E6EBF1', 'stroke-width': 1}, g);
        API.mk('rect', {x: 10, y: 10, width: 540, height: 50, rx: 14, fill: '#1B2430'}, g);
        T(g, 30, 42, on ? `힘의 방향: 운동 방향에서 ${ang}°` : '힘 없음(알짜힘 0)', {size: 18, weight: 700, fill: '#FFFFFF'});
        if (trail.length > 1) API.mk('path', {d: 'M' + trail.map(p => p.join(' ')).join(' L'), fill: 'none', stroke: '#9AA6B2', 'stroke-width': 3, 'stroke-dasharray': '6 5'}, g);
        const s = st || {x: X0, y: Y0, vx: V0, vy: 0};
        const v = Math.hypot(s.vx, s.vy) || 1, ux = s.vx / v, uy = s.vy / v;
        API.mk('circle', {cx: s.x, cy: s.y, r: 13, fill: '#E07A3F'}, g);
        arrow(API, g, s.x + ux * 16, s.y + uy * 16, s.x + ux * (30 + v * 14), s.y + uy * (30 + v * 14), '#1F6FD1', 4);
        if (on) { const r = -ang * Math.PI / 180, fx = ux * Math.cos(r) - uy * Math.sin(r), fy = ux * Math.sin(r) + uy * Math.cos(r); arrow(API, g, s.x + fx * 16, s.y + fy * 16, s.x + fx * 62, s.y + fy * 62, '#E35D5B', 4); }
        T(g, 540, 410, '파랑: 운동 방향(길이 = 속력) · 빨강: 힘', {size: 16, anchor: 'end', fill: '#3B4A5E'});
      }
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      const pick = (a, o) => { stop(); ang = a; on = o; st = null; trail = []; draw(); say(o ? `운동 방향에서 ${a}° 방향으로 힘을 작용한다. 출발을 누르자.` : '힘을 작용하지 않는다. 출발을 누르자.'); };
      [0, 45, 90, 135, 180].forEach(a => O(`a${a}`).addEventListener('click', () => pick(a, true)));
      O('none').addEventListener('click', () => pick(0, false));
      O('go').addEventListener('click', () => {
        if (timer) return say('움직이는 중이다.');
        st = {x: X0, y: Y0, vx: V0, vy: 0}; trail = [[X0, Y0]]; let n = 0;
        timer = setInterval(() => {
          for (let k = 0; k < 3; k++) {
            const v = Math.hypot(st.vx, st.vy), ux = st.vx / v, uy = st.vy / v;
            if (on) { const r = ang * Math.PI / 180, nv = Math.max(0, v + A * Math.cos(r)), h = Math.atan2(st.vy, st.vx) - A * Math.sin(r) / v; st.vx = nv * Math.cos(h); st.vy = nv * Math.sin(h); }
            st.x += st.vx; st.y += st.vy; n++;
            if (n % 3 === 0) trail.push([+st.x.toFixed(1), +st.y.toFixed(1)]);
          }
          draw();
          const v = Math.hypot(st.vx, st.vy), out = st.x < 25 || st.x > 535 || st.y < 75 || st.y > 425;
          if (out || v < 0.4 || n > 230) {
            stop();
            const turn = trail.length > 2 ? Math.abs(Math.atan2(-st.vy, st.vx) * 180 / Math.PI) : 0;
            const [sp, dr] = judge(V0, v < 0.4 ? 0 : v, (ang === 90 && on) ? 90 : turn);
            const tail = !on ? ' 알짜힘이 0이면 운동 상태가 변하지 않는다.' : ang === 0 || ang === 180 ? ' 나란한 힘은 속력만 바꾼다.' : ang === 90 ? ' 수직인 힘은 운동 방향만 바꾼다.' : ' 비스듬한 힘은 속력과 운동 방향을 모두 바꾼다.';
            say(`속력은 ${sp}, 운동 방향은 ${dr}.` + tail);
          }
        }, 30);
      });
      draw(); say('힘의 방향을 고르고 출발을 누르자.');
    },

    /* 181쪽 탐구 정리(지도서 예시)의 사례를 분류한다. */
    ms1521sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const KD = ['속력이 변하는 운동', '운동 방향이 변하는 운동', '속력과 운동 방향이 모두 변하는 운동'];
      const KN = ['속력 변화', '방향 변화', '속력·방향 모두'], KC = ['#1F6FD1', '#2E9E6A', '#E07A3F'], KF = ['#E8EEFB', '#E3F4EA', '#FFF1E6'];
      const Q = [
        ['놀이공원의 자이로 드롭이 아래로 떨어진다.', '자이로 드롭', 0],
        ['대관람차가 일정한 빠르기로 돈다.', '대관람차', 1],
        ['롤러코스터가 오르내리며 굽은 레일을 달린다.', '롤러코스터', 2],
        ['다이빙 선수가 연직 아래로 떨어진다.', '다이빙 선수', 0],
        ['회전목마가 일정한 빠르기로 돈다.', '회전목마', 1],
        ['그네가 앞뒤로 흔들린다.', '그네', 2],
        ['위로 던진 공이 올라간다.', '위로 던진 공', 0],
        ['시곗바늘이 돌아간다.', '시곗바늘', 1],
        ['축구 선수가 공을 비스듬히 찬다.', '비스듬히 찬 공', 2],
        ['브레이크를 밟은 자동차가 멈춘다.', '브레이크 밟은 차', 0],
        ['인공위성이 지구 주위를 돈다.', '인공위성', 1],
        ['바이킹이 앞뒤로 흔들린다.', '바이킹', 2]
      ];
      let i = 0, sc = 0, done = false, res = [];
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        if (i < Q.length) {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#FFF8EC', stroke: '#E0B070', 'stroke-width': 2}, g);
          T(g, 28, 42, `사례 ${i + 1} / ${Q.length}`, {size: 17, weight: 700, fill: '#8D5A3B'});
          T(g, 28, 78, Q[i][0], {size: 21, weight: 700});
          if (done) T(g, 28, 108, `→ ${KN[Q[i][2]]}`, {size: 18, weight: 700, fill: KC[Q[i][2]]});
        } else {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#E3F4EA', stroke: '#2E9E6A', 'stroke-width': 2}, g);
          T(g, 280, 62, `${sc} / ${Q.length}`, {size: 36, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 100, sc >= 10 ? '물체의 운동을 잘 분류했다.' : '틀린 사례의 속력과 방향을 다시 생각해 보자.', {size: 18, anchor: 'middle'});
        }
        [0, 1, 2].forEach(k => {
          const x = 10 + k * 182;
          API.mk('rect', {x, y: 134, width: 176, height: 296, rx: 12, fill: KF[k], stroke: KC[k], 'stroke-width': 2}, g);
          T(g, x + 88, 162, KN[k], {size: 17, anchor: 'middle', weight: 700, fill: KC[k]});
          let row = 0;
          res.forEach((r, q) => { if (Q[q][2] !== k) return; T(g, x + 12, 198 + row * 30, `${r ? '✓' : '✗'} ${Q[q][1]}`, {size: 16, fill: r ? '#1B5E20' : '#C62828'}); row++; });
        });
      }
      const pick = k => {
        if (i >= Q.length) return say('모든 사례를 분류했다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 사례로 넘어가자.');
        done = true; const ok = k === Q[i][2]; res[i] = ok; if (ok) sc++; draw();
        say((ok ? '정답! ' : '아쉽다. ') + `${Q[i][1]}: ${KD[Q[i][2]]}이다.`);
      };
      [0, 1, 2].forEach(k => O(`k${k}`).addEventListener('click', () => pick(k)));
      O('nx').addEventListener('click', () => {
        if (i >= Q.length) return say('모든 사례를 분류했다.');
        if (!done) return say('먼저 운동의 종류를 고르자.');
        i++; done = false; draw(); say(i >= Q.length ? `끝! ${Q.length}가지 중 ${sc}가지를 맞혔다.` : `사례 ${i + 1}이다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('사례를 읽고 운동의 종류를 고르자.'); });
      draw(); say('사례를 읽고 운동의 종류를 고르자.');
    }
  };
})();

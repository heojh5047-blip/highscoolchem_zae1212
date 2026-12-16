/* 6-1-1 기체의 압력 — 실험실 (덱 접두어 ms1611) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 압력과 면적·힘. 넓은 면 : 좁은 면 = 3 : 1, 눌린 깊이는 수업용 비례값이다. */
    ms1611press(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const D = (f, n) => (f ? 24 : 8) * n, FN = ['넓은 면', '좁은 면'];
      let f = 0, n = 1, d = 0, timer = null, rec = {};
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 270, rx: 14, fill: '#F6F8FB'}, g);
        const top = 200, cx = 280, w = f ? 50 : 150, h = f ? 150 / 2 : 50 / 2;
        /* 스펀지 */
        API.mk('path', {d: `M80 ${top} L${cx - w / 2} ${top} L${cx - w / 2 + 6} ${top + d} L${cx + w / 2 - 6} ${top + d} L${cx + w / 2} ${top} L480 ${top} L480 270 L80 270 Z`, fill: '#F7C948', stroke: '#C99A1E', 'stroke-width': 2}, g);
        for (let k = 0; k < n; k++) {
          const y = top + d - (k + 1) * (f ? 70 : 30);
          API.mk('rect', {x: cx - w / 2, y, width: w, height: f ? 70 : 30, rx: 3, fill: '#C0532B', stroke: '#7A3018', 'stroke-width': 2}, g);
        }
        API.mk('line', {x1: 500, y1: top, x2: 500, y2: top + d, stroke: '#1F6FD1', 'stroke-width': 4}, g);
        T(g, 30, 44, `${FN[f]} · 벽돌 ${n}개`, {size: 18, weight: 700});
        T(g, 530, 44, `눌린 깊이 ${(d / 8).toFixed(0)}칸`, {size: 18, anchor: 'end', weight: 700, fill: '#1F5FB4'});
        /* 표 */
        API.mk('rect', {x: 10, y: 292, width: 540, height: 138, rx: 12, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 280, 320, '스펀지가 눌린 깊이(칸)', {size: 17, anchor: 'middle', weight: 700});
        T(g, 230, 350, '벽돌 1개', {size: 16, anchor: 'middle', weight: 700}); T(g, 420, 350, '벽돌 2개', {size: 16, anchor: 'middle', weight: 700});
        [0, 1].forEach(a => { const yy = 384 + a * 32; T(g, 30, yy, FN[a], {size: 16}); [1, 2].forEach(b => { const v = rec[`${a}${b}`]; T(g, b === 1 ? 230 : 420, yy, v !== undefined ? `${v}` : '·', {size: 17, anchor: 'middle', weight: 700, fill: '#1F5FB4'}); }); });
      }
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      const set = () => { stop(); d = 0; const target = D(f, n); timer = setInterval(() => { d = Math.min(target, d + 2); draw(); if (d >= target) stop(); }, 20); say(`${FN[f]}이 아래로, 벽돌 ${n}개를 올렸다. 기록하기를 누르자.`); };
      O('f0').addEventListener('click', () => { f = 0; set(); });
      O('f1').addEventListener('click', () => { f = 1; set(); });
      O('n1').addEventListener('click', () => { n = 1; set(); });
      O('n2').addEventListener('click', () => { n = 2; set(); });
      O('rec').addEventListener('click', () => {
        stop(); d = D(f, n); rec[`${f}${n}`] = d / 8; draw();
        const k = Object.keys(rec).length;
        say(k >= 4 ? '같은 힘이면 면적이 좁을수록, 같은 면적이면 힘(벽돌 수)이 클수록 많이 눌린다 — 압력이 크다.' : `${FN[f]}·${n}개: ${d / 8}칸 기록. 조건을 바꿔 보자.`);
      });
      O('reset').addEventListener('click', () => { stop(); f = 0; n = 1; d = 0; rec = {}; draw(); say('면과 개수를 고르고 기록하자.'); });
      set();
      say('면과 개수를 고르고 기록하자.');
    },

    /* 그림 Ⅵ-1 확장: 압력을 크게/작게 하는 예 분류. */
    ms1611sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const KN = ['압력을 작게 (면적 넓힘)', '압력을 크게 (면적 좁힘)'], KC = ['#1F6FD1', '#C62828'], KF = ['#E8EEFB', '#FDECEA'];
      const Q = [
        ['눈 위에서 타는 스키', '스키', 0], ['얼음산을 오를 때 신발에 다는 아이젠', '아이젠', 1],
        ['종이에 구멍을 뚫는 송곳', '송곳', 1], ['눈에 빠지지 않게 신는 설피', '설피', 0],
        ['어깨가 덜 아픈 넓은 가방끈', '넓은 가방끈', 0], ['벽에 잘 박히는 못', '못', 1],
        ['천을 뚫고 지나가는 바늘', '바늘', 1], ['진흙에 빠지지 않는 굴착기의 무한궤도', '굴착기 무한궤도', 0],
        ['눈 위를 미끄러지는 스노보드', '스노보드', 0], ['게시판에 꽂는 압정', '압정', 1],
        ['모래 위를 잘 걷는 낙타의 넓은 발바닥', '낙타 발바닥', 0], ['채소를 잘 써는 날카로운 칼날', '칼날', 1]
      ];
      let i = 0, sc = 0, done = false, res = [];
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        if (i < Q.length) {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#FFF8EC', stroke: '#E0B070', 'stroke-width': 2}, g);
          T(g, 28, 42, `물건 ${i + 1} / ${Q.length}`, {size: 17, weight: 700, fill: '#8D5A3B'});
          T(g, 28, 78, Q[i][0], {size: 21, weight: 700});
          if (done) T(g, 28, 108, `→ ${KN[Q[i][2]]}`, {size: 18, weight: 700, fill: KC[Q[i][2]]});
        } else {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#E3F4EA', stroke: '#2E9E6A', 'stroke-width': 2}, g);
          T(g, 280, 62, `${sc} / ${Q.length}`, {size: 36, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 100, sc >= 10 ? '면적과 압력의 관계를 잘 적용했다.' : '힘을 받는 면적이 넓은지 좁은지 다시 보자.', {size: 18, anchor: 'middle'});
        }
        [0, 1].forEach(k => {
          const x = 10 + k * 275;
          API.mk('rect', {x, y: 134, width: 265, height: 296, rx: 12, fill: KF[k], stroke: KC[k], 'stroke-width': 2}, g);
          T(g, x + 132, 162, KN[k], {size: 17, anchor: 'middle', weight: 700, fill: KC[k]});
          let row = 0;
          res.forEach((r, q) => { if (Q[q][2] !== k) return; T(g, x + 18, 198 + row * 32, `${r ? '✓' : '✗'} ${Q[q][1]}`, {size: 17, fill: r ? '#1B5E20' : '#C62828'}); row++; });
        });
      }
      const pick = k => {
        if (i >= Q.length) return say('모두 분류했다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 물건으로 넘어가자.');
        done = true; const ok = k === Q[i][2]; res[i] = ok; if (ok) sc++; draw();
        say((ok ? '정답! ' : '아쉽다. ') + (Q[i][2] ? '힘을 받는 면적이 좁아 압력이 크다.' : '힘을 받는 면적이 넓어 압력이 작다.'));
      };
      O('k0').addEventListener('click', () => pick(0));
      O('k1').addEventListener('click', () => pick(1));
      O('nx').addEventListener('click', () => {
        if (i >= Q.length) return say('모두 분류했다.');
        if (!done) return say('먼저 크게인지 작게인지 고르자.');
        i++; done = false; draw(); say(i >= Q.length ? `끝! ${Q.length}개 중 ${sc}개를 맞혔다.` : `물건 ${i + 1}이다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('물건을 읽고 압력을 크게 하는지 작게 하는지 고르자.'); });
      draw(); say('물건을 읽고 압력을 크게 하는지 작게 하는지 고르자.');
    },

    /* 199쪽 해 보기. 공 사이 충돌은 무시한 단순 모형이다. */
    ms1611balls(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const X0 = 30, Y0 = 50, W = 320, H = 360, R = 9;
      let n = 10, sp = 2, run = false, timer = null, balls = [], hits = 0, rate = 0, frames = 0, flash = {}, best = {};
      let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const make = () => { seed = 7; balls = Array.from({length: n}, () => { const a = rnd() * Math.PI * 2; return {x: X0 + R + rnd() * (W - 2 * R), y: Y0 + R + rnd() * (H - 2 * R), vx: Math.cos(a), vy: Math.sin(a)}; }); hits = 0; frames = 0; rate = 0; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: X0, y: Y0, width: W, height: H, rx: 10, fill: '#FFFFFF', stroke: '#5B9BD5', 'stroke-width': 4}, g);
        ['l', 'r', 't', 'b'].forEach(s => { if (!flash[s]) return; const a = {l: [X0 - 3, Y0, 6, H], r: [X0 + W - 3, Y0, 6, H], t: [X0, Y0 - 3, W, 6], b: [X0, Y0 + H - 3, W, 6]}[s]; API.mk('rect', {x: a[0], y: a[1], width: a[2], height: a[3], fill: '#E35D5B'}, g); });
        balls.forEach(b => API.mk('circle', {cx: b.x, cy: b.y, r: R, fill: '#8D9AA8', stroke: '#3B4A5E', 'stroke-width': 1.5}, g));
        T(g, X0, 36, `쇠구슬 ${n}개 · ${sp > 2 ? '세게' : '살살'} 흔들기`, {size: 17, weight: 700});
        /* 막대 */
        const BX = 380;
        T(g, 460, 70, '1초 동안 벽 충돌', {size: 16, anchor: 'middle', weight: 700});
        API.mk('rect', {x: BX + 40, y: 90, width: 80, height: 300, rx: 8, fill: '#E6EBF1'}, g);
        const hh = Math.min(300, rate * 6);
        API.mk('rect', {x: BX + 40, y: 390 - hh, width: 80, height: hh, rx: 8, fill: '#E35D5B'}, g);
        T(g, 460, 416, `${rate}회`, {size: 18, anchor: 'middle', weight: 700, fill: '#C62828'});
      }
      const step = () => {
        flash = {};
        balls.forEach(b => {
          b.x += b.vx * sp * 3; b.y += b.vy * sp * 3;
          if (b.x < X0 + R) { b.x = X0 + R; b.vx *= -1; hits++; flash.l = 1; }
          if (b.x > X0 + W - R) { b.x = X0 + W - R; b.vx *= -1; hits++; flash.r = 1; }
          if (b.y < Y0 + R) { b.y = Y0 + R; b.vy *= -1; hits++; flash.t = 1; }
          if (b.y > Y0 + H - R) { b.y = Y0 + H - R; b.vy *= -1; hits++; flash.b = 1; }
        });
        frames++;
        if (frames % 33 === 0) { rate = hits; hits = 0; best[`${n}-${sp}`] = rate; report(); }
        draw();
      };
      const report = () => say(`1초 동안 벽에 ${rate}회 충돌했다. ` + (Object.keys(best).length >= 3 ? '쇠구슬이 많을수록, 세게 흔들수록 충돌이 많아 손에 느껴지는 힘이 크다.' : '개수나 세기를 바꿔 보자.'));
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } run = false; };
      const start = () => { stop(); make(); run = true; timer = setInterval(step, 30); say('흔드는 중… 쇠구슬이 벽에 부딪힐 때 힘을 가한다.'); };
      [5, 10, 20].forEach(c => O(`c${c}`).addEventListener('click', () => { n = c; run ? start() : (make(), draw(), say(`쇠구슬 ${c}개. 흔들기를 누르자.`)); }));
      O('s1').addEventListener('click', () => { sp = 2; if (run) start(); else { draw(); say('살살 흔든다.'); } });
      O('s2').addEventListener('click', () => { sp = 4; if (run) start(); else { draw(); say('세게 흔든다.'); } });
      O('go').addEventListener('click', () => { if (run) { stop(); say('멈췄다. 쇠구슬이 움직이지 않으면 벽에 힘을 가하지 않는다.'); } else start(); });
      make(); draw(); say('흔들기를 눌러 쇠구슬을 움직여 보자.');
    }
  };
})();

/* 6-1-2 기체의 압력과 부피 관계 — 실험실 (덱 접두어 ms1612) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 과1-탐12 가상 압력 센서. 20 mL에서 1기압으로 두고 P = 20 / V (온도 일정, 기체 새지 않음)인 이상적인 값이다. */
    ms1612syr(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const BX = 110, PX = 17, VMIN = 12, VMAX = 20;
      const P = v => 20 / v, fmt = v => P(v).toFixed(2);
      const DOTS = Array.from({length: 14}, (_, k) => [((k * 37) % 97) / 97 * .86 + .07, ((k * 53) % 89) / 89 * .7 + .15]);
      let V = 20, rec = {};
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      /* 그래프 좌표: 부피 11–21 mL, 압력 0.8–1.8기압 */
      const GX = v => 80 + (v - 11) * 44, GY = p => 400 - (p - .8) * 180;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 160, rx: 14, fill: '#F6F8FB'}, g);
        /* 센서 */
        API.mk('rect', {x: 20, y: 62, width: 70, height: 46, rx: 8, fill: '#2E9E6A'}, g);
        T(g, 55, 92, '센서', {size: 17, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        /* 주사기 몸통과 눈금 */
        API.mk('rect', {x: BX, y: 60, width: VMAX * PX + 10, height: 50, rx: 4, fill: '#FFFFFF', stroke: '#5B9BD5', 'stroke-width': 3}, g);
        API.mk('rect', {x: 90, y: 78, width: 20, height: 14, fill: '#5B9BD5'}, g);
        API.mk('rect', {x: BX, y: 63, width: V * PX, height: 44, fill: '#E3F1FB'}, g);
        for (let m = 0; m <= VMAX; m++) API.mk('line', {x1: BX + m * PX, y1: 110, x2: BX + m * PX, y2: m % 5 ? 117 : 124, stroke: '#3B4A5E', 'stroke-width': 1.5}, g);
        [0, 5, 10, 15, 20].forEach(m => T(g, BX + m * PX, 144, `${m}`, {size: 17, anchor: 'middle'}));
        T(g, BX + VMAX * PX + 14, 144, 'mL', {size: 17});
        DOTS.forEach(([a, b]) => API.mk('circle', {cx: BX + a * V * PX, cy: 63 + b * 44, r: 5, fill: '#1F6FD1'}, g));
        /* 피스톤 */
        const px = BX + V * PX;
        API.mk('rect', {x: px, y: 62, width: 10, height: 46, fill: '#8D9AA8'}, g);
        API.mk('rect', {x: px + 10, y: 79, width: 70, height: 12, fill: '#8D9AA8'}, g);
        API.mk('rect', {x: px + 78, y: 66, width: 10, height: 38, rx: 3, fill: '#8D9AA8'}, g);
        T(g, 24, 40, `부피 ${V} mL`, {size: 20, weight: 700, fill: '#1F5FB4'});
        T(g, 536, 40, `압력 ${fmt(V)} 기압`, {size: 20, anchor: 'end', weight: 700, fill: '#C62828'});
        /* 그래프 */
        API.mk('rect', {x: 10, y: 180, width: 540, height: 250, rx: 14, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        API.mk('line', {x1: 80, y1: 400, x2: 520, y2: 400, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        API.mk('line', {x1: 80, y1: 400, x2: 80, y2: 200, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        [12, 14, 16, 18, 20].forEach(v => T(g, GX(v), 422, `${v}`, {size: 17, anchor: 'middle'}));
        [1, 1.2, 1.4, 1.6].forEach(p => { T(g, 72, GY(p) + 6, p.toFixed(1), {size: 17, anchor: 'end'}); API.mk('line', {x1: 80, y1: GY(p), x2: 520, y2: GY(p), stroke: '#E6EBF1'}, g); });
        T(g, 530, 390, '부피(mL)', {size: 17, anchor: 'end', fill: '#5B6B7E'});
        T(g, 90, 210, '압력(기압)', {size: 17, fill: '#5B6B7E'});
        const ks = Object.keys(rec).map(Number).sort((a, b) => a - b);
        if (ks.length > 1) API.mk('polyline', {points: ks.map(v => `${GX(v)},${GY(P(v))}`).join(' '), fill: 'none', stroke: '#1F6FD1', 'stroke-width': 3}, g);
        ks.forEach(v => API.mk('circle', {cx: GX(v), cy: GY(P(v)), r: 6, fill: '#E35D5B'}, g));
      }
      const move = d => {
        const nv = V + d;
        if (nv < VMIN) return say(`${VMIN} mL까지만 줄인다. 그래프 모양을 살펴보자.`);
        if (nv > VMAX) return say('처음 부피 20 mL보다 더 당기지 않는다.');
        V = nv; draw(); say(`부피 ${V} mL → 압력 ${fmt(V)} 기압. 측정값 기록을 누르자.`);
      };
      O('dn').addEventListener('click', () => move(-1));
      O('up').addEventListener('click', () => move(1));
      O('rec').addEventListener('click', () => {
        rec[V] = 1; draw();
        const n = Object.keys(rec).length;
        say(n >= 9 ? '20 mL → 12 mL를 모두 기록했다. 부피가 줄어들수록 압력이 커진다. 압력 × 부피 = 20으로 일정 → 반비례!' : `${V} mL, ${fmt(V)} 기압 기록 (${n}/9). 피스톤을 1 mL 더 눌러 보자.`);
      });
      O('reset').addEventListener('click', () => { V = 20; rec = {}; draw(); say('20 mL에서 시작한다. 기록한 뒤 1 mL씩 눌러 보자.'); });
      draw(); say('20 mL에서 시작한다. 기록한 뒤 1 mL씩 눌러 보자.');
    },

    /* 그림 Ⅵ-4 입자 모형. 입자 수·빠르기는 일정하고, 피스톤 위 압력만 바꾼다. 충돌 횟수는 모의 실험 값이다. */
    ms1612piston(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const X0 = 40, W = 250, YB = 410, R = 6, N = 24, SP = 8, WIN = 66;
      let p = 1, H = 280, target = 280, run = false, timer = null, balls = [], hits = 0, frames = 0, rate = null, best = {};
      let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const make = () => { seed = 11; balls = Array.from({length: N}, () => { const a = rnd() * Math.PI * 2; return {x: X0 + R + rnd() * (W - 2 * R), y: YB - R - rnd() * (H - 2 * R), vx: Math.cos(a), vy: Math.sin(a)}; }); };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        const top = YB - H;
        API.mk('rect', {x: X0, y: top, width: W, height: H, fill: '#FFFFFF'}, g);
        API.mk('path', {d: `M${X0} 110 L${X0} ${YB} L${X0 + W} ${YB} L${X0 + W} 110`, fill: 'none', stroke: '#5B9BD5', 'stroke-width': 5}, g);
        /* 피스톤과 추 */
        API.mk('rect', {x: X0 + 3, y: top - 14, width: W - 6, height: 14, fill: '#8D9AA8'}, g);
        for (let k = 0; k < p; k++) API.mk('rect', {x: X0 + 70, y: top - 14 - (k + 1) * 16, width: W - 140, height: 14, rx: 3, fill: '#3B4A5E'}, g);
        balls.forEach(b => {
          API.mk('circle', {cx: b.x, cy: b.y, r: R, fill: '#1F6FD1'}, g);
          API.mk('line', {x1: b.x, y1: b.y, x2: b.x + b.vx * 14, y2: b.y + b.vy * 14, stroke: '#1F6FD1', 'stroke-width': 2}, g);
        });
        T(g, 30, 40, `피스톤 위 압력 ${p}기압 (추 ${p}개)`, {size: 18, weight: 700});
        /* 표 */
        const TX = 310;
        API.mk('rect', {x: TX, y: 60, width: 230, height: 250, rx: 12, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, TX + 18, 92, '압력', {size: 17, weight: 700}); T(g, TX + 90, 92, '부피', {size: 17, weight: 700}); T(g, TX + 160, 92, '충돌', {size: 17, weight: 700});
        [1, 2, 4].forEach((q, i) => {
          const y = 132 + i * 40, on = q === p;
          if (on) API.mk('rect', {x: TX + 6, y: y - 26, width: 218, height: 36, rx: 8, fill: '#FFF3D6'}, g);
          T(g, TX + 18, y, `${q}기압`, {size: 17});
          T(g, TX + 90, y, `${20 / q}칸`, {size: 17});
          T(g, TX + 160, y, best[q] !== undefined ? `${best[q]}회` : '·', {size: 17, weight: 700, fill: '#C62828'});
        });
        T(g, TX + 18, 270, '충돌: 2초 동안 피스톤에', {size: 16, fill: '#5B6B7E'});
        T(g, TX + 18, 292, '부딪힌 횟수', {size: 16, fill: '#5B6B7E'});
        T(g, TX + 115, 360, rate === null ? '충돌 횟수 측정 전' : `지금 ${rate}회 / 2초`, {size: 19, anchor: 'middle', weight: 700, fill: '#C62828'});
        T(g, TX + 115, 396, '입자 수·빠르기는 그대로', {size: 17, anchor: 'middle', fill: '#1F5FB4'});
      }
      const step = () => {
        if (H !== target) {
          H += Math.sign(target - H) * Math.min(4, Math.abs(target - H));
          balls.forEach(b => { if (b.y < YB - H + R) b.y = YB - H + R; });
        }
        const top = YB - H;
        balls.forEach(b => {
          b.x += b.vx * SP; b.y += b.vy * SP;
          if (b.x < X0 + R) { b.x = X0 + R; b.vx = Math.abs(b.vx); }
          if (b.x > X0 + W - R) { b.x = X0 + W - R; b.vx = -Math.abs(b.vx); }
          if (b.y > YB - R) { b.y = YB - R; b.vy = -Math.abs(b.vy); }
          if (b.y < top + R) { b.y = top + R; b.vy = Math.abs(b.vy); if (H === target) hits++; }
        });
        if (H === target) { frames++; if (frames >= WIN) { rate = hits; best[p] = rate; hits = 0; frames = 0; report(); } }
        draw();
      };
      const report = () => say(`${p}기압: 부피 ${20 / p}칸, 2초 동안 피스톤 충돌 ${rate}회. ` + (Object.keys(best).length >= 3 ? '압력이 커지면 부피가 줄고 입자 사이 거리가 가까워져 충돌이 많아진다.' : '다른 압력도 눌러 보자.'));
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } run = false; };
      const start = () => { stop(); run = true; hits = 0; frames = 0; timer = setInterval(step, 30); };
      const setP = q => {
        p = q; target = 280 / q; hits = 0; frames = 0; rate = null;
        if (!run) { H = target; balls.forEach(b => { if (b.y < YB - H + R) b.y = YB - H + R + rnd() * (H - 2 * R); }); draw(); say(`${q}기압. 움직이기를 눌러 충돌 횟수를 재자.`); }
        else say(`${q}기압으로 바꾸는 중… 피스톤이 멈추면 2초 동안 충돌을 센다.`);
      };
      [1, 2, 4].forEach(q => O(`p${q}`).addEventListener('click', () => setP(q)));
      O('go').addEventListener('click', () => { if (run) { stop(); say('멈췄다.'); } else { start(); say('입자가 움직이며 피스톤에 충돌한다… 2초 동안 센다.'); } });
      make(); draw(); say('움직이기를 누르고 압력을 1 → 2 → 4기압으로 바꿔 보자.');
    },

    /* 204–205쪽 생활 속 보일 법칙 분류. */
    ms1612life(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const KN = ['압력↓ → 부피 늘어남', '압력↑ → 부피 줄어듦'], KC = ['#1F6FD1', '#C62828'], KF = ['#E8EEFB', '#FDECEA'];
      const Q = [
        ['높은 산 위로 가져간 과자 봉지가 부푼다', '과자 봉지(산 위)', 0, '높은 곳은 대기압이 작다.'],
        ['공기 침대에 누우면 침대가 눌린다', '공기 침대', 1, '누우면 침대에 가해지는 압력이 커진다.'],
        ['착지할 때 운동화 공기 주머니가 눌린다', '공기 주머니 운동화', 1, '착지할 때 운동화에 작용하는 압력이 커진다.'],
        ['잠수부의 공기 방울이 위로 갈수록 커진다', '잠수부 공기 방울', 0, '위로 갈수록 수압이 작아진다.'],
        ['물건에 충격이 가해지면 뽁뽁이가 눌린다', '뽁뽁이', 1, '충격으로 뽁뽁이에 가해지는 압력이 커진다.'],
        ['비행기가 이륙하면 과자 봉지가 부푼다', '과자 봉지(비행기)', 0, '높이 올라가면 주위 기압이 작아진다.'],
        ['주사기 끝을 막고 피스톤을 누른다', '피스톤 누르기', 1, '피스톤이 기체에 가하는 압력이 커진다.'],
        ['깊은 바다의 민어가 올라오면 부레가 부푼다', '민어 부레', 0, '수면으로 올라오면 수압이 작아진다.'],
        ['물속 깊이 가져간 풍선이 작아진다', '물속 풍선', 1, '깊이 들어갈수록 수압이 커진다.'],
        ['산 위에서 닫은 페트병이 내려오면 찌그러진다', '페트병(산 아래)', 1, '산 아래는 대기압이 더 크다.'],
        ['하늘 높이 올라간 헬륨 풍선이 커진다', '헬륨 풍선', 0, '높이 올라갈수록 대기압이 작아진다.'],
        ['끝을 막은 주사기의 피스톤을 당긴다', '피스톤 당기기', 0, '피스톤을 당기면 기체가 받는 압력이 작아진다.']
      ];
      let i = 0, sc = 0, done = false, res = [];
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        if (i < Q.length) {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#FFF8EC', stroke: '#E0B070', 'stroke-width': 2}, g);
          T(g, 28, 42, `현상 ${i + 1} / ${Q.length}`, {size: 17, weight: 700, fill: '#8D5A3B'});
          T(g, 28, 78, Q[i][0], {size: 20, weight: 700});
          if (done) T(g, 28, 108, `→ ${KN[Q[i][2]]}`, {size: 18, weight: 700, fill: KC[Q[i][2]]});
        } else {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#E3F4EA', stroke: '#2E9E6A', 'stroke-width': 2}, g);
          T(g, 280, 62, `${sc} / ${Q.length}`, {size: 36, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 100, sc >= 10 ? '생활 속 보일 법칙을 잘 찾았다.' : '기체가 받는 압력이 커지는지 작아지는지 다시 보자.', {size: 18, anchor: 'middle'});
        }
        [0, 1].forEach(k => {
          const x = 10 + k * 275;
          API.mk('rect', {x, y: 134, width: 265, height: 296, rx: 12, fill: KF[k], stroke: KC[k], 'stroke-width': 2}, g);
          T(g, x + 132, 162, KN[k], {size: 17, anchor: 'middle', weight: 700, fill: KC[k]});
          let row = 0;
          res.forEach((r, q) => { if (Q[q][2] !== k) return; T(g, x + 18, 198 + row * 34, `${r ? '✓' : '✗'} ${Q[q][1]}`, {size: 17, fill: r ? '#1B5E20' : '#C62828'}); row++; });
        });
      }
      const pick = k => {
        if (i >= Q.length) return say('모두 분류했다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 현상으로 넘어가자.');
        done = true; const ok = k === Q[i][2]; res[i] = ok; if (ok) sc++; draw();
        say((ok ? '정답! ' : '아쉽다. ') + Q[i][3] + (Q[i][2] ? ' 그래서 기체의 부피가 줄어든다.' : ' 그래서 기체의 부피가 늘어난다.'));
      };
      O('k0').addEventListener('click', () => pick(0));
      O('k1').addEventListener('click', () => pick(1));
      O('nx').addEventListener('click', () => {
        if (i >= Q.length) return say('모두 분류했다.');
        if (!done) return say('먼저 부피가 늘어나는지 줄어드는지 고르자.');
        i++; done = false; draw(); say(i >= Q.length ? `끝! ${Q.length}개 중 ${sc}개를 맞혔다.` : `현상 ${i + 1}이다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('현상을 읽고 기체의 부피가 어떻게 되는지 고르자.'); });
      draw(); say('현상을 읽고 기체의 부피가 어떻게 되는지 고르자.');
    }
  };
})();

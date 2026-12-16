/* 6-2-1 기체의 온도와 부피 관계 — 실험실 (덱 접두어 ms1621) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  let seedV = 5; const rnd = () => (seedV = (seedV * 9301 + 49297) % 233280) / 233280;

  window.DECK_LABS = {
    /* 탐구 1. 실온 20 ℃에서 30 mL로 두고 V ∝ 절대 온도로 계산한 수업용 값(뜨거운 물 80 ℃ ≈ 36 mL, 얼음물 0 ℃ ≈ 28 mL). */
    ms1621syr(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const ST = {hot: ['뜨거운 물', 80, '#F9C4B4'], room: ['실온의 물', 20, '#E6EBF1'], ice: ['얼음물', 0, '#CFE6F7']};
      const Vof = t => 30 * (t + 273) / 293, Y0 = 390, PX = 6, SX = 225, SW = 50;
      let st = 'room', V = 30, timer = null, anim = null, seen = {};
      const pts = Array.from({length: 12}, () => ({a: rnd(), b: rnd(), va: rnd() * 2 - 1, vb: rnd() * 2 - 1}));
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        /* 비커 */
        API.mk('rect', {x: 122, y: 150, width: 236, height: 268, fill: ST[st][2]}, g);
        API.mk('path', {d: 'M120 110 L120 420 L360 420 L360 110', fill: 'none', stroke: '#5B6B7E', 'stroke-width': 4}, g);
        if (st === 'ice') [[150, 190], [300, 250], [170, 330], [310, 370]].forEach(([x, y]) => API.mk('rect', {x, y, width: 26, height: 26, rx: 4, fill: '#FFFFFF', stroke: '#9CCBF0'}, g));
        /* 주사기 */
        const top = Y0 - V * PX;
        API.mk('rect', {x: SX, y: 80, width: SW, height: Y0 - 80, rx: 4, fill: '#FFFFFF', 'fill-opacity': .75, stroke: '#5B9BD5', 'stroke-width': 3}, g);
        API.mk('rect', {x: SX + 2, y: top, width: SW - 4, height: Y0 - top, fill: '#E3F1FB'}, g);
        API.mk('rect', {x: SX + 12, y: Y0, width: SW - 24, height: 20, fill: '#3B4A5E'}, g);
        for (let m = 20; m <= 40; m += 2) { const y = Y0 - m * PX; API.mk('line', {x1: SX + SW, y1: y, x2: SX + SW + (m % 10 ? 7 : 14), y2: y, stroke: '#3B4A5E', 'stroke-width': 1.5}, g); if (m % 10 === 0) T(g, SX + SW + 18, y + 6, `${m}`, {size: 17}); }
        pts.forEach(p => API.mk('circle', {cx: SX + 8 + p.a * (SW - 16), cy: top + 8 + p.b * (Y0 - top - 16), r: 4, fill: '#1F6FD1'}, g));
        API.mk('rect', {x: SX + 2, y: top - 12, width: SW - 4, height: 12, fill: '#8D9AA8'}, g);
        API.mk('rect', {x: SX + 19, y: 40, width: 12, height: top - 52, fill: '#8D9AA8'}, g);
        API.mk('rect', {x: SX - 10, y: 30, width: SW + 20, height: 12, rx: 4, fill: '#8D9AA8'}, g);
        /* 정보 */
        T(g, 30, 40, ST[st][0], {size: 20, weight: 700, fill: st === 'hot' ? '#C62828' : st === 'ice' ? '#1F5FB4' : '#3B4A5E'});
        API.mk('rect', {x: 396, y: 60, width: 144, height: 250, rx: 12, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 468, 92, '관찰 기록', {size: 17, anchor: 'middle', weight: 700});
        ['hot', 'room', 'ice'].forEach((k, i) => {
          const y = 140 + i * 56;
          T(g, 410, y, ST[k][0], {size: 16, weight: 700});
          T(g, 410, y + 24, seen[k] ? `${ST[k][1]} ℃ · 약 ${Vof(ST[k][1]).toFixed(0)} mL` : '·', {size: 16, fill: '#1F5FB4'});
        });
        T(g, 468, 360, `온도 ${ST[st][1]} ℃`, {size: 19, anchor: 'middle', weight: 700, fill: '#C62828'});
        T(g, 468, 392, `부피 ${V.toFixed(1)} mL`, {size: 19, anchor: 'middle', weight: 700, fill: '#1F5FB4'});
      }
      const tick = () => {
        const sp = .004 * Math.sqrt((ST[st][1] + 273) / 273) * 3;
        pts.forEach(p => { p.a += p.va * sp; p.b += p.vb * sp; if (p.a < 0 || p.a > 1) { p.va *= -1; p.a = Math.min(1, Math.max(0, p.a)); } if (p.b < 0 || p.b > 1) { p.vb *= -1; p.b = Math.min(1, Math.max(0, p.b)); } });
        draw();
      };
      const go = k => {
        st = k; const tv = Vof(ST[k][1]);
        if (anim) clearInterval(anim);
        anim = setInterval(() => { const d = tv - V; if (Math.abs(d) < .05) { V = tv; clearInterval(anim); anim = null; seen[k] = 1; draw(); report(); return; } V += d * .12; }, 30);
        say(`${ST[k][0]}에 넣었다… 피스톤을 지켜보자.`);
      };
      const report = () => {
        const msg = {hot: '피스톤이 위로 올라갔다 — 기체의 부피가 늘어났다.', ice: '피스톤이 아래로 내려갔다 — 기체의 부피가 줄어들었다.', room: '실온에서는 처음 부피(30 mL)로 돌아온다.'}[st];
        say(msg + (seen.hot && seen.ice ? ' 온도가 높을수록 기체의 부피가 크다.' : ''));
      };
      ['hot', 'room', 'ice'].forEach(k => O(k).addEventListener('click', () => go(k)));
      timer = setInterval(tick, 40);
      draw(); say('실온(20 ℃)에서 30 mL. 뜨거운 물과 얼음물에 넣어 보자.');
    },

    /* 탐구 2 자료(211쪽 표)로 그래프 그리기. 선은 최소 제곱 직선이고 0 ℃ 쪽은 점선으로 늘였다. */
    ms1621graph(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const D = [[20, 27.2], [30, 28.1], [40, 29.1], [50, 30.0], [60, 30.9], [70, 31.8], [80, 32.8]];
      const n = D.length, mx = D.reduce((s, d) => s + d[0], 0) / n, my = D.reduce((s, d) => s + d[1], 0) / n;
      const m = D.reduce((s, d) => s + (d[0] - mx) * (d[1] - my), 0) / D.reduce((s, d) => s + (d[0] - mx) ** 2, 0), c = my - m * mx;
      const GX = t => 80 + t * 5, GY = v => 380 - (v - 25) * 36;
      let k = 0, line = false;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        for (let t = 0; t <= 90; t += 10) { API.mk('line', {x1: GX(t), y1: 56, x2: GX(t), y2: 380, stroke: '#EEF1F5'}, g); if (t % 20 === 0) T(g, GX(t), 404, `${t}`, {size: 17, anchor: 'middle'}); }
        for (let v = 25; v <= 33; v++) { API.mk('line', {x1: 80, y1: GY(v), x2: 530, y2: GY(v), stroke: '#EEF1F5'}, g); if (v % 2 === 1) T(g, 72, GY(v) + 6, `${v}`, {size: 17, anchor: 'end'}); }
        API.mk('line', {x1: 80, y1: 380, x2: 530, y2: 380, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        API.mk('line', {x1: 80, y1: 380, x2: 80, y2: 50, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        T(g, 530, 426, '물의 온도(℃)', {size: 17, anchor: 'end', fill: '#5B6B7E'});
        T(g, 90, 40, '기체의 부피(mL)', {size: 17, fill: '#5B6B7E'});
        if (line) {
          API.mk('line', {x1: GX(0), y1: GY(c), x2: GX(20), y2: GY(c + m * 20), stroke: '#E35D5B', 'stroke-width': 3, 'stroke-dasharray': '6 6'}, g);
          API.mk('line', {x1: GX(20), y1: GY(c + m * 20), x2: GX(85), y2: GY(c + m * 85), stroke: '#E35D5B', 'stroke-width': 3}, g);
        }
        D.slice(0, k).forEach(([t, v]) => { API.mk('circle', {cx: GX(t), cy: GY(v), r: 7, fill: '#1F6FD1'}, g); });
        if (k > 0 && k <= n) { const [t, v] = D[k - 1]; T(g, GX(t) - 10, GY(v) - 14, `(${t}, ${v})`, {size: 17, anchor: 'end', weight: 700, fill: '#1F5FB4'}); }
      }
      O('pt').addEventListener('click', () => { if (k >= n) return say('7개 점을 모두 찍었다. 선 긋기를 눌러 보자.'); k++; draw(); say(`${D[k - 1][0]} ℃ → ${D[k - 1][1]} mL 점을 찍었다. (${k}/7)`); });
      O('all').addEventListener('click', () => { k = n; draw(); say('7개 점을 모두 찍었다. 점들이 거의 한 줄로 늘어서 있다. 선 긋기를 눌러 보자.'); });
      O('line').addEventListener('click', () => {
        if (k < n) return say('먼저 점을 모두 찍자.');
        line = true; draw(); say(`점들을 잇는 직선이 그려졌다. 온도가 10 ℃ 높아질 때마다 부피가 약 ${(m * 10).toFixed(1)} mL씩 늘어난다 → 일정한 비율로 증가!`);
      });
      O('reset').addEventListener('click', () => { k = 0; line = false; draw(); say('다음 점 찍기를 눌러 표의 값을 하나씩 찍어 보자.'); });
      draw(); say('다음 점 찍기를 눌러 표의 값을 하나씩 찍어 보자.');
    },

    /* 212쪽 해 보기 가상 실험. 압력 일정, 부피 ∝ 절대 온도, 빠르기 ∝ √절대 온도인 단순 모형. */
    ms1621sim(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const X0 = 40, W = 250, YB = 360, R = 6, N = 22, TS = [0, 50, 100];
      const Hof = t => 200 * (t + 273) / 273, SPof = t => 4 * Math.sqrt((t + 273) / 273);
      let ti = 0, H = Hof(0), run = false, timer = null, flash = 0, seen = {};
      let seed = 3; const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      const balls = Array.from({length: N}, () => { const a = r() * Math.PI * 2; return {x: X0 + R + r() * (W - 2 * R), y: YB - R - r() * (H - 2 * R), vx: Math.cos(a), vy: Math.sin(a)}; });
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        const t = TS[ti], top = YB - H;
        API.mk('rect', {x: X0, y: top, width: W, height: H, fill: ['#EEF5FC', '#FFF5EC', '#FDECEA'][ti]}, g);
        API.mk('path', {d: `M${X0} 60 L${X0} ${YB} L${X0 + W} ${YB} L${X0 + W} 60`, fill: 'none', stroke: '#5B9BD5', 'stroke-width': 5}, g);
        API.mk('rect', {x: X0 + 3, y: top - 14, width: W - 6, height: 14, fill: flash > 0 ? '#E35D5B' : '#8D9AA8'}, g);
        API.mk('rect', {x: X0 + 95, y: top - 30, width: 60, height: 16, rx: 3, fill: '#3B4A5E'}, g);
        const sp = SPof(t);
        balls.forEach(b => {
          API.mk('circle', {cx: b.x, cy: b.y, r: R, fill: '#1F6FD1'}, g);
          API.mk('line', {x1: b.x, y1: b.y, x2: b.x + b.vx * sp * 3, y2: b.y + b.vy * sp * 3, stroke: '#1F6FD1', 'stroke-width': 2}, g);
        });
        /* 가열 장치 */
        API.mk('rect', {x: X0 + 40, y: YB + 30, width: W - 80, height: 30, rx: 6, fill: '#3B4A5E'}, g);
        for (let k = 0; k < 5; k++) { const fx = X0 + 70 + k * 28, fh = [0, 10, 18][ti]; if (fh) API.mk('path', {d: `M${fx - 7} ${YB + 28} q7 ${-fh * 2} 14 0 Z`, fill: '#F7A23B'}, g); }
        T(g, 30, 40, `온도 ${t} ℃ · 피스톤 위 압력 일정`, {size: 18, weight: 700});
        /* 표 */
        const TX = 310;
        API.mk('rect', {x: TX, y: 60, width: 230, height: 200, rx: 12, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, TX + 18, 92, '온도', {size: 17, weight: 700}); T(g, TX + 92, 92, '부피', {size: 17, weight: 700}); T(g, TX + 160, 92, '빠르기', {size: 17, weight: 700});
        TS.forEach((q, i) => {
          const y = 132 + i * 40;
          if (i === ti) API.mk('rect', {x: TX + 6, y: y - 26, width: 218, height: 36, rx: 8, fill: '#FFF3D6'}, g);
          T(g, TX + 18, y, `${q} ℃`, {size: 17});
          T(g, TX + 92, y, seen[i] ? `${(Hof(q) / 20).toFixed(1)}칸` : '·', {size: 17});
          T(g, TX + 160, y, seen[i] ? `${(SPof(q) / 4).toFixed(2)}배` : '·', {size: 17});
        });
        T(g, TX + 115, 300, '입자 수는 그대로', {size: 17, anchor: 'middle', fill: '#1F5FB4'});
        T(g, TX + 115, 330, '화살표 = 입자의 빠르기', {size: 17, anchor: 'middle', fill: '#5B6B7E'});
        T(g, TX + 115, 360, '피스톤이 빨개지면 충돌', {size: 17, anchor: 'middle', fill: '#C62828'});
      }
      const step = () => {
        const t = TS[ti], tgt = Hof(t), sp = SPof(t);
        if (Math.abs(H - tgt) > .5) H += (tgt - H) * .06; else { H = tgt; seen[ti] = 1; }
        const top = YB - H; if (flash > 0) flash--;
        balls.forEach(b => {
          b.x += b.vx * sp; b.y += b.vy * sp;
          if (b.x < X0 + R) { b.x = X0 + R; b.vx = Math.abs(b.vx); }
          if (b.x > X0 + W - R) { b.x = X0 + W - R; b.vx = -Math.abs(b.vx); }
          if (b.y > YB - R) { b.y = YB - R; b.vy = -Math.abs(b.vy); }
          if (b.y < top + R) { b.y = top + R; b.vy = Math.abs(b.vy); flash = 2; }
        });
        draw();
      };
      const report = () => { const t = TS[ti]; say(`${t} ℃: 입자의 빠르기 ${(SPof(t) / 4).toFixed(2)}배, 부피 ${(Hof(t) / 20).toFixed(1)}칸. ` + (Object.keys(seen).length >= 3 ? '온도가 높을수록 입자가 빨라져 벽에 세게 충돌하므로 부피가 늘어난다.' : '다른 온도도 눌러 보자.')); };
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } run = false; };
      const start = () => { stop(); run = true; timer = setInterval(step, 30); };
      TS.forEach((q, i) => O(`t${i}`).addEventListener('click', () => {
        ti = i; seen[i] = 1;
        if (!run) { H = Hof(q); seen[i] = 1; balls.forEach(b => { if (b.y < YB - H + R) b.y = YB - H + R + r() * (H - 2 * R); }); draw(); report(); }
        else { say(`${q} ℃로 바꾸는 중… 피스톤을 지켜보자.`); setTimeout(() => { if (ti === i) report(); }, 1600); }
      }));
      O('go').addEventListener('click', () => { if (run) { stop(); say('멈췄다.'); } else { start(); say('입자가 움직인다. 온도를 바꿔 보자.'); } });
      seen[0] = 1; draw(); say('움직이기를 누르고 온도를 0 → 50 → 100 ℃로 바꿔 보자.');
    },

    /* 마무리 2번 확장: 보일 법칙과 샤를 법칙 현상 분류. */
    ms1621sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const KN = ['보일 법칙 (압력 변화)', '샤를 법칙 (온도 변화)'], KC = ['#1F6FD1', '#C62828'], KF = ['#E8EEFB', '#FDECEA'];
      const Q = [
        ['여름철에는 자전거 타이어가 팽팽해진다', '여름철 타이어', 1],
        ['고무공 위에 앉으면 고무공이 찌그러진다', '고무공', 0],
        ['열기구 풍선 속 기체를 가열하면 부푼다', '열기구', 1],
        ['잠수부의 공기 방울이 위로 갈수록 커진다', '잠수부 공기 방울', 0],
        ['높은 산 위로 가져간 과자 봉지가 부푼다', '산 위 과자 봉지', 0],
        ['겨울날 바깥에 둔 축구공이 찌그러진다', '겨울 축구공', 1],
        ['찌그러진 탁구공을 뜨거운 물에 넣으면 펴진다', '탁구공 펴기', 1],
        ['공기 침대에 누우면 침대가 눌린다', '공기 침대', 0],
        ['스포이트를 손으로 감싸 쥐면 잉크가 올라간다', '스포이트 잉크', 1],
        ['깊은 바다의 민어가 올라오면 부레가 부푼다', '민어 부레', 0],
        ['빈 페트병을 닫아 냉장고에 두면 찌그러진다', '냉장고 페트병', 1],
        ['주사기 끝을 막고 피스톤을 누르면 부피가 준다', '피스톤 누르기', 0]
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
          T(g, 280, 100, sc >= 10 ? '두 법칙을 잘 구별했다.' : '압력이 변했는지, 온도가 변했는지 다시 보자.', {size: 18, anchor: 'middle'});
        }
        [0, 1].forEach(k => {
          const x = 10 + k * 275;
          API.mk('rect', {x, y: 134, width: 265, height: 296, rx: 12, fill: KF[k], stroke: KC[k], 'stroke-width': 2}, g);
          T(g, x + 132, 162, KN[k], {size: 17, anchor: 'middle', weight: 700, fill: KC[k]});
          let row = 0;
          res.forEach((rr, q) => { if (Q[q][2] !== k) return; T(g, x + 18, 198 + row * 34, `${rr ? '✓' : '✗'} ${Q[q][1]}`, {size: 17, fill: rr ? '#1B5E20' : '#C62828'}); row++; });
        });
      }
      const pick = k => {
        if (i >= Q.length) return say('모두 분류했다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 현상으로 넘어가자.');
        done = true; const ok = k === Q[i][2]; res[i] = ok; if (ok) sc++; draw();
        say((ok ? '정답! ' : '아쉽다. ') + (Q[i][2] ? '기체의 온도가 변해 부피가 달라졌다.' : '기체가 받는 압력이 변해 부피가 달라졌다.'));
      };
      O('k0').addEventListener('click', () => pick(0));
      O('k1').addEventListener('click', () => pick(1));
      O('nx').addEventListener('click', () => {
        if (i >= Q.length) return say('모두 분류했다.');
        if (!done) return say('먼저 보일 법칙인지 샤를 법칙인지 고르자.');
        i++; done = false; draw(); say(i >= Q.length ? `끝! ${Q.length}개 중 ${sc}개를 맞혔다.` : `현상 ${i + 1}이다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('현상을 읽고 보일 법칙인지 샤를 법칙인지 고르자.'); });
      draw(); say('현상을 읽고 보일 법칙인지 샤를 법칙인지 고르자.');
    }
  };
})();

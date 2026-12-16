/* 3-2-2 열팽창 — 실험실 (덱 접두어 ms1322) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 해 보기(101쪽) 가상 실험. 알루미늄이 종이보다 많이 늘어나 종이 쪽으로 휜다는 결과만 보여 주며, 휘는 정도는 수업용으로 정했다. */
    ms1322tape(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      let fold = -1, h = 0, timer = null;
      const K0 = 0.009, L = 230, g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      /* 곡률 κ>0이면 오른쪽(안쪽)으로 휜다. fold 0: 종이가 안쪽, fold 1: 알루미늄박이 안쪽 */
      const kappa = () => fold === 0 ? K0 + 0.008 * h : K0 - 0.0085 * h;
      function strip(){
        const k = kappa(), x0 = 220, y0 = 70, n = 40;
        /* 수치 적분으로 중심선 좌표 */
        const P = []; let x = x0, y = y0;
        for (let i = 0; i <= n; i++) { const a = Math.PI / 2 - k * (L * i / n); if (i) { x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; } P.push([x, y, a]); }
        const off = d => P.map(([px, py, a], i) => `${i ? 'L' : 'M'}${(px + Math.sin(a) * d).toFixed(1)} ${(py - Math.cos(a) * d).toFixed(1)}`).join(' ');
        const inner = 5, outer = -5;
        const paperD = fold === 0 ? inner : outer, alD = fold === 0 ? outer : inner;
        API.mk('path', {d: off(alD), stroke: '#9AA6B2', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round'}, g);
        API.mk('path', {d: off(paperD), stroke: '#F2D16B', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round'}, g);
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#F6F8FB'}, g);
        API.mk('path', {d: 'M60 60 L420 60', stroke: '#3B4A5E', 'stroke-width': 4}, g);
        API.mk('circle', {cx: 220, cy: 62, r: 6, fill: '#3B4A5E'}, g);
        API.mk('rect', {x: 140, y: 380, width: 200, height: 40, rx: 8, fill: '#5B6B7F'}, g);
        if (h > 0) API.mk('path', {d: 'M200 378 Q240 330 280 378 Z', fill: '#F2A93B', opacity: Math.min(1, h + 0.3)}, g);
        if (fold < 0) { T(g, 280, 220, '접는 방향을 먼저 고르자', {size: 20, anchor: 'middle', fill: '#5B6B7F'}); }
        else {
          strip();
          T(g, 540, 110, fold === 0 ? '종이가 안쪽' : '알루미늄박이 안쪽', {size: 17, anchor: 'end', weight: 700});
          T(g, 540, 138, `휘어진 정도 ${Math.round(kappa() * 1000)}`, {size: 17, anchor: 'end', fill: '#5B6B7F'});
          T(g, 540, 166, `가열 ${Math.round(h * 100)}%`, {size: 17, anchor: 'end', fill: '#C62828'});
        }
        API.mk('rect', {x: 360, y: 330, width: 20, height: 12, fill: '#9AA6B2'}, g); T(g, 386, 342, '알루미늄박', {size: 16});
        API.mk('rect', {x: 360, y: 354, width: 20, height: 12, fill: '#F2D16B'}, g); T(g, 386, 366, '종이', {size: 16});
        O('f0').classList.toggle('on', fold === 0); O('f1').classList.toggle('on', fold === 1);
      }
      const stop = () => { clearInterval(timer); timer = null; };
      const pick = f => { if (timer) return say('가열 중이다.'); fold = f; h = 0; draw(); say(f === 0 ? '종이 쪽으로 접었다(종이가 안쪽). 가열하면 어떻게 될까?' : '알루미늄박 쪽으로 접었다(알루미늄박이 안쪽). 가열하면 어떻게 될까?'); };
      O('f0').addEventListener('click', () => pick(0));
      O('f1').addEventListener('click', () => pick(1));
      O('heat').addEventListener('click', () => {
        if (fold < 0) return say('먼저 접는 방향을 고르자.');
        if (timer) return;
        if (h >= 1) return say('이미 가열했다. 처음으로를 누르거나 다른 접는 방향을 고르자.');
        say('가열하는 중…');
        timer = setInterval(() => { h = Math.min(1, h + 0.05); draw(); if (h >= 1) { stop(); say(fold === 0 ? '종이 쪽으로 더 휘어져 오므라들었다! 알루미늄박이 종이보다 더 많이 늘어났기 때문이다.' : '종이 쪽으로 휘어져 펴졌다! 알루미늄박이 종이보다 더 많이 늘어났기 때문이다.'); } }, 60);
      });
      O('reset').addEventListener('click', () => { stop(); fold = -1; h = 0; draw(); say('접는 방향을 고르고 가열하자.'); });
      draw(); say('접는 방향을 고르고 가열하자.');
    },

    /* 바이메탈 온도 조절(102쪽) 모형. 온도 상승·하강 속도, 접점이 떨어지는 온도(약 150 ℃)는 수업용으로 정했다. */
    ms1322bi(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      let ori = -1, Tm = 20, on = false, closed = true, hist = [], timer = null, cuts = 0, tick = 0;
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      const bend = () => (ori === 0 ? -1 : 1) * (Tm - 20) * 0.32; /* 음수: 위로 휨 */
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#F6F8FB'}, g);
        /* 바이메탈 */
        API.mk('rect', {x: 20, y: 70, width: 30, height: 70, fill: '#5B6B7F'}, g);
        const d = ori < 0 ? 0 : bend(), ex = 300, ey = 110 + Math.max(-60, Math.min(14, d));
        const top = ori === 1 ? '#C77B48' : '#8A949E', bot = ori === 1 ? '#8A949E' : '#C77B48';
        API.mk('path', {d: `M50 100 Q180 100 ${ex} ${ey - 7}`, stroke: top, 'stroke-width': 12, fill: 'none'}, g);
        API.mk('path', {d: `M50 112 Q180 112 ${ex} ${ey + 5}`, stroke: bot, 'stroke-width': 12, fill: 'none'}, g);
        API.mk('rect', {x: 286, y: 126, width: 28, height: 12, fill: '#E0A100'}, g);
        T(g, 300, 160, '접점', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        T(g, 20, 40, closed ? '회로 연결: 전류가 흐른다' : '회로 끊김: 전류가 흐르지 않는다', {size: 18, weight: 700, fill: closed && on ? '#2E7D32' : '#C62828'});
        /* 다리미 바닥 */
        API.mk('path', {d: 'M360 140 L540 140 L520 100 L400 70 L360 100 Z', fill: on && closed ? '#F7B9A8' : '#C8D0D8', stroke: '#3B4A5E', 'stroke-width': 3}, g);
        T(g, 450, 128, `${Math.round(Tm)} ℃`, {size: 22, anchor: 'middle', weight: 700});
        /* 그래프 */
        API.mk('path', {d: 'M60 410 L540 410 M60 410 L60 200', stroke: '#3B4A5E', 'stroke-width': 2}, g);
        [0, 100, 200].forEach(v => T(g, 54, 410 - v * 0.95 + 6, `${v}`, {size: 16, anchor: 'end', fill: '#5B6B7F'}));
        T(g, 66, 206, '온도(℃)', {size: 16, fill: '#5B6B7F'});
        T(g, 540, 432, '시간', {size: 16, anchor: 'end', fill: '#5B6B7F'});
        if (hist.length > 1) API.mk('path', {d: hist.map((v, i) => `${i ? 'L' : 'M'}${60 + i * 2.4} ${(410 - v * 0.95).toFixed(1)}`).join(' '), stroke: '#D9534F', 'stroke-width': 3, fill: 'none'}, g);
        O('o0').classList.toggle('on', ori === 0); O('o1').classList.toggle('on', ori === 1);
        O('on').classList.toggle('on', on);
      }
      const stop = () => { clearInterval(timer); timer = null; };
      const pick = o => { if (timer) return say('작동 중이다. 처음으로를 누르자.'); ori = o; Tm = 20; hist = []; closed = true; on = false; cuts = 0; draw(); say(o === 0 ? '열팽창이 큰 금속을 아래에 붙였다. 전원을 켜 보자.' : '열팽창이 큰 금속을 위에 붙였다. 전원을 켜 보자.'); };
      O('o0').addEventListener('click', () => pick(0));
      O('o1').addEventListener('click', () => pick(1));
      O('on').addEventListener('click', () => {
        if (ori < 0) return say('먼저 바이메탈을 붙이는 방향을 고르자.');
        if (timer) return;
        on = true; tick = 0; hist = [Tm]; say('전원을 켰다. 다리미가 데워지는 중…');
        timer = setInterval(() => {
          tick++;
          Tm += closed ? 3 : -1.5;
          if (ori === 0) { const wasClosed = closed; if (closed && Tm >= 150) closed = false; else if (!closed && Tm <= 135) closed = true; if (wasClosed && !closed) cuts++; }
          hist.push(Tm); draw();
          if (ori === 1 && Tm >= 210) { stop(); say('바이메탈이 아래로 휘어 접점을 계속 누른다. 전류가 끊기지 않아 다리미가 과열됐다! 열팽창이 큰 금속을 아래에 붙여야 한다.'); }
          else if (tick >= 190) { stop(); say(`바이메탈이 위로 휘면 접점이 떨어지고, 식으면 다시 붙는다. ${cuts}번 끊기며 온도가 약 135–150 ℃로 유지됐다.`); }
        }, 30);
      });
      O('reset').addEventListener('click', () => { stop(); ori = -1; Tm = 20; hist = []; closed = true; on = false; cuts = 0; draw(); say('바이메탈을 붙이는 방향을 고르고 전원을 켜자.'); });
      draw(); say('바이메탈을 붙이는 방향을 고르고 전원을 켜자.');
    }
  };
})();

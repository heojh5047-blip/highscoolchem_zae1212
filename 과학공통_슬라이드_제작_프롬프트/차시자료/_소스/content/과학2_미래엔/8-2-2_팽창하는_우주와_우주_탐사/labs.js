/* 8-2-2 팽창하는 우주와 우주 탐사 — 실험실 (덱 접두어 ms2822) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const BG = '#101B33', INK2 = '#5B6B7F';
  function gal(API, par, x, y, s, col){
    API.mk('ellipse', {cx: x, cy: y, rx: 22 * s, ry: 9 * s, fill: col, opacity: 0.35, transform: `rotate(-20 ${x} ${y})`}, par);
    API.mk('ellipse', {cx: x, cy: y, rx: 11 * s, ry: 4.5 * s, fill: col, opacity: 0.75, transform: `rotate(-20 ${x} ${y})`}, par);
    API.mk('circle', {cx: x, cy: y, r: 3 * s, fill: '#FFF6D8'}, par);
  }

  window.DECK_LABS = {
    /* 풍선 모형 */
    ms2822balloon(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const CX = 190, CY = 215, R0 = 100, PX = 20; /* 20 px = 1 cm */
      const P0 = {'ㄱ': [-52, -24], 'ㄴ': [8, -24], 'ㄷ': [45, 48]};
      const PAIRS = [['ㄱ', 'ㄴ'], ['ㄱ', 'ㄷ'], ['ㄴ', 'ㄷ']];
      let k = 1, busy = false, rec = {3: null, 4: null}, showM = false;
      const say = m => { O('msg').textContent = m; };
      const pos = n => [CX + P0[n][0] * k, CY + P0[n][1] * k];
      const cm = (a, b) => { const [x1, y1] = pos(a), [x2, y2] = pos(b); return Math.round(Math.hypot(x2 - x1, y2 - y1) / PX * 2) / 2; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const R = R0 * k;
        API.mk('circle', {cx: CX, cy: CY, r: R, fill: '#FFB3C1', stroke: '#E0627A', 'stroke-width': 2}, g);
        API.mk('path', {d: `M ${CX - 8} ${CY + R} L ${CX + 8} ${CY + R} L ${CX} ${CY + R + 12} Z`, fill: '#E0627A'}, g);
        if (showM) PAIRS.forEach(([a, b]) => { const [x1, y1] = pos(a), [x2, y2] = pos(b); API.mk('line', {x1, y1, x2, y2, stroke: '#2F6FD0', 'stroke-width': 2, 'stroke-dasharray': '6 4'}, g); const gx = (pos('ㄱ')[0] + pos('ㄴ')[0] + pos('ㄷ')[0]) / 3, gy = (pos('ㄱ')[1] + pos('ㄴ')[1] + pos('ㄷ')[1]) / 3, mx = (x1 + x2) / 2, my = (y1 + y2) / 2; let nx = -(y2 - y1), ny = x2 - x1; const L = Math.hypot(nx, ny); nx /= L; ny /= L; if (nx * (mx - gx) + ny * (my - gy) < 0) { nx = -nx; ny = -ny; } T(g, mx + nx * 22, my + ny * 22 + 6, `${cm(a, b)} cm`, {size: 16, anchor: 'middle', fill: '#2F6FD0', weight: 700}); });
        Object.keys(P0).forEach(n => { const [x, y] = pos(n); API.mk('rect', {x: x - 13, y: y - 13, width: 26, height: 26, rx: 4, fill: '#FFF3C4', stroke: '#C99400'}, g); T(g, x, y + 6, n, {size: 16, anchor: 'middle', weight: 700}); });
        /* 표 */
        const tx = 380;
        T(g, tx + 70, 40, '간격(cm)', {size: 16, anchor: 'middle', fill: INK2});
        T(g, tx + 50, 70, '과정 3', {size: 16, anchor: 'middle'}); T(g, tx + 130, 70, '과정 4', {size: 16, anchor: 'middle'});
        PAIRS.forEach(([a, b], i) => {
          const y = 104 + i * 34;
          T(g, tx - 26, y, `${a}–${b}`, {size: 16, anchor: 'middle'});
          T(g, tx + 50, y, rec[3] ? String(rec[3][i]) : '?', {size: 17, anchor: 'middle', weight: 700, fill: rec[3] ? '#2F6FD0' : INK2});
          T(g, tx + 130, y, rec[4] ? String(rec[4][i]) : '?', {size: 17, anchor: 'middle', weight: 700, fill: rec[4] ? '#C8323F' : INK2});
        });
        API.mk('line', {x1: tx - 50, y1: 80, x2: tx + 170, y2: 80, stroke: '#C9D2DD'}, g);
      }
      const measure = step => {
        if (busy) return;
        if (step === 3 && k !== 1) return say('과정 3은 바람을 더 넣기 전에 잰다. 처음으로를 눌러 보자.');
        if (step === 4 && k === 1) return say('먼저 바람 더 넣기를 눌러 풍선을 키우자.');
        showM = true; rec[step] = PAIRS.map(([a, b]) => cm(a, b)); draw();
        if (step === 3) say(`과정 3: ㄱ–ㄴ ${rec[3][0]} cm, ㄱ–ㄷ ${rec[3][1]} cm, ㄴ–ㄷ ${rec[3][2]} cm. 이제 바람을 더 넣어 보자.`);
        else say(rec[3] ? `과정 4: 세 간격이 모두 늘었다(${rec[3].join(', ')} → ${rec[4].join(', ')} cm). 풍선 표면(우주 공간)이 늘어나면 붙임딱지(은하)는 서로 멀어진다.` : '과정 4를 쟀다. 처음으로를 눌러 과정 3도 재고 비교해 보자.');
      };
      O('m3').addEventListener('click', () => measure(3));
      O('m4').addEventListener('click', () => measure(4));
      O('blow').addEventListener('click', () => {
        if (busy) return; if (k > 1) return say('풍선이 이미 커졌다. 과정 4: 간격 재기를 눌러 보자.');
        busy = true; showM = false; const t0 = performance.now();
        const step = t => { const p = Math.min(1, (t - t0) / 1200); k = 1 + 0.5 * p; draw(); if (p < 1) return requestAnimationFrame(step); busy = false; say('바람을 넣어 풍선이 커졌다. 붙임딱지 사이의 간격을 다시 재 보자.'); };
        requestAnimationFrame(step);
      });
      O('reset').addEventListener('click', () => { if (busy) return; k = 1; showM = false; rec = {3: null, 4: null}; draw(); say('풍선을 처음 크기로 되돌렸다. 과정 3부터 간격을 재 보자.'); });
      draw(); say('풍선에 붙임딱지 ㄱ, ㄴ, ㄷ을 붙였다. 과정 3: 간격 재기를 눌러 보자.');
    },

    /* 어느 은하에서 보아도 멀어진다 */
    ms2822center(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const N = [];
      for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) N.push([i - 2, j - 1.5]);
      const S0 = 62, S1 = 88;
      let obs = 12, s = S0, busy = false, done = new Set();
      const say = m => { O('msg').textContent = m; };
      const where = (n, sc) => { const [ox, oy] = N[obs]; return [280 + (N[n][0] - ox) * sc + ox * S0, 210 + (N[n][1] - oy) * sc + oy * S0]; };
      function draw(arrows){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: BG}, g);
        N.forEach((_, n) => {
          const [x, y] = where(n, s);
          if (arrows && n !== obs) { const [x0, y0] = where(n, S0); if (Math.hypot(x - x0, y - y0) > 8) API.mk('line', {x1: x0, y1: y0, x2: x, y2: y, stroke: '#FFD166', 'stroke-width': 2, opacity: 0.8}, g); }
          if (x < -20 || x > 580 || y < -20 || y > 460) return;
          gal(API, g, x, y, 0.75, n === obs ? '#7FE0A8' : '#DDE8FF');
          const hit = API.mk('circle', {cx: x, cy: y, r: 18, fill: 'transparent', 'data-g': n, style: 'cursor:pointer'}, g);
          hit.addEventListener('click', () => choose(n));
        });
        const [x, y] = where(obs, s);
        API.mk('circle', {cx: x, cy: y, r: 20, fill: 'none', stroke: '#7FE0A8', 'stroke-width': 2.5}, g);
        T(g, x, y - 26, '관측 은하', {size: 16, anchor: 'middle', fill: '#7FE0A8', weight: 700});
        T(g, 540, 426, `관측해 본 은하: ${done.size}개`, {size: 16, anchor: 'end', fill: '#C9D6EA'});
      }
      function choose(n){ if (busy) return; obs = n; s = S0; draw(false); say('관측 은하를 바꾸었다. 팽창시키기를 눌러 보자.'); }
      O('go').addEventListener('click', () => {
        if (busy) return; if (s > S0) return say('이미 팽창했다. 다른 은하를 눌러 관측 은하를 바꾸어 보자.');
        busy = true; const t0 = performance.now();
        const step = t => { const p = Math.min(1, (t - t0) / 1400); s = S0 + (S1 - S0) * p; draw(true); if (p < 1) return requestAnimationFrame(step);
          busy = false; done.add(obs);
          say(done.size >= 2 ? `다른 은하에서 관측해도 모든 은하가 관측 은하로부터 멀어진다. 어느 은하도 특별한 중심이 아니다 — 팽창하는 우주에는 중심이 없다.` : '관측 은하에서 보면 다른 은하들이 모두 멀어진다. 다른 은하를 눌러 관측 은하를 바꾸고 다시 해 보자.'); };
        requestAnimationFrame(step);
      });
      O('reset').addEventListener('click', () => { if (busy) return; s = S0; draw(false); say('처음 상태로 되돌렸다.'); });
      draw(false); say('초록색이 관측 은하이다. 팽창시키기를 눌러 다른 은하들이 어떻게 움직이는지 보자.');
    },

    /* 우주 탐사 연표 맞히기 */
    ms2822time(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const EV = [['허블 우주 망원경 발사', 1990], ['최초의 인공위성(스푸트니크 1호) 발사', 1957], ['목성 위성 탐사선 주스호 발사', 2023], ['아폴로 11호 달 착륙', 1969], ['뉴호라이즌스호 명왕성 통과', 2015], ['국제 우주 정거장 건설 시작', 1998]];
      const ORDER = EV.map((e, i) => [e[1], i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      let placed = [], miss = 0;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('line', {x1: 90, y1: 40, x2: 90, y2: 400, stroke: INK2, 'stroke-width': 3}, g);
        T(g, 90, 28, '과거', {size: 16, anchor: 'middle', fill: INK2}); T(g, 90, 426, '현재', {size: 16, anchor: 'middle', fill: INK2});
        for (let k = 0; k < 6; k++) {
          const y = 66 + k * 64, e = placed[k] != null ? EV[placed[k]] : null;
          API.mk('circle', {cx: 90, cy: y, r: 8, fill: e ? '#2F6FD0' : '#FFFFFF', stroke: '#2F6FD0', 'stroke-width': 2}, g);
          API.mk('rect', {x: 120, y: y - 22, width: 420, height: 44, rx: 8, fill: e ? '#E6F0FF' : '#FFFFFF', stroke: '#C9D2DD', 'stroke-dasharray': e ? '' : '6 4'}, g);
          if (e) { T(g, 70, y + 6, `${e[1]}`, {size: 16, anchor: 'end', fill: '#2F6FD0', weight: 700}); T(g, 136, y + 6, e[0], {size: 17}); }
        }
      }
      EV.forEach((e, i) => O('e' + i).addEventListener('click', () => {
        if (placed.includes(i)) return say(`${e[0]}은(는) 이미 연표에 있다.`.replace('은(는)', /[가-힣]$/.test(e[0]) && (e[0].charCodeAt(e[0].length - 1) - 0xAC00) % 28 ? '은' : '는'));
        const want = ORDER[placed.length];
        if (i !== want) { miss++; return say(`아직 아니다. 이보다 먼저 일어난 일이 남아 있다. 남은 것 중 가장 오래된 일을 골라 보자.`); }
        placed.push(i); O('e' + i).classList.add('on'); draw();
        say(placed.length === 6 ? `연표 완성! 1957년 최초의 인공위성 발사로 시작된 우주 탐사는 달 착륙, 우주 망원경과 우주 정거장, 태양계 바깥쪽 천체 탐사로 이어졌다. (틀린 횟수 ${miss}번)` : `${e[1]}년: ${e[0]}. 다음 일을 골라 보자.`);
      }));
      O('reset').addEventListener('click', () => { placed = []; miss = 0; EV.forEach((_, i) => O('e' + i).classList.remove('on')); draw(); say('연표를 비웠다. 가장 먼저 일어난 일부터 눌러 보자.'); });
      draw(); say('가장 먼저 일어난 일부터 차례대로 눌러 보자.');
    }
  };
})();

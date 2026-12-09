/* 2-1-2 생태계평형 — 실험실 (덱 접두어 is2212) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const LV = [['생산자', '#7CC57C', '#2E9E6A'], ['1차 소비자', '#F2CC4E', '#B8860B'], ['2차 소비자', '#8EC3EA', '#1F6FD1']];
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  window.DECK_LABS = {
    /* 생태계평형 회복 과정(교과서 77쪽 그림 Ⅱ-7). 막대 폭은 개체수의 상대적 크기를 나타낸 모식이다. */
    is2212rec(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const B = [1, .6, .3];
      const SC = [
        {n: '2차 소비자 남획', s: [
          [B, '평형이 유지된 상태: 상위 영양단계로 갈수록 개체수가 줄어든다.'],
          [[1, .6, .14], '2차 소비자를 무분별하게 사냥해 2차 소비자의 개체수가 감소했다.'],
          [[1, .82, .14], '2차 소비자에게 덜 잡아먹혀 1차 소비자의 개체수가 일시적으로 증가했다.'],
          [[.8, .82, .24], '1차 소비자가 늘어 생산자의 개체수는 감소하고, 먹이가 늘어 2차 소비자의 개체수는 증가했다.'],
          [[.8, .6, .3], '2차 소비자가 늘고 생산자가 줄어 1차 소비자의 개체수가 감소했다.'],
          [B, '1차 소비자가 줄어 생산자의 개체수가 증가 → 처음과 같은 평형 상태로 회복되었다.']]},
        {n: '1차 소비자 급증', s: [
          [B, '평형이 유지된 상태이다.'],
          [[1, .84, .3], '어떤 요인으로 1차 소비자의 개체수가 일시적으로 증가했다.'],
          [[.78, .84, .4], '생산자는 더 많이 먹혀 감소하고, 먹이가 늘어난 2차 소비자는 증가했다.'],
          [[.78, .6, .4], '먹이(생산자)는 줄고 포식자(2차 소비자)는 늘어 1차 소비자가 감소했다.'],
          [B, '1차 소비자가 줄어 생산자는 증가, 2차 소비자는 감소 → 평형 회복.']]},
        {n: '생산자 감소(가뭄)', s: [
          [B, '평형이 유지된 상태이다.'],
          [[.74, .6, .3], '가뭄으로 생산자의 개체수가 감소했다.'],
          [[.74, .46, .3], '먹이가 부족해 1차 소비자의 개체수가 감소했다.'],
          [[1, .46, .22], '덜 먹혀 생산자는 다시 증가하고, 먹이가 줄어 2차 소비자는 감소했다.'],
          [[1, .6, .22], '먹이는 늘고 포식자는 줄어 1차 소비자가 증가했다.'],
          [B, '1차 소비자가 늘어 2차 소비자도 증가 → 평형 회복.']]},
        {n: '회복 능력을 넘는 변화', s: [
          [B, '평형이 유지된 상태이다.'],
          [[1, .6, .02], '2차 소비자를 거의 모두 없앴다(예: 카이바브 고원의 늑대 사냥).'],
          [[1, 1, .02], '포식자가 없어 1차 소비자가 폭발적으로 증가했다.'],
          [[.36, 1, .02], '1차 소비자가 생산자를 지나치게 먹어 생산자가 크게 감소했다.'],
          [[.36, .32, .02], '먹이가 부족해 1차 소비자도 급격히 감소했다. 2차 소비자가 없어 먹이 관계로 되돌릴 수 없다.'],
          [[.4, .32, .02], '✘ 회복 능력을 넘어서 평형이 깨진 채 남았다 → 스스로 회복하기 어렵다.']]}];
      let sc = 0, st = 0;
      const g = API.mk('g', {}, svg);
      const W = 400, X0 = 250, Y = [330, 230, 130], H = 86;
      function draw(){
        g.innerHTML = '';
        const cur = SC[sc].s[st][0], prev = st ? SC[sc].s[st - 1][0] : cur;
        T(g, 20, 34, `${SC[sc].n} · ${st === 0 ? '처음 상태' : `${st}단계`}`, {size: 22, weight: 700});
        [2, 1, 0].forEach(i => {
          const w = Math.max(6, W * cur[i]), y = Y[i] - H / 2 + 10, bw = W * B[i];
          API.mk('rect', {x: X0 - bw / 2, y, width: bw, height: H - 8, fill: 'none', stroke: '#9AA6B2', 'stroke-width': 2, 'stroke-dasharray': '6 5'}, g);
          API.mk('rect', {x: X0 - w / 2, y, width: w, height: H - 8, rx: 6, fill: LV[i][1], stroke: LV[i][2], 'stroke-width': 2}, g);
          T(g, X0, y + H / 2 + 2, LV[i][0], {size: 19, anchor: 'middle', weight: 700, fill: '#1B2430'});
          const d = cur[i] - prev[i];
          if (Math.abs(d) > .005) T(g, X0 + Math.max(w, bw) / 2 + 12, y + H / 2 + 4, d > 0 ? '▲ 증가' : '▼ 감소', {size: 19, weight: 700, fill: d > 0 ? '#D7263D' : '#1F6FD1'});
        });
        T(g, 20, 420, '점선 = 처음(평형) 상태의 개체수', {size: 17, fill: API.COL.muted});
        O('msg').textContent = SC[sc].s[st][1];
        O('sc').querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', +b.dataset.s === sc));
        O('next').disabled = st >= SC[sc].s.length - 1;
      }
      SC.forEach((s, i) => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.s = i; b.textContent = s.n; O('sc').appendChild(b); });
      O('sc').querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => { sc = +b.dataset.s; st = 0; draw(); }));
      O('next').addEventListener('click', () => { if (st < SC[sc].s.length - 1) st++; draw(); });
      O('back').addEventListener('click', () => { st = 0; draw(); });
      draw();
    },

    /* 카이바브 고원(교과서 78쪽 해 보기). 값은 교과서 그래프(Rasmussen, 1941)를 눈으로 읽은 근삿값이다. */
    is2212kai(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), I = k => $(`[data-i="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const D = {
        deer: [[1905, 3.8], [1907, 3.3], [1910, 4.2], [1913, 5.4], [1916, 7], [1919, 8.6], [1921, 9.1], [1923, 8], [1925, 6.2], [1928, 4.1], [1931, 2.4]],
        wolf: [[1905, 4], [1907, 4], [1909, 1.8], [1911, .6], [1915, .65], [1920, .8], [1925, .9], [1928, 1], [1931, 1.1]],
        plant: [[1905, 5.5], [1907, 5.6], [1910, 5], [1913, 4.3], [1916, 3], [1919, 2.3], [1922, 2], [1925, 2.2], [1931, 2.2]]};
      const C = {deer: '#E06A1B', wolf: '#1F6FD1', plant: '#2E9E6A'};
      const at = (k, y) => { const a = D[k]; for (let i = 1; i < a.length; i++) if (y <= a[i][0]) { const [x0, y0] = a[i - 1], [x1, y1] = a[i]; return y0 + (y1 - y0) * (y - x0) / (x1 - x0); } return a[a.length - 1][1]; };
      const X = y => 70 + (y - 1905) * 17.5, Y = v => 330 - v * 28;
      const g = API.mk('g', {}, svg);
      function draw(){
        const yr = +I('y').value; O('y').textContent = `${yr}년`;
        g.innerHTML = '';
        API.mk('line', {x1: 70, y1: 40, x2: 70, y2: 330, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        API.mk('line', {x1: 70, y1: 330, x2: 530, y2: 330, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        [0, 2, 4, 6, 8, 10].forEach(v => T(g, 62, Y(v) + 6, v, {size: 16, anchor: 'end'}));
        [1905, 1910, 1920, 1930].forEach(y => T(g, X(y), 352, y, {size: 16, anchor: 'middle'}));
        T(g, 300, 376, '연도(년)', {size: 16, anchor: 'middle'});
        Object.keys(D).forEach(k => {
          const pts = []; for (let y = 1905; y <= yr + .001; y += .25) pts.push(`${X(y).toFixed(1)},${Y(at(k, y)).toFixed(1)}`);
          if (pts.length > 1) API.mk('polyline', {points: pts.join(' '), fill: 'none', stroke: C[k], 'stroke-width': 3.5}, g);
          API.mk('circle', {cx: X(yr), cy: Y(at(k, yr)), r: 6, fill: C[k]}, g);
        });
        API.mk('line', {x1: X(yr), y1: 40, x2: X(yr), y2: 330, stroke: '#8C99A6', 'stroke-width': 1.5, 'stroke-dasharray': '5 4'}, g);
        T(g, X(1906), 30, '▼ 늑대 사냥 허용', {size: 16, fill: '#D7263D', weight: 700});
        const d = at('deer', yr), w = at('wolf', yr), p = at('plant', yr);
        T(g, 20, 404, `사슴 약 ${(Math.round(d * 10) * 100).toLocaleString()}마리`, {size: 18, weight: 700, fill: C.deer});
        T(g, 210, 404, `늑대 약 ${Math.max(10, Math.round(w * 10) * 10)}마리`, {size: 18, weight: 700, fill: C.wolf});
        T(g, 370, 404, `식물군집 ${p.toFixed(1)}`, {size: 18, weight: 700, fill: C.plant});
        T(g, 20, 430, '세로축: 사슴(1×10³ 마리), 늑대(1×10² 마리), 식물군집(상댓값)', {size: 16, fill: API.COL.muted});
        O('msg').textContent = yr <= 1907 ? '늑대 약 400마리, 사슴 약 3800마리, 식물군집이 풍부한 평형 상태이다. 슬라이더를 오른쪽으로 옮겨 보자.'
          : yr <= 1911 ? '늑대 사냥으로 늑대가 급격히 줄었다 → 사슴이 덜 잡아먹히기 시작한다.'
          : yr <= 1920 ? '포식자가 줄어 사슴의 개체수가 크게 늘었다. 늘어난 사슴이 식물을 먹어 식물군집의 양이 줄어든다.'
          : yr <= 1924 ? '사슴이 최대에 이르렀지만 먹이인 식물군집은 이미 크게 줄었다.'
          : '먹이가 부족해 사슴이 급격히 감소했다. 식물군집도 회복되지 않았다 → 평형이 깨졌다.';
      }
      I('y').addEventListener('input', draw);
      draw();
    },

    /* 개체군 변동 모의실험(교과서 79쪽 탐구, 통2-탐05). 부록의 변동 규칙을 볼 수 없어
       지도서 157쪽 예시 결과(참새 1–10, 메뚜기 15–47 정도의 주기적 변동)가 나오도록 만든 규칙이다. */
    is2212sim(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const BX = 14, BY = 14, BW = 532, BH = 176, R = 50, GMAX = 50, GROW = 1.4, NG = 20;
      const SP = '#1F6FD1', GR = '#2E9E6A';
      let seed = 7, rnd, S, G, hist, last;
      function reset(){ rnd = mulberry(seed); S = 3; G = 20; hist = [[3, 20]]; last = null; }
      function gen(){
        const pos = []; for (let i = 0; i < G; i++) pos.push([BX + 10 + rnd() * (BW - 20), BY + 10 + rnd() * (BH - 20)]);
        const caught = new Array(G).fill(-1), lids = [];
        for (let s = 0; s < S; s++) {
          let cx, cy, tries = 0; do { cx = BX + R + rnd() * (BW - 2 * R); cy = BY + R + rnd() * (BH - 2 * R); tries++; } while (tries < 30 && lids.some(l => (l[0] - cx) ** 2 + (l[1] - cy) ** 2 < (1.6 * R) ** 2)); let c = 0;
          pos.forEach(([x, y], i) => { if (caught[i] < 0 && (x - cx) ** 2 + (y - cy) ** 2 <= R * R) { caught[i] = s; c++; } });
          lids.push([cx, cy, c]);
        }
        const alive = caught.filter(v => v < 0).length;
        let ns = 0; lids.forEach(l => { if (l[2] >= 2) ns++; if (l[2] >= 4) ns++; });
        last = {pos, caught, lids, S0: S, G0: G, alive, dead: lids.filter(l => l[2] < 2).length, born: lids.filter(l => l[2] >= 4).length};
        S = Math.max(1, ns); G = Math.min(GMAX, Math.max(2, Math.round(alive * GROW)));
        hist.push([S, G]);
      }
      const g = API.mk('g', {}, svg);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: BX, y: BY, width: BW, height: BH, rx: 10, fill: '#F3F8EA', stroke: '#9FBF7A', 'stroke-width': 2}, g);
        if (last) {
          last.pos.forEach(([x, y], i) => API.mk('rect', {x: x - 7, y: y - 3, width: 14, height: 6, rx: 3, fill: last.caught[i] < 0 ? GR : '#C9D1DB'}, g));
          last.lids.forEach(([x, y, c]) => { API.mk('circle', {cx: x, cy: y, r: R, fill: 'rgba(31,111,209,.10)', stroke: SP, 'stroke-width': 2.5}, g); T(g, x, y + 7, `${c}마리`, {size: 18, anchor: 'middle', weight: 700, fill: c >= 4 ? '#D7263D' : c >= 2 ? SP : '#5B6B7F'}); });
        } else {
          const r0 = mulberry(seed + 99); for (let i = 0; i < G; i++) API.mk('rect', {x: BX + 10 + r0() * (BW - 20) - 7, y: BY + 10 + r0() * (BH - 20) - 3, width: 14, height: 6, rx: 3, fill: GR}, g);
          T(g, BX + BW / 2, BY + BH / 2 + 6, '메뚜기 20, 참새 3으로 시작', {size: 20, anchor: 'middle', weight: 700, fill: '#5B6B7F'});
        }
        // 그래프
        const X = n => 64 + n * 23.5, Y = v => 400 - v * 3.5;
        API.mk('line', {x1: 64, y1: 218, x2: 64, y2: 400, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        API.mk('line', {x1: 64, y1: 400, x2: 540, y2: 400, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        [0, 10, 20, 30, 40, 50].forEach(v => { T(g, 56, Y(v) + 6, v, {size: 16, anchor: 'end'}); if (v) API.mk('line', {x1: 64, y1: Y(v), x2: 540, y2: Y(v), stroke: '#EEF2F6', 'stroke-width': 1}, g); });
        [0, 5, 10, 15, 20].forEach(n => T(g, X(n), 422, n, {size: 16, anchor: 'middle'}));
        T(g, 300, 438, '세대', {size: 16, anchor: 'middle'});
        [[1, GR, '메뚜기'], [0, SP, '참새']].forEach(([k, col, nm], j) => {
          API.mk('polyline', {points: hist.map((h, n) => `${X(n)},${Y(h[k])}`).join(' '), fill: 'none', stroke: col, 'stroke-width': 3}, g);
          hist.forEach((h, n) => API.mk('circle', {cx: X(n), cy: Y(h[k]), r: 3.5, fill: col}, g));
          T(g, 420 + j * 70, 224, nm, {size: 17, weight: 700, fill: col});
        });
        O('gen').textContent = `${hist.length - 1}세대 · 참새 ${S} · 메뚜기 ${G}`;
        O('rows').innerHTML = hist.slice(-6).map((h, j, a) => `<tr><td>${hist.length - a.length + j}</td><td>${h[0]}</td><td>${h[1]}</td></tr>`).join('');
        O('one').disabled = O('five').disabled = hist.length > NG;
        if (!last) O('msg').textContent = '「한 세대」를 눌러 참새(뚜껑)를 던져 보자.';
        else if (hist.length > NG) {
          const sMax = Math.max(...hist.map(h => h[0])), gMax = Math.max(...hist.map(h => h[1]));
          O('msg').textContent = `20세대 완료(참새 최대 ${sMax}, 메뚜기 최대 ${gMax}). 메뚜기가 늘면 뒤따라 참새가 늘고, 참새가 늘면 메뚜기가 준다 → 두 개체수가 주기적으로 변동한다.`;
        } else O('msg').textContent = `참새 ${last.S0}마리가 사냥: ${last.dead}마리 굶어 죽음, ${last.born}마리 번식. 남은 메뚜기 ${last.alive}마리가 번식해 ${G}마리가 되었다.`;
      }
      O('one').addEventListener('click', () => { if (hist.length <= NG) gen(); draw(); });
      O('five').addEventListener('click', () => { for (let i = 0; i < 5 && hist.length <= NG; i++) gen(); draw(); });
      O('new').addEventListener('click', () => { seed = (seed * 7 + 13) % 1000; reset(); draw(); });
      reset(); draw();
    }
  };
})();

/* 1-1-2 생물의 진화 — 실험실 (덱 접두어 is2112) */
window.DECK_LABS = {
  /* 자연선택 모의실험(교과서 22–23쪽 탐구, 지도서 86–87쪽):
     도화지 위 초콜릿 30개 → 포식자 3명이 5개씩(15개) 눈에 띄는 것부터 집어냄 → 남은 개수×2.
     눈에 띄는 정도는 도화지 색과 같은 색일수록 낮다(모식). 2회 뒤 「돌연변이」로 초록 3개 → 노랑 3개. */
  is2112sel(root, API){
    const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
    const T = (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
    const C = [{n: '빨간색', c: '#D7263D'}, {n: '초록색', c: '#2E9E6A'}, {n: '파란색', c: '#1F6FD1'}, {n: '노란색', c: '#F2C200'}];
    const BOARD = [{n: '노란색', fill: '#FCE38A', match: 3}, {n: '초록색', fill: '#A7D8B5', match: 1}];
    const VIS = [1.0, 0.75, 0.85, 0.75];   // 바탕색과 다를 때의 눈에 띄는 정도(모식)
    let seed, rnd, env, cnt, hist, gen, mutated, pts;
    const mk = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const vis = i => i === BOARD[env].match ? 0.1 : VIS[i];
    function scatter(){
      pts = [];
      cnt.forEach((k, i) => { for (let j = 0; j < k; j++) pts.push(i); });
      const cells = Array.from({length: 90}, (_, i) => i);
      for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
      pts = pts.map((ci, k) => [ci, cells[k]]);
    }
    function reset(){
      seed = (seed || 7) + 1; rnd = mk(seed * 9973);
      cnt = [10, 10, 10, 0]; hist = [cnt.slice()]; gen = 0; mutated = false; scatter();
    }
    env = 0; reset();
    const g = API.mk('g', {}, svg);
    function draw(){
      g.innerHTML = '';
      API.mk('rect', {x: 10, y: 10, width: 540, height: 190, rx: 10, fill: BOARD[env].fill, stroke: '#C9D3DD'}, g);
      const n = pts.length, cols = 15;
      pts.forEach(([ci, k]) => {
        const r = Math.floor(k / cols), c = k % cols;
        const x = 30 + c * 34 + (r % 2) * 14, y = 34 + r * 28;
        API.mk('circle', {cx: x, cy: y, r: 11, fill: C[ci].c, stroke: 'rgba(0,0,0,.25)', 'stroke-width': 1}, g);
      });
      T(g, 540, 192, `${gen}회 뒤 · 총 ${n}개`, {size: 16, anchor: 'end', fill: API.COL.muted});
      // 비율 막대그래프
      T(g, 10, 228, '회차별 색깔 비율 (막대 위: 노란색 비율)', {size: 17, weight: 700});
      const X0 = 60, BW = 52, GAP = 14, Y0 = 384, H = 128;
      API.mk('line', {x1: X0 - 6, y1: Y0, x2: 550, y2: Y0, stroke: API.COL.ink, 'stroke-width': 1.5}, g);
      T(g, X0 - 10, Y0 - H + 6, '100%', {size: 16, anchor: 'end'}); T(g, X0 - 10, Y0 + 5, '0', {size: 16, anchor: 'end'});
      for (let r = 0; r <= 6; r++) {
        const x = X0 + r * (BW + GAP);
        T(g, x + BW / 2, Y0 + 24, r === 0 ? '처음' : `${r}회`, {size: 16, anchor: 'middle', fill: r <= gen ? API.COL.ink : API.COL.muted});
        if (r > gen) { API.mk('rect', {x, y: Y0 - H, width: BW, height: H, fill: 'none', stroke: '#C9D3DD', 'stroke-dasharray': '4 4'}, g); continue; }
        const h = hist[r], tot = h.reduce((a, b) => a + b, 0) || 1; let y = Y0;
        [3, 1, 2, 0].forEach(i => { const hh = H * h[i] / tot; if (hh <= 0) return; y -= hh; API.mk('rect', {x, y, width: BW, height: hh, fill: C[i].c}, g); });
        const yp = Math.round(100 * h[3] / tot);
        if (h[3] > 0) T(g, x + BW / 2, Y0 - H - 8, `${yp}%`, {size: 16, anchor: 'middle', weight: 700, fill: '#8A6A00'});
      }
      // 범례
      C.forEach((c, i) => { API.mk('rect', {x: 60 + i * 120, y: 424, width: 16, height: 10, fill: c.c}, g); T(g, 82 + i * 120, 438, c.n, {size: 16}); });
    }
    function step(){
      // 포식: 3명 × 5개, 눈에 띄는 정도에 비례해 한 개씩 집어냄
      const left = cnt.slice();
      for (let k = 0; k < 15; k++) {
        const w = left.map((m, i) => m * vis(i)), sum = w.reduce((a, b) => a + b, 0);
        if (sum <= 0) break;
        let r = rnd() * sum, i = 0; while (r > w[i]) { r -= w[i]; i++; }
        left[i]--;
      }
      cnt = left.map(m => m * 2); gen++; hist.push(cnt.slice()); scatter();
    }
    function say(extra){
      const tot = cnt.reduce((a, b) => a + b, 0), yp = Math.round(100 * cnt[3] / tot), b = BOARD[env];
      let s = extra || '';
      if (!s) {
        if (env === 1 && gen > 0) { const gp = Math.round(100 * cnt[1] / tot); s = `${gen}회: 초록색 ${gp}%. 초록 도화지에서는 초록이 눈에 덜 띄어 유리하다 — 유리한 형질은 환경에 따라 달라진다.`; }
        else if (gen === 0 && !mutated) s = `${b.n} 도화지 위에 빨강·초록·파랑이 10개씩 있다. 「1회 진행」을 눌러 보자.`;
        else if (!mutated && gen < 2) s = `${gen}회: 도화지 색과 다른 초콜릿이 먼저 집혀 나간다. 한 번 더 진행해 보자.`;
        else if (!mutated) s = `${gen}회: 지금 집단에는 노란색이 없다. 교과서처럼 「돌연변이」를 일으켜 보자.`;
        else if (gen >= 5 && env === 0 && yp >= 30) s = `✔ ${gen}회: 노란색 비율이 10%(처음 3개)에서 ${yp}%로 늘었다. 돌연변이로 생긴 새 형질(노랑)이 노란 환경에서 눈에 덜 띄어 자연선택되었다.`;
        else s = `${gen}회: 노란색 ${yp}%. ${env === 0 ? '노란 도화지에서 노랑은 잘 집히지 않는다 — 계속 진행해 보자.' : '초록 도화지에서는 초록이 유리하다. 유리한 형질은 환경에 따라 달라진다.'}`;
      }
      O('msg').textContent = s;
      O('act').querySelector('[data-a="mut"]').classList.toggle('on', mutated);
      O('env').querySelectorAll('[data-e]').forEach(x => x.classList.toggle('on', +x.dataset.e === env));
    }
    O('act').querySelector('[data-a="gen"]').addEventListener('click', () => {
      if (gen >= 6) { say('6회까지 진행했다. 「처음부터」로 다시 해 보거나 도화지 색을 바꿔 보자.'); return; }
      step(); draw(); say();
    });
    O('act').querySelector('[data-a="mut"]').addEventListener('click', () => {
      if (mutated) { say('돌연변이는 한 번만 일으킨다(교과서 과정 5).'); return; }
      let from = cnt[1] >= 3 ? 1 : cnt.indexOf(Math.max(cnt[0], cnt[1], cnt[2]));
      const k = Math.min(3, cnt[from]); cnt[from] -= k; cnt[3] += k; mutated = true;
      hist[gen] = cnt.slice(); scatter(); draw();
      say(`돌연변이: ${C[from].n} ${k}개 → 노란색 ${k}개. 새로운 형질이 나타났다! 이제 「1회 진행」을 이어 가자.`);
    });
    O('env').querySelectorAll('[data-e]').forEach(x => x.addEventListener('click', () => { env = +x.dataset.e; reset(); draw(); say(`환경을 ${BOARD[env].n} 도화지로 바꾸고 처음부터 시작한다.`); }));
    O('reset').addEventListener('click', () => { reset(); draw(); say(); });
    draw(); say();
  }
};

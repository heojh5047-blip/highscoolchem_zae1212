/* 6-1-3 생식세포 형성 과정과 발생 — 실험실 (덱 접두어 ms3613) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const RL = '#E57373', BL = '#5B8DD6', OS = '#F0A04B', LB = '#7E9BD6';
  const kit = (API, g) => ({
    chrom(x, y, h, col, ang = 0, dbl = true, w = 10){
      const gg = API.mk('g', {transform: `translate(${x},${y}) rotate(${ang})`}, g);
      if (dbl) { API.mk('rect', {x: -w - 1, y: -h / 2, width: w, height: h, rx: w / 2, fill: col}, gg); API.mk('rect', {x: 1, y: -h / 2, width: w, height: h, rx: w / 2, fill: col}, gg); API.mk('circle', {cx: 0, cy: 0, r: w / 2, fill: '#333'}, gg); }
      else API.mk('rect', {x: -w / 2, y: -h / 2, width: w, height: h, rx: w / 2, fill: col}, gg);
    },
    cell(cx, cy, r, nuc){ API.mk('circle', {cx, cy, r, fill: '#E3F4EA', stroke: '#2E9E6A', 'stroke-width': 3}, g); if (nuc) API.mk('circle', {cx, cy, r: r * .55, fill: '#F4FBF6', stroke: '#5B6B7F', 'stroke-width': 2, 'stroke-dasharray': nuc}, g); },
    plate(cx, cy, r){ API.mk('line', {x1: cx, y1: cy - r + 8, x2: cx, y2: cy + r - 8, stroke: '#9AA5B1', 'stroke-width': 1.5, 'stroke-dasharray': '5 5'}, g); }
  });

  window.DECK_LABS = {

    /* 감수분열 단계 넘기기 */
    ms3613meio(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const ST = [
        ['분열 전', '세포 1개 · 염색체 4개', '핵막이 뚜렷하고 DNA가 복제된다. 복제는 감수분열 전에 이번 한 번뿐이다.'],
        ['감수 1분열 전기', '2가 염색체 2개', '핵막이 사라지고 상동염색체끼리 접합한 2가 염색체가 나타난다.'],
        ['감수 1분열 중기', '2가 염색체가 가운데 배열', '2가 염색체가 세포 가운데에 배열한다.'],
        ['감수 1분열 후기', '상동염색체 분리', '상동염색체가 분리되어 양쪽 끝으로 이동한다. 이 분리 때문에 딸세포의 염색체 수가 절반이 된다.'],
        ['감수 1분열 말기', '세포 2개 · 세포마다 2개', '세포질분열로 딸세포 2개가 생겼다. 각 세포의 염색체는 2개로 모세포의 절반이다.'],
        ['감수 2분열 중기', '세포 2개 · 세포마다 2개', 'DNA 복제 없이 감수 2분열이 시작되어 염색체가 가운데에 배열한다.'],
        ['감수 2분열 후기', '염색분체 분리', '두 가닥의 염색분체가 분리되어 양쪽 끝으로 이동한다. 염색체 수는 변하지 않는다.'],
        ['딸세포 4개', '세포 4개 · 세포마다 2개', '염색체 수가 모세포(4개)의 절반(2개)인 생식세포 4개가 만들어졌다.']
      ];
      let s = 0;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const K = kit(API, g);
        T(g, 280, 40, `${s + 1}/8  ${ST[s][0]}`, {size: 24, anchor: 'middle', weight: 700});
        for (let i = 0; i < 8; i++) API.mk('circle', {cx: 210 + i * 20, cy: 62, r: 5, fill: i === s ? '#2F6FD0' : '#C8D0DA'}, g);
        const cy = 225;
        if (s === 0) { K.cell(280, cy, 140, '0'); [RL, BL, OS, LB].forEach((c, i) => API.mk('path', {d: `M${246 + i * 22} ${cy - 40} q18 18 -4 40 q-18 18 6 40`, fill: 'none', stroke: c, 'stroke-width': 4}, g)); }
        if (s === 1) { K.cell(280, cy, 140, '8 8'); K.chrom(240, cy - 30, 90, RL, 20); K.chrom(262, cy - 22, 90, BL, 20); K.chrom(310, cy + 40, 54, OS, -30); K.chrom(330, cy + 30, 54, LB, -30); }
        if (s === 2) { K.cell(280, cy, 140); K.plate(280, cy, 140); K.chrom(268, cy - 40, 90, RL); K.chrom(292, cy - 40, 90, BL); K.chrom(268, cy + 55, 54, OS); K.chrom(292, cy + 55, 54, LB); }
        if (s === 3) { K.cell(280, cy, 140); K.chrom(200, cy - 40, 90, RL); K.chrom(360, cy - 40, 90, BL); K.chrom(200, cy + 55, 54, LB); K.chrom(360, cy + 55, 54, OS); }
        const two = (st) => [[150, RL, LB], [410, BL, OS]].forEach(([x, a, b]) => {
          K.cell(x, cy, 110);
          if (st === 'tel') { K.chrom(x - 18, cy - 10, 70, a, 0, true, 8); K.chrom(x + 22, cy + 14, 44, b, 0, true, 8); }
          if (st === 'met') { K.plate(x, cy, 110); K.chrom(x, cy - 30, 66, a, 90, true, 8); K.chrom(x, cy + 34, 44, b, 90, true, 8); }
          if (st === 'ana') { [-1, 1].forEach(sg => { K.chrom(x + sg * 52, cy - 30, 60, a, 90, false, 8); K.chrom(x + sg * 52, cy + 30, 40, b, 90, false, 8); }); }
        });
        if (s === 4) two('tel'); if (s === 5) two('met'); if (s === 6) two('ana');
        if (s === 7) [[85, RL, LB], [215, RL, LB], [345, BL, OS], [475, BL, OS]].forEach(([x, a, b]) => { K.cell(x, cy, 58); K.chrom(x - 10, cy, 50, a, 0, false, 8); K.chrom(x + 12, cy + 6, 32, b, 0, false, 8); });
        T(g, 280, 410, ST[s][1], {size: 20, anchor: 'middle', fill: '#2E9E6A', weight: 700});
        O('msg').textContent = ST[s][2];
      }
      O('next').addEventListener('click', () => { s = Math.min(7, s + 1); draw(); });
      O('prev').addEventListener('click', () => { s = Math.max(0, s - 1); draw(); });
      draw();
    },

    /* 어느 분열일까 */
    ms3613which(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const NM = ['체세포분열', '감수 1분열', '감수 2분열'];
      // [정답, 시기, 설명]
      const Q = [[1, '중기', '상동염색체끼리 접합한 2가 염색체가 가운데에 있다.'], [0, '후기', '염색분체가 분리되어 양쪽에 4개씩 있다. 염색체 수가 모세포와 같다.'], [2, '중기', '상동염색체 쌍 중 하나씩만 있는 염색체 2개가 가운데에 배열해 있다.'], [1, '후기', '두 가닥으로 된 염색체가 상동염색체끼리 나뉘어 이동하고 있다.'], [0, '중기', '두 가닥으로 된 염색체 4개가 따로따로 가운데에 한 줄로 배열해 있다.'], [2, '후기', '염색분체가 분리되어 양쪽에 2개씩 있다.']];
      let i = 0, sc = 0, ans = null;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const K = kit(API, g);
        if (i >= Q.length) { T(g, 280, 200, `${Q.length}개 중 ${sc}개 정답!`, {size: 30, anchor: 'middle', weight: 700, fill: '#2E7D32'}); T(g, 280, 245, '다음 세포를 누르면 처음부터 다시 한다.', {size: 18, anchor: 'middle'}); return; }
        T(g, 280, 40, `세포 ${i + 1} / ${Q.length}   ·   점수 ${sc}`, {size: 18, anchor: 'middle', fill: '#5B6B7F'});
        const [a, ph] = Q[i], cy = 230, x = 280;
        const r = a === 2 ? 120 : 160; K.cell(x, cy, r);
        if (ph === '중기') K.plate(x, cy, r);
        if (a === 0 && ph === '중기') [RL, BL, OS, LB].forEach((c, k) => K.chrom(x, cy - 90 + k * 58, k < 2 ? 80 : 50, c, 90));
        if (a === 0 && ph === '후기') [RL, BL, OS, LB].forEach((c, k) => [-1, 1].forEach(sg => K.chrom(x + sg * 72, cy - 90 + k * 58, k < 2 ? 80 : 50, c, 90, false)));
        if (a === 1 && ph === '중기') { K.chrom(x - 12, cy - 45, 90, RL); K.chrom(x + 12, cy - 45, 90, BL); K.chrom(x - 12, cy + 55, 54, OS); K.chrom(x + 12, cy + 55, 54, LB); }
        if (a === 1 && ph === '후기') { K.chrom(x - 95, cy - 45, 90, RL); K.chrom(x + 95, cy - 45, 90, BL); K.chrom(x - 95, cy + 55, 54, LB); K.chrom(x + 95, cy + 55, 54, OS); }
        if (a === 2 && ph === '중기') { K.chrom(x, cy - 35, 80, RL, 90); K.chrom(x, cy + 40, 50, LB, 90); }
        if (a === 2 && ph === '후기') [-1, 1].forEach(sg => { K.chrom(x + sg * 70, cy - 35, 80, RL, 90, false); K.chrom(x + sg * 70, cy + 40, 50, LB, 90, false); });
        if (ans !== null) T(g, 280, 425, `${NM[a]} ${ph}`, {size: 20, anchor: 'middle', weight: 700, fill: '#2E9E6A'});
      }
      const pick = v => () => {
        if (i >= Q.length) return;
        if (ans !== null) return O('msg').textContent = '다음 세포를 눌러 넘어가자.';
        ans = v; const ok = v === Q[i][0]; if (ok) sc++; draw();
        O('msg').textContent = (ok ? '정답! ' : `아쉽다. ${NM[Q[i][0]]} ${Q[i][1]}이다. `) + Q[i][2];
      };
      [0, 1, 2].forEach(k => O('a' + k).addEventListener('click', pick(k)));
      O('nx').addEventListener('click', () => {
        if (i >= Q.length) { i = 0; sc = 0; ans = null; draw(); O('msg').textContent = '어느 분열일까?'; return; }
        if (ans === null) return O('msg').textContent = '먼저 분열 종류를 골라 보자.';
        i++; ans = null; draw(); O('msg').textContent = i >= Q.length ? `끝! ${sc}개를 맞혔다.` : '어느 분열일까?';
      });
      draw(); O('msg').textContent = '어느 분열일까? 염색체가 쌍으로 붙어 있는지, 몇 개인지 살펴보자.';
    },

    /* 난할 */
    ms3613cleave(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let n = 0;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const N = 2 ** n, cx = 190, cy = 215, R = 150;
        API.mk('circle', {cx, cy, r: R + 8, fill: 'none', stroke: '#E07B39', 'stroke-width': 2.5, 'stroke-dasharray': '6 4'}, g);
        const cols = Math.ceil(Math.sqrt(N)), rows = Math.ceil(N / cols), cr = N === 1 ? R * 0.9 : R * 0.72 / Math.max(cols, rows);
        let k = 0;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols && k < N; c++, k++) {
          const x = cx + (c - (cols - 1) / 2) * cr * 2, y = cy + (r - (rows - 1) / 2) * cr * 2;
          API.mk('circle', {cx: x, cy: y, r: cr * 0.97, fill: '#FFE3C4', stroke: '#E07B39', 'stroke-width': 2}, g);
        }
        T(g, cx, 405, n === 0 ? '수정란' : `${N}세포기`, {size: 22, anchor: 'middle', weight: 700});
        const row = (y, a, b, col) => { T(g, 370, y, a, {size: 17, fill: '#5B6B7F'}); T(g, 370, y + 32, b, {size: 26, weight: 700, fill: col}); };
        row(90, '세포 수', `${N}개`, '#2F6FD0');
        row(180, '세포 1개의 크기', n === 0 ? '1' : `1/${N}`, '#C62828');
        row(270, '세포 1개의 염색체 수', '46개', '#2E9E6A');
        O('msg').textContent = n === 0 ? '수정란이다. 난할 1회를 눌러 보자.' : `${N}세포기: 세포 수는 ${N}개로 늘었지만 전체 크기는 거의 그대로라 세포 1개의 크기는 작아졌다. 염색체 수는 46개로 그대로이다.`;
      }
      O('div').addEventListener('click', () => { if (n >= 5) return O('msg').textContent = '여기까지! 이후에도 체세포분열을 계속하며 조직과 기관을 만든다.'; n++; draw(); });
      O('rs').addEventListener('click', () => { n = 0; draw(); });
      draw();
    }
  };
})();

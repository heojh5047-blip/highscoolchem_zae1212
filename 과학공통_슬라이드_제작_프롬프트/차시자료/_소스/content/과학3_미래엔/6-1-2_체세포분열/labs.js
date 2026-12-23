/* 6-1-2 체세포분열 — 실험실 (덱 접두어 ms3612) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const CH = [[46, '#E57373'], [46, '#5B8DD6'], [26, '#F0A04B'], [26, '#7E9BD6']];
  // 세포 한 개 그리기 (단계 0~5)
  function drawCell(API, g, st, cx, cy, r, opt = {}){
    const mk = API.mk, sw = opt.sw || 3, nuc = opt.nuc || '#F4FBF6';
    const chrom = (x, y, h, col, ang, dbl, w = 8 * r / 150) => {
      const gg = mk('g', {transform: `translate(${x},${y}) rotate(${ang})`}, g);
      if (dbl) { mk('rect', {x: -w - 1, y: -h / 2, width: w, height: h, rx: w / 2, fill: col}, gg); mk('rect', {x: 1, y: -h / 2, width: w, height: h, rx: w / 2, fill: col}, gg); mk('circle', {cx: 0, cy: 0, r: w / 2, fill: '#333'}, gg); }
      else mk('rect', {x: -w / 2, y: -h / 2, width: w, height: h, rx: w / 2, fill: col}, gg);
    };
    const k = r / 150;
    if (st === 4) {
      mk('path', {d: `M${cx - r} ${cy} Q${cx - r} ${cy - r * .8} ${cx - 8} ${cy - r * .7} Q${cx} ${cy - r * .3} ${cx + 8} ${cy - r * .7} Q${cx + r} ${cy - r * .8} ${cx + r} ${cy} Q${cx + r} ${cy + r * .8} ${cx + 8} ${cy + r * .7} Q${cx} ${cy + r * .3} ${cx - 8} ${cy + r * .7} Q${cx - r} ${cy + r * .8} ${cx - r} ${cy} Z`, fill: opt.fill || '#E3F4EA', stroke: opt.stroke || '#2E9E6A', 'stroke-width': sw}, g);
    } else if (st === 5) {
      [-1, 1].forEach(s => { mk('circle', {cx: cx + s * r * .6, cy, r: r * .55, fill: opt.fill || '#E3F4EA', stroke: opt.stroke || '#2E9E6A', 'stroke-width': sw}, g); mk('circle', {cx: cx + s * r * .6, cy, r: r * .26, fill: nuc, stroke: '#5B6B7F', 'stroke-width': 1.5}, g);
        CH.forEach(([h, c], i) => mk('path', {d: `M${cx + s * r * .6 - 18 * k + i * 12 * k} ${cy - 14 * k} q${6 * k} ${14 * k} 0 ${28 * k}`, fill: 'none', stroke: c, 'stroke-width': 3}, g)); });
      return;
    } else mk('circle', {cx, cy, r, fill: opt.fill || '#E3F4EA', stroke: opt.stroke || '#2E9E6A', 'stroke-width': sw}, g);
    if (st === 0) { mk('circle', {cx, cy, r: r * .5, fill: nuc, stroke: '#5B6B7F', 'stroke-width': 2}, g); CH.forEach(([h, c], i) => mk('path', {d: `M${cx - 36 * k + i * 22 * k} ${cy - 34 * k} q${16 * k} ${16 * k} ${-3 * k} ${34 * k} q${-16 * k} ${16 * k} ${6 * k} ${34 * k}`, fill: 'none', stroke: c, 'stroke-width': 3.5}, g)); }
    if (st === 1) { mk('circle', {cx, cy, r: r * .6, fill: 'none', stroke: '#5B6B7F', 'stroke-width': 1.5, 'stroke-dasharray': '6 6'}, g); [[-34, -22, 25], [30, -28, -35], [-24, 36, 70], [34, 30, 10]].forEach(([dx, dy, a], i) => chrom(cx + dx * k, cy + dy * k, CH[i][0] * 1.6 * k, CH[i][1], a, true)); }
    if (st === 2) { CH.forEach(([h, c], i) => chrom(cx, cy - 63 * k + i * 42 * k, h * 1.3 * k, c, 90, true)); }
    if (st === 3) { CH.forEach(([h, c], i) => { const y = cy - 57 * k + i * 38 * k; chrom(cx - 62 * k, y, h * 1.3 * k, c, 90, false); chrom(cx + 62 * k, y, h * 1.3 * k, c, 90, false); }); }
    if (st === 4) { [-1, 1].forEach(s => { mk('circle', {cx: cx + s * r * .5, cy, r: r * .33, fill: nuc, stroke: '#5B6B7F', 'stroke-width': 1.5, 'stroke-dasharray': '4 3'}, g); CH.forEach(([h, c], i) => chrom(cx + s * r * .5 - 18 * k + i * 12 * k, cy, h * .9 * k, c, 0, false, 6 * k)); }); }
  }

  window.DECK_LABS = {

    /* 단계 넘기기 */
    ms3612step(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const ST = [
        ['분열 전', '핵막이 뚜렷하고 염색체가 실처럼 풀어져 있다. 이때 DNA가 복제되어 양이 2배가 된다.', '핵 1개 · 염색체 4개(복제됨)'],
        ['전기', '핵막이 사라지고, 두 가닥의 염색분체로 된 막대 모양 염색체 4개가 나타난다.', '염색체 4개 · 염색분체 8개'],
        ['중기', '염색체 4개가 세포 가운데에 한 줄로 배열한다. 염색체를 관찰하기 가장 좋다.', '염색체 4개 · 가운데 배열'],
        ['후기', '각 염색체의 두 염색분체가 분리되어 세포의 양쪽 끝으로 4개씩 이동한다.', '양쪽에 4개씩'],
        ['말기·세포질분열', '핵막이 나타나고 염색체가 풀리며 핵이 2개가 되고, 세포질이 나누어진다.', '핵 2개 · 핵마다 4개'],
        ['딸세포 2개', '모세포와 염색체 수(4개)·모양·유전정보가 같은 딸세포 2개가 만들어졌다.', '딸세포마다 4개 = 모세포와 같음']
      ];
      let s = 0;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 40, `${s + 1}/6  ${ST[s][0]}`, {size: 24, anchor: 'middle', weight: 700});
        drawCell(API, g, s, 280, 220, 150);
        T(g, 280, 410, ST[s][2], {size: 19, anchor: 'middle', fill: '#2E9E6A', weight: 700});
        for (let i = 0; i < 6; i++) API.mk('circle', {cx: 230 + i * 20, cy: 62, r: 5, fill: i === s ? '#2F6FD0' : '#C8D0DA'}, g);
        O('msg').textContent = ST[s][1];
      }
      O('next').addEventListener('click', () => { s = Math.min(5, s + 1); draw(); });
      O('prev').addEventListener('click', () => { s = Math.max(0, s - 1); draw(); });
      draw();
    },

    /* 현미경 모식 화면 */
    ms3612scope(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const NM = ['분열 전', '전기', '중기', '후기', '말기'];
      // 격자 세포 배치 (단계): 분열 전이 가장 많다
      const GRID = [0, 0, 0, 0, 0, 0, 0, 0, 2, 1, 0, 0, 0, 2, 4, 3, 1, 0, 0, 0, 0, 0, 0, 0];
      const ORDER = [8, 15, 9, 14, 13, 16, 7];
      let q = 0, sc = 0, done = false;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#2B2B33'}, g);
        API.mk('circle', {cx: 280, cy: 220, r: 210, fill: '#F7E8E8'}, g);
        const clip = API.mk('clipPath', {id: 'ms3612clip'}, g); API.mk('circle', {cx: 280, cy: 220, r: 210}, clip);
        const gg = API.mk('g', {'clip-path': 'url(#ms3612clip)'}, g);
        GRID.forEach((st, i) => {
          const c = i % 6, r = Math.floor(i / 6), x = 110 + c * 68, y = 100 + r * 80;
          API.mk('rect', {x: x - 33, y: y - 38, width: 66, height: 76, rx: 8, fill: '#F3DADA', stroke: '#C9A3A3', 'stroke-width': 2}, gg);
          const sub = API.mk('g', {}, gg);
          drawCell(API, sub, st, x, y, 30, {sw: 1.5, fill: 'none', stroke: '#C9A3A3', nuc: '#E8B4B4'});
          sub.querySelectorAll('rect,path,circle').forEach(e => { if (e.getAttribute('fill') && e.getAttribute('fill') !== 'none' && e.tagName !== 'circle') e.setAttribute('fill', '#A3263A'); if (e.getAttribute('stroke') && e.getAttribute('fill') === 'none' && e.tagName === 'path') e.setAttribute('stroke', '#A3263A'); });
          if (i === ORDER[q] && !done) API.mk('rect', {x: x - 36, y: y - 41, width: 72, height: 82, rx: 10, fill: 'none', stroke: '#FFC107', 'stroke-width': 5}, gg);
        });
        T(g, 20, 30, done ? '끝!' : `${q + 1}/${ORDER.length}`, {size: 18, fill: '#FFFFFF', weight: 700});
        T(g, 540, 30, `점수 ${sc}`, {size: 18, fill: '#FFFFFF', anchor: 'end', weight: 700});
      }
      const pick = a => () => {
        if (done) return;
        const st = GRID[ORDER[q]], ok = a === st; if (ok) sc++;
        const why = ['핵막이 있고 염색체가 풀어져 핵만 붉게 보인다.', '굵게 뭉친 염색체가 흩어져 있다.', '염색체가 세포 가운데에 일렬로 모여 있다.', '염색체가 양쪽 끝으로 나뉘어 이동하고 있다.', '핵이 2개이고 세포가 나누어지고 있다.'][st];
        q++; if (q >= ORDER.length) done = true;
        draw();
        O('msg').textContent = (ok ? '정답! ' : `아쉽다. ${NM[st]}이다. `) + why + (done ? ` 끝! ${ORDER.length}개 중 ${sc}개를 맞혔다. 화면에서 가장 많은 세포는 분열 전 세포이다.` : '');
      };
      NM.forEach((_, i) => O('a' + i).addEventListener('click', pick(i)));
      draw(); O('msg').textContent = '노란 테두리 세포의 단계를 골라 보자.';
    },

    ms3612ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['체세포분열이 일어나기 전에 DNA가 복제된다.', true, '그래서 유전물질의 양이 2배로 늘어난다.'],
        ['전기에 핵막이 사라지고 막대 모양의 염색체가 나타난다.', true, '염색체는 두 가닥의 염색분체로 이루어져 있다.'],
        ['후기에 상동염색체가 분리되어 양쪽 끝으로 이동한다.', false, '체세포분열 후기에는 염색분체가 분리된다.'],
        ['하나의 염색체를 이루는 두 염색분체의 유전정보는 서로 같다.', true, 'DNA 복제로 만들어졌기 때문이다.'],
        ['체세포분열 결과 딸세포의 염색체 수는 모세포와 같다.', true, '사람의 체세포 46개 → 딸세포도 46개'],
        ['세포질분열은 핵분열보다 먼저 일어난다.', false, '말기에 2개의 핵이 생기면서 세포질분열이 일어난다.'],
        ['양파 뿌리 끝에서는 체세포분열이 활발하게 일어난다.', true, '그래서 분열 중인 세포를 관찰하기 좋다.'],
        ['아세트올세인 용액은 세포를 분리하기 위해 사용한다.', false, '아세트올세인 용액은 핵(염색체)을 붉게 염색한다.']
      ];
      let i = 0, sc = 0, ans = null;
      const say = m => { O('msg').textContent = m; };
      function wrap(s, n){ const out = []; let line = ''; s.split(' ').forEach(w => { if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w; }); out.push(line.trim()); return out; }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        if (i >= Q.length) { T(g, 280, 190, `${Q.length}문제 중 ${sc}문제 정답!`, {size: 30, anchor: 'middle', weight: 700, fill: '#2E7D32'}); T(g, 280, 240, '처음으로를 눌러 다시 도전해 보자.', {size: 18, anchor: 'middle'}); return; }
        T(g, 280, 40, `문제 ${i + 1} / ${Q.length}   ·   점수 ${sc}`, {size: 17, anchor: 'middle', fill: '#5B6B7F'});
        API.mk('rect', {x: 30, y: 60, width: 500, height: 150, rx: 14, fill: '#FFF6D8', stroke: '#E0B84A', 'stroke-width': 3}, g);
        const ls = wrap(Q[i][0], 22); ls.forEach((l, j) => T(g, 280, 135 - (ls.length - 1) * 16 + j * 32, l, {size: 22, anchor: 'middle', weight: 700}));
        [['○', 150, true], ['×', 410, false]].forEach(([s, x, v]) => {
          const hit = ans !== null && v === Q[i][1];
          API.mk('circle', {cx: x, cy: 310, r: 70, fill: hit ? '#E3F4E8' : '#FFFFFF', stroke: hit ? '#2E9E6A' : '#B8C2CC', 'stroke-width': 4}, g);
          T(g, x, 336, s, {size: 72, anchor: 'middle', weight: 700, fill: v ? '#2F6FD0' : '#C62828'});
        });
      }
      const pick = v => () => {
        if (i >= Q.length) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (ans !== null) return say('다음 문제를 눌러 넘어가자.');
        ans = v; const ok = v === Q[i][1]; if (ok) sc++; draw();
        say((ok ? '정답! ' : `아쉽다. 정답은 ${Q[i][1] ? '○' : '×'}. `) + Q[i][2]);
      };
      O('yes').addEventListener('click', pick(true)); O('no').addEventListener('click', pick(false));
      O('nx').addEventListener('click', () => { if (ans === null && i < Q.length) return say('먼저 ○나 ×를 골라 보자.'); i++; ans = null; draw(); say(i >= Q.length ? `끝! ${sc}문제를 맞혔다.` : '○일까, ×일까?'); });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; ans = null; draw(); say('○일까, ×일까?'); });
      draw(); say('○일까, ×일까?');
    },
  };
})();

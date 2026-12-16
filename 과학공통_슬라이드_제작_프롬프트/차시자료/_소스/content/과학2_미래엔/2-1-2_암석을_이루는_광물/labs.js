/* 2-1-2 암석을 이루는 광물 — 실험실 (덱 접두어 ms2212) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  /* 교과서 63–65쪽·지도서 157쪽 결과. 굳기는 교육과정대로 석영–방해석만 비교. */
  const M = {
    q: {n: '석영', fill: '#EEF4F8', col: '무색', short: '무색', st: null, sc: '×', clip: false, acid: false},
    f: {n: '장석', fill: '#F4D6CC', col: '흰색 또는 분홍색', short: '흰/분홍색', st: ['흰색', '#FFFFFF'], sc: '—', clip: false, acid: false},
    b: {n: '흑운모', fill: '#2E2A26', col: '검은색', short: '검은색', st: ['흰색', '#FFFFFF'], sc: '—', clip: false, acid: false},
    c: {n: '방해석', fill: '#F4F7F6', col: '무색', short: '무색', st: ['흰색', '#FFFFFF'], sc: '○', clip: false, acid: true},
    m: {n: '자철석', fill: '#3A3A3A', col: '검은색', short: '검은색', st: ['검은색', '#222222'], sc: '—', clip: true, acid: false},
    h: {n: '적철석', fill: '#4A3B3B', col: '검은색', short: '검은색', st: ['적갈색', '#8B3A2A'], sc: '—', clip: false, acid: false},
    p: {n: '황철석', fill: '#D8C25A', col: '노란색', short: '노란색', st: ['검은색', '#222222'], sc: '—', clip: false, acid: false},
    k: {n: '황동석', fill: '#C9A93A', col: '노란색', short: '노란색', st: ['녹흑색', '#2F3B2A'], sc: '—', clip: false, acid: false}};
  const gem = (API, g, x, y, s, fill) => API.mk('path', {d: `M${x} ${y + 60 * s} L${x + 18 * s} ${y} L${x + 70 * s} ${y - 8 * s} L${x + 86 * s} ${y + 60 * s} Z`, fill, stroke: '#5B6B8E', 'stroke-width': 3}, g);
  /* 시험 장면 그리기(공통) */
  function scene(API, g, T, x0, k, test){
    const S = M[k];
    if (test === 'color') { T(g, x0, 80, `색: ${S.col}`, {size: 22, weight: 700}); return; }
    if (test === 'streak') {
      API.mk('rect', {x: x0, y: 60, width: 200, height: 70, rx: 6, fill: '#EFE6DA', stroke: '#B8A890'}, g);
      if (S.st) { API.mk('path', {d: `M${x0 + 20} 110 q60 -40 160 -20`, fill: 'none', stroke: S.st[1], 'stroke-width': 10, 'stroke-linecap': 'round'}, g); T(g, x0, 160, `조흔색: ${S.st[0]}`, {size: 20, weight: 700}); }
      else T(g, x0, 160, '긁히지 않음 (조흔판보다 단단)', {size: 18, weight: 700});
      return; }
    if (test === 'scratch') {
      if (k === 'q' || k === 'c') { T(g, x0, 80, '석영 ↔ 방해석 서로 긁기', {size: 18, weight: 700}); T(g, x0, 120, k === 'c' ? '방해석에 흠집이 생겼다 (○)' : '석영은 긁히지 않았다 (×)', {size: 18, fill: k === 'c' ? '#C62828' : '#1F6FD1', weight: 700}); }
      else T(g, x0, 100, '석영과 방해석만 비교한다', {size: 18, fill: '#5B6B8E'});
      return; }
    if (test === 'clip') {
      API.mk('path', {d: S.clip ? `M${x0 + 90} 70 l40 0 l0 14 l-34 0 l0 -8 l28 0` : `M${x0 + 120} 140 l40 0 l0 14 l-34 0 l0 -8 l28 0`, fill: 'none', stroke: '#8D9AA8', 'stroke-width': 3}, g);
      T(g, x0, 175, S.clip ? '클립이 달라붙는다 (자성)' : '클립이 붙지 않는다', {size: 18, weight: 700, fill: S.clip ? '#C62828' : '#5B6B8E'}); return; }
    if (test === 'acid') {
      if (S.acid) [[30, 70], [60, 55], [90, 72], [50, 90], [80, 95]].forEach(([dx, dy]) => API.mk('circle', {cx: x0 + dx, cy: dy, r: 7, fill: '#FFFFFF', stroke: '#7FB3E0', 'stroke-width': 2}, g));
      T(g, x0, 150, S.acid ? '거품이 생긴다 (염산 반응)' : '변화 없음', {size: 18, weight: 700, fill: S.acid ? '#C62828' : '#5B6B8E'}); }
  }

  window.DECK_LABS = {
    /* 62–63쪽 탐구(과2-탐02) */
    ms2212obs(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const K = ['q', 'f', 'b', 'c', 'm'], TEST = ['color', 'streak', 'scratch', 'clip', 'acid'], ROW = ['① 색', '② 가루의 색', '③ 긁힘', '④ 클립', '⑤ 염산'];
      let ki = 0, last = null, rec = {};
      const say = s => { O('msg').textContent = s; };
      const val = (k, t) => { const S = M[k]; return t === 'color' ? S.short : t === 'streak' ? (S.st ? S.st[0] : '—') : t === 'scratch' ? S.sc : t === 'clip' ? (S.clip ? '○' : '×') : (S.acid ? '○' : '×'); };
      function draw(){
        g.innerHTML = ''; const k = K[ki];
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        gem(API, g, 40, 70, 1.4, M[k].fill); T(g, 100, 180, M[k].n, {size: 22, anchor: 'middle', weight: 700});
        if (last) scene(API, g, T, 230, k, last); else T(g, 230, 100, '관찰 버튼을 눌러 보자', {size: 18, fill: '#5B6B8E'});
        const X0 = 6, CW = 88, LW = 106, Y0 = 202, RH = 38;
        API.mk('rect', {x: X0, y: Y0, width: LW + CW * 5, height: 30, fill: '#EEF3F8'}, g);
        K.forEach((kk, j) => T(g, X0 + LW + CW * j + CW / 2, Y0 + 21, M[kk].n, {size: 16, anchor: 'middle', weight: 700, fill: kk === k ? '#C62828' : API.COL.ink}));
        TEST.forEach((t, r) => { const y = Y0 + 30 + r * RH;
          API.mk('line', {x1: X0, y1: y, x2: X0 + LW + CW * 5, y2: y, stroke: '#D5DCE3'}, g);
          T(g, X0 + 6, y + 25, ROW[r], {size: 16, weight: 700});
          K.forEach((kk, j) => { const v = rec[kk + t]; if (v) T(g, X0 + LW + CW * j + CW / 2, y + 25, v, {size: 16, anchor: 'middle', fill: v === '○' ? '#C62828' : API.COL.ink}); }); });
      }
      const run = t => { const k = K[ki]; last = t; rec[k + t] = val(k, t); draw();
        const S = M[k];
        say(t === 'color' ? `${S.n}의 색: ${S.col}` : t === 'streak' ? (S.st ? `${S.n}의 조흔색: ${S.st[0]}` : '석영은 조흔판보다 단단해서 긁히지 않는다.') :
          t === 'scratch' ? (k === 'c' ? '석영과 긁으면 방해석에 흠집 → 석영이 더 단단하다.' : k === 'q' ? '방해석과 긁어도 석영은 긁히지 않는다.' : '굳기는 석영과 방해석만 비교한다.') :
          t === 'clip' ? (S.clip ? '자철석에 클립이 달라붙는다 — 자성!' : '클립이 달라붙지 않는다.') : (S.acid ? '방해석에서 거품이 생긴다 — 염산 반응!' : '묽은 염산과 반응하지 않는다.')); };
      TEST.forEach(t => O(t).addEventListener('click', () => run(t)));
      O('next').addEventListener('click', () => { ki = (ki + 1) % K.length; last = null; draw(); say(`${M[K[ki]].n}을(를) 관찰해 보자.`); });
      O('reset').addEventListener('click', () => { ki = 0; last = null; rec = {}; draw(); say('석영부터 관찰해 보자. 표가 채워진다.'); });
      draw(); say('석영부터 관찰해 보자. 표가 채워진다.');
    },

    /* 64–65쪽: 색이 비슷한 광물을 조흔색·자성·염산 반응·굳기로 구별 */
    ms2212detect(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const ORDER = ['h', 'c', 'k', 'm', 'q', 'p', 'b', 'f'];
      let oi = 0, cand, log;
      const say = s => { O('msg').textContent = s; };
      const k = () => ORDER[oi];
      function start(){ const S = M[k()]; cand = Object.keys(M).filter(x => M[x].col === S.col); log = [`색: ${S.col}`]; }
      function draw(){
        g.innerHTML = ''; const S = M[k()];
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        gem(API, g, 30, 60, 1.3, S.fill); T(g, 86, 166, '?', {size: 30, anchor: 'middle', weight: 700, fill: '#C62828'});
        T(g, 170, 50, '관찰 기록', {size: 18, weight: 700}); log.forEach((s, j) => T(g, 170, 84 + j * 30, `· ${s}`, {size: 17}));
        T(g, 20, 240, '남은 후보', {size: 18, weight: 700});
        Object.keys(M).forEach((x, j) => { const on = cand.includes(x), cx = 20 + (j % 4) * 134, cy = 256 + Math.floor(j / 4) * 70;
          API.mk('rect', {x: cx, y: cy, width: 120, height: 52, rx: 26, fill: on ? '#FFFFFF' : '#E3E8EE', stroke: on ? '#2E9E6A' : '#C8D0D8', 'stroke-width': on ? 3 : 1.5}, g);
          T(g, cx + 60, cy + 33, M[x].n, {size: 18, anchor: 'middle', weight: on ? 700 : 400, fill: on ? API.COL.ink : '#9AA6B2'});
          if (!on) API.mk('line', {x1: cx + 24, y1: cy + 27, x2: cx + 96, y2: cy + 27, stroke: '#9AA6B2', 'stroke-width': 2}, g); });
      }
      const check = () => { if (cand.length === 1) say(`찾았다! 이 광물은 ${M[cand[0]].n}이다. 새 광물을 눌러 보자.`); };
      O('streak').addEventListener('click', () => { const S = M[k()], st = S.st ? S.st[0] : '긁히지 않음';
        if (log.some(s => s.startsWith('조흔'))) { say('이미 조흔색을 확인했다.'); return; }
        log.push(`조흔색: ${st}`); cand = cand.filter(x => (M[x].st ? M[x].st[0] : '긁히지 않음') === st); draw(); say(`조흔판에 긁었더니 ${st}.`); check(); });
      O('clip').addEventListener('click', () => { const S = M[k()];
        if (log.some(s => s.startsWith('클립'))) { say('이미 확인했다.'); return; }
        log.push(`클립: ${S.clip ? '붙음' : '붙지 않음'}`); cand = cand.filter(x => M[x].clip === S.clip); draw(); say(S.clip ? '클립이 달라붙는다!' : '클립이 붙지 않는다.'); check(); });
      O('acid').addEventListener('click', () => { const S = M[k()];
        if (log.some(s => s.startsWith('염산'))) { say('이미 확인했다.'); return; }
        log.push(`염산: ${S.acid ? '거품' : '변화 없음'}`); cand = cand.filter(x => M[x].acid === S.acid); draw(); say(S.acid ? '거품이 생긴다!' : '변화가 없다.'); check(); });
      O('scratch').addEventListener('click', () => { const kk = k();
        if (kk !== 'q' && kk !== 'c') { say('굳기 비교는 석영과 방해석처럼 색이 같은 무색 광물을 구별할 때 쓰자.'); return; }
        if (log.some(s => s.startsWith('석영과'))) { say('이미 확인했다.'); return; }
        log.push(`석영과 긁기: ${kk === 'c' ? '긁힘' : '긁히지 않음'}`); cand = cand.filter(x => x === kk); draw(); say(kk === 'c' ? '석영과 긁었더니 흠집이 생겼다 — 석영보다 무르다.' : '석영과 긁어도 흠집이 없다 — 같은 석영이다.'); check(); });
      O('nx').addEventListener('click', () => { oi = (oi + 1) % ORDER.length; start(); draw(); say('새 수수께끼 광물! 색을 보고 관찰을 시작하자.'); });
      start(); draw(); say('수수께끼 광물! 색을 보고 관찰을 시작하자.');
    }
  };
})();

/* 1-1-2 화학 반응식 — 실험실 (덱 접두어 ms3112) */
(() => {
  const COL = {H: ['#FFFFFF', '#8A97A6'], O: ['#E35D5B', '#A33533'], N: ['#4A7FD6', '#2B5AA8'], C: ['#4A4A4A', '#222222'], A: ['#F2A33A', '#B8731A'], B: ['#6CC08B', '#3E8E5C']};
  const NAME = {H: '수소', O: '산소', N: '질소', C: '탄소'};
  /* 분자 모형: 원자 배치(상대 좌표) */
  const SHAPE = {
    H2: [['H', -.65, 0], ['H', .65, 0]], O2: [['O', -.65, 0], ['O', .65, 0]], N2: [['N', -.65, 0], ['N', .65, 0]],
    H2O: [['O', 0, 0], ['H', -1, .6, .8], ['H', 1, .6, .8]], H2O2: [['O', -.65, 0], ['O', .65, 0], ['H', -1.5, .5, .8], ['H', 1.5, -.5, .8]],
    NH3: [['N', 0, 0], ['H', -1, .5, .8], ['H', 1, .5, .8], ['H', 0, 1.1, .8]], CH4: [['C', 0, 0], ['H', -1.1, 0, .8], ['H', 1.1, 0, .8], ['H', 0, -1.1, .8], ['H', 0, 1.1, .8]],
    CO2: [['C', 0, 0], ['O', -1.2, 0], ['O', 1.2, 0]],
    A: [['A', 0, 0]], B2: [['B', -.65, 0], ['B', .65, 0]], AB2: [['A', 0, 0], ['B', -1.2, 0, .85], ['B', 1.2, 0, .85]]
  };
  const ATOMS = f => { const c = {}; SHAPE[f].forEach(([e]) => { c[e] = (c[e] || 0) + 1; }); return c; };
  function api(API){
    const T = (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
    /* 화학식: 숫자는 아래 첨자(계수는 앞에 크게) */
    const F = (par, x, y, coef, f, o = {}) => {
      const sz = o.size || 22, t = API.mk('text', {x, y, 'font-size': sz, 'text-anchor': o.anchor || 'middle', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 700}, par);
      if (coef > 1) { const s = API.mk('tspan', {}, t); s.textContent = String(coef); }
      f.split(/(\d+)/).filter(Boolean).forEach(p => { const s = API.mk('tspan', /^\d+$/.test(p) ? {'font-size': sz * .65, dy: sz * .25} : {dy: 0}, t); s.textContent = p;
        if (/^\d+$/.test(p)) { const back = API.mk('tspan', {'font-size': 1, dy: -sz * .25}, t); back.textContent = '\u200b'; } });
      return t;
    };
    const M = (par, x, y, f, r = 9) => SHAPE[f].forEach(([e, dx, dy, k]) => { const [fi, st] = COL[e]; API.mk('circle', {cx: x + dx * r * 1.5, cy: y + dy * r * 1.5, r: r * (k || 1), fill: fi, stroke: st, 'stroke-width': 1.5}, par); });
    return {T, F, M};
  }

  window.DECK_LABS = {
    ms3112bal(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), {T, F, M} = api(API), g = API.mk('g', {}, svg);
      const R = [
        {nm: '물의 분해', L: ['H2O'], Rt: ['H2', 'O2'], ans: [2, 2, 1]},
        {nm: '물의 생성', L: ['H2', 'O2'], Rt: ['H2O'], ans: [2, 1, 2]},
        {nm: '암모니아 생성', L: ['N2', 'H2'], Rt: ['NH3'], ans: [1, 3, 2]},
        {nm: '메테인의 연소', L: ['CH4', 'O2'], Rt: ['CO2', 'H2O'], ans: [1, 2, 1, 2]},
        {nm: '과산화 수소 분해', L: ['H2O2'], Rt: ['H2O', 'O2'], ans: [2, 2, 1]}
      ];
      let r = R[0], co = [1, 1, 1];
      const say = m => { O('msg').textContent = m; };
      const terms = () => r.L.concat(r.Rt);
      const count = (side, off) => { const c = {}; side.forEach((f, k) => { const a = ATOMS(f); for (const e in a) c[e] = (c[e] || 0) + a[e] * co[off + k]; }); return c; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 30, r.nm, {size: 20, anchor: 'middle', weight: 700});
        const ts = terms(), n = ts.length, w = 520 / n, xs = ts.map((_, k) => 20 + w * (k + .5));
        ts.forEach((f, k) => {
          const x = xs[k];
          T(g, x, 62, `칸 ${k + 1}`, {size: 15, anchor: 'middle', fill: '#5B6B7F'});
          for (let j = 0; j < co[k]; j++) M(g, x, 100 + j * 46, f, 8);
          F(g, x, 300, co[k], f, {size: 24});
          if (k < n - 1) { const mid = (xs[k] + xs[k + 1]) / 2; T(g, mid, 300, k === r.L.length - 1 ? '→' : '+', {size: 26, anchor: 'middle', weight: 700}); }
        });
        const a = count(r.L, 0), b = count(r.Rt, r.L.length), es = Object.keys(Object.assign({}, a, b));
        T(g, 30, 344, '원자', {size: 16, fill: '#5B6B7F'}); T(g, 30, 372, '반응 전', {size: 16, fill: '#5B6B7F'}); T(g, 30, 400, '반응 후', {size: 16, fill: '#5B6B7F'});
        es.forEach((e, k) => { const x = 160 + k * 120, ok = a[e] === b[e];
          T(g, x, 344, NAME[e], {size: 17, anchor: 'middle', weight: 700});
          T(g, x, 372, `${a[e] || 0}개`, {size: 17, anchor: 'middle'}); T(g, x, 400, `${b[e] || 0}개`, {size: 17, anchor: 'middle'});
          T(g, x, 428, ok ? '같다' : '다르다', {size: 15, anchor: 'middle', fill: ok ? '#2E7D32' : '#C62828', weight: 700}); });
        return es.every(e => a[e] === b[e]);
      }
      const gcd = (x, y) => y ? gcd(y, x % y) : x;
      function upd(){
        const n = terms().length;
        for (let k = 0; k < 4; k++) { O('c' + k).disabled = k >= n; O('c' + k).style.opacity = k >= n ? .35 : 1; }
        R.forEach((x, i) => O('r' + i).classList.toggle('on', x === r));
        const ok = draw(), gg = co.slice(0, n).reduce(gcd);
        if (ok && gg === 1) say(`완성! 양쪽 원자의 종류와 개수가 같다. 계수의 비 ${co.slice(0, n).join(' : ')}가 입자 수의 비이다.`);
        else if (ok) say(`원자 수는 맞았다. 그런데 계수를 가장 간단한 정수비로 줄일 수 있다(모두 ${gg}로 나누기).`);
        else say('아직 양쪽 원자 수가 다르다. 개수가 적은 원자가 있는 칸의 계수를 늘려 보자.');
      }
      R.forEach((x, i) => O('r' + i).addEventListener('click', () => { r = x; co = terms().map(() => 1); upd(); }));
      for (let k = 0; k < 4; k++) O('c' + k).addEventListener('click', () => { if (k >= terms().length) return; co[k] = co[k] % 4 + 1; upd(); });
      upd(); say('칸 계수 단추를 누를 때마다 계수가 1→2→3→4→1로 바뀐다. 양쪽 원자 수를 맞춰 보자.');
    },

    ms3112model(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), {T, F, M} = api(API), g = API.mk('g', {}, svg);
      /* before/after: [화학식, 개수], ch: 보기 [[계수,식]...], '→' 위치 */
      const Q = [
        {bef: [['A', 3], ['B2', 4]], aft: [['AB2', 3], ['B2', 1]], ch: [
          {L: [[3, 'A'], [4, 'B2']], R: [[3, 'AB2'], [1, 'B2']]}, {L: [[3, 'A'], [3, 'B2']], R: [[3, 'AB2']]}, {L: [[1, 'A'], [1, 'B2']], R: [[1, 'AB2']]}], ans: 2,
          why: ['반응하지 않고 남은 물질은 화학 반응식에 쓰지 않는다.', '계수는 가장 간단한 정수비로 나타낸다.', '남은 B₂는 빼고, 3 : 3 : 3을 1 : 1 : 1로 줄였다.']},
        {bef: [['H2', 4], ['O2', 3]], aft: [['H2O', 4], ['O2', 1]], ch: [
          {L: [[4, 'H2'], [3, 'O2']], R: [[4, 'H2O'], [1, 'O2']]}, {L: [[2, 'H2'], [1, 'O2']], R: [[2, 'H2O']]}, {L: [[4, 'H2'], [2, 'O2']], R: [[4, 'H2O']]}], ans: 1,
          why: ['남은 산소 분자 1개는 반응에 참여하지 않았다.', '반응한 것은 수소 4 : 산소 2 : 물 4 = 2 : 1 : 2이다.', '원자 수는 맞지만 가장 간단한 정수비가 아니다.']},
        {bef: [['N2', 2], ['H2', 6]], aft: [['NH3', 4]], ch: [
          {L: [[2, 'N2'], [6, 'H2']], R: [[4, 'NH3']]}, {L: [[1, 'N2'], [3, 'H2']], R: [[2, 'NH3']]}, {L: [[1, 'N2'], [1, 'H2']], R: [[1, 'NH3']]}], ans: 1,
          why: ['원자 수는 맞지만 2로 나누어 가장 간단한 정수비로 써야 한다.', '2 : 6 : 4를 가장 간단히 하면 1 : 3 : 2이다.', '양쪽 원자 수가 다르다(수소 2개 → 3개).']}
      ];
      let i = 0, done = false, sc = 0, pick = -1;
      const say = m => { O('msg').textContent = m; };
      function boxM(x, title, items){
        API.mk('rect', {x, y: 14, width: 250, height: 196, rx: 12, fill: '#FFFFFF', stroke: '#B8C2CC', 'stroke-width': 2}, g);
        T(g, x + 125, 40, title, {size: 17, anchor: 'middle', weight: 700});
        let k = 0; items.forEach(([f, n]) => { for (let j = 0; j < n; j++, k++) M(g, x + 45 + (k % 4) * 54, 78 + Math.floor(k / 4) * 46, f, 8); });
      }
      function eq(y, c, lab, st){
        API.mk('rect', {x: 20, y: y - 30, width: 520, height: 44, rx: 10, fill: st === 'ok' ? '#E3F4E8' : st === 'no' ? '#FDE7E7' : '#FFFFFF', stroke: '#C8D0D8'}, g);
        T(g, 46, y, lab, {size: 20, weight: 700, anchor: 'middle'});
        let x = 90; const part = (arr) => arr.forEach(([n, f], k) => { F(g, x, y, n, f, {size: 21, anchor: 'start'}); x += ((n > 1 ? String(n) : '') + f).length * 13 + 12; if (k < arr.length - 1) { T(g, x, y, '+', {size: 21}); x += 24; } });
        part(c.L); T(g, x, y, '→', {size: 21, weight: 700}); x += 34; part(c.R);
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        if (i >= Q.length) { T(g, 280, 200, `3문제 중 ${sc}문제 정답!`, {size: 30, anchor: 'middle', weight: 700, fill: '#2E7D32'}); T(g, 280, 250, '반응한 입자만, 가장 간단한 정수비로!', {size: 20, anchor: 'middle'}); return; }
        const q = Q[i];
        boxM(20, '반응 전', q.bef); boxM(290, '반응 후', q.aft);
        T(g, 280, 120, '→', {size: 30, anchor: 'middle', weight: 700});
        ['가', '나', '다'].forEach((lab, k) => eq(262 + k * 58, q.ch[k], lab, done ? (k === q.ans ? 'ok' : k === pick ? 'no' : '') : ''));
        T(g, 280, 430, `${i + 1} / 3`, {size: 15, anchor: 'middle', fill: '#5B6B7F'});
      }
      const choose = k => () => {
        if (i >= Q.length) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 문제로 넘어가자.');
        done = true; pick = k; const ok = k === Q[i].ans; if (ok) sc++; draw();
        say((ok ? '정답! ' : `아쉽다. ${'가나다'[k]}: `) + Q[i].why[k] + (ok ? '' : ` 정답은 ${'가나다'[Q[i].ans]}.`));
      };
      [0, 1, 2].forEach(k => O('ch' + k).addEventListener('click', choose(k)));
      O('nx').addEventListener('click', () => { if (i >= Q.length) return say('다 풀었다.'); if (!done) return say('먼저 가·나·다 중 하나를 고르자.'); i++; done = false; pick = -1; draw(); say(i >= Q.length ? `끝! ${sc}문제를 맞혔다.` : `${i + 1}번 문제다.`); });
      O('reset').addEventListener('click', () => { i = 0; done = false; sc = 0; pick = -1; draw(); say('반응 전후 모형을 보고 알맞은 화학 반응식을 고르자.'); });
      draw(); say('반응 전후 모형을 보고 알맞은 화학 반응식을 고르자.');
    },
  };
})();

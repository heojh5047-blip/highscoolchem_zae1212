/* 4-2-1 물질을 구성하는 입자 — 실험실 (덱 접두어 ms2421) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const COL = {H: '#FFFFFF', O: '#E35D5B', C: '#4A4F57', N: '#4C7BD9', Cl: '#6CC070', Cu: '#E0904A', Fe: '#9AA0A8', Na: '#7E6BC4', K: '#B07CC6'};
  const NM = {H: '수소', O: '산소', C: '탄소', N: '질소', Cl: '염소'};
  const RAD = {H: 13, O: 19, C: 19, N: 19, Cl: 22, Cu: 20, Fe: 20, Na: 15, K: 19};
  const SUP = {'0': '⁰', '1': '¹', '2': '²', '3': '³', '+': '⁺', '-': '⁻'}, SUB = {'2': '₂', '3': '₃', '4': '₄'};
  /* 'SO4^2-' 형식: 원소 뒤 숫자는 아래 첨자, ^ 뒤는 위 첨자 */
  const uni = f => { const [a, b] = f.split('^'); return a.replace(/\d/g, d => SUB[d]) + (b ? [...b].map(c => SUP[c]).join('') : ''); };
  function formula(API, par, x, y, f, size){
    const t = API.mk('text', {x, y, 'font-size': size, 'text-anchor': 'middle', fill: API.COL.ink, 'font-weight': 700}, par);
    const [a, b] = f.split('^'), small = Math.round(size * 0.62), off = Math.round(size * 0.24);
    a.match(/[A-Z][a-z]?|\d+/g).forEach(p => {
      if (/\d/.test(p)) { const s = API.mk('tspan', {'font-size': small, dy: off}, t); s.textContent = p; const r = API.mk('tspan', {dy: -off}, t); r.textContent = '\u200b'; }
      else { const s = API.mk('tspan', {}, t); s.textContent = p; }
    });
    if (b) { const s = API.mk('tspan', {'font-size': small, dy: -off * 1.6}, t); s.textContent = b.replace('-', '−'); }
    return t;
  }
  const atom = (API, par, el, x, y, k = 1) => API.mk('circle', {cx: x, cy: y, r: RAD[el] * k, fill: COL[el], stroke: '#3B4A5E', 'stroke-width': 2}, par);
  const SHAPE = {
    H2O: [['O', 0, -6], ['H', -28, 16], ['H', 28, 16]], NH3: [['N', 0, 0], ['H', -28, 16], ['H', 28, 16], ['H', 0, -30]], CO2: [['O', -36, 0], ['C', 0, 0], ['O', 36, 0]],
    CO: [['C', -16, 0], ['O', 18, 0]], HCl: [['H', -18, 0], ['Cl', 14, 0]], O2: [['O', -17, 0], ['O', 17, 0]], CH4: [['C', 0, 0], ['H', -26, -22], ['H', 26, -22], ['H', -26, 22], ['H', 26, 22]]};

  window.DECK_LABS = {
    ms2421mol(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [['물', 'H2O', ['H2O', 'HO2', 'H2O2']], ['암모니아', 'NH3', ['N3H', 'NH3', 'NH4']], ['이산화 탄소', 'CO2', ['CO', 'C2O', 'CO2']], ['일산화 탄소', 'CO', ['CO', 'CO2', 'C2O']],
        ['염화 수소', 'HCl', ['H2Cl', 'HCl2', 'HCl']], ['산소', 'O2', ['O', 'O2', 'O3']], ['메테인', 'CH4', ['CH4', 'C4H', 'CH2']]];
      let i = 0, done = false, split = false, ok = 0, pickN = -1;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 20, 34, `${i + 1} / ${Q.length}  ${done ? Q[i][0] + ' 분자' : '이 분자의 화학식은?'}`, {size: 21, weight: 700});
        T(g, 540, 34, `맞힌 수 ${ok}`, {size: 17, anchor: 'end', weight: 700});
        API.mk('rect', {x: 60, y: 56, width: 440, height: 190, rx: 14, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        const sh = SHAPE[Q[i][1]];
        if (!split) sh.forEach(([el, dx, dy]) => atom(API, g, el, 280 + dx * 1.8, 150 + dy * 1.8, 1.8));
        else { sh.forEach(([el], k) => atom(API, g, el, 280 + (k - (sh.length - 1) / 2) * 84, 150, 1.4)); T(g, 280, 232, `${Q[i][0]}의 성질이 사라진다`, {size: 17, anchor: 'middle', fill: '#C62828', weight: 700}); }
        const els = [...new Set(sh.map(a => a[0]))];
        els.forEach((el, k) => { atom(API, g, el, 80 + k * 120, 276, 0.7); T(g, 96 + k * 120, 282, NM[el], {size: 17}); });
        Q[i][2].forEach((f, k) => {
          const x = 40 + k * 168, right = f === Q[i][1], sel = k === pickN;
          API.mk('rect', {x, y: 310, width: 148, height: 84, rx: 12, fill: done && right ? '#E8F5EE' : done && sel ? '#FDECEA' : '#FFFFFF', stroke: done && right ? '#2E9E6A' : '#9AA6B2', 'stroke-width': 2.5}, g);
          formula(API, g, x + 74, 364, f, 34);
          T(g, x + 74, 420, `보기 ${k + 1}`, {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        });
      }
      [0, 1, 2].forEach(k => O('a' + k).addEventListener('click', () => {
        if (done) return say('이미 골랐다. 다음 분자로 넘어가자.');
        done = true; pickN = k; const good = Q[i][2][k] === Q[i][1]; if (good) ok++; draw();
        const cnt = {}; SHAPE[Q[i][1]].forEach(([el]) => { cnt[el] = (cnt[el] || 0) + 1; });
        const parts = Object.keys(cnt).map(el => `${NM[el]} 원자 ${cnt[el]}개`).join(', ');
        say(`${good ? '정답!' : '아쉽다.'} ${Q[i][0]} 분자 = ${parts} → ${uni(Q[i][1])}`);
      }));
      O('split').addEventListener('click', () => {
        split = !split; draw();
        say(split ? `분자를 원자로 나누었다. 원자로 나누어지면 ${Q[i][0]}의 성질은 나타나지 않는다.` : '다시 분자로 합쳤다.');
      });
      O('nx').addEventListener('click', () => {
        if (!done) return say('먼저 화학식을 골라 보자.');
        i = (i + 1) % Q.length; if (i === 0) ok = 0; done = false; split = false; pickN = -1; draw(); say('원자의 종류와 개수를 세어 보자.');
      });
      draw(); say('원자의 종류와 개수를 세어 보자.');
    },

    ms2421ion(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const TG = [['Na', '나트륨', 11, 1], ['Cl', '염소', 17, -1], ['Mg', '마그네슘', 12, 2], ['O', '산소', 8, -2], ['Li', '리튬', 3, 1], ['F', '플루오린', 9, -1]];
      const NEG = {'염소': '염화 이온', '산소': '산화 이온', '플루오린': '플루오린화 이온'};
      let t = 0, e = TG[0][2], chk = false;
      const say = m => { O('msg').textContent = m; };
      const ionF = (s, q) => q === 0 ? s : `${s}^${Math.abs(q) > 1 ? Math.abs(q) : ''}${q > 0 ? '+' : '-'}`;
      const ionName = (nm, q) => q === 0 ? `${nm} 원자` : q > 0 ? `${nm} 이온` : NEG[nm];
      function draw(){
        g.innerHTML = '';
        const [s, nm, p, q0] = TG[t], q = p - e;
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 20, 34, `목표: ${ionName(nm, q0)}`, {size: 22, weight: 700});
        const cx = 190, cy = 220;
        API.mk('circle', {cx, cy, r: 140, fill: 'none', stroke: '#9AA6B2', 'stroke-width': 2, 'stroke-dasharray': '8 6'}, g);
        API.mk('circle', {cx, cy, r: 34, fill: '#E35D5B', stroke: '#3B4A5E', 'stroke-width': 2}, g);
        T(g, cx, cy + 8, `+${p}`, {size: 22, weight: 700, anchor: 'middle', fill: '#FFFFFF'});
        for (let k = 0; k < e; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / e; API.mk('circle', {cx: cx + 140 * Math.cos(a), cy: cy + 140 * Math.sin(a), r: 9, fill: '#4C7BD9', stroke: '#3B4A5E', 'stroke-width': 1.5}, g); }
        T(g, 370, 96, `${nm} (${s})`, {size: 22, weight: 700});
        T(g, 370, 136, `양성자 ${p}개 (+${p})`, {size: 18});
        T(g, 370, 168, `전자 ${e}개 (−${e})`, {size: 18});
        T(g, 370, 208, `전체 전하: ${q === 0 ? '0 (중성)' : (q > 0 ? '+' : '−') + Math.abs(q)}`, {size: 18, weight: 700, fill: q > 0 ? '#C62828' : q < 0 ? '#1F6FB2' : API.COL.ink});
        T(g, 370, 256, q === 0 ? '원자' : q > 0 ? '양이온' : '음이온', {size: 24, weight: 700, fill: q > 0 ? '#C62828' : q < 0 ? '#1F6FB2' : API.COL.ink});
        formula(API, g, 440, 320, ionF(s, q), 44);
        T(g, 440, 364, ionName(nm, q), {size: 20, anchor: 'middle', weight: 700});
        if (chk) T(g, 440, 410, q === q0 ? '성공!' : '다시!', {size: 26, anchor: 'middle', weight: 700, fill: q === q0 ? '#2E7D32' : '#C62828'});
      }
      O('e-').addEventListener('click', () => {
        const [, , p] = TG[t]; if (e <= p - 3) return say('이 실험실에서는 전자를 3개까지만 잃을 수 있다.');
        e--; chk = false; draw(); const q = p - e; say(q > 0 ? `전자를 잃었다. (+)전하가 더 많아 양이온이다.` : q === 0 ? '전자 수가 양성자수와 같아 중성 원자이다.' : '전자를 하나 덜었다.');
      });
      O('e+').addEventListener('click', () => {
        const [, , p] = TG[t]; if (e >= p + 3) return say('이 실험실에서는 전자를 3개까지만 얻을 수 있다.');
        e++; chk = false; draw(); const q = p - e; say(q < 0 ? `전자를 얻었다. (−)전하가 더 많아 음이온이다.` : q === 0 ? '전자 수가 양성자수와 같아 중성 원자이다.' : '전자를 하나 더했다.');
      });
      O('chk').addEventListener('click', () => {
        chk = true; draw(); const [s, nm, p, q0] = TG[t], q = p - e;
        if (q === q0) return say(`정답! ${nm} 원자가 전자 ${Math.abs(q0)}개를 ${q0 > 0 ? '잃어' : '얻어'} ${ionName(nm, q0)}(${uni(ionF(s, q0))})이 되었다.`);
        say(q0 > 0 ? `${ionName(nm, q0)}은 전자 ${q0}개를 잃어야 한다.` : `${ionName(nm, q0)}은 전자 ${-q0}개를 얻어야 한다.`);
      });
      O('nx').addEventListener('click', () => { t = (t + 1) % TG.length; e = TG[t][2]; chk = false; draw(); say(`${ionName(TG[t][1], TG[t][3])}을 만들어 보자.`); });
      draw(); say(`${ionName(TG[0][1], TG[0][3])}을 만들어 보자.`);
    },

    ms2421kind(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const IT = [['구리', 'at', 'Cu', '구리 원자가 규칙적으로 배열되어 있다.'], ['물', 'mo', 'H2O', '물 분자가 모여 있다.'], ['염화 나트륨', 'io', ['Na', 'Cl'], '나트륨 이온과 염화 이온이 번갈아 배열되어 있다.'],
        ['산소', 'mo', 'O2', '산소 원자 2개가 결합한 산소 분자로 존재한다.'], ['철', 'at', 'Fe', '철 원자가 규칙적으로 배열되어 있다.'], ['이산화 탄소', 'mo', 'CO2', '이산화 탄소 분자로 존재한다.'],
        ['염화 칼륨', 'io', ['K', 'Cl'], '칼륨 이온과 염화 이온으로 이루어져 있다.']];
      const LB = {at: '원자', mo: '분자', io: '이온'}, SPOT = [[150, 150], [280, 130], [410, 155], [160, 255], [300, 250], [420, 265]];
      let i = 0, sc = 0, done = false, res = [];
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        for (let k = 0; k < IT.length; k++) API.mk('rect', {x: 20 + k * 74, y: 10, width: 64, height: 24, rx: 6, fill: res[k] === undefined ? '#FFFFFF' : res[k] ? '#2E9E6A' : '#E35D5B', stroke: '#9AA6B2', 'stroke-width': k === i ? 3 : 1.5}, g);
        if (i >= IT.length) { T(g, 280, 210, `${sc} / ${IT.length}`, {size: 48, anchor: 'middle', weight: 700, fill: '#2E7D32'}); T(g, 280, 260, '물질은 원자, 분자, 이온 등으로 존재한다.', {size: 20, anchor: 'middle'}); return; }
        const [nm, kind, m] = IT[i];
        T(g, 30, 70, `${i + 1}. ${nm}`, {size: 24, weight: 700});
        API.mk('rect', {x: 70, y: 90, width: 420, height: 230, rx: 14, fill: '#F6F8FB', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        if (kind === 'at') for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) atom(API, g, m, 130 + c * 60, 140 + r * 64);
        else if (kind === 'io') for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
          const pos = (r + c) % 2 === 0, el = pos ? m[0] : m[1], x = 130 + c * 60, y = 140 + r * 64;
          atom(API, g, el, x, y); T(g, x, y + 6, pos ? '+' : '−', {size: 18, anchor: 'middle', weight: 700, fill: pos ? '#FFFFFF' : '#1E2533'});
        }
        else SPOT.forEach(([x, y]) => SHAPE[m].forEach(([el, dx, dy]) => atom(API, g, el, x + dx, y + dy)));
        if (done) T(g, 280, 372, `${LB[kind]} — ${res[i] ? '정답!' : '다시 보자.'}`, {size: 24, anchor: 'middle', weight: 700, fill: res[i] ? '#2E7D32' : '#C62828'});
      }
      const pick = v => {
        if (i >= IT.length) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 물질로 넘어가자.');
        done = true; const ok = v === IT[i][1]; res[i] = ok; if (ok) sc++; draw();
        say(`${ok ? '정답!' : '아쉽다.'} ${IT[i][0]}: ${LB[IT[i][1]]}. ${IT[i][3]}`);
      };
      O('at').addEventListener('click', () => pick('at'));
      O('mo').addEventListener('click', () => pick('mo'));
      O('io').addEventListener('click', () => pick('io'));
      O('nx').addEventListener('click', () => {
        if (i >= IT.length) return say('다 풀었다.');
        if (!done) return say('먼저 입자를 골라 보자.');
        i++; done = false; draw(); say(i >= IT.length ? `끝! ${IT.length}개 중 ${sc}개를 맞혔다.` : '입자 모형을 잘 살펴보자.');
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('입자 모형을 잘 살펴보자.'); });
      draw(); say('입자 모형을 잘 살펴보자.');
    }
  };
})();

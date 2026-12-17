/* 4-1-1 원소와 화합물 — 실험실 (덱 접두어 ms2411) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const COL = {H: '#FFFFFF', O: '#E35D5B', C: '#4A4F57', N: '#4C7BD9', Cu: '#E0904A', Na: '#7E6BC4', Cl: '#6CC070', He: '#F2D35B'};
  const RAD = {H: 13, O: 19, C: 19, N: 19, Cu: 22, Na: 15, Cl: 22, He: 15};
  const SHAPE = {
    H2: [['H', -12, 0], ['H', 12, 0]], O2: [['O', -16, 0], ['O', 16, 0]], N2: [['N', -16, 0], ['N', 16, 0]],
    O3: [['O', -30, 10], ['O', 0, -8], ['O', 30, 10]], H2O: [['O', 0, -4], ['H', -24, 14], ['H', 24, 14]],
    CO2: [['O', -34, 0], ['C', 0, 0], ['O', 34, 0]], NH3: [['N', 0, 0], ['H', -26, 14], ['H', 26, 14], ['H', 0, -26]],
    CH4: [['C', 0, 0], ['H', -24, -20], ['H', 24, -20], ['H', -24, 20], ['H', 24, 20]]};
  const SUB = {'2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈'};
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const uni = f => f.replace(/\d/g, d => SUB[d]);
  /* 화학식을 아래 첨자로 그리기 */
  function formula(API, par, x, y, f, size, anchor){
    const t = API.mk('text', {x, y, 'font-size': size, 'text-anchor': anchor || 'middle', fill: API.COL.ink, 'font-weight': 700}, par);
    f.match(/[A-Z][a-z]?|\d+/g).forEach(p => {
      const s = API.mk('tspan', /\d/.test(p) ? {'font-size': Math.round(size * 0.62), dy: Math.round(size * 0.22)} : {dy: 0}, t);
      s.textContent = p;
      if (/\d/.test(p)) { const back = API.mk('tspan', {dy: -Math.round(size * 0.22)}, t); back.textContent = '\u200b'; }
    });
    return t;
  }
  function atom(API, par, el, x, y){
    API.mk('circle', {cx: x, cy: y, r: RAD[el], fill: COL[el], stroke: '#3B4A5E', 'stroke-width': 2}, par);
  }

  window.DECK_LABS = {
    ms2411sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const ITEMS = [
        ['구리', 'lat', 'Cu', true, '구리 입자 한 가지로만 이루어져 있다.'],
        ['물', 'mol', 'H2O', false, '수소와 산소, 서로 다른 두 종류의 원자로 이루어져 있다.'],
        ['산소', 'mol', 'O2', true, '산소 원자 한 가지로만 이루어져 있다.'],
        ['염화 나트륨', 'salt', '', false, '나트륨과 염소, 서로 다른 두 종류의 입자로 이루어져 있다.'],
        ['헬륨', 'gas', 'He', true, '헬륨 입자 한 가지로만 이루어져 있다.'],
        ['이산화 탄소', 'mol', 'CO2', false, '탄소와 산소, 두 종류의 원자로 이루어져 있다.'],
        ['수소', 'mol', 'H2', true, '수소 원자 한 가지로만 이루어져 있다.'],
        ['암모니아', 'mol', 'NH3', false, '질소와 수소, 두 종류의 원자로 이루어져 있다.']];
      const SPOT = [[130, 170], [270, 150], [410, 175], [150, 280], [290, 270], [420, 290]];
      let i = 0, sc = 0, done = false, res = [];
      const say = m => { O('msg').textContent = m; };
      function model(it){
        const [, kind, f] = it;
        if (kind === 'lat') { for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) atom(API, g, 'Cu', 130 + c * 60, 160 + r * 58); }
        else if (kind === 'salt') { for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) atom(API, g, (r + c) % 2 ? 'Cl' : 'Na', 130 + c * 60, 160 + r * 58); }
        else if (kind === 'gas') SPOT.forEach(([x, y]) => atom(API, g, 'He', x, y));
        else SPOT.forEach(([x, y]) => SHAPE[f].forEach(([el, dx, dy]) => atom(API, g, el, x + dx, y + dy)));
      }
      function legend(it){
        const els = it[1] === 'salt' ? ['Na', 'Cl'] : it[1] === 'mol' ? [...new Set(SHAPE[it[2]].map(a => a[0]))] : [it[2]];
        const NM = {H: '수소', O: '산소', C: '탄소', N: '질소', Cu: '구리', Na: '나트륨', Cl: '염소', He: '헬륨'};
        els.forEach((el, k) => { atom(API, g, el, 40 + k * 120, 368); T(g, 40 + k * 120 + 26, 374, NM[el], {size: 17}); });
      }
      function draw(){
        g.innerHTML = '';
        for (let k = 0; k < ITEMS.length; k++) {
          const f = res[k] === undefined ? '#FFFFFF' : res[k] ? '#2E9E6A' : '#E35D5B';
          API.mk('rect', {x: 16 + k * 66, y: 10, width: 58, height: 26, rx: 6, fill: f, stroke: '#9AA6B2', 'stroke-width': k === i && i < ITEMS.length ? 3 : 1.5}, g);
        }
        if (i >= ITEMS.length) {
          T(g, 280, 210, `${sc} / ${ITEMS.length}`, {size: 48, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 260, '한 종류의 입자 → 원소, 서로 다른 입자 → 화합물', {size: 20, anchor: 'middle'});
          return;
        }
        const it = ITEMS[i];
        API.mk('rect', {x: 70, y: 110, width: 420, height: 220, rx: 14, fill: '#F6F8FB', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 30, 80, done ? `${i + 1}. ${it[0]}` : `${i + 1}. 이 물질은?`, {size: 22, weight: 700});
        model(it); legend(it);
        if (done) T(g, 280, 420, `${it[3] ? '원소' : '화합물'} — ${res[i] ? '정답!' : '다시 보자.'}`, {size: 22, anchor: 'middle', weight: 700, fill: res[i] ? '#2E7D32' : '#C62828'});
      }
      const pick = v => {
        if (i >= ITEMS.length) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 물질로 넘어가자.');
        done = true; const ok = v === ITEMS[i][3]; res[i] = ok; if (ok) sc++; draw();
        say(`${ok ? '정답!' : '아쉽다.'} ${jo(ITEMS[i][0], '은', '는')} ${ITEMS[i][3] ? '원소' : '화합물'}이다. ${ITEMS[i][4]}`);
      };
      O('el').addEventListener('click', () => pick(true));
      O('cp').addEventListener('click', () => pick(false));
      O('nx').addEventListener('click', () => {
        if (i >= ITEMS.length) return say('다 풀었다.');
        if (!done) return say('먼저 원소인지 화합물인지 고르자.');
        i++; done = false; draw(); say(i >= ITEMS.length ? `끝! ${ITEMS.length}개 중 ${sc}개를 맞혔다.` : '입자의 종류가 몇 가지인지 세어 보자.');
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('입자의 종류가 몇 가지인지 세어 보자.'); });
      draw(); say('입자의 종류가 몇 가지인지 세어 보자.');
    },

    ms2411sym(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const EL = [['수소', 'H'], ['헬륨', 'He'], ['리튬', 'Li'], ['질소', 'N'], ['산소', 'O'], ['플루오린', 'F'], ['네온', 'Ne'], ['나트륨', 'Na'], ['마그네슘', 'Mg'],
        ['알루미늄', 'Al'], ['인', 'P'], ['황', 'S'], ['칼륨', 'K'], ['칼슘', 'Ca'], ['철', 'Fe'], ['구리', 'Cu'], ['은', 'Ag'], ['금', 'Au']];
      const LOOK = {H: ['He', 'Hg', 'Li'], He: ['H', 'Ne', 'Hl'], Li: ['L', 'Na', 'Lt'], N: ['Ne', 'Na', 'Ni'], O: ['Ox', 'S', 'Au'], F: ['Fe', 'Fl', 'P'], Ne: ['N', 'Na', 'He'],
        Na: ['N', 'Nt', 'K'], Mg: ['Ma', 'Mn', 'Ag'], Al: ['Au', 'Ag', 'Am'], P: ['K', 'Po', 'S'], S: ['Su', 'Hw', 'O'], K: ['Ca', 'Na', 'Kl'], Ca: ['K', 'Cl', 'Cu'],
        Fe: ['F', 'Ch', 'Cu'], Cu: ['Gu', 'Ca', 'Fe'], Ag: ['Au', 'Al', 'Eu'], Au: ['Ag', 'Al', 'Go']};
      const GOAL = 12;
      let order = [], k = 0, pos = 0, tries = 0, opts = [], last = null;
      const say = m => { O('msg').textContent = m; };
      const shuffle = a => { for (let n = a.length - 1; n > 0; n--) { const j = Math.floor(Math.random() * (n + 1)); [a[n], a[j]] = [a[j], a[n]]; } return a; };
      function deal(){ const sym = EL[order[k % EL.length]][1]; opts = shuffle([sym, ...LOOK[sym]]); last = null; }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const nm = EL[order[k % EL.length]][0];
        T(g, 280, 50, pos >= GOAL ? '도착!' : `원소 이름: ${nm}`, {size: 28, weight: 700, anchor: 'middle'});
        opts.forEach((s, n) => {
          const x = 30 + n * 128, good = last !== null && s === EL[order[k % EL.length]][1], bad = last === n && !good;
          API.mk('rect', {x, y: 80, width: 112, height: 130, rx: 12, fill: good ? '#E8F5EE' : bad ? '#FDECEA' : '#FFFFFF', stroke: good ? '#2E9E6A' : bad ? '#E35D5B' : '#9AA6B2', 'stroke-width': 3}, g);
          T(g, x + 56, 160, s, {size: 44, weight: 700, anchor: 'middle'});
          T(g, x + 56, 232, `카드 ${n + 1}`, {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        });
        T(g, 30, 290, '말판', {size: 18, weight: 700});
        for (let c = 0; c < GOAL; c++) {
          API.mk('rect', {x: 30 + c * 42, y: 306, width: 38, height: 44, rx: 6, fill: c < pos ? '#DCEEFB' : '#FFFFFF', stroke: '#9AA6B2', 'stroke-width': 1.5}, g);
        }
        API.mk('circle', {cx: 30 + Math.min(pos, GOAL - 1) * 42 + 19, cy: 328, r: 13, fill: '#E35D5B', stroke: '#3B4A5E', 'stroke-width': 2}, g);
        T(g, 30, 396, `맞힌 수 ${pos} · 시도 ${tries}`, {size: 19, weight: 700});
      }
      function start(){ order = shuffle(EL.map((_, n) => n)); k = 0; pos = 0; tries = 0; deal(); draw(); say('원소 이름에 맞는 원소 기호 카드를 고르자.'); }
      [0, 1, 2, 3].forEach(n => O('c' + n).addEventListener('click', () => {
        if (pos >= GOAL) return say(`${tries}번 만에 도착했다! 처음으로를 눌러 다시 해 보자.`);
        const [nm, sym] = EL[order[k % EL.length]], ok = opts[n] === sym; tries++; last = n;
        if (ok) pos++;
        draw();
        const msg = ok ? `정답! ${nm}의 원소 기호는 ${sym}. 말이 한 칸 간다.` : `아쉽다. ${nm}의 원소 기호는 ${sym}.`;
        setTimeout(() => { k++; if (pos < GOAL) deal(); draw(); }, 900);
        say(pos >= GOAL ? `${msg} 도착! ${tries}번 만에 12칸을 갔다.` : msg);
      }));
      O('reset').addEventListener('click', start);
      start();
    },

    ms2411build(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const TG = [['물', 'H2O', {H: 2, O: 1}], ['이산화 탄소', 'CO2', {C: 1, O: 2}], ['수소', 'H2', {H: 2}], ['메테인', 'CH4', {C: 1, H: 4}],
        ['암모니아', 'NH3', {N: 1, H: 3}], ['오존', 'O3', {O: 3}], ['질소', 'N2', {N: 2}], ['산소', 'O2', {O: 2}]];
      const NM = {H: '수소', C: '탄소', N: '질소', O: '산소'}, ORD = ['C', 'N', 'H', 'O'];
      let t = 0, box = [], chk = false, ok = 0;
      const say = m => { O('msg').textContent = m; };
      const cnt = () => { const c = {}; box.forEach(e => { c[e] = (c[e] || 0) + 1; }); return c; };
      const fml = c => ORD.filter(e => c[e]).map(e => e + (c[e] > 1 ? c[e] : '')).join('');
      const same = (a, b) => { const ks = new Set([...Object.keys(a), ...Object.keys(b)]); return [...ks].every(e => (a[e] || 0) === (b[e] || 0)); };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 24, 40, `목표 ${t + 1} / ${TG.length}: ${TG[t][0]}`, {size: 24, weight: 700});
        T(g, 536, 40, `성공 ${ok}`, {size: 18, weight: 700, anchor: 'end'});
        API.mk('rect', {x: 24, y: 64, width: 512, height: 200, rx: 14, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        if (!box.length) T(g, 280, 172, '원자 단추를 눌러 넣어 보자.', {size: 20, anchor: 'middle', fill: '#5B6B7F'});
        box.forEach((e, n) => atom(API, g, e, 70 + (n % 8) * 60, 120 + Math.floor(n / 8) * 80));
        const c = cnt();
        T(g, 24, 310, '지금 화학식', {size: 18, weight: 700, fill: '#5B6B7F'});
        if (box.length) formula(API, g, 280, 344, fml(c), 44);
        const parts = ORD.filter(e => c[e]).map(e => `${NM[e]} ${c[e]}개`).join(', ');
        T(g, 280, 386, parts || '—', {size: 18, anchor: 'middle'});
        if (chk) T(g, 280, 424, same(c, TG[t][2]) ? (Object.keys(c).length > 1 ? '성공! 화합물' : '성공! 원소') : '다시!', {size: 22, anchor: 'middle', weight: 700, fill: same(c, TG[t][2]) ? '#2E7D32' : '#C62828'});
      }
      ORD.forEach(e => O(e).addEventListener('click', () => {
        if (box.length >= 8) return say('원자는 8개까지 넣을 수 있다. 비우기를 눌러 보자.');
        box.push(e); chk = false; draw(); say(`${NM[e]} 원자를 넣었다. 지금 화학식: ${uni(fml(cnt()))}`);
      }));
      O('chk').addEventListener('click', () => {
        if (!box.length) return say('먼저 원자를 넣자.');
        if (chk) return say('이미 확인했다. 다음 물질로 넘어가자.');
        chk = true; const c = cnt(), good = same(c, TG[t][2]); if (good) ok++; draw();
        const kinds = Object.keys(c).length;
        say(good ? `정답! ${TG[t][0]}의 화학식은 ${uni(TG[t][1])}. 원자 종류가 ${kinds}가지이므로 ${kinds > 1 ? '화합물' : '원소'}이다.`
          : `지금은 ${uni(fml(c))}. ${jo(TG[t][0], '을', '를')} 이루는 원자의 종류와 개수를 다시 생각해 보자.`);
      });
      O('clr').addEventListener('click', () => { box = []; chk = false; draw(); say('비웠다. 다시 원자를 넣어 보자.'); });
      O('nx').addEventListener('click', () => { t = (t + 1) % TG.length; box = []; chk = false; draw(); say(`${jo(TG[t][0], '을', '를')} 만들어 보자.`); });
      draw(); say(`${jo(TG[0][0], '을', '를')} 만들어 보자.`);
    }
  };
})();

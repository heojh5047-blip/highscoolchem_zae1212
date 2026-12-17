/* 4-M 대단원 Ⅳ 마무리 — 실험실 (덱 접두어 ms249) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    ms249ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['물은 수소와 산소로 분해되므로 화합물이다.', true, '화합물은 성분 원소로 분해할 수 있다.'],
        ['염소의 원소 기호는 CL이다.', false, '두 번째 글자는 소문자로 써서 Cl이다.'],
        ['화학식 CO₂는 탄소 원자 1개와 산소 원자 2개를 나타낸다.', true, '원자의 개수는 원소 기호 오른쪽 아래에 쓴다.'],
        ['원자는 양성자수와 전자 수가 같아 전기적으로 중성이다.', true, '(+)전하의 양과 (−)전하의 양이 같다.'],
        ['원자의 종류는 중성자수에 따라 달라진다.', false, '원자의 종류는 양성자수에 따라 달라진다.'],
        ['주기율표의 가로줄을 족이라고 한다.', false, '가로줄은 주기, 세로줄은 족이다.'],
        ['리튬, 나트륨, 칼륨은 모두 물과 활발하게 반응한다.', true, '같은 1족 원소라 성질이 비슷하다.'],
        ['분자가 원자로 나누어져도 물질의 성질은 그대로이다.', false, '분자는 물질의 성질을 나타내는 가장 작은 입자이다.'],
        ['원자가 전자를 얻으면 양이온이 된다.', false, '전자를 얻으면 음이온, 잃으면 양이온이 된다.'],
        ['전류를 흘려 주면 구리 이온(Cu²⁺)은 (−)극으로 이동한다.', true, '양이온은 (−)극, 음이온은 (+)극으로 이동한다.']
      ];
      let i = 0, sc = 0, done = false, res = [];
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function wrap(s, n){ const out = []; let cur = ''; s.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; }
      function draw(){
        g.innerHTML = '';
        for (let k = 0; k < 10; k++) {
          const f = res[k] === undefined ? '#FFFFFF' : res[k] ? '#2E9E6A' : '#E35D5B';
          API.mk('rect', {x: 10 + k * 54, y: 10, width: 46, height: 30, rx: 6, fill: f, stroke: '#9AA6B2', 'stroke-width': k === i && i < 10 ? 3 : 1.5}, g);
        }
        T(g, 10, 76, `점수 ${sc} / 10`, {size: 20, weight: 700});
        if (i >= 10) {
          T(g, 280, 220, `${sc}점!`, {size: 48, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 270, sc >= 8 ? 'Ⅳ 단원을 잘 정리했다.' : '틀린 내용은 교과서에서 다시 찾아보자.', {size: 20, anchor: 'middle'});
          return;
        }
        API.mk('rect', {x: 10, y: 100, width: 540, height: 210, rx: 14, fill: '#F6F8FB', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 30, 140, `${i + 1}번`, {size: 19, weight: 700, fill: '#5B6B7F'});
        wrap(Q[i][0], 20).forEach((ln, k) => T(g, 30, 190 + k * 38, ln, {size: 24, weight: 700}));
        if (done) {
          const ok = res[i];
          T(g, 280, 372, `정답: ${Q[i][1] ? 'O' : 'X'}`, {size: 30, anchor: 'middle', weight: 700, fill: ok ? '#2E7D32' : '#C62828'});
          T(g, 280, 414, Q[i][2], {size: 18, anchor: 'middle'});
        }
      }
      const ans = v => {
        if (i >= 10) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 답했다. 다음 문제로 넘어가자.');
        done = true; const ok = v === Q[i][1]; res[i] = ok; if (ok) sc++; draw();
        say(ok ? `정답! ${Q[i][2]}` : `아쉽다. ${Q[i][2]}`);
      };
      O('o').addEventListener('click', () => ans(true));
      O('x').addEventListener('click', () => ans(false));
      O('nx').addEventListener('click', () => {
        if (i >= 10) return say('다 풀었다.');
        if (!done) return say('먼저 O 또는 X를 고르자.');
        i++; done = false; draw(); say(i >= 10 ? `끝! 10문제 중 ${sc}문제를 맞혔다.` : `${i + 1}번 문제다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('문장을 읽고 O 또는 X를 고르자.'); });
      draw(); say('문장을 읽고 O 또는 X를 고르자.');
    },
    ms249tree(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const COL = {H: '#FFFFFF', N: '#4C7BD9', O: '#E35D5B', C: '#4A4F57', Cu: '#E0904A', Fe: '#9AA0A8', Na: '#7E6BC4', Cl: '#6CC070'};
      const SH = {H2: [['H', -12, 0], ['H', 12, 0]], NH3: [['N', 0, 0], ['H', -24, 14], ['H', 24, 14], ['H', 0, -26]], O2: [['O', -15, 0], ['O', 15, 0]], H2O: [['O', 0, -4], ['H', -22, 14], ['H', 22, 14]], CO2: [['O', -32, 0], ['C', 0, 0], ['O', 32, 0]]};
      /* [이름, 한 가지 성분?, 분자?, 모형 종류, 모형] */
      const IT = [['수소', true, true, 'mol', 'H2'], ['암모니아', false, true, 'mol', 'NH3'], ['구리', true, false, 'lat', 'Cu'], ['염화 나트륨', false, false, 'ion', ['Na', 'Cl']],
        ['산소', true, true, 'mol', 'O2'], ['물', false, true, 'mol', 'H2O'], ['철', true, false, 'lat', 'Fe'], ['이산화 탄소', false, true, 'mol', 'CO2']];
      const LEAF = {'TT': '(가)', 'TF': '(나)', 'FT': '(다)', 'FF': '(라)'};
      let i = 0, path = [], wrong = false;
      const say = m => { O('msg').textContent = m; };
      const c = (x, y, el, r) => API.mk('circle', {cx: x, cy: y, r: r || (el === 'H' ? 11 : 16), fill: COL[el], stroke: '#3B4A5E', 'stroke-width': 1.5}, g);
      function model(it){
        const [, , , kind, m] = it;
        API.mk('rect', {x: 20, y: 60, width: 200, height: 170, rx: 12, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        if (kind === 'lat') for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) c(56 + k * 42, 102 + r * 44, m, 17);
        else if (kind === 'ion') for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) c(56 + k * 42, 102 + r * 44, (r + k) % 2 ? m[1] : m[0], (r + k) % 2 ? 18 : 13);
        else [[70, 100], [160, 110], [80, 190], [170, 190]].forEach(([x, y]) => SH[m].forEach(([el, dx, dy]) => c(x + dx, y + dy, el)));
      }
      function node(x, y, w, txt, on, done){
        API.mk('rect', {x: x - w / 2, y, width: w, height: 40, rx: 10, fill: on ? '#FFE9A8' : done ? '#E8F5EE' : '#F6F8FB', stroke: on ? '#E0A800' : '#9AA6B2', 'stroke-width': on ? 3 : 1.5}, g);
        T(g, x, y + 26, txt, {size: 16, anchor: 'middle', weight: on ? 700 : 400});
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const it = IT[i];
        T(g, 20, 40, `${i + 1} / ${IT.length}: ${it[0]}`, {size: 22, weight: 700});
        model(it);
        node(400, 60, 250, '한 가지 성분인가?', path.length === 0, path.length > 0);
        const s1 = path[0];
        node(320, 150, 130, '분자인가?', path.length === 1 && s1 === true, path.length > 1 && s1 === true);
        node(480, 150, 130, '분자인가?', path.length === 1 && s1 === false, path.length > 1 && s1 === false);
        T(g, 330, 128, '예', {size: 16, fill: '#5B6B7F'}); T(g, 460, 128, '아니요', {size: 16, fill: '#5B6B7F'});
        [['(가)', 285, 'TT'], ['(나)', 355, 'TF'], ['(다)', 445, 'FT'], ['(라)', 515, 'FF']].forEach(([lb, x, k]) => {
          const reached = path.length === 2 && LEAF[path.map(v => v ? 'T' : 'F').join('')] === lb;
          API.mk('rect', {x: x - 32, y: 236, width: 64, height: 40, rx: 8, fill: reached ? '#2E9E6A' : '#FFFFFF', stroke: '#9AA6B2', 'stroke-width': 1.5}, g);
          T(g, x, 262, lb, {size: 17, anchor: 'middle', weight: 700, fill: reached ? '#FFFFFF' : API.COL.ink});
        });
        T(g, 320, 226, '예  아니요', {size: 16, anchor: 'middle', fill: '#5B6B7F'}); T(g, 480, 226, '예  아니요', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        if (path.length === 2) {
          T(g, 280, 330, `${it[0]}: ${it[1] ? '원소' : '화합물'} · ${it[2] ? '분자로 존재' : it[3] === 'ion' ? '이온으로 이루어짐' : '원자로 이루어짐'}`, {size: 20, anchor: 'middle', weight: 700});
          T(g, 280, 368, `→ ${LEAF[path.map(v => v ? 'T' : 'F').join('')]}`, {size: 22, anchor: 'middle', weight: 700, fill: '#2E7D32'});
        } else T(g, 280, 340, wrong ? '다시 생각해 보자.' : '노란 칸의 질문에 답하자.', {size: 18, anchor: 'middle', fill: wrong ? '#C62828' : '#5B6B7F'});
      }
      const ans = v => {
        if (path.length >= 2) return say('분류를 마쳤다. 다음 물질로 넘어가자.');
        const it = IT[i], right = path.length === 0 ? it[1] : it[2];
        if (v !== right) {
          wrong = true; draw();
          return say(path.length === 0 ? (it[1] ? `${it[0]}의 모형은 한 가지 종류의 입자만 있다.` : `${it[0]}의 모형에는 서로 다른 종류의 입자가 있다.`)
            : (it[2] ? '원자 몇 개가 결합한 독립된 입자들이 보인다.' : '독립된 입자 없이 입자가 연속해서 배열되어 있다.'));
        }
        wrong = false; path.push(v); draw();
        if (path.length === 1) return say(`맞다. ${it[0]}은(는) ${v ? '한 가지 성분(원소)' : '두 가지 이상의 성분(화합물)'}이다. 이제 분자인지 판단하자.`.replace('은(는)', /[가-힣]$/.test(it[0]) && (it[0].charCodeAt(it[0].length - 1) - 0xAC00) % 28 ? '은' : '는'));
        say(`맞다. ${it[0]} → ${LEAF[path.map(x => x ? 'T' : 'F').join('')]}`);
      };
      O('y').addEventListener('click', () => ans(true));
      O('n').addEventListener('click', () => ans(false));
      O('nx').addEventListener('click', () => { i = (i + 1) % IT.length; path = []; wrong = false; draw(); say(`${IT[i][0]}의 입자 모형을 보고 첫 질문에 답하자.`); });
      draw(); say(`${IT[0][0]}의 입자 모형을 보고 첫 질문에 답하자.`);
    }
  };
})();

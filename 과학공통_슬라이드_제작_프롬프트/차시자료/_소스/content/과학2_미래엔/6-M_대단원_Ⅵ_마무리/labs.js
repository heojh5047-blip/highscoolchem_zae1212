/* 6-M 대단원 Ⅵ 마무리 — 실험실 (덱 접두어 ms269) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };

  window.DECK_LABS = {
    /* 뮤지컬 장면 순서: 대사 카드 누르기 */
    ms269relay(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const CARD = {
        A: ['소화계', '#E0A100', '음식물을 소화해서 영양소를 흡수했어!'],
        B: ['호흡계', '#3E6FD0', '들숨! 산소가 몸속으로 들어왔어!'],
        C: ['순환계', '#C8323F', '영양소와 산소를 싣고 조직세포로 출발!'],
        D: ['조직세포', '#7B5BB5', '세포호흡! 에너지가 생겼다!'],
        E: ['순환계', '#C8323F', '이산화 탄소와 요소를 싣고 갈게!'],
        F: ['호흡계', '#3E6FD0', '이산화 탄소는 날숨으로 내보낼게.'],
        G: ['배설계', '#2E9E6B', '요소는 걸러서 오줌으로 내보낼게.']
      };
      const STEP = [['A', 'B'], ['C'], ['D'], ['E'], ['F', 'G']];
      const NOTE = {A: '영양소는 소화계로 들어온다.', B: '산소는 호흡계로 들어온다.', C: '순환계가 영양소와 산소를 조직세포로 운반한다.', D: '조직세포에서 세포호흡으로 에너지를 얻는다.',
        E: '세포호흡으로 생긴 이산화 탄소와 노폐물(요소)을 순환계가 운반한다.', F: '이산화 탄소는 호흡계를 통해 나간다.', G: '요소는 배설계에서 오줌으로 나간다.'};
      const ORDER = ['D', 'F', 'A', 'E', 'G', 'C', 'B'];
      let done = [], st = 0;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        ORDER.forEach((k, i) => {
          const [who, col, line] = CARD[k], y = 12 + i * 61, n = done.indexOf(k);
          const r = API.mk('rect', {x: 10, y, width: 540, height: 52, rx: 12, fill: n >= 0 ? '#EEF1F5' : '#FFFFFF', stroke: n >= 0 ? '#C9CED6' : col, 'stroke-width': 3}, g);
          API.mk('rect', {x: 10, y, width: 104, height: 52, rx: 12, fill: n >= 0 ? '#C9CED6' : col}, g);
          T(g, 62, y + 33, who, {size: 19, anchor: 'middle', fill: '#FFFFFF', weight: 700});
          T(g, 128, y + 33, line, {size: 18, fill: n >= 0 ? '#8A94A3' : API.COL.ink});
          if (n >= 0) { API.mk('circle', {cx: 522, cy: y + 26, r: 17, fill: '#2E9E6A'}, g); T(g, 522, y + 32, String(n + 1), {size: 18, anchor: 'middle', fill: '#FFFFFF', weight: 700}); }
          const hit = API.mk('rect', {x: 10, y, width: 540, height: 52, rx: 12, fill: '#FFFFFF', 'fill-opacity': 0.01}, g);
          hit.style.cursor = 'pointer'; hit.addEventListener('click', () => pick(k));
        });
      }
      function pick(k){
        if (st >= STEP.length) return say('장면 순서를 완성했다! 처음으로를 눌러 다시 해 보자.');
        if (done.includes(k)) return say('이미 고른 카드다.');
        if (!STEP[st].includes(k)) {
          const hint = st === 0 ? '먼저 영양소와 산소가 몸속으로 들어와야 한다.' : st === 1 ? '들어온 영양소와 산소는 무엇이 운반할까?' : st === 2 ? '운반된 영양소와 산소는 어디에서 쓰일까?' : st === 3 ? '세포호흡으로 생긴 물질은 먼저 무엇이 실어 갈까?' : '';
          return say(`${CARD[k][0]}의 이 대사는 아직 아니다. ${hint}`);
        }
        done.push(k); if (STEP[st].every(x => done.includes(x))) st++;
        draw(); say(`${done.length}. ${NOTE[k]}` + (st >= STEP.length ? ' 완성! 네 기관계가 협력해 세포가 에너지를 얻었다.' : ''));
      }
      O('reset').addEventListener('click', () => { done = []; st = 0; draw(); say('첫 장면이 될 카드를 눌러 보자.'); });
      draw(); say('첫 장면이 될 카드를 눌러 보자.');
    },

    ms269ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['탄수화물, 단백질, 지방은 에너지원으로 이용된다.', true, '세 영양소는 에너지원이고, 바이타민·무기염류·물은 에너지원이 아니다.'],
        ['펩신은 위에서 단백질을 분해한다.', true, '위액의 펩신이 단백질을 분해한다.'],
        ['쓸개즙에는 지방을 분해하는 소화효소가 들어 있다.', false, '쓸개즙에는 소화효소가 없고, 지방의 소화를 돕는다.'],
        ['영양소는 주로 작은창자의 융털에서 흡수된다.', true, '융털은 표면적을 넓혀 흡수를 돕는다.'],
        ['좌심실에서 나간 혈액은 허파로 간다.', false, '좌심실 → 대동맥 → 온몸. 허파로는 우심실에서 나간다.'],
        ['적혈구는 산소를 운반한다.', true, '적혈구의 헤모글로빈이 산소를 운반한다.'],
        ['숨을 들이쉴 때 가로막이 올라간다.', false, '들숨 때 가로막은 내려가고 갈비뼈는 올라간다.'],
        ['포도당은 토리에서 여과된 뒤 모두 재흡수된다.', true, '건강한 사람의 오줌에는 포도당이 없다.'],
        ['암모니아는 콩팥에서 요소로 바뀐다.', false, '암모니아는 간에서 요소로 바뀐다.'],
        ['세포호흡에는 영양소와 산소가 필요하다.', true, '영양소가 산소와 반응하여 에너지를 낸다.']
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
          T(g, 280, 270, sc >= 8 ? 'Ⅵ 단원을 잘 정리했다.' : '틀린 내용은 교과서에서 다시 찾아보자.', {size: 20, anchor: 'middle'});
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
  };
})();

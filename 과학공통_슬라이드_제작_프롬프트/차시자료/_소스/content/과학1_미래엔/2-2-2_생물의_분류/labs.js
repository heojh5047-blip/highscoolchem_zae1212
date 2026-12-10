/* 2-2-2 생물의 분류 — 실험실 (덱 접두어 ms1222) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 그림 Ⅱ-9(교과서 59쪽) 들고양이 분류체계를 기준으로 비교. 다른 생물의 분류 이름은 수업용으로 보탠 것이다. */
    ms1222tax(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const R = ['계', '문', '강', '목', '과', '속', '종'];
      const CAT = ['동물계', '척삭동물문', '포유강', '식육목', '고양이과', '고양이속', '들고양이종'];
      const D = [null,
        ['사자', ['동물계', '척삭동물문', '포유강', '식육목', '고양이과', '표범속', '사자종']],
        ['호랑이', ['동물계', '척삭동물문', '포유강', '식육목', '고양이과', '표범속', '호랑이종']],
        ['불곰', ['동물계', '척삭동물문', '포유강', '식육목', '곰과', '곰속', '불곰종']],
        ['개', ['동물계', '척삭동물문', '포유강', '식육목', '개과', '개속', '개(늑대종)']],
        ['사람', ['동물계', '척삭동물문', '포유강', '영장목', '사람과', '사람속', '사람종']],
        ['참새', ['동물계', '척삭동물문', '조강', '참새목', '참새과', '참새속', '참새종']]];
      let sel = 1; const g = API.mk('g', {}, svg);
      function draw(){
        g.innerHTML = '';
        const [nm, tx] = D[sel];
        T(g, 60, 30, '단계', {size: 18, weight: 700, anchor: 'middle'});
        T(g, 225, 30, '고양이', {size: 18, weight: 700, anchor: 'middle'});
        T(g, 435, 30, nm, {size: 18, weight: 700, anchor: 'middle'});
        let last = -1;
        R.forEach((r, k) => {
          const y = 44 + k * 52, same = CAT.slice(0, k + 1).every((c, j) => c === tx[j]);
          if (same) last = k;
          API.mk('rect', {x: 10, y, width: 540, height: 46, rx: 8, fill: same ? '#E3F4EA' : '#F4F6F8', stroke: same ? '#2E9E6A' : '#D5DBE1', 'stroke-width': 2}, g);
          T(g, 60, y + 30, r, {size: 19, weight: 700, anchor: 'middle'});
          T(g, 225, y + 30, CAT[k], {size: 18, anchor: 'middle'});
          T(g, 435, y + 30, tx[k], {size: 18, anchor: 'middle', fill: same ? '#2E7D32' : '#C2416B', weight: same ? 700 : 400});
        });
        T(g, 10, 424, `같은 무리인 가장 작은 단계: ${R[last]} (${CAT[last]})`, {size: 19, weight: 700, fill: '#2E7D32'});
        for (let i = 1; i <= 6; i++) O('o' + i).classList.toggle('on', i === sel);
        O('msg').textContent = `고양이와 ${nm}: ${R[last]} 단계까지 같은 무리이다. 더 작은 단계까지 같을수록 공통 특징이 많아 가까운 관계이다.`;
      }
      for (let i = 1; i <= 6; i++) O('o' + i).addEventListener('click', () => { sel = i; draw(); });
      draw();
    },

    /* 탐구(62–63쪽) 분류 열쇠와 지도서 정답 예(충치균 … 오징어). 카드별 힌트 문장은 수업용. */
    ms1222key(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const K = ['원핵생물계', '원생생물계', '식물계', '동물계', '균계'], KC = ['#5B6B7F', '#0288D1', '#2E7D32', '#C2416B', '#C26A00'];
      const Q = ['유전물질이 핵막으로 싸여 있는가?', '균계·식물계·동물계가 아닌 생물 무리인가?', '광합성을 하는가?', '세포벽이 없고 운동성이 있는가?'];
      const C = [['충치균', 0, '세균이다. 핵막이 없다.'], ['위 나선균', 0, '세균이다. 핵막이 없다.'], ['유글레나', 1, '물속의 단세포 생물. 핵막이 있다.'], ['미역', 1, '해조류. 식물계가 아니다.'],
                 ['누룩곰팡이', 4, '곰팡이. 광합성을 못 하고 세포벽이 있다.'], ['표고버섯', 4, '버섯. 광합성을 못 하고 움직이지 않는다.'], ['솔이끼', 2, '엽록체가 있어 광합성을 한다.'], ['해바라기', 2, '엽록체가 있어 광합성을 한다.'],
                 ['낙타', 3, '먹이를 먹고 걸어 다닌다.'], ['오징어', 3, '먹이를 먹고 헤엄친다.']];
      const ANS = k => [k !== 0, k === 1, k === 2, k === 3];
      const done = new Map(); let sel = -1, node = 0, wrong = 0;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        C.forEach((c, i) => {
          const x = 8 + (i % 2) * 138, y = 8 + Math.floor(i / 2) * 76, k = done.get(i), ok = k !== undefined;
          const gg = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y, width: 130, height: 68, rx: 10, fill: ok ? '#F4F8FC' : i === sel ? '#FFF4C2' : '#FFFFFF', stroke: ok ? KC[k] : i === sel ? '#C99A06' : '#9AA6B2', 'stroke-width': ok || i === sel ? 3 : 2}, gg);
          T(gg, x + 65, y + 30, c[0], {size: 18, anchor: 'middle', weight: 700});
          if (ok) T(gg, x + 65, y + 56, K[k], {size: 16, anchor: 'middle', fill: KC[k], weight: 700});
          gg.addEventListener('click', () => { if (done.has(i)) return; sel = i; node = 0; say(`「${c[0]}」 — 질문 1: ${Q[0]}`); draw(); });
        });
        // 오른쪽: 질문 경로
        Q.forEach((q, j) => {
          const y = 14 + j * 92, act = sel >= 0 && j === node, past = sel >= 0 && j < node;
          API.mk('rect', {x: 290, y, width: 262, height: 64, rx: 10, fill: act ? '#FFF4C2' : past ? '#E3F4EA' : '#F4F6F8', stroke: act ? '#C99A06' : '#C8D0D8', 'stroke-width': 2}, g);
          T(g, 300, y + 26, `질문 ${j + 1}`, {size: 16, weight: 700, fill: '#5B6B7F'});
          const short = ['핵막으로 싸인 유전물질?', '균·식물·동물이 아닌 무리?', '광합성을 하는가?', '세포벽 없고 운동성?'][j];
          T(g, 300, y + 52, short, {size: 17});
        });
        T(g, 290, 400, `분류한 카드 ${done.size}/10`, {size: 19, weight: 700, fill: '#2E9E6A'});
        T(g, 290, 428, `틀린 답 ${wrong}`, {size: 19, weight: 700, fill: '#5B6B7F'});
      }
      function answer(v){
        if (sel < 0) return say('먼저 왼쪽에서 생물 카드를 고르자.');
        const c = C[sel], a = ANS(c[1])[node];
        if (v !== a) { wrong++; draw(); return say(`다시 생각해 보자. 힌트: ${c[2]}`); }
        const leaf = (node === 0 && !v) ? 0 : (node === 1 && v) ? 1 : (node === 2 && v) ? 2 : (node === 3) ? (v ? 3 : 4) : -1;
        if (leaf >= 0) { done.set(sel, leaf); say(`${c[0]} → ${K[leaf]}!${done.size === 10 ? ' 10장을 모두 분류했다.' : ' 다음 카드를 고르자.'}`); sel = -1; node = 0; }
        else { node++; say(`「${c[0]}」 — 질문 ${node + 1}: ${Q[node]}`); }
        draw();
      }
      O('yes').addEventListener('click', () => answer(true));
      O('no').addEventListener('click', () => answer(false));
      O('reset').addEventListener('click', () => { done.clear(); sel = -1; node = 0; wrong = 0; draw(); say('생물 카드를 고르고 질문에 예/아니요로 답하자.'); });
      draw(); say('생물 카드를 고르고 질문에 예/아니요로 답하자.');
    }
  };
})();

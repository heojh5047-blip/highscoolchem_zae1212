/* 2-1-2 생물의 구성 단계 — 실험실 (덱 접두어 ms1212) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 그림 Ⅱ-4·Ⅱ-5(교과서 44–45쪽)의 단계와 예. 각 모드에 다른 생물의 단계 1장을 섞어 넣었다. */
    ms1212build(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const M = {
        pl: {name: '식물', col: '#2E7D32', bg: '#E3F2D3', seq: [['세포', '잎살세포'], ['조직', '울타리조직'], ['조직계', '기본조직계'], ['기관', '잎'], ['개체', '식물']], fake: ['기관계', '소화계']},
        an: {name: '동물', col: '#C2416B', bg: '#FDE7E1', seq: [['세포', '상피세포'], ['조직', '상피조직'], ['기관', '위'], ['기관계', '소화계'], ['개체', '사람']], fake: ['조직계', '표피조직계']}
      };
      const ORD = [3, 0, 5, 2, 4, 1];
      let mode = 'pl', step = 0, wrong = 0;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function cards(){ const m = M[mode]; const all = m.seq.map((c, i) => ({c, i})).concat([{c: m.fake, i: -1}]); return ORD.map(k => all[k]); }
      function draw(){
        g.innerHTML = '';
        const m = M[mode];
        T(g, 10, 26, `${m.name}의 단계 카드`, {size: 19, weight: 700, fill: m.col});
        cards().forEach((o, j) => {
          const x = 8 + (j % 3) * 184, y = 40 + Math.floor(j / 3) * 84, used = o.i >= 0 && o.i < step;
          const gg = API.mk('g', {style: 'cursor:pointer', opacity: used ? 0.3 : 1}, g);
          API.mk('rect', {x, y, width: 176, height: 74, rx: 10, fill: '#FFFFFF', stroke: '#9AA6B2', 'stroke-width': 2}, gg);
          T(gg, x + 88, y + 32, o.c[0], {size: 20, anchor: 'middle', weight: 700});
          T(gg, x + 88, y + 60, o.c[1], {size: 16, anchor: 'middle', fill: '#5B6B7F'});
          gg.addEventListener('click', () => pick(o));
        });
        T(g, 10, 240, '작은 단계 → 큰 단계', {size: 18, weight: 700});
        for (let k = 0; k < 5; k++) {
          const x = 6 + k * 110, y = 256, ok = k < step;
          API.mk('rect', {x, y, width: 100, height: 90, rx: 10, fill: ok ? m.bg : '#F4F6F8', stroke: ok ? m.col : '#C8D0D8', 'stroke-width': 2, 'stroke-dasharray': ok ? '' : '6 4'}, g);
          if (ok) { T(g, x + 50, y + 40, m.seq[k][0], {size: 19, anchor: 'middle', weight: 700, fill: m.col}); T(g, x + 50, y + 70, m.seq[k][1], {size: 16, anchor: 'middle'}); }
          if (k < 4) API.mk('path', {d: `M${x + 101} ${y + 45} L${x + 109} ${y + 45}`, stroke: '#5B6B7F', 'stroke-width': 3}, g);
        }
        T(g, 10, 380, `틀린 횟수 ${wrong}`, {size: 18, weight: 700, fill: '#5B6B7F'});
        O('pl').classList.toggle('on', mode === 'pl'); O('an').classList.toggle('on', mode === 'an');
      }
      function pick(o){
        const m = M[mode];
        if (step >= 5 || (o.i >= 0 && o.i < step)) return;
        if (o.i === -1) { wrong++; say(`${o.c[0]}(${o.c[1]})은(는) ${m.name}의 구성 단계에 없다. ${mode === 'pl' ? '기관계는 동물에만 있다.' : '조직계는 식물에만 있다.'}`); }
        else if (o.i === step) { step++; say(step === 5 ? `완성! ${m.name}: ${m.seq.map(s => s[0]).join(' → ')}` : `${o.c[0]} 다음에는 어떤 단계가 올까?`); }
        else { wrong++; say(`아직 「${o.c[0]}」 차례가 아니다. 더 작은 단계를 먼저 찾자.`); }
        draw();
      }
      const start = k => { mode = k; step = 0; wrong = 0; draw(); say(`${M[k].name}: 가장 작은 단계부터 눌러 쌓자. 섞여 있는 가짜 카드 1장에 주의!`); };
      O('pl').addEventListener('click', () => start('pl'));
      O('an').addEventListener('click', () => start('an'));
      O('reset').addEventListener('click', () => start(mode));
      start('pl');
    },

    /* 구성 단계 분류. 잎살세포·울타리조직·표피조직계·근육조직·소화계는 교과서·지도서 예, 나머지는 수업용 확장. */
    ms1212sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const K = ['세포', '조직', '조직계', '기관', '기관계', '개체'];
      const KC = ['#1F6FD1', '#2E9E6A', '#7A5AB8', '#C26A00', '#C2416B', '#3B4A5E'];
      const C = [['잎살세포', 0, '식물'], ['적혈구', 0, '동물'], ['울타리조직', 1, '식물'], ['근육조직', 1, '동물'], ['표피조직계', 2, '식물'],
                 ['뿌리', 3, '식물'], ['심장', 3, '동물'], ['순환계', 4, '동물'], ['소화계', 4, '동물'], ['고양이', 5, '동물']];
      const done = new Set(); let sel = -1, wrong = 0;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        C.forEach((c, i) => {
          const x = 8 + (i % 2) * 276, y = 8 + Math.floor(i / 2) * 80, ok = done.has(i);
          const gg = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y, width: 268, height: 72, rx: 10, fill: ok ? '#F4F8FC' : i === sel ? '#FFF4C2' : '#FFFFFF', stroke: ok ? KC[c[1]] : i === sel ? '#C99A06' : '#9AA6B2', 'stroke-width': ok || i === sel ? 3 : 2}, gg);
          T(gg, x + 14, y + 32, c[0], {size: 20, weight: 700});
          T(gg, x + 14, y + 58, c[2], {size: 16, fill: '#5B6B7F'});
          if (ok) T(gg, x + 254, y + 44, K[c[1]], {size: 19, anchor: 'end', weight: 700, fill: KC[c[1]]});
          gg.addEventListener('click', () => { if (done.has(i)) return; sel = i; say(`「${c[0]}」은(는) 어느 단계일까?`); draw(); });
        });
        T(g, 10, 428, `맞힌 카드 ${done.size}/10`, {size: 19, weight: 700, fill: '#2E9E6A'});
        T(g, 220, 428, `틀린 횟수 ${wrong}`, {size: 19, weight: 700, fill: '#5B6B7F'});
      }
      const HINT = ['생명활동이 일어나는 기본 단위인가?', '모양과 기능이 비슷한 세포의 모임인가?', '여러 조직이 모여 식물 몸 전체에 이어진 것인가?', '고유한 형태와 기능을 가진 몸의 한 부분인가?', '연관된 기능을 하는 기관들의 모임인가?', '독립적으로 살아가는 하나의 생물인가?'];
      K.forEach((_, k) => O('k' + k).addEventListener('click', () => {
        if (sel < 0) return say('먼저 그림에서 카드를 하나 고르자.');
        const c = C[sel];
        if (c[1] === k) { done.add(sel); say(`정답! ${c[0]} → ${K[k]}${done.size === 10 ? ' — 조직계는 식물에만, 기관계는 동물에만 있다.' : ''}`); sel = -1; }
        else { wrong++; say(`「${K[k]}」은(는) 아니다. 힌트: ${HINT[c[1]]}`); }
        draw();
      }));
      O('reset').addEventListener('click', () => { done.clear(); sel = -1; wrong = 0; say('카드를 고른 뒤 단계를 누르자.'); draw(); });
      say('카드를 고른 뒤 단계를 누르자.'); draw();
    }
  };
})();

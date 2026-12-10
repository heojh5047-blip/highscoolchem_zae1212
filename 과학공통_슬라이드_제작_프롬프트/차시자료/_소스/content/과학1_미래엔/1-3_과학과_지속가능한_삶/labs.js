/* 1-3 과학과 지속가능한 삶 — 실험실 (덱 접두어 ms113) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 그림 Ⅰ-4(교과서 27쪽)의 다섯 기술. 막대 값은 '어느 문제를 줄이는지' 보여 주는 정성적 수업용 값이다(실제 측정값 아님). */
    ms113earth(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const P = ['자원 고갈', '환경오염', '지구 온난화'], PC = ['#C26A00', '#7A5AB8', '#C2416B'];
      const N = ['태양광 발전', '수소 연료 전지', '전기 자동차', '탄소 포집 장치', '해양 쓰레기 수거 로봇'];
      const E = [[25, 10, 20], [20, 10, 20], [15, 15, 15], [0, 0, 30], [0, 30, 0]];
      const W = ['태양 빛으로 에너지를 얻어 화석 연료를 덜 쓴다.', '수소로 에너지를 얻어 온실 기체를 덜 낸다.', '화석 연료 사용과 이산화 탄소 배출을 줄인다.', '이산화 탄소를 모아 제거한다.', '바다의 쓰레기를 모아 제거한다.'];
      const on = N.map(() => false), g = API.mk('g', {}, svg);
      function draw(last){
        g.innerHTML = '';
        T(g, 10, 30, '지속가능한 삶을 위협하는 정도', {size: 19, weight: 700});
        P.forEach((p, k) => {
          let v = 90; on.forEach((o, i) => { if (o) v -= E[i][k]; }); v = Math.max(v, 10);
          const y = 60 + k * 90;
          T(g, 10, y + 34, p, {size: 18, weight: 700, fill: PC[k]});
          API.mk('rect', {x: 150, y: y + 10, width: 380, height: 36, rx: 8, fill: '#EEF1F4'}, g);
          API.mk('rect', {x: 150, y: y + 10, width: 380 * v / 100, height: 36, rx: 8, fill: PC[k], style: 'transition:width .5s'}, g);
          T(g, 540, y + 72, v >= 70 ? '심각' : v >= 40 ? '보통' : '낮음', {size: 16, anchor: 'end', fill: '#5B6B7F'});
        });
        const act = N.filter((_, i) => on[i]);
        T(g, 10, 344, '켠 기술', {size: 18, weight: 700, fill: '#2E9E6A'});
        if (!act.length) T(g, 10, 374, '아직 없다.', {size: 16, fill: '#5B6B7F'});
        act.forEach((n, j) => T(g, 10 + (j % 2) * 270, 374 + Math.floor(j / 2) * 28, '• ' + n, {size: 16}));
        N.forEach((_, i) => O('t' + i).classList.toggle('on', on[i]));
        O('msg').textContent = act.length === 5 ? '다섯 기술을 모두 켰다. 여러 과학기술이 함께 쓰일 때 지속가능한 삶에 가까워진다.'
          : last != null && on[last] ? `${N[last]}: ${W[last]}` : '과학기술을 눌러 켜 보자. 어떤 문제가 줄어들까?';
      }
      N.forEach((_, i) => O('t' + i).addEventListener('click', () => { on[i] = !on[i]; draw(i); }));
      draw();
    },

    /* 탐구(30–31쪽) 4영역 분류. 카드 일부는 교과서 예시, 나머지는 수업용 확장. */
    ms113act(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const K = ['줄이기', '재사용하기', '거절하기', '재활용하기'], KC = ['#1F6FD1', '#2E9E6A', '#C2416B', '#C26A00'], KB = ['#E3EEFB', '#E3F4EA', '#FBE6EE', '#FCEFD9'];
      const C = [['안 쓰는 플러그 뽑기', 0], ['교복 물려주기', 1], ['일회용 포장재 거절', 2], ['재활용품 분리배출', 3],
                 ['샤워 시간 줄이기', 0], ['텀블러 다시 쓰기', 1], ['일회용 빨대 받지 않기', 2], ['우유 팩 모아 보내기', 3]];
      const done = new Set(); let sel = -1, wrong = 0;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        C.forEach((c, i) => {
          const x = 8 + (i % 2) * 276, y = 8 + Math.floor(i / 2) * 96, ok = done.has(i);
          const gg = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y, width: 268, height: 88, rx: 10, fill: ok ? KB[c[1]] : i === sel ? '#FFF4C2' : '#FFFFFF', stroke: ok ? KC[c[1]] : i === sel ? '#C99A06' : '#9AA6B2', 'stroke-width': ok || i === sel ? 3 : 2}, gg);
          T(gg, x + 14, y + 38, c[0], {size: 19, weight: 700});
          if (ok) T(gg, x + 14, y + 70, K[c[1]], {size: 17, weight: 700, fill: KC[c[1]]});
          gg.addEventListener('click', () => { if (done.has(i)) return; sel = i; say(`「${c[0]}」은(는) 어느 영역일까?`); draw(); });
        });
        T(g, 10, 424, `맞힌 카드 ${done.size}/8`, {size: 19, weight: 700, fill: '#2E9E6A'});
        T(g, 220, 424, `틀린 횟수 ${wrong}`, {size: 19, weight: 700, fill: '#5B6B7F'});
      }
      K.forEach((_, k) => O('k' + k).addEventListener('click', () => {
        if (sel < 0) return say('먼저 그림에서 활동 카드를 하나 고르자.');
        const c = C[sel];
        if (c[1] === k) { done.add(sel); say(`정답! ${c[0]} → ${K[k]}${done.size === 8 ? ' — 이제 내가 꾸준히 할 수 있는 활동을 골라 실천 약속 카드를 만들자.' : ''}`); sel = -1; }
        else { wrong++; say(`「${K[k]}」은(는) 아니다. 물건을 덜 쓰는지, 다시 쓰는지, 받지 않는지, 자원으로 되살리는지 생각해 보자.`); }
        draw();
      }));
      O('reset').addEventListener('click', () => { done.clear(); sel = -1; wrong = 0; say('카드를 고른 뒤 영역을 누르자.'); draw(); });
      say('카드를 고른 뒤 영역을 누르자.'); draw();
    }
  };
})();

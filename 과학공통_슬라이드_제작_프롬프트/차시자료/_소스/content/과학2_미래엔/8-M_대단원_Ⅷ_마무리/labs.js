/* 8-M 대단원 Ⅷ 마무리 — 실험실 (덱 접두어 ms289) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 우주 재난 영화 콘티 */
    ms289movie(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const OBJ = [
        {nm: '별', eul: '별을', eun: '별은', fact: '스스로 빛을 내며, 표면 온도에 따라 색이 다르다', place: '붉은 별 근처'},
        {nm: '성운', eul: '성운을', eun: '성운은', fact: '가스와 티끌이 구름처럼 모여 있어 앞이 잘 보이지 않는다', place: '암흑 성운 속'},
        {nm: '성단', eul: '성단을', eun: '성단은', fact: '수많은 별이 모여 있고, 구상 성단은 별이 공처럼 빽빽하다', place: '구상 성단 한가운데'},
        {nm: '태양계', eul: '태양계를', eun: '태양계는', fact: '태양 둘레를 행성과 소행성이 돌고 있다', place: '소행성대'}
      ];
      const TR = [
        {nm: '통신 고장', s2: '지구와의 통신 장치가 고장 났다', s3: '별빛과 지도를 보고 직접 위치를 찾아 신호를 다시 보낸다'},
        {nm: '연료 부족', s2: '돌아갈 연료가 부족하다는 경고가 울린다', s3: '가까운 천체의 중력을 이용해 방향을 바꾸어 연료를 아낀다'},
        {nm: '충돌 위험', s2: '작은 천체와 부딪힐 위험이 생겼다', s3: '관측 자료로 길을 다시 계산해 위험 지역을 빠져나온다'}
      ];
      let o = null, t = null;
      const say = m => { O('msg').textContent = m; };
      const wrap = (s, n) => { const out = []; let cur = ''; s.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; };
      function scene(x, y, n, title, body, col){
        API.mk('rect', {x, y, width: 520, height: 118, rx: 10, fill: '#FFFFFF', stroke: col, 'stroke-width': 2}, g);
        API.mk('rect', {x, y, width: 76, height: 118, rx: 10, fill: col}, g);
        T(g, x + 38, y + 50, '장면', {size: 16, anchor: 'middle', fill: '#FFFFFF'}); T(g, x + 38, y + 78, String(n), {size: 22, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        T(g, x + 92, y + 30, title, {size: 17, weight: 700});
        wrap(body, 27).slice(0, 3).forEach((ln, k) => T(g, x + 92, y + 58 + k * 24, ln, {size: 16}));
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        if (!o || !t) { T(g, 280, 210, '천체와 재난 상황을 고르면', {size: 20, anchor: 'middle', fill: '#5B6B7F'}); T(g, 280, 244, '콘티가 만들어진다', {size: 20, anchor: 'middle', fill: '#5B6B7F'}); return; }
        scene(20, 14, 1, `탐사 출발: ${o.place}`, `탐사선이 ${o.eul} 조사하러 떠난다. ${o.eun} ${o.fact}.`, '#2F6FD0');
        scene(20, 160, 2, `위기: ${t.nm}`, `${o.place}에서 ${t.s2}.`, '#C8323F');
        scene(20, 306, 3, '해결', `대원들은 ${t.s3}.`, '#2E9E6A');
      }
      const upd = () => { OBJ.forEach((_, i) => O('a' + i).classList.toggle('on', OBJ[i] === o)); TR.forEach((_, i) => O('b' + i).classList.toggle('on', TR[i] === t)); draw();
        if (o && t) say(`콘티 완성! ${o.nm}의 특징(${o.fact})을 장면에 담았다. 장면 3의 해결 방법을 우리 모둠의 생각으로 바꾸어 보자.`);
        else if (o) say(`${o.eul} 골랐다. 이제 재난 상황을 골라 보자.`);
        else say('재난 상황을 골랐다. 이제 천체를 골라 보자.'); };
      OBJ.forEach((x, i) => O('a' + i).addEventListener('click', () => { o = x; upd(); }));
      TR.forEach((x, i) => O('b' + i).addEventListener('click', () => { t = x; upd(); }));
      draw(); say('영화에 등장할 천체와 재난 상황을 골라 보자.');
    },

    ms289ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['연주 시차는 6개월 간격으로 관측한 시차의 절반이다.', true, '6개월 간격으로 관측한 시차의 1/2이 연주 시차이다.'],
        ['연주 시차가 클수록 별까지의 거리가 멀다.', false, '연주 시차가 클수록 가까운 별이다.'],
        ['별까지의 거리가 2배가 되면 밝기는 1/4배가 된다.', true, '별의 밝기는 거리의 제곱에 반비례한다.'],
        ['겉보기 등급이 작을수록 우리 눈에 어둡게 보인다.', false, '등급이 작을수록 밝게 보인다.'],
        ['절대 등급은 별이 10 pc에 있다고 가정한 밝기의 등급이다.', true, '같은 거리에서 비교하므로 실제 밝기를 비교할 수 있다.'],
        ['붉은색 별은 파란색 별보다 표면 온도가 높다.', false, '표면 온도가 높을수록 파란색, 낮을수록 붉은색을 띤다.'],
        ['태양계는 우리은하의 중심에서 약 8500 pc 떨어진 나선팔에 있다.', true, '그래서 지구에서 은하수가 띠 모양으로 보인다.'],
        ['구상 성단은 주로 우리은하의 나선팔에 분포한다.', false, '나선팔에는 성운과 산개 성단, 구상 성단은 중심부와 구형 공간에 많다.'],
        ['우주가 팽창하면 은하 사이의 거리가 멀어진다.', true, '풍선이 부풀면 붙임딱지 사이가 멀어지는 것과 같다.'],
        ['팽창하는 우주의 중심은 우리은하이다.', false, '어느 은하에서 보아도 다른 은하가 멀어지므로 중심이 없다.']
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
          T(g, 280, 270, sc >= 8 ? 'Ⅷ 단원을 잘 정리했다.' : '틀린 내용은 교과서에서 다시 찾아보자.', {size: 20, anchor: 'middle'});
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

/* 2-M 대단원 Ⅱ 마무리 — 실험실 (덱 접두어 ms229) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    ms229ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['지구계는 기권, 수권, 지권, 생물권, 외권으로 이루어져 있다.', true, '이 요소들이 서로 영향을 주고받으며 하나의 계를 이룬다.'],
        ['외핵은 고체 상태로 추정된다.', false, '외핵은 액체 상태로 추정되고, 내핵은 고체 상태로 추정된다.'],
        ['맨틀은 지구 전체 부피의 약 80 %를 차지한다.', true, '지권에서 가장 큰 층이다.'],
        ['방해석은 묽은 염산과 반응하여 거품이 생긴다.', true, '석영은 반응하지 않는다.'],
        ['화강암은 마그마가 지표에서 빠르게 식어 만들어진다.', false, '지하 깊은 곳에서 천천히 식어 결정이 큰 심성암이다.'],
        ['엽리는 퇴적암에 나타나는 줄무늬이다.', false, '퇴적암은 층리, 변성암은 엽리이다.'],
        ['석회암이 열과 압력을 받으면 대리암이 된다.', true, '사암은 규암, 화강암은 편마암이 된다.'],
        ['토양에서 가장 나중에 생긴 층이 항상 맨 위에 있다.', false, '빗물에 녹은 물질과 진흙 층은 나중에 생기지만 식물이 자라는 층 아래에 쌓인다.'],
        ['베게너는 대륙을 움직이는 힘을 설명하지 못했다.', true, '그래서 당시에는 인정받지 못했다.'],
        ['화산대와 지진대는 판의 경계와 대체로 일치한다.', true, '태평양 가장자리의 ‘불의 고리’가 대표적이다.']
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
          T(g, 280, 270, sc >= 8 ? 'Ⅱ 단원을 잘 정리했다.' : '틀린 내용은 교과서에서 다시 찾아보자.', {size: 20, anchor: 'middle'});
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
    /* 92쪽 13번: 대륙 이동 과정 순서 (개략도, 2-2-2 실험실과 같은 윤곽) */
    ms229order(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const OUT = {
        NA: [[-168,66],[-160,59],[-150,61],[-135,58],[-125,48],[-124,40],[-117,32],[-110,23],[-105,20],[-95,16],[-87,13],[-83,9],[-78,8],[-81,25],[-80,32],[-75,36],[-70,42],[-66,45],[-60,47],[-55,52],[-62,58],[-78,62],[-90,68],[-110,70],[-130,70],[-155,71]],
        SA: [[-80,9],[-72,12],[-60,10],[-50,0],[-35,-6],[-40,-22],[-48,-28],[-58,-38],[-65,-41],[-68,-55],[-74,-50],[-72,-30],[-70,-18],[-81,-5]],
        AF: [[-17,21],[-10,35],[10,37],[32,31],[43,12],[51,11],[40,-15],[35,-25],[20,-35],[12,-17],[9,4],[-8,5],[-17,14]],
        EU: [[-10,36],[-9,43],[-2,48],[5,53],[10,58],[5,62],[15,69],[30,70],[60,70],[80,73],[110,77],[140,72],[179,68],[170,60],[155,59],[142,52],[135,43],[129,35],[121,31],[122,23],[109,21],[105,9],[100,13],[98,8],[92,22],[70,25],[57,25],[50,30],[55,23],[59,22],[52,13],[43,13],[35,28],[36,36],[27,37],[14,41],[3,42],[-5,36]],
        IN: [[68,24],[88,23],[80,15],[77,8],[73,17]],
        AU: [[113,-22],[122,-17],[131,-12],[137,-12],[142,-11],[146,-19],[153,-27],[150,-37],[141,-38],[131,-31],[115,-34]],
        AN: [[-10,-68],[30,-66],[70,-68],[80,-76],[30,-80],[-10,-76]]};
      const OFF = {NA: [55, 10], SA: [40, -12], AF: [0, 0], EU: [0, 5], IN: [-25, 70], AU: [-20, 40], AN: [10, -40]};
      const PAN = {'가': 0.5, '나': 0, '다': 1}, POS = {'가': [10, 34], '나': [290, 34], '다': [10, 214]}, ANS = ['나', '가', '다'];
      let ord = [];
      const say = m => { O('msg').textContent = m; };
      function mini(key){
        const [ox, oy] = POS[key], f = PAN[key], sc = 0.6, cid = 'ms229c' + ox + oy;
        const cp = API.mk('clipPath', {id: cid}, g); API.mk('rect', {x: ox, y: oy, width: 260, height: 160, rx: 10}, cp);
        API.mk('rect', {x: ox, y: oy, width: 260, height: 160, rx: 10, fill: '#DCEEFB'}, g);
        const mg = API.mk('g', {'clip-path': `url(#${cid})`}, g);
        Object.keys(OUT).forEach(k => { const pts = OUT[k].map(([lo, la]) => { const x = 10 + (lo + 180) * 1.5 + OFF[k][0] * (1 - f), y = 40 + (80 - la) * 1.5625 + OFF[k][1] * (1 - f); return [ox + 4 + (x - 110) * sc, oy + 4 + (y - 40) * sc]; });
          API.mk('polygon', {points: pts.map(p => p.join(',')).join(' '), fill: k === 'AN' ? '#F1F3F5' : '#E9DFC8', stroke: '#8D7B68', 'stroke-width': 1}, mg); });
        API.mk('rect', {x: ox, y: oy, width: 260, height: 160, rx: 10, fill: 'none', stroke: '#9AA6B2'}, g);
        API.mk('circle', {cx: ox + 22, cy: oy + 22, r: 16, fill: '#3B4A5E'}, g); T(g, ox + 22, oy + 28, key, {size: 17, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        ['가', '나', '다'].forEach(mini);
        T(g, 300, 238, '판게아 이후의 순서', {size: 18, weight: 700});
        for (let k = 0; k < 3; k++) { const x = 300 + k * 86, v = ord[k], ok = v && v === ANS[k];
          API.mk('rect', {x, y: 256, width: 70, height: 56, rx: 10, fill: v ? (ord.length === 3 ? (ok ? '#E8F5EE' : '#FDECEA') : '#F6F8FB') : '#FFFFFF', stroke: '#9AA6B2', 'stroke-width': 2}, g);
          if (v) T(g, x + 35, 292, `(${v})`, {size: 20, anchor: 'middle', weight: 700});
          if (k < 2) T(g, x + 78, 290, '→', {size: 18, anchor: 'middle'}); }
        T(g, 300, 346, '먼저 → 나중', {size: 16, fill: '#5B6B8E'});
        if (ord.length === 3) T(g, 300, 384, ord.join('') === ANS.join('') ? '정답! 대서양이 점점 넓어진다.' : '다시 생각해 보자.', {size: 18, weight: 700, fill: ord.join('') === ANS.join('') ? '#2E7D32' : '#C62828'});
      }
      ['가', '나', '다'].forEach(k => O(k).addEventListener('click', () => {
        if (ord.length >= 3) { say('다시 하려면 처음으로를 누르자.'); return; }
        if (ord.includes(k)) { say(`(${k})는 이미 골랐다.`); return; }
        ord.push(k); draw();
        if (ord.length === 3) say(ord.join('') === ANS.join('') ? '정답! (나) 판게아 → (가) 대륙이 갈라짐 → (다) 현재. 대서양은 계속 넓어질 것이다.' : '순서가 맞지 않는다. 대륙이 하나로 모인 그림을 먼저 찾자.');
        else say(`(${k}) 다음은?`);
      }));
      O('reset').addEventListener('click', () => { ord = []; draw(); say('가장 오래된 그림부터 차례로 골라 보자.'); });
      draw(); say('가장 오래된 그림부터 차례로 골라 보자.');
    }
  };
})();

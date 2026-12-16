/* 2-2-2 대륙 이동설과 판의 경계 — 실험실 (덱 접두어 ms2222)
   대륙 윤곽·판의 경계·지진/화산 점은 모두 제작자가 그린 개략도이다(실제 자료 아님). */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const rnd = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;
  /* 개략 윤곽 (경도, 위도) */
  const OUT = {
    NA: [[-168,66],[-160,59],[-150,61],[-135,58],[-125,48],[-124,40],[-117,32],[-110,23],[-105,20],[-95,16],[-87,13],[-83,9],[-78,8],[-81,25],[-80,32],[-75,36],[-70,42],[-66,45],[-60,47],[-55,52],[-62,58],[-78,62],[-90,68],[-110,70],[-130,70],[-155,71]],
    SA: [[-80,9],[-72,12],[-60,10],[-50,0],[-35,-6],[-40,-22],[-48,-28],[-58,-38],[-65,-41],[-68,-55],[-74,-50],[-72,-30],[-70,-18],[-81,-5]],
    AF: [[-17,21],[-10,35],[10,37],[32,31],[43,12],[51,11],[40,-15],[35,-25],[20,-35],[12,-17],[9,4],[-8,5],[-17,14]],
    EU: [[-10,36],[-9,43],[-2,48],[5,53],[10,58],[5,62],[15,69],[30,70],[60,70],[80,73],[110,77],[140,72],[179,68],[170,60],[155,59],[142,52],[135,43],[129,35],[121,31],[122,23],[109,21],[105,9],[100,13],[98,8],[92,22],[70,25],[57,25],[50,30],[55,23],[59,22],[52,13],[43,13],[35,28],[36,36],[27,37],[14,41],[3,42],[-5,36]],
    IN: [[68,24],[88,23],[80,15],[77,8],[73,17]],
    AU: [[113,-22],[122,-17],[131,-12],[137,-12],[142,-11],[146,-19],[153,-27],[150,-37],[141,-38],[131,-31],[115,-34]],
    AN: [[-10,-68],[30,-66],[70,-68],[80,-76],[30,-80],[-10,-76]],
    JP: [[130,31],[140,35],[142,41],[145,44],[141,45],[139,38],[132,34]]};
  const NAME = {NA: '북아메리카', SA: '남아메리카', AF: '아프리카', EU: '유라시아', IN: '인도', AU: '오스트레일리아', AN: '남극'};
  const LAB = {NA: [-100, 48], SA: [-60, -18], AF: [20, 5], EU: [85, 55], IN: [78, 18], AU: [134, -26], AN: [35, -73]};
  const proj = c => ([lon, lat]) => { const L = ((lon - c + 540) % 360) - 180; return [10 + (L + 180) * 1.5, 40 + (80 - lat) * 1.5625]; };

  window.DECK_LABS = {
    /* 81쪽 그림 Ⅱ-19 대륙 분포의 변화와 대륙 이동설의 증거 */
    ms2222drift(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg), P = proj(0);
      /* 판게아일 때의 평행 이동(px) — 회전은 생략한 단순화 */
      const OFF = {NA: [55, 10], SA: [40, -12], AF: [0, 0], EU: [0, 5], IN: [-25, 70], AU: [-20, 40], AN: [10, -40]};
      const STAGE = [['현재', 1], ['약 6천5백만 년 전', 0.7], ['약 1억 5천만 년 전', 0.35], ['판게아(약 3억 3천5백만 ~ 1억 7천5백만 년 전)', 0]];
      const EV = {
        fossil: [['SA', -45, -25, '#C62828', 'M'], ['AF', 12, -20, '#C62828', 'M'], ['SA', -58, -32, '#2E9E6A', 'G'], ['AF', 25, -27, '#2E9E6A', 'G'], ['IN', 78, 17, '#2E9E6A', 'G'], ['AU', 135, -28, '#2E9E6A', 'G'], ['AN', 30, -72, '#2E9E6A', 'G']],
        ice: [['SA', -50, -22], ['AF', 22, -30], ['IN', 77, 13], ['AU', 125, -27], ['AN', 40, -74]],
        mtn: [['NA', [[-84, 34], [-75, 41], [-66, 46], [-58, 50]]], ['EU', [[-8, 52], [-4, 56], [5, 60], [12, 65]]]]};
      let st = 0, on = {fossil: 0, ice: 0, mtn: 0}, f = 1, timer = null;
      const say = s => { O('msg').textContent = s; };
      const pt = (k, ll) => { const [x, y] = P(ll); return [x + OFF[k][0] * (1 - f), y + OFF[k][1] * (1 - f)]; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#DCEEFB'}, g);
        Object.keys(NAME).forEach(k => {
          API.mk('polygon', {points: OUT[k].map(ll => pt(k, ll).join(',')).join(' '), fill: k === 'AN' ? '#F1F3F5' : '#E9DFC8', stroke: '#8D7B68', 'stroke-width': 2}, g);
        });
        if (on.mtn) EV.mtn.forEach(([k, line]) => API.mk('polyline', {points: line.map(ll => pt(k, ll).join(',')).join(' '), fill: 'none', stroke: '#8E44AD', 'stroke-width': 6, 'stroke-linecap': 'round'}, g));
        if (on.ice) EV.ice.forEach(([k, lo, la]) => { const [x, y] = pt(k, [lo, la]); API.mk('path', {d: `M${x - 9} ${y} l18 0 M${x} ${y - 9} l0 18 M${x - 6} ${y - 6} l12 12 M${x - 6} ${y + 6} l12 -12`, stroke: '#1F6FB2', 'stroke-width': 3}, g); });
        if (on.fossil) EV.fossil.forEach(([k, lo, la, c, s]) => { const [x, y] = pt(k, [lo, la]); API.mk('circle', {cx: x, cy: y, r: 9, fill: c}, g); T(g, x, y + 5, s, {size: 13, anchor: 'middle', weight: 700, fill: '#FFFFFF'}); });
        Object.keys(NAME).forEach(k => { const [x, y] = pt(k, LAB[k]); T(g, x, y + 6, NAME[k], {size: 16, anchor: 'middle', weight: 700, fill: '#3B4A5E'}); });
        API.mk('rect', {x: 0, y: 330, width: 560, height: 110, fill: '#FFFFFF'}, g);
        T(g, 20, 362, STAGE[st][0], {size: 20, weight: 700});
        const leg = []; if (on.fossil) leg.push(['#C62828', 'M 메소사우루스'], ['#2E9E6A', 'G 글로소프테리스']); if (on.ice) leg.push(['#1F6FB2', '* 빙하의 흔적']); if (on.mtn) leg.push(['#8E44AD', '— 산맥']);
        leg.forEach(([c, s], i) => T(g, 20 + (i % 2) * 260, 396 + Math.floor(i / 2) * 26, s, {size: 16, fill: c, weight: 700}));
      }
      const go = to => { if (timer) return; const from = STAGE[st][1], tgt = STAGE[to][1]; let k = 0; st = to;
        timer = setInterval(() => { k++; f = from + (tgt - from) * k / 20; draw(); if (k >= 20) { clearInterval(timer); timer = null; f = tgt; draw();
          say(to === 3 ? '대륙이 하나로 모였다: 판게아! 증거 버튼을 눌러 연결되는지 확인해 보자.' : to === 0 ? '현재의 대륙 분포이다.' : `${STAGE[to][0]}의 대륙 분포(어림)이다.`); } }, 30); };
      O('past').addEventListener('click', () => { if (st >= 3) { say('가장 먼 과거(판게아)에 도착했다.'); return; } go(st + 1); });
      O('now').addEventListener('click', () => { if (st <= 0) { say('이미 현재이다.'); return; } go(st - 1); });
      const msg = {fossil: '같은 종류의 화석이 발견되는 지역', ice: '빙하의 흔적', mtn: '산맥'};
      ['fossil', 'ice', 'mtn'].forEach(k => O(k).addEventListener('click', () => { on[k] ^= 1; O(k).classList.toggle('on', !!on[k]); draw();
        say(on[k] ? (st === 3 ? `판게아에서는 ${msg[k]}이 하나로 이어진다.` : `${msg[k]}이 지금은 여러 대륙에 흩어져 있다. 과거로 가 보자.`) : `${msg[k]} 표시를 껐다.`); }));
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } st = 0; f = 1; on = {fossil: 0, ice: 0, mtn: 0}; ['fossil', 'ice', 'mtn'].forEach(k => O(k).classList.remove('on')); draw(); say('과거로 버튼을 눌러 대륙을 움직여 보자.'); });
      draw(); say('과거로 버튼을 눌러 대륙을 움직여 보자.');
    },

    /* 84–85쪽 탐구(과2-탐04): 화산대·지진대와 판의 경계 비교 (개략 모형) */
    ms2222zone(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg), P = proj(150);
      const B = [ /* [점들, 화산 많음?] */
        [[[174,-42],[-177,-25],[-173,-15]], 1], [[[167,-15],[155,-6],[145,-4],[130,-5],[118,-9],[105,-8],[98,0],[95,5]], 1],
        [[[126,5],[126,14],[124,22],[131,31],[142,35],[145,42],[155,50],[162,56]], 1],
        [[[170,53],[-170,52],[-155,56],[-145,60],[-137,58]], 1],
        [[[-130,50],[-125,42],[-120,35],[-110,25],[-105,18],[-95,14],[-85,10],[-80,5],[-80,-5],[-75,-15],[-72,-30],[-75,-45]], 1],
        [[[-105,15],[-108,-5],[-112,-30],[-110,-50]], 0],
        [[[-18,65],[-28,52]], 1], [[[-29,35],[-27,20],[-15,0],[-13,-15],[-14,-30],[-15,-45]], 0],
        [[[-10,36],[5,37],[15,38],[25,36],[35,36],[45,38],[55,28],[65,26],[75,34],[85,29],[95,26],[97,15],[95,5]], 0]];
      /* 같은 쪽에 있는 이웃 점만 잇는다(지도 이음매 건너뛰기) */
      const segs = []; B.forEach(([pts, v]) => { for (let i = 1; i < pts.length; i++) { const a = P(pts[i - 1]), b = P(pts[i]); if (Math.abs(a[0] - b[0]) < 200) segs.push([a, b, v]); } });
      const r = rnd(42), EQ = [], VO = [];
      segs.forEach(([a, b, v]) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / 7));
        for (let i = 0; i < n; i++) { const t = r(), x = a[0] + (b[0] - a[0]) * t + (r() - 0.5) * 12, y = a[1] + (b[1] - a[1]) * t + (r() - 0.5) * 12; EQ.push([x, y, r()]); if (v ? r() < 0.55 : r() < 0.12) VO.push([x + (r() - 0.5) * 6, y + (r() - 0.5) * 6, r()]); } });
      VO.push([...P([-155, 19]), 0.5]); for (let i = 0; i < 6; i++) EQ.push([10 + r() * 540, 50 + r() * 220, r()]);
      const KR = P([127.5, 36.5]), JPc = P([139, 37]);
      let on = {eq: 0, vo: 0, pb: 0}, time = 1, timer = null, place = null;
      const say = s => { O('msg').textContent = s; };
      const near = (c, arr) => arr.filter(([x, y, t]) => t <= time && Math.hypot(x - c[0], y - c[1]) < 22).length;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#DCEEFB'}, g);
        ['NA', 'SA', 'AF', 'EU', 'IN', 'AU', 'JP'].forEach(k => {
          const pts = OUT[k].map(P), ok = pts.every(p => Math.abs(p[0] - pts[0][0]) < 300);
          if (ok) API.mk('polygon', {points: pts.map(p => p.join(',')).join(' '), fill: '#E9DFC8', stroke: '#8D7B68', 'stroke-width': 1.5}, g); });
        API.mk('rect', {x: 10, y: 270, width: 540, height: 22, fill: '#F1F3F5', stroke: '#8D7B68', 'stroke-width': 1.5}, g);
        if (on.pb) segs.forEach(([a, b]) => API.mk('line', {x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#C62828', 'stroke-width': 3, 'stroke-dasharray': '7 4'}, g));
        if (on.eq) EQ.forEach(([x, y, t]) => { if (t <= time) API.mk('circle', {cx: x, cy: y, r: 3, fill: '#E9A23B'}, g); });
        if (on.vo) VO.forEach(([x, y, t]) => { if (t <= time) API.mk('path', {d: `M${x} ${y - 6} l5 9 l-10 0 Z`, fill: '#8E1B1B'}, g); });
        [[KR, '한국'], [JPc, '일본']].forEach(([c, s]) => { const hl = place === s; API.mk('circle', {cx: c[0], cy: c[1], r: 22, fill: 'none', stroke: hl ? '#1F6FB2' : '#5B6B8E', 'stroke-width': hl ? 3 : 1.5, 'stroke-dasharray': hl ? '' : '4 3'}, g); });
        T(g, KR[0] - 26, KR[1] - 26, '한국', {size: 16, anchor: 'end', weight: 700, fill: '#1F3A5F'}); T(g, JPc[0] + 26, JPc[1] - 22, '일본', {size: 16, weight: 700, fill: '#1F3A5F'});
        API.mk('rect', {x: 0, y: 300, width: 560, height: 140, fill: '#FFFFFF'}, g);
        T(g, 20, 330, '범례', {size: 17, weight: 700});
        API.mk('circle', {cx: 80, cy: 324, r: 5, fill: '#E9A23B'}, g); T(g, 92, 330, '지진', {size: 16});
        API.mk('path', {d: 'M160 317 l6 11 l-12 0 Z', fill: '#8E1B1B'}, g); T(g, 174, 330, '화산 활동', {size: 16});
        API.mk('line', {x1: 260, y1: 324, x2: 300, y2: 324, stroke: '#C62828', 'stroke-width': 3, 'stroke-dasharray': '7 4'}, g); T(g, 308, 330, '판의 경계', {size: 16});
        if (place) { const c = place === '한국' ? KR : JPc; T(g, 20, 368, `${place} 주변: 지진 ${on.eq ? near(c, EQ) : '–'}건, 화산 ${on.vo ? near(c, VO) : '–'}곳 (모형)`, {size: 18, weight: 700, fill: '#1F3A5F'}); }
        T(g, 20, 420, '※ 제작자가 그린 개략 지도·자료(실제 관측값 아님)', {size: 16, fill: '#5B6B8E'});
      }
      ['eq', 'vo', 'pb'].forEach(k => O(k).addEventListener('click', () => { on[k] ^= 1; O(k).classList.toggle('on', !!on[k]); draw();
        if (on.pb && (on.eq || on.vo)) say('판의 경계와 지진·화산 활동의 분포를 겹쳐 보자. 대체로 일치하는가?');
        else say(on[k] ? '표시를 켰다. 판의 경계도 함께 켜서 비교해 보자.' : '표시를 껐다.'); }));
      O('play').addEventListener('click', () => { if (timer) return; if (!on.eq && !on.vo) { say('지진이나 화산 활동 자료를 먼저 켜자.'); return; }
        time = 0; let k = 0; timer = setInterval(() => { k++; time = k / 40; draw(); if (k >= 40) { clearInterval(timer); timer = null; time = 1; draw(); say('재생 끝: 지진과 화산 활동은 띠 모양으로, 대체로 판의 경계를 따라 발생했다.'); } }, 50); });
      O('kr').addEventListener('click', () => { place = '한국'; draw(); say(on.eq || on.vo ? '한국 주변: 판의 경계에서 비교적 멀어 지진·화산 활동이 적다.' : '지진·화산 자료를 켜고 비교해 보자.'); });
      O('jp').addEventListener('click', () => { place = '일본'; draw(); say(on.eq || on.vo ? '일본 주변: 판의 경계 부근이라 지진·화산 활동이 활발하다.' : '지진·화산 자료를 켜고 비교해 보자.'); });
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } on = {eq: 0, vo: 0, pb: 0}; time = 1; place = null; ['eq', 'vo', 'pb'].forEach(k => O(k).classList.remove('on')); draw(); say('자료 유형을 골라 지도에 표시해 보자.'); });
      draw(); say('자료 유형을 골라 지도에 표시해 보자.');
    }
  };
})();

/* 6-2-3 소화·순환·호흡·배설과 에너지 — 실험실 (덱 접두어 ms2623) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };

  /* 공통 모식도: 상자, 경로, 움직이는 알갱이 */
  const BOX = {
    소화계: [20, 50, 160, 76, '#FFF1D6', '#E0A100'], 호흡계: [380, 50, 160, 76, '#E3ECFB', '#3E6FD0'],
    순환계: [150, 170, 260, 76, '#FBE3E5', '#C8323F'], 배설계: [400, 300, 140, 76, '#E1F4EA', '#2E9E6B'],
    조직세포: [140, 310, 220, 100, '#F3EEFA', '#7B5BB5']
  };
  const ROUTE = {
    영양소: [[90, 8], [90, 88], [120, 126], [120, 208], [230, 208], [230, 335]],
    산소: [[400, 8], [400, 88], [440, 126], [440, 195], [250, 195], [250, 335]],
    '이산화 탄소': [[290, 360], [290, 222], [500, 222], [500, 8]],
    요소: [[310, 360], [310, 236], [390, 236], [390, 338], [470, 338], [470, 430]],
    찌꺼기: [[90, 8], [90, 88], [60, 126], [60, 205]]
  };
  const COLOR = {영양소: '#E0A100', 산소: '#3E6FD0', '이산화 탄소': '#555555', 요소: '#2E9E6B', 찌꺼기: '#8A6A3A'};
  const TAG = {영양소: '영', 산소: 'O₂', '이산화 탄소': 'CO₂', 요소: '요', 찌꺼기: '찌'};
  function board(API, g, T, st){
    g.innerHTML = '';
    API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
    Object.values(ROUTE).forEach(P => API.mk('polyline', {points: P.map(p => p.join(',')).join(' '), stroke: '#C9CED6', 'stroke-width': 3, 'stroke-dasharray': '6 5', fill: 'none'}, g));
    (st.lit || []).forEach(k => API.mk('polyline', {points: ROUTE[k].map(p => p.join(',')).join(' '), stroke: COLOR[k], 'stroke-width': 6, 'stroke-opacity': 0.55, fill: 'none'}, g));
    Object.entries(BOX).forEach(([k, [x, y, w, h, f, s]]) => {
      const on = (st.hi || []).includes(k);
      API.mk('rect', {x, y, width: w, height: h, rx: k === '조직세포' ? 40 : 12, fill: f, stroke: on ? '#E0A100' : s, 'stroke-width': on ? 7 : 3}, g);
      T(g, x + w / 2, y + (k === '조직세포' ? 44 : h / 2 + 8), k, {size: 22, anchor: 'middle', weight: 700});
    });
    T(g, 250, 382, st.burst ? '세포호흡 → 에너지!' : '세포호흡', {size: 17, anchor: 'middle', fill: st.burst ? '#C8323F' : API.COL.ink, weight: st.burst ? 700 : 400});
    if (st.burst) API.mk('path', {d: 'M366 300 l-12 26 h10 l-8 24 l22 -32 h-10 l10 -18z', fill: '#E0A100'}, g);
    T(g, 82, 26, '음식물', {size: 16, anchor: 'end'}); T(g, 60, 226, '대변', {size: 16, anchor: 'middle'});
    T(g, 392, 26, '산소', {size: 16, anchor: 'end'}); T(g, 492, 26, '이산화 탄소', {size: 16, anchor: 'end'});
    T(g, 480, 424, '오줌', {size: 16});
    (st.toks || []).forEach(t => {
      API.mk('circle', {cx: t.xy[0], cy: t.xy[1], r: 15, fill: COLOR[t.k], stroke: '#FFFFFF', 'stroke-width': 2}, g);
      T(g, t.xy[0], t.xy[1] + 5, TAG[t.k], {size: 16, anchor: 'middle', fill: '#FFFFFF', weight: 700});
    });
  }
  /* 경로를 따라 알갱이 움직이기 */
  function mover(P){
    const seg = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), tot = seg.reduce((a, b) => a + b, 0);
    return L => { L = Math.min(L, tot); let k = 0, acc = 0; while (k < seg.length - 1 && acc + seg[k] < L) { acc += seg[k]; k++; }
      const f = seg[k] ? (L - acc) / seg[k] : 0; return {xy: [P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f], end: L >= tot}; };
  }

  window.DECK_LABS = {
    /* 물질의 이동 경로 */
    ms2623sys(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const MSG = {
        영양소: '영양소: 소화계에서 소화·흡수 → 순환계가 운반 → 조직세포',
        산소: '산소: 호흡계(들숨)로 들어옴 → 순환계가 운반 → 조직세포',
        '이산화 탄소': '이산화 탄소: 조직세포에서 생김 → 순환계가 운반 → 호흡계(날숨)로 나감',
        요소: '요소: 단백질이 분해되어 생긴 암모니아가 간에서 요소로 바뀜 → 순환계가 운반 → 배설계에서 오줌으로 나감',
        찌꺼기: '음식물 찌꺼기: 흡수되지 않고 대변으로 나간다(배출). 세포호흡과는 직접 관련이 없다.'
      };
      let lit = [], burst = false, timer = null;
      const say = m => { O('msg').textContent = m; };
      const draw = toks => board(API, g, T, {lit, burst, toks, hi: burst ? ['조직세포'] : []});
      function run(k){
        if (timer) return;
        const mv = mover(ROUTE[k]); let L = 0;
        O(k).classList.add('on'); say(`${jo(k === '찌꺼기' ? '음식물 찌꺼기' : k, '이', '가')} 움직이는 중…`);
        timer = setInterval(() => {
          L += 12; const m = mv(L); draw([{k, xy: m.xy}]);
          if (m.end){
            clearInterval(timer); timer = null;
            if (!lit.includes(k)) lit.push(k);
            const ready = lit.includes('영양소') && lit.includes('산소');
            if (ready && !burst && (k === '영양소' || k === '산소')){ burst = true; draw([]); say(MSG[k] + ' — 영양소와 산소가 모두 도착! 조직세포에서 세포호흡으로 에너지를 얻는다.'); }
            else { draw([]); say(MSG[k] + ((k === '이산화 탄소' || k === '요소') && !burst ? ' (영양소와 산소도 보내 보자.)' : '')); }
          }
        }, 30);
      }
      ['영양소', '산소', '이산화 탄소', '요소', '찌꺼기'].forEach(k => O(k).addEventListener('click', () => run(k)));
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } lit = []; burst = false; root.querySelectorAll('.btn.on').forEach(b => b.classList.remove('on')); draw([]); say('물질을 하나 골라 보자.'); });
      draw([]); say('물질을 하나 골라 보자.');
    },

    /* 닭고기의 여행 */
    ms2623chick(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const R = ROUTE;
      const STEP = [
        {k: '영양소', P: R.영양소.slice(0, 2), hi: ['소화계'], txt: '1. 닭고기를 먹으면 소화계에서 단백질이 아미노산으로 소화된다.'},
        {k: '영양소', P: R.영양소.slice(1, 5), hi: ['소화계', '순환계'], txt: '2. 아미노산은 작은창자에서 흡수되어 순환계(혈액)로 들어간다.'},
        {k: '영양소', P: R.영양소.slice(4), hi: ['순환계', '조직세포'], txt: '3. 순환계가 아미노산을 온몸의 조직세포로 운반한다.'},
        {k: '산소', P: R.산소, hi: ['호흡계', '순환계', '조직세포'], txt: '4. 호흡계로 들어온 산소도 순환계를 통해 조직세포로 운반된다.'},
        {k: null, P: null, hi: ['조직세포'], burst: true, txt: '5. 조직세포에서 아미노산이 산소와 반응하여 에너지를 얻는다(세포호흡).'},
        {k: '이산화 탄소', P: R['이산화 탄소'], hi: ['순환계', '호흡계'], burst: true, txt: '6. 이때 생긴 이산화 탄소는 순환계를 거쳐 호흡계로 운반되어 날숨으로 나간다.'},
        {k: '요소', P: R.요소, hi: ['순환계', '배설계'], burst: true, txt: '7. 생긴 암모니아는 간에서 요소로 바뀌고, 순환계를 거쳐 배설계에서 오줌으로 나간다. 여행 끝!'}
      ];
      let n = 0, lit = [], timer = null;
      const say = m => { O('msg').textContent = m; };
      function next(){
        if (timer) return;
        if (n >= STEP.length) return say('여행이 끝났다. 처음으로를 눌러 다시 해 보자.');
        const s = STEP[n++], st = {lit, hi: s.hi, burst: s.burst};
        if (!s.P){ board(API, g, T, st); return say(s.txt); }
        const mv = mover(s.P); let L = 0;
        timer = setInterval(() => {
          L += 12; const m = mv(L); board(API, g, T, {...st, toks: [{k: s.k, xy: m.xy}]});
          if (m.end){ clearInterval(timer); timer = null; if (!lit.includes(s.k)) lit.push(s.k); board(API, g, T, {...st, lit, toks: s.k === '영양소' && n < 3 ? [{k: s.k, xy: m.xy}] : []}); say(s.txt); }
        }, 30);
        say(s.txt);
      }
      O('next').addEventListener('click', next);
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } n = 0; lit = []; board(API, g, T, {}); say('다음을 눌러 출발!'); });
      board(API, g, T, {}); say('다음을 눌러 출발!');
    }
  };
})();

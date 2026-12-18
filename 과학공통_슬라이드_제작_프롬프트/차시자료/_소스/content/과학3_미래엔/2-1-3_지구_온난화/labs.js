/* 2-1-3 지구 온난화 — 실험실 (덱 접두어 ms3213) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const YR = [1960, 1965, 1970, 1975, 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020];
  const CO = [317, 320, 326, 331, 339, 346, 354, 361, 370, 380, 390, 401, 414];
  const TM = [13.95, 13.92, 14.0, 13.98, 14.2, 14.12, 14.35, 14.38, 14.45, 14.6, 14.65, 14.82, 14.95];

  window.DECK_LABS = {
    /* 기후 자료 그래프 분석 */
    ms3213data(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let show = {co: false, tm: false}, n = 0, timer = null;
      const say = m => { O('msg').textContent = m; };
      const gx = 80, gy = 50, gw = 400, gh = 300, X = y => gx + gw * (y - 1960) / 60;
      const Yc = v => gy + gh - gh * (v - 310) / 110, Yt = v => gy + gh - gh * (v - 13.8) / 1.3;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: gx, y: gy, width: gw, height: gh, fill: '#FFFFFF'}, g);
        [1960, 1980, 2000, 2020].forEach(y => { API.mk('line', {x1: X(y), y1: gy, x2: X(y), y2: gy + gh, stroke: '#E1E6EC'}, g); T(g, X(y), gy + gh + 22, String(y), {size: 16, anchor: 'middle'}); });
        API.mk('line', {x1: gx, y1: gy + gh, x2: gx + gw, y2: gy + gh, stroke: '#2E2E2E', 'stroke-width': 2}, g);
        T(g, gx + gw / 2, gy + gh + 46, '연도(년)', {size: 17, anchor: 'middle'});
        if (show.co) {
          [320, 360, 400].forEach(v => T(g, gx - 8, Yc(v) + 6, String(v), {size: 16, anchor: 'end', fill: '#2F6FD0'}));
          T(g, gx + 40, gy - 16, '이산화 탄소(ppm)', {size: 16, anchor: 'middle', fill: '#2F6FD0'});
          API.mk('polyline', {points: YR.slice(0, n).map((y, i) => `${X(y)},${Yc(CO[i])}`).join(' '), fill: 'none', stroke: '#2F6FD0', 'stroke-width': 4}, g);
        }
        if (show.tm) {
          [14.0, 14.5, 15.0].forEach(v => T(g, gx + gw + 8, Yt(v) + 6, v.toFixed(1), {size: 16, fill: '#C62828'}));
          T(g, gx + gw - 10, gy - 16, '지구 평균 기온(℃)', {size: 16, anchor: 'middle', fill: '#C62828'});
          API.mk('polyline', {points: YR.slice(0, n).map((y, i) => `${X(y)},${Yt(TM[i])}`).join(' '), fill: 'none', stroke: '#C62828', 'stroke-width': 4, 'stroke-dasharray': '8 5'}, g);
        }
        if (!show.co && !show.tm) T(g, gx + gw / 2, gy + gh / 2, '자료를 골라 그래프를 그려 보자', {size: 18, anchor: 'middle', fill: '#8A97A6'});
        if (n > 0) T(g, gx + 10, gy + 26, `${YR[n - 1]}년`, {size: 18, weight: 700});
      }
      function plot(){
        clearInterval(timer); n = 0; draw();
        timer = setInterval(() => { n++; draw(); if (n >= YR.length) { clearInterval(timer); say(show.co && show.tm ? '두 그래프 모두 증가하는 경향이다. 온실 기체 농도가 증가하는 동안 지구 평균 기온도 상승했다.' : show.co ? '대기 중 이산화 탄소 농도는 해마다 계속 증가하는 경향이다.' : '지구 평균 기온은 오르내림이 있지만 전체적으로 상승하는 경향이다.'); } }, 120);
      }
      const set = (co, tm, k) => () => { show = {co, tm}; ['co', 'tm', 'both'].forEach(z => O(z).classList.toggle('on', z === k)); say('그래프를 그리는 중…'); plot(); };
      O('co').addEventListener('click', set(true, false, 'co'));
      O('tm').addEventListener('click', set(false, true, 'tm'));
      O('both').addEventListener('click', set(true, true, 'both'));
      draw(); say('자료를 골라 그래프로 나타내 보자. 값은 공개 자료를 바탕으로 한 근삿값이다.');
    },

    /* 지구 온난화 연결 고리 */
    ms3213chain(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const C = ['인간 활동(화석 연료 사용 등)', '대기 중 온실 기체 농도 증가', '대기가 지표로 다시 방출하는 복사 에너지 증가', '지구 평균 기온 상승(지구 온난화)', '빙하 감소, 해수면 상승, 기상 이변'];
      const ORDER = [3, 0, 4, 1, 2];
      let picked = [];
      const wrap = t => { if (t.length <= 13) return [t]; const k = t.lastIndexOf(' ', 14); return k > 0 ? [t.slice(0, k), t.slice(k + 1)] : [t]; };
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 32, '원인부터 결과까지 순서대로 카드를 눌러 보자', {size: 18, anchor: 'middle', weight: 700});
        ORDER.forEach((ci, k) => {
          const y = 56 + k * 74, used = picked.includes(ci);
          const r = API.mk('rect', {x: 20, y, width: 250, height: 62, rx: 10, fill: used ? '#E1E6EC' : '#FFFFFF', stroke: used ? '#C9D3DD' : '#2F6FD0', 'stroke-width': 2, style: 'cursor:pointer'}, g);
          const words = wrap(C[ci]);
          words.forEach((w, j) => T(g, 145, y + (words.length > 1 ? 26 + j * 22 : 37), w, {size: 16, anchor: 'middle', fill: used ? '#8A97A6' : API.COL.ink}));
          r.addEventListener('click', () => pick(ci));
        });
        picked.forEach((ci, k) => {
          const y = 56 + k * 74;
          API.mk('rect', {x: 300, y, width: 240, height: 62, rx: 10, fill: '#E7F6EE', stroke: '#2E9E6A', 'stroke-width': 2}, g);
          const words = wrap(C[ci]);
          words.forEach((w, j) => T(g, 420, y + (words.length > 1 ? 26 + j * 22 : 37), w, {size: 16, anchor: 'middle'}));
          if (k < 4 && k < picked.length - 1) T(g, 420, y + 72, '↓', {size: 16, anchor: 'middle', fill: '#2E9E6A', weight: 700});
        });
      }
      function pick(ci){
        if (picked.includes(ci)) return;
        if (ci !== picked.length) return say(picked.length ? `“${C[picked.length - 1]}” 다음 단계를 다시 생각해 보자.` : '가장 먼저 일어나는 원인을 찾아보자.');
        picked.push(ci); draw();
        say(picked.length === 5 ? '완성! 인간 활동으로 온실 기체가 늘어 온실 효과가 강화되고, 지구 평균 기온이 상승해 여러 환경 재난이 생긴다.' : `좋다. ${picked.length}단계 완성.`);
      }
      O('reset').addEventListener('click', () => { picked = []; draw(); say('왼쪽 카드를 원인 → 결과 순서로 눌러 보자.'); });
      draw(); say('왼쪽 카드를 원인 → 결과 순서로 눌러 보자.');
    }
  };
})();

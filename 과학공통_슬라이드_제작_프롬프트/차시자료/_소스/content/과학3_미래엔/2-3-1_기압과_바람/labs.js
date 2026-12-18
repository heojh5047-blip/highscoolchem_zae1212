/* 2-3-1 기압과 바람 — 실험실 (덱 접두어 ms3231) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const arrow = (API, g, x1, y1, x2, y2, col, w) => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 14 + w;
    API.mk('line', {x1, y1, x2: x2 - Math.cos(a) * L * 0.7, y2: y2 - Math.sin(a) * L * 0.7, stroke: col, 'stroke-width': w}, g);
    API.mk('path', {d: `M${x2} ${y2} L${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)} Z`, fill: col}, g);
  };
  const P = h => 1013.25 * Math.exp(-h / 7.4);

  window.DECK_LABS = {
    /* 높이에 따른 기압 */
    ms3231alt(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const HS = {h0: 0, h2: 2, h5: 5, h9: 8.8};
      let h = 0;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        // 산과 위치
        API.mk('path', {d: 'M20 420 L150 90 L280 420 Z', fill: '#C9D3DD'}, g);
        API.mk('path', {d: 'M150 90 L175 154 L125 154 Z', fill: '#FFFFFF'}, g);
        const yy = 420 - 330 * h / 8.8;
        API.mk('line', {x1: 20, y1: yy, x2: 300, y2: yy, stroke: '#2F6FD0', 'stroke-width': 2, 'stroke-dasharray': '6 4'}, g);
        API.mk('circle', {cx: 28 + (420 - yy) * 130 / 330, cy: yy - 8, r: 8, fill: '#E2622B'}, g);
        T(g, 24, 40, `높이 ${h} km`, {size: 22, weight: 700});
        // 공기 상자
        const p = P(h), n = Math.round(40 * p / 1013);
        API.mk('rect', {x: 320, y: 40, width: 120, height: 120, fill: '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 2}, g);
        for (let i = 0; i < n; i++) API.mk('circle', {cx: 332 + (i * 47) % 96, cy: 52 + ((i * 29) % 96) + (i % 3), r: 4, fill: '#2F6FD0'}, g);
        T(g, 380, 184, `공기 입자 ${n}개`, {size: 16, anchor: 'middle'});
        // 수은 기둥
        API.mk('rect', {x: 470, y: 40, width: 34, height: 340, fill: '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 2}, g);
        const hg = 76 * p / 1013.25, hp = 300 * hg / 76;
        API.mk('rect', {x: 472, y: 378 - hp, width: 30, height: hp, fill: '#9AA6B2'}, g);
        API.mk('rect', {x: 446, y: 380, width: 82, height: 30, fill: '#9AA6B2', stroke: '#5B6B7F', 'stroke-width': 2}, g);
        T(g, 487, 432, `${hg.toFixed(0)} cm`, {size: 18, anchor: 'middle', weight: 700});
        T(g, 380, 250, '기압', {size: 18, anchor: 'middle'});
        T(g, 380, 284, `약 ${Math.round(p)} hPa`, {size: 24, anchor: 'middle', weight: 700, fill: '#2F6FD0'});
        Object.keys(HS).forEach(k => O(k).classList.toggle('on', HS[k] === h));
      }
      Object.keys(HS).forEach(k => O(k).addEventListener('click', () => {
        h = HS[k]; draw();
        say(h === 0 ? '지표에서는 공기 입자가 가장 많고 기압은 약 1013 hPa(수은 기둥 76 cm)이다.' :
          h === 8.8 ? '에베레스트산 꼭대기 높이에서는 공기가 매우 희박해 기압이 지표의 3분의 1쯤으로 낮아진다.' :
          `높이 ${h} km: 위로 올라갈수록 공기의 밀도가 작아져 기압이 낮아진다.`);
      }));
      draw(); say('높이 버튼을 눌러 기압이 어떻게 변하는지 보자. 수치는 어림값이다.');
    },

    /* 해륙풍·계절풍 */
    ms3231wind(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const CASE = {
        day: {land: '육지', name: '해풍', warm: true, why: '낮에는 육지가 바다보다 빨리 가열되어 육지의 기압이 낮아진다.'},
        night: {land: '육지', name: '육풍', warm: false, why: '밤에는 육지가 바다보다 빨리 냉각되어 육지의 기압이 높아진다.'},
        sum: {land: '대륙', name: '여름 계절풍', warm: true, why: '여름에는 대륙이 바다보다 빨리 가열되어 대륙의 기압이 낮아진다.'},
        win: {land: '대륙', name: '겨울 계절풍', warm: false, why: '겨울에는 대륙이 바다보다 빨리 냉각되어 대륙의 기압이 높아진다.'}
      };
      let cur = 'day', shown = false;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        const c = CASE[cur];
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: (cur === 'night') ? '#DDE3EE' : '#E8F2FB'}, g);
        API.mk('rect', {x: 0, y: 360, width: 280, height: 80, fill: c.warm ? '#D9915F' : '#A58A6C'}, g);
        API.mk('rect', {x: 280, y: 360, width: 280, height: 80, fill: '#5E8FBF'}, g);
        T(g, 140, 410, c.land, {size: 22, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        T(g, 420, 410, '바다', {size: 22, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        T(g, 140, 340, c.warm ? '더 따뜻함' : '더 차가움', {size: 18, anchor: 'middle', fill: c.warm ? '#C62828' : '#2F6FD0'});
        T(g, 420, 340, c.warm ? '덜 따뜻함' : '덜 차가움', {size: 18, anchor: 'middle'});
        T(g, 280, 40, { day: '낮', night: '밤', sum: '여름', win: '겨울' }[cur], {size: 24, anchor: 'middle', weight: 700});
        if (shown) {
          T(g, 140, 90, c.warm ? '저기압' : '고기압', {size: 22, anchor: 'middle', weight: 700, fill: c.warm ? '#C62828' : '#2F6FD0'});
          T(g, 420, 90, c.warm ? '고기압' : '저기압', {size: 22, anchor: 'middle', weight: 700, fill: c.warm ? '#2F6FD0' : '#C62828'});
          const upX = c.warm ? 140 : 420, dnX = c.warm ? 420 : 140;
          arrow(API, g, upX, 300, upX, 130, '#C62828', 4);
          arrow(API, g, upX + (upX < dnX ? 30 : -30), 120, dnX + (upX < dnX ? -30 : 30), 120, '#8A97A6', 3);
          arrow(API, g, dnX, 130, dnX, 300, '#2F6FD0', 4);
          arrow(API, g, dnX + (upX < dnX ? -30 : 30), 312, upX + (upX < dnX ? 30 : -30), 312, '#2E9E6A', 6);
          T(g, 280, 298, c.name, {size: 22, anchor: 'middle', weight: 700, fill: '#2E9E6A'});
        } else T(g, 280, 220, '바람은 어느 쪽으로 불까?', {size: 22, anchor: 'middle'});
        ['day', 'night', 'sum', 'win'].forEach(k => O(k).classList.toggle('on', k === cur));
      }
      ['day', 'night', 'sum', 'win'].forEach(k => O(k).addEventListener('click', () => { cur = k; shown = false; draw(); say(CASE[k].why + ' 바람의 방향을 예상해 버튼을 눌러 보자.'); }));
      const guess = toLand => {
        const c = CASE[cur], ok = (toLand === c.warm);
        shown = true; draw();
        say((ok ? '정답! ' : '다시 생각해 보자. ') + c.why + ` 따라서 ${c.warm ? '바다에서 ' + c.land : c.land + '에서 바다'} 쪽으로 ${c.name}이 분다.`);
      };
      O('toLand').addEventListener('click', () => guess(true));
      O('toSea').addEventListener('click', () => guess(false));
      draw(); say(CASE.day.why + ' 바람의 방향을 예상해 버튼을 눌러 보자.');
    }
  };
})();

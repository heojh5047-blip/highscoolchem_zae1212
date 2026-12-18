/* 1-3-2 화학 반응을 이용한 냉각 장치 만들기 — 실험실 (덱 접두어 ms3132) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 냉각 장치 설계 시뮬레이터 (정성적 모형) */
    ms3132design(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const AM = [['적게', 5], ['보통', 9], ['많이', 13]], INS = [['스타이로폼', 40], ['종이 상자', 18], ['용기 없음', 8]], RA = [['1 : 3', 1], ['1 : 1', .55]];
      let a = 1, ins = 0, ra = 0, runs = [];
      const say = m => { O('msg').textContent = m; };
      const curve = (D, tau) => s => 25 - D * (1 - Math.exp(-s / 2.5)) * Math.exp(-s / tau);
      const btnOn = () => { ['a0', 'a1', 'a2'].forEach((b, i) => O(b).classList.toggle('on', i === a)); ['i0', 'i1', 'i2'].forEach((b, i) => O(b).classList.toggle('on', i === ins)); ['r0', 'r1'].forEach((b, i) => O(b).classList.toggle('on', i === ra)); };
      const COLS = ['#2F6FD0', '#E2622B', '#2E9E6A', '#9B6BD3'];
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 30, '물병 속 물의 온도 (처음 25 ℃)', {size: 18, anchor: 'middle', weight: 700});
        const gx = 70, gy = 300, gw = 460, gh = 230, Y = v => gy - gh * (v - 10) / 16;
        API.mk('rect', {x: gx, y: gy - gh, width: gw, height: gh, fill: '#FFFFFF'}, g);
        API.mk('rect', {x: gx, y: Y(20), width: gw, height: gy - Y(20), fill: '#EAF4FF'}, g);
        T(g, gx + gw - 6, Y(20) + 20, '시원한 구간(20 ℃ 이하)', {size: 16, anchor: 'end', fill: '#2B5AA8'});
        [10, 14, 18, 22, 26].forEach(v => { API.mk('line', {x1: gx, y1: Y(v), x2: gx + gw, y2: Y(v), stroke: '#E1E6EC'}, g); T(g, gx - 8, Y(v) + 6, String(v), {size: 16, anchor: 'end'}); });
        [0, 10, 20, 30, 40, 50, 60].forEach(s => T(g, gx + gw * s / 60, gy + 22, String(s), {size: 16, anchor: 'middle'}));
        API.mk('line', {x1: gx, y1: gy, x2: gx + gw, y2: gy, stroke: '#2E2E2E', 'stroke-width': 2}, g);
        API.mk('line', {x1: gx, y1: gy, x2: gx, y2: gy - gh, stroke: '#2E2E2E', 'stroke-width': 2}, g);
        T(g, gx + gw / 2, gy + 44, '시간(분)', {size: 16, anchor: 'middle'}); T(g, gx - 50, gy - gh - 10, '온도(℃)', {size: 16});
        runs.forEach((r, k) => {
          let d = ''; for (let s = 0; s <= 60; s += 1) d += (s ? ' L' : 'M') + `${gx + gw * s / 60} ${Y(Math.max(10, r.f(s)))}`;
          API.mk('path', {d, fill: 'none', stroke: COLS[k % 4], 'stroke-width': 3.5}, g);
          T(g, 30 + k * 132, 372, `${k + 1}: ${r.lab}`, {size: 16, fill: COLS[k % 4], weight: 700});
          T(g, 30 + k * 132, 396, `최저 ${r.min.toFixed(1)} ℃`, {size: 16, fill: COLS[k % 4]});
          T(g, 30 + k * 132, 420, `시원함 ${r.cool}분`, {size: 16, fill: COLS[k % 4]});
        });
      }
      const set = (k, v) => () => { if (k === 'a') a = v; if (k === 'i') ins = v; if (k === 'r') ra = v; btnOn(); say(`반응물 ${AM[a][0]}, ${INS[ins][0]}, 질량비 ${RA[ra][0]} — 작동을 눌러 보자.`); };
      [0, 1, 2].forEach(v => { O('a' + v).addEventListener('click', set('a', v)); O('i' + v).addEventListener('click', set('i', v)); });
      [0, 1].forEach(v => O('r' + v).addEventListener('click', set('r', v)));
      O('go').addEventListener('click', () => {
        const f = curve(AM[a][1] * RA[ra][1], INS[ins][1]);
        let min = 99, cool = 0; for (let s = 0; s <= 60; s++) { const v = f(s); if (v < min) min = v; if (v <= 20) cool++; }
        if (runs.length >= 4) runs.shift();
        runs.push({f, min, cool, lab: `${AM[a][0]}·${['단열', '종이', '없음'][ins]}·${RA[ra][0].replace(/ /g, '')}`}); draw();
        let tip = cool >= 30 ? '오랫동안 시원하다! 좋은 설계이다.' : ins > 0 ? '단열이 약해 금방 미지근해진다. 단열 용기를 써 보자.' : ra === 1 ? '질량비가 맞지 않아 한쪽 반응물이 남는다. 1 : 3으로 맞춰 보자.' : '반응물을 늘리면 더 차갑고 오래간다.';
        say(`최저 ${min.toFixed(1)} ℃, 20 ℃ 이하로 ${cool}분 유지. ${tip}`);
      });
      O('reset').addEventListener('click', () => { runs = []; a = 1; ins = 0; ra = 0; btnOn(); draw(); say('조건을 고르고 작동을 눌러 그래프를 비교하자(최대 4개).'); });
      btnOn(); draw(); say('조건을 고르고 작동을 눌러 그래프를 비교하자(최대 4개). 결과는 정성적 모형이다.');
    },

    /* 닌하이드린 지문 채취 */
    ms3132finger(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let st = 0;   // 0 빈 종이, 1 지문 찍음, 2 용액 뿌림, 3 말림
      const say = m => { O('msg').textContent = m; };
      function print(col, op){
        for (let k = 0; k < 11; k++) API.mk('ellipse', {cx: 280, cy: 200, rx: 16 + k * 9, ry: 22 + k * 11, fill: 'none', stroke: col, 'stroke-width': 4, opacity: op, 'stroke-dasharray': k % 3 === 1 ? '22 6' : k % 3 === 2 ? '40 8' : 'none'}, g);
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 100, y: 30, width: 360, height: 340, rx: 6, fill: st >= 2 && st < 3 ? '#F4F0FA' : '#FFFFFF', stroke: '#C9D2DD', 'stroke-width': 2}, g);
        if (st === 1 || st === 2) print('#B8C2CC', .35);
        if (st === 3) print('#7B3FA0', .9);
        if (st === 2) for (let k = 0; k < 40; k++) API.mk('circle', {cx: 120 + (k * 53) % 320, cy: 50 + (k * 37) % 300, r: 3, fill: '#B9A3D6', opacity: .7}, g);
        T(g, 280, 405, ['① 땀이 나게 손을 비빈 뒤 종이에 지문을 찍자.', '② 지문 위에 닌하이드린 용액을 뿌리자.', '③ 드라이어로 말리자.', '보라색 지문이 나타났다!'][st], {size: 18, anchor: 'middle', weight: 700});
      }
      O('s1').addEventListener('click', () => { if (st) return say('이미 지문을 찍었다.'); st = 1; draw(); say('지문을 찍었지만 거의 보이지 않는다. 땀 속 아미노산이 종이에 남았다.'); });
      O('s2').addEventListener('click', () => { if (st < 1) return say('먼저 지문을 찍자.'); if (st > 1) return say('이미 뿌렸다.'); st = 2; draw(); say('닌하이드린 용액을 뿌렸다. 이제 말려서 반응을 일으키자.'); });
      O('s3').addEventListener('click', () => { if (st < 2) return say('닌하이드린 용액을 먼저 뿌리자.'); st = 3; draw(); say('닌하이드린이 지문의 아미노산과 반응해 보라색이 나타났다 — 화학 반응으로 지문을 찾는다!'); });
      O('reset').addEventListener('click', () => { st = 0; draw(); say('순서대로 눌러 지문을 채취해 보자.'); });
      draw(); say('순서대로 눌러 지문을 채취해 보자.');
    },
  };
})();

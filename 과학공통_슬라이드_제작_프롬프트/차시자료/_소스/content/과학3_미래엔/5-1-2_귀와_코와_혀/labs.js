/* 5-1-2 귀와 코와 혀 — 실험실 (덱 접두어 ms3512) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 소리 전달 경로 */
    ms3512ear(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const ST = [
        ['소리', '물체의 진동이 공기를 통해 퍼져 온다.'],
        ['귓바퀴', '소리를 모은다.'],
        ['바깥귀길', '모인 소리가 고막까지 이동한다.'],
        ['고막', '소리에 의해 진동한다.'],
        ['귓속뼈', '고막의 진동을 증폭하여 달팽이관으로 전달한다.'],
        ['달팽이관', '청각세포가 소리 자극을 받아들인다.'],
        ['청각신경', '소리 자극을 뇌로 전달한다.'],
        ['뇌', '소리를 듣는다!']
      ];
      let k = 0, vac = false;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: vac ? '#E9ECF2' : '#F6F8FB'}, g);
        T(g, 280, 34, vac ? '진공 (공기 없음)' : '공기 중', {size: 18, anchor: 'middle', weight: 700, fill: vac ? '#5B6B7F' : '#2F6FD0'});
        ST.forEach(([n], i) => {
          const col = i % 2, row = Math.floor(i / 2), x = 40 + col * 260, y = 60 + row * 86;
          const on = i <= k && !(vac && i > 0), cur = i === k && !(vac && i > 0);
          API.mk('rect', {x, y, width: 220, height: 64, rx: 12, fill: cur ? '#FFE9A8' : on ? '#E3F4E8' : '#FFFFFF', stroke: cur ? '#E0A500' : on ? '#2E9E6A' : '#C9D3DE', 'stroke-width': cur ? 4 : 2}, g);
          T(g, x + 110, y + 40, `${i + 1}. ${n}`, {size: 20, anchor: 'middle', weight: on ? 700 : 400, fill: on ? API.COL.ink : '#9AA5B1'});
        });
      }
      O('next').addEventListener('click', () => {
        if (vac) { say('진공에서는 소리를 전달할 공기가 없어 고막이 진동하지 않는다. 소리 자극이 뇌로 가지 못한다.'); return; }
        if (k >= ST.length - 1) { say('뇌에 도착했다. 처음으로를 눌러 다시 해 보자.'); return; }
        k++; draw(); say(`${ST[k][0]}: ${ST[k][1]}`);
      });
      O('reset').addEventListener('click', () => { k = 0; draw(); say(vac ? '진공이다. 다음 단계를 눌러 보자.' : '소리가 난다. 다음 단계를 눌러 보자.'); });
      O('air').addEventListener('click', () => { vac = false; k = 0; draw(); say('공기 중이다. 다음 단계를 눌러 보자.'); });
      O('vac').addEventListener('click', () => { vac = true; k = 0; draw(); say('진공으로 바꾸었다. 다음 단계를 눌러 보자.'); });
      draw(); say('소리가 난다. 다음 단계를 눌러 보자.');
    },

    /* 코 막고 맛보기 */
    ms3512taste(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let milk = 'banana', blocked = true;
      const NAME = {banana: '바나나', straw: '딸기'};
      const say = s => { O('msg').textContent = s; };
      function box(x, y, w, h, t, on, col){
        API.mk('rect', {x, y, width: w, height: h, rx: 12, fill: on ? col : '#FFFFFF', stroke: on ? '#2E2E2E' : '#C9D3DE', 'stroke-width': 2, opacity: on ? 1 : 0.7}, g);
        T(g, x + w / 2, y + h / 2 + 7, t, {size: 18, anchor: 'middle', weight: on ? 700 : 400, fill: on ? API.COL.ink : '#9AA5B1'});
      }
      function arrow(x1, y1, x2, y2, on){
        API.mk('line', {x1, y1, x2, y2, stroke: on ? '#2E9E6A' : '#C9D3DE', 'stroke-width': on ? 5 : 3, 'stroke-dasharray': on ? '' : '6 6'}, g);
        API.mk('circle', {cx: x2, cy: y2, r: 6, fill: on ? '#2E9E6A' : '#C9D3DE'}, g);
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const mc = milk === 'banana' ? '#FFE08A' : '#F7B6C8';
        API.mk('rect', {x: 30, y: 170, width: 70, height: 110, rx: 10, fill: mc, stroke: '#8A6A3E', 'stroke-width': 2}, g);
        T(g, 65, 300, NAME[milk] + ' 맛 우유', {size: 15, anchor: 'middle'});
        box(150, 70, 170, 56, blocked ? '코 (막힘)' : '코: 후각세포', !blocked, '#DDEBFA');
        box(150, 300, 170, 56, '혀: 맛세포', true, '#FCE1E1');
        arrow(100, 200, 150, 110, !blocked); arrow(100, 250, 150, 320, true);
        box(390, 185, 140, 70, '뇌', true, '#EDE7F6');
        arrow(320, 98, 400, 190, !blocked); arrow(320, 328, 400, 250, true);
        T(g, 360, 80, '후각신경', {size: 15, fill: blocked ? '#9AA5B1' : '#2E9E6A'}); T(g, 360, 360, '미각신경', {size: 15, fill: '#2E9E6A'});
        const felt = blocked ? '단맛' : `단맛 + ${NAME[milk]} 향`;
        T(g, 460, 290, '느낀 맛', {size: 15, anchor: 'middle', fill: '#5B6B7F'});
        T(g, 460, 318, felt, {size: 18, anchor: 'middle', weight: 700, fill: '#7E57C2'});
      }
      const upd = () => { draw(); say(blocked ? `코를 막으니 ${NAME[milk]} 향이 전달되지 않아 단맛만 느낀다. 두 우유를 구분하기 어렵다.` : `코를 여니 ${NAME[milk]} 향(후각)과 단맛(미각)을 뇌에서 종합해 ${NAME[milk]} 맛 우유임을 안다.`); };
      O('banana').addEventListener('click', () => { milk = 'banana'; upd(); });
      O('straw').addEventListener('click', () => { milk = 'straw'; upd(); });
      O('block').addEventListener('click', () => { blocked = true; upd(); });
      O('open').addEventListener('click', () => { blocked = false; upd(); });
      upd();
    }
  };
})();

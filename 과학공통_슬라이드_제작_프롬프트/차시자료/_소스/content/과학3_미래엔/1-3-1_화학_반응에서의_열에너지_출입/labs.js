/* 1-3-1 화학 반응에서의 열에너지 출입 — 실험실 (덱 접두어 ms3131) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 온도 센서 그래프 */
    ms3131temp(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const E = {
        a: {name: '탐구 1 묽은 염산 + 마그네슘', t0: 20, dT: 12, col: '#E35D5B'},
        b: {name: '탐구 2 염화 암모늄 + 수산화 바륨', t0: 20, dT: -26, col: '#2F6FD0'},
        c: {name: '다른 탐구 묽은 염산 + 수산화 나트륨 수용액', t0: 20, dT: 6, col: '#E2622B'}
      };
      let ex = 'a', t = 0, timer = null;
      const say = m => { O('msg').textContent = m; };
      const temp = (e, s) => e.t0 + e.dT * (1 - Math.exp(-s / 25));
      const btnOn = () => ['a', 'b', 'c'].forEach(k => O(k).classList.toggle('on', k === ex));
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const e = E[ex];
        T(g, 280, 30, e.name, {size: 18, anchor: 'middle', weight: 700});
        // 그래프 0–120 s, -10–40 ℃
        const gx = 80, gy = 310, gw = 440, gh = 240, Y = v => gy - gh * (v + 10) / 50;
        API.mk('rect', {x: gx, y: gy - gh, width: gw, height: gh, fill: '#FFFFFF'}, g);
        [-10, 0, 10, 20, 30, 40].forEach(v => { API.mk('line', {x1: gx, y1: Y(v), x2: gx + gw, y2: Y(v), stroke: v === 0 ? '#B8C2CC' : '#E1E6EC'}, g); T(g, gx - 8, Y(v) + 6, String(v), {size: 16, anchor: 'end'}); });
        [0, 30, 60, 90, 120].forEach(s => { const X = gx + gw * s / 120; T(g, X, gy + 22, String(s), {size: 16, anchor: 'middle'}); });
        API.mk('line', {x1: gx, y1: gy, x2: gx + gw, y2: gy, stroke: '#2E2E2E', 'stroke-width': 2}, g);
        API.mk('line', {x1: gx, y1: gy, x2: gx, y2: gy - gh, stroke: '#2E2E2E', 'stroke-width': 2}, g);
        T(g, gx + gw / 2, gy + 46, '시간(초)', {size: 17, anchor: 'middle'}); T(g, gx - 60, gy - gh - 12, '온도(℃)', {size: 17});
        if (t > 0) {
          let d = `M${gx} ${Y(e.t0)}`;
          for (let s = 0; s <= t; s += 2) d += ` L${gx + gw * s / 120} ${Y(temp(e, s))}`;
          API.mk('path', {d, fill: 'none', stroke: e.col, 'stroke-width': 4}, g);
        }
        const now = t > 0 ? temp(e, t) : e.t0;
        API.mk('rect', {x: 190, y: 380, width: 180, height: 48, rx: 8, fill: '#20303F'}, g);
        T(g, 280, 413, now.toFixed(1) + ' ℃', {size: 24, anchor: 'middle', fill: '#7CF29A', weight: 700});
        if (ex === 'b' && t >= 60) { API.mk('rect', {x: 400, y: 381, width: 140, height: 46, rx: 8, fill: '#DDEFFC', stroke: '#7FB3E6', 'stroke-width': 2}, g); T(g, 470, 410, '나무판의 물이 얼음!', {size: 16, anchor: 'middle', fill: '#2B5AA8', weight: 700}); }
      }
      const pick = k => () => { ex = k; t = 0; clearInterval(timer); btnOn(); draw(); say('반응 시작을 눌러 온도 변화를 측정하자.'); };
      ['a', 'b', 'c'].forEach(k => O(k).addEventListener('click', pick(k)));
      O('go').addEventListener('click', () => {
        if (t > 0) return say('이미 측정했다. 다른 반응을 골라 보자.');
        clearInterval(timer); t = 0;
        timer = setInterval(() => {
          t += 4; draw();
          if (t >= 120) { clearInterval(timer); const e = E[ex], up = e.dT > 0;
            say(`${e.t0} ℃ → ${temp(e, 120).toFixed(1)} ℃: 온도가 ${up ? '높아졌다 — 반응할 때 열에너지를 방출했다(발열 반응).' : '낮아졌다 — 반응할 때 열에너지를 흡수했다(흡열 반응). 플라스크 밑 나무판의 물이 얼어 플라스크가 붙었다.'}`); }
        }, 60);
        say('측정 중…');
      });
      btnOn(); draw(); say('반응을 고르고 반응 시작을 눌러 보자. 측정값은 예시이다.');
    },

    /* 발열·흡열 분류 카드 */
    ms3131sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const C = [
        ['나무가 연소한다(벽난로).', 'x', '연소는 열에너지를 방출한다.'],
        ['제빵 소다를 넣은 반죽을 구우면 부푼다.', 'n', '탄산수소 나트륨이 열에너지를 흡수해 분해되며 이산화 탄소가 생긴다.'],
        ['손난로 속 철 가루가 산소와 반응한다.', 'x', '철이 산소와 반응할 때 열에너지를 방출한다.'],
        ['염화 암모늄과 수산화 바륨이 반응한다.', 'n', '열에너지를 흡수해 주변 온도가 낮아진다.'],
        ['발열 도시락: 산화 칼슘이 물과 반응한다.', 'x', '산화 칼슘과 물의 반응은 열에너지를 방출한다.'],
        ['마그네슘이 묽은 염산과 반응한다.', 'x', '산과 금속의 반응은 열에너지를 방출한다.'],
        ['가스레인지에서 메테인이 연소한다.', 'x', '연료의 연소는 열에너지를 방출한다.'],
        ['염산과 수산화 나트륨 수용액이 반응한다.', 'x', '산과 염기의 반응은 열에너지를 방출한다.']
      ];
      let i = 0, sc = 0, put = [];
      const say = m => { O('msg').textContent = m; };
      function bin(x, title, col, list){
        API.mk('rect', {x, y: 150, width: 262, height: 282, rx: 12, fill: '#FFFFFF', stroke: col, 'stroke-width': 3}, g);
        API.mk('rect', {x, y: 150, width: 262, height: 40, rx: 12, fill: col}, g);
        T(g, x + 131, 177, title, {size: 19, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        list.forEach((c, k) => { const s = c.t.length > 15 ? c.t.slice(0, 14) + '…' : c.t; T(g, x + 12, 216 + k * 30, (c.ok ? '✓ ' : '✗ ') + s, {size: 16, fill: c.ok ? API.COL.ink : '#C62828'}); });
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        if (i < C.length) {
          API.mk('rect', {x: 40, y: 18, width: 480, height: 110, rx: 14, fill: '#FFF6D8', stroke: '#E0B84A', 'stroke-width': 3}, g);
          T(g, 280, 50, `카드 ${i + 1} / ${C.length}`, {size: 16, anchor: 'middle', fill: '#5B6B7F'});
          T(g, 280, 96, C[i][0], {size: 21, anchor: 'middle', weight: 700});
        } else { T(g, 280, 70, `${C.length}장 중 ${sc}장 정답!`, {size: 30, anchor: 'middle', weight: 700, fill: '#2E7D32'}); T(g, 280, 112, '주변의 온도가 높아지는가, 낮아지는가?', {size: 19, anchor: 'middle'}); }
        bin(10, '발열 반응', '#E2622B', put.filter(c => c.a === 'x'));
        bin(288, '흡열 반응', '#2F6FD0', put.filter(c => c.a === 'n'));
      }
      const pick = a => () => {
        if (i >= C.length) return say('다 분류했다. 처음으로를 눌러 다시 해 보자.');
        const c = C[i], ok = a === c[1]; if (ok) sc++;
        put.push({t: c[0].replace(/\.$/, ''), a, ok}); i++; draw();
        say((ok ? '정답! ' : `아쉽다. ${c[1] === 'x' ? '발열' : '흡열'} 반응이다. `) + c[2] + (i >= C.length ? ` — 끝! ${sc}장을 맞혔다.` : ''));
      };
      O('x').addEventListener('click', pick('x')); O('n').addEventListener('click', pick('n'));
      O('reset').addEventListener('click', () => { i = 0; sc = 0; put = []; draw(); say('카드의 화학 반응을 발열 반응과 흡열 반응으로 분류하자.'); });
      draw(); say('카드의 화학 반응을 발열 반응과 흡열 반응으로 분류하자.');
    },
  };
})();

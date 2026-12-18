/* 3-1-2 물의 활용과 가치 — 실험실 (덱 접두어 ms3312) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 강수량과 하천수·지하수 (가상 자료) */
    ms3312rain(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const NORM = [30, 40, 60, 90, 110, 160, 330, 300, 150, 50, 45, 25];
      const DRY = [20, 15, 25, 30, 35, 40, 60, 50, 40, 20, 15, 10];
      let R = NORM, m = 0, dry = false;
      const say = s => { O('msg').textContent = s; };
      const river = i => Math.min(100, 8 + R[i] * 0.3);
      const ground = i => { let v = 80; for (let k = 0; k <= i; k++) v += (R[k] - 110) * 0.03; return Math.max(55, Math.min(95, v)); };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 20, 30, `${dry ? '가뭄 해' : '보통 해'} · ${m + 1}월`, {size: 21, weight: 700, fill: dry ? '#C62828' : API.COL.ink});
        // 강수량 막대
        T(g, 20, 62, '월 강수량', {size: 17, weight: 700});
        const base = 200;
        API.mk('line', {x1: 40, y1: base, x2: 540, y2: base, stroke: '#5B6B7F', 'stroke-width': 1.5}, g);
        R.forEach((r, i) => {
          const x = 46 + i * 41, h = r * 0.38;
          API.mk('rect', {x, y: base - h, width: 30, height: h, fill: i === m ? '#3E7CC2' : (i < m ? '#9CC0E6' : '#DDE4EC')}, g);
          T(g, x + 15, base + 20, `${i + 1}`, {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        });
        // 두 물통
        const tank = (cx, lab, v, col) => {
          API.mk('rect', {x: cx - 60, y: 250, width: 120, height: 130, rx: 8, fill: '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 2}, g);
          const h = 126 * v / 100;
          API.mk('rect', {x: cx - 58, y: 378 - h, width: 116, height: h, rx: 6, fill: col}, g);
          T(g, cx, 405, lab, {size: 18, anchor: 'middle', weight: 700});
          T(g, cx, 428, `${Math.round(v)} %`, {size: 17, anchor: 'middle'});
        };
        tank(170, '하천수 양', river(m), '#2E9E6A');
        tank(390, '지하수 양', ground(m), '#8A6D3B');
      }
      function comment(){
        const rv = river(m), gw = ground(m);
        if (rv < 25 && gw > 60) return '비가 적어 하천수가 크게 줄었지만, 지하수는 아직 넉넉하다. 가뭄에도 쓸 수 있는 물이다.';
        if (rv > 70) return '비가 많이 와서 하천수가 크게 늘었다. 하천수는 강수의 영향을 크게 받는다.';
        return '하천수는 강수량에 따라 오르내리고, 지하수는 천천히 조금만 변한다.';
      }
      O('next').addEventListener('click', () => { m = (m + 1) % 12; draw(); say(comment()); });
      O('dry').addEventListener('click', () => { dry = true; R = DRY; m = 0; draw(); say('비가 적게 오는 가뭄 해이다. 다음 달을 눌러 하천수와 지하수를 비교해 보자.'); });
      O('reset').addEventListener('click', () => { dry = false; R = NORM; m = 0; draw(); say('다음 달을 눌러 보자. 가상의 자료이다.'); });
      draw(); say('다음 달을 눌러 보자. 가상의 자료이다.');
    },

    /* 장바구니 물 발자국 */
    ms3312foot(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const IT = {beef: ['소고기 1 kg', 15415, '#C0504D'], pork: ['돼지고기 1 kg', 5988, '#E39A8B'], choc: ['초콜릿 1 kg', 17190, '#7B4B2A'], jean: ['청바지 1벌', 12000, '#3E5C99'], burg: ['햄버거 1개', 2400, '#D9A441'], apple: ['사과 1개', 70, '#2E9E6A']};
      let cart = [];
      const say = s => { O('msg').textContent = s; };
      const fmt = n => n.toLocaleString('ko-KR');
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 20, 34, '내 장바구니', {size: 21, weight: 700});
        if (!cart.length) T(g, 20, 80, '(비어 있음)', {size: 18, fill: '#5B6B7F'});
        const show = cart.slice(-6);
        if (cart.length > 6) T(g, 300, 34, `외 ${cart.length - 6}개`, {size: 16, fill: '#5B6B7F'});
        const max = 17190;
        show.forEach((k, i) => {
          const [n, v, c] = IT[k], y = 56 + i * 40;
          T(g, 20, y + 22, n, {size: 17});
          API.mk('rect', {x: 150, y: y + 6, width: Math.max(3, 290 * v / max), height: 22, rx: 4, fill: c}, g);
          T(g, 540, y + 22, `${fmt(v)} L`, {size: 17, anchor: 'end'});
        });
        const sum = cart.reduce((a, k) => a + IT[k][1], 0);
        API.mk('line', {x1: 20, y1: 306, x2: 540, y2: 306, stroke: '#5B6B7F', 'stroke-width': 1.5}, g);
        T(g, 20, 338, `물 발자국 합계: ${fmt(sum)} L`, {size: 22, weight: 700, fill: '#1F5FA8'});
        const bottles = Math.round(sum / 2);
        T(g, 20, 372, `= 2 L 생수병 약 ${fmt(bottles)}병`, {size: 19});
        const icons = Math.min(20, Math.ceil(bottles / 1000));
        for (let i = 0; i < icons; i++) {
          const x = 24 + i * 26;
          API.mk('rect', {x, y: 392, width: 16, height: 32, rx: 4, fill: '#9CC0E6', stroke: '#3E7CC2', 'stroke-width': 1.5}, g);
          API.mk('rect', {x: x + 5, y: 386, width: 6, height: 7, fill: '#3E7CC2'}, g);
        }
        if (icons) T(g, 540, 418, '병 그림 1개 = 1000병', {size: 16, anchor: 'end', fill: '#5B6B7F'});
      }
      Object.keys(IT).forEach(k => O(k).addEventListener('click', () => {
        cart.push(k); draw();
        const v = IT[k][1];
        say(v > 10000 ? `${IT[k][0]}: ${v.toLocaleString('ko-KR')} L. 물 발자국이 매우 크다!` : v < 100 ? `${IT[k][0]}: ${v} L. 물 발자국이 작다.` : `${IT[k][0]}: ${v.toLocaleString('ko-KR')} L를 더했다.`);
      }));
      O('swap').addEventListener('click', () => {
        const i = cart.indexOf('beef');
        if (i < 0) return say('장바구니에 소고기가 없다. 먼저 소고기를 담아 보자.');
        cart[i] = 'pork'; draw();
        say(`소고기를 돼지고기로 바꾸니 물 발자국이 ${(15415 - 5988).toLocaleString('ko-KR')} L 줄었다!`);
      });
      O('clear').addEventListener('click', () => { cart = []; draw(); say('물건을 골라 장바구니에 담아 보자.'); });
      draw(); say('물건을 골라 장바구니에 담아 보자.');
    }
  };
})();

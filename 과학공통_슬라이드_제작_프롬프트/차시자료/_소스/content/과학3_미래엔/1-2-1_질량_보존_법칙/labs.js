/* 1-2-1 질량 보존 법칙 — 실험실 (덱 접두어 ms3121) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 가상 전자저울: 앙금 생성 · 기체 발생(닫힘/열림) */
    ms3121bal(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const EX = {
        p: {name: '탐구 1 앙금 생성', m0: 84.36, m1: 84.36},
        c: {name: '탐구 2 기체 발생(뚜껑 닫음)', m0: 236.80, m1: 236.80},
        o: {name: '비교: 뚜껑을 연 유리병', m0: 236.80, m1: 236.42}
      };
      let ex = 'p', st = 0, rec = {}, bub = 0, timer = null;   // st 0: 준비, 1: 반응 전 측정, 2: 섞음, 3: 반응 후 측정
      const say = m => { O('msg').textContent = m; };
      const btnOn = () => ['p', 'c', 'o'].forEach(k => O(k).classList.toggle('on', k === ex));
      function beaker(x, y, w, h, liq, white){
        API.mk('rect', {x, y: y + h * 0.45, width: w, height: h * 0.55, fill: liq}, g);
        if (white) { API.mk('rect', {x, y: y + h * 0.45, width: w, height: h * 0.55, fill: '#FFFFFF', opacity: .7}, g); for (let k = 0; k < 9; k++) API.mk('circle', {cx: x + 8 + (k * 13) % (w - 14), cy: y + h - 6 - (k % 3) * 4, r: 3, fill: '#FFFFFF', stroke: '#C9D2DD'}, g); }
        API.mk('path', {d: `M${x - 6} ${y} L${x} ${y + 6} L${x} ${y + h} L${x + w} ${y + h} L${x + w} ${y + 6} L${x + w + 6} ${y}`, fill: 'none', stroke: '#7FA6C9', 'stroke-width': 3}, g);
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 34, EX[ex].name, {size: 20, anchor: 'middle', weight: 700});
        if (ex === 'p') {
          if (st < 2) { beaker(150, 90, 100, 110, '#D6EBFF', false); beaker(310, 90, 100, 110, '#E9F7E4', false); T(g, 200, 80, '(가) 탄산 나트륨', {size: 16, anchor: 'middle'}); T(g, 360, 80, '(나) 염화 칼슘', {size: 16, anchor: 'middle'}); }
          else { beaker(150, 90, 100, 110, '#FFFFFF', false); beaker(310, 60, 100, 140, '#DDEFF6', true); T(g, 200, 80, '(가) 빈 비커', {size: 16, anchor: 'middle'}); T(g, 360, 50, '(나) 흰색 앙금', {size: 16, anchor: 'middle'}); }
        } else {
          API.mk('rect', {x: 180, y: 80, width: 200, height: 122, rx: 14, fill: '#F7FBFF', stroke: '#7FA6C9', 'stroke-width': 3}, g);
          if (ex === 'c' || st < 1) API.mk('rect', {x: 215, y: 62, width: 130, height: 20, rx: 4, fill: '#5B6B7F'}, g);
          if (ex === 'o' && st >= 1) T(g, 280, 70, '뚜껑 없음', {size: 16, anchor: 'middle', fill: '#C62828'});
          if (st < 2) { API.mk('ellipse', {cx: 235, cy: 192, rx: 40, ry: 8, fill: '#FFFFFF', stroke: '#C9D2DD'}, g); API.mk('rect', {x: 300, y: 120, width: 40, height: 74, rx: 6, fill: '#FFF6D8', stroke: '#C9A040', 'stroke-width': 2}, g); API.mk('rect', {x: 302, y: 150, width: 36, height: 42, fill: '#F3D27A'}, g); }
          else { API.mk('rect', {x: 182, y: 172, width: 196, height: 28, fill: '#F6E3A8'}, g); API.mk('rect', {x: 300, y: 150, width: 40, height: 44, rx: 6, fill: '#FFF6D8', stroke: '#C9A040', 'stroke-width': 2, transform: 'rotate(70 320 172)'}, g); }
          for (let k = 0; k < bub; k++) API.mk('circle', {cx: 200 + (k * 37) % 170, cy: 168 - (k * 23) % 70, r: 5, fill: 'none', stroke: '#5B8EC2', 'stroke-width': 2}, g);
          if (ex === 'o' && st >= 2) { [[230, 40], [280, 30], [330, 42]].forEach(([x, y]) => API.mk('circle', {cx: x, cy: y, r: 6, fill: 'none', stroke: '#5B8EC2', 'stroke-width': 2}, g)); T(g, 440, 50, '이산화 탄소가', {size: 16, fill: '#2B5AA8'}); T(g, 440, 70, '빠져나간다', {size: 16, fill: '#2B5AA8'}); }
          T(g, 120, 150, '탄산수소', {size: 15, anchor: 'middle'}); T(g, 120, 168, '나트륨', {size: 15, anchor: 'middle'}); T(g, 430, 140, '식초', {size: 15});
        }
        // 전자저울
        API.mk('rect', {x: 110, y: 204, width: 340, height: 10, rx: 3, fill: '#B8C2CC'}, g);
        API.mk('rect', {x: 90, y: 214, width: 380, height: 56, rx: 10, fill: '#DDE3EA', stroke: '#8A97A6', 'stroke-width': 2}, g);
        API.mk('rect', {x: 200, y: 224, width: 160, height: 36, rx: 4, fill: '#20303F'}, g);
        const show = st === 1 ? EX[ex].m0 : st === 3 ? EX[ex].m1 : null;
        T(g, 280, 250, show === null ? '-- . -- g' : show.toFixed(2) + ' g', {size: 22, anchor: 'middle', fill: '#7CF29A', weight: 700});
        // 기록표
        const x0 = 30, y0 = 292, cw = [230, 135, 135];
        const rows = [['실험', '반응 전(g)', '반응 후(g)']].concat(['p', 'c', 'o'].map(k => [EX[k].name.replace('(뚜껑 닫음)', '').replace('비교: ', ''), rec[k + '0'] || '', rec[k + '1'] || '']));
        rows.forEach((r, ri) => { let x = x0; r.forEach((v, ci) => {
          API.mk('rect', {x, y: y0 + ri * 34, width: cw[ci], height: 34, fill: ri === 0 || ci === 0 ? '#E9EEF4' : '#FFFFFF', stroke: '#B8C2CC'}, g);
          T(g, x + cw[ci] / 2, y0 + ri * 34 + 23, v, {size: 16, anchor: 'middle', weight: ri === 0 ? 700 : 400}); x += cw[ci]; }); });
      }
      const pick = k => () => { ex = k; st = 0; bub = 0; clearInterval(timer); btnOn(); draw(); say(k === 'o' ? '뚜껑 없이 같은 실험을 해 보자. 먼저 반응 전 질량을 잰다.' : '먼저 반응 전 전체 질량을 측정하자.'); };
      O('p').addEventListener('click', pick('p')); O('c').addEventListener('click', pick('c')); O('o').addEventListener('click', pick('o'));
      O('m0').addEventListener('click', () => { if (st > 1) return say('이미 섞었다. 반응 후 질량을 측정하자.'); st = 1; rec[ex + '0'] = EX[ex].m0.toFixed(2); draw(); say(`반응 전 전체 질량: ${EX[ex].m0.toFixed(2)} g. 이제 섞어 보자.`); });
      O('mix').addEventListener('click', () => {
        if (st < 1) return say('섞기 전에 반응 전 질량부터 측정하자.');
        if (st >= 2) return say('이미 섞었다.');
        st = 2; draw();
        if (ex === 'p') return say('(가)를 (나)에 부었더니 흰색 앙금(탄산 칼슘)이 생겼다. 빈 비커 (가)도 저울 위에 그대로 둔다.');
        bub = 0; clearInterval(timer); timer = setInterval(() => { bub++; draw(); if (bub >= 9) clearInterval(timer); }, 120);
        say(ex === 'c' ? '유리병을 기울여 섞었다. 거품(이산화 탄소)이 생기지만 뚜껑이 닫혀 있다.' : '섞었더니 거품(이산화 탄소)이 생기고, 병 입구로 빠져나간다.');
      });
      O('m1').addEventListener('click', () => {
        if (st < 2) return say('먼저 섞어서 반응을 일으키자.');
        st = 3; rec[ex + '1'] = EX[ex].m1.toFixed(2); draw();
        const d = (EX[ex].m0 - EX[ex].m1).toFixed(2);
        say(ex === 'o' ? `${EX[ex].m1.toFixed(2)} g — ${d} g 줄었다! 생성된 이산화 탄소가 공기 중으로 빠져나갔기 때문이다.` : `${EX[ex].m1.toFixed(2)} g — 반응 전과 같다. 물질이 드나들지 않으면 전체 질량은 변하지 않는다.`);
      });
      O('reset').addEventListener('click', () => { ex = 'p'; st = 0; rec = {}; bub = 0; clearInterval(timer); btnOn(); draw(); say('실험을 고르고, 반응 전 질량 → 섞기 → 반응 후 질량 순서로 해 보자.'); });
      btnOn(); draw(); say('실험을 고르고, 반응 전 질량 → 섞기 → 반응 후 질량 순서로 해 보자.');
    },

    /* 앙금 생성 반응 이온 모형 */
    ms3121ion(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const ION = {Na: [[['Na', 0], ['+', 1]], '#9B6BD3'], CO3: [[['CO', 0], ['3', -1], ['2−', 1]], '#4A4A4A'], Ca: [[['Ca', 0], ['2+', 1]], '#E2622B'], Cl: [[['Cl', 0], ['−', 1]], '#3A8A40']};
      const F = (x, y, parts, size, fill, weight) => { const t = API.mk('text', {x, y, 'font-size': size, 'text-anchor': 'middle', fill, 'font-weight': weight}, g);
        parts.forEach(([s, v]) => { const sp = API.mk('tspan', v ? {'font-size': size * 0.72, 'baseline-shift': v > 0 ? 'super' : 'sub'} : {}, t); sp.textContent = s; }); return t; };
      let na = 0, ca = 0, done = false, before = null;
      const say = m => { O('msg').textContent = m; };
      const cnt = () => ({Na: 2 * na, CO3: na, Ca: ca, Cl: 2 * ca});
      function ion(x, y, k){ API.mk('circle', {cx: x, cy: y, r: 26, fill: '#FFFFFF', stroke: ION[k][1], 'stroke-width': 3}, g); F(x, y + 5, ION[k][0], 15, ION[k][1], 700); }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 30, y: 40, width: 500, height: 220, fill: '#E6F2FC'}, g);
        API.mk('path', {d: 'M24 24 L30 30 L30 260 L530 260 L530 30 L536 24', fill: 'none', stroke: '#7FA6C9', 'stroke-width': 3}, g);
        const free = [], pairs = [], c = cnt();
        const nP = done ? Math.min(c.CO3, c.Ca) : 0;
        for (let k = 0; k < c.Na; k++) free.push('Na');
        for (let k = 0; k < c.CO3 - nP; k++) free.push('CO3');
        for (let k = 0; k < c.Ca - nP; k++) free.push('Ca');
        for (let k = 0; k < c.Cl; k++) free.push('Cl');
        free.forEach((k, i) => ion(60 + (i % 8) * 56 + (Math.floor(i / 8) % 2) * 24, 74 + Math.floor(i / 8) * 58, k));
        for (let p = 0; p < nP; p++) { const x = 70 + p * 132; ion(x, 230, 'Ca'); ion(x + 54, 230, 'CO3'); }
        if (nP) T(g, 520, 196, '탄산 칼슘 앙금', {size: 16, anchor: 'end', fill: '#C62828', weight: 700});
        // 표
        const x0 = 20, y0 = 280, cw = [120, 100, 100, 100, 100];
        const cur = cnt(), b = before || cur;
        const rows = [['이온', 'Na', 'CO3', 'Ca', 'Cl'], ['반응 전', b.Na, b.CO3, b.Ca, b.Cl], ['반응 후', done ? cur.Na : '', done ? cur.CO3 : '', done ? cur.Ca : '', done ? cur.Cl : '']];
        rows.forEach((r, ri) => { let x = x0; r.forEach((v, ci) => {
          API.mk('rect', {x, y: y0 + ri * 44, width: cw[ci], height: 44, fill: ri === 0 || ci === 0 ? '#E9EEF4' : '#FFFFFF', stroke: '#B8C2CC'}, g);
          if (ri === 0 && ci > 0) F(x + cw[ci] / 2, y0 + 29, ION[v][0], 18, ION[v][1], 700);
          else T(g, x + cw[ci] / 2, y0 + ri * 44 + 29, String(v), {size: 17, anchor: 'middle', weight: ri === 0 || ci === 0 ? 700 : 400}); x += cw[ci]; }); });
      }
      const add = k => () => {
        if (done) return say('이미 반응했다. 초기화를 누르고 다시 해 보자.');
        if (k === 'na') { if (na >= 3) return say('탄산 나트륨은 3개까지만 넣을 수 있다.'); na++; } else { if (ca >= 3) return say('염화 칼슘은 3개까지만 넣을 수 있다.'); ca++; }
        draw(); say(k === 'na' ? '탄산 나트륨이 물에 녹아 나트륨 이온 2개와 탄산 이온 1개로 나뉘었다.' : '염화 칼슘이 물에 녹아 칼슘 이온 1개와 염화 이온 2개로 나뉘었다.');
      };
      O('na').addEventListener('click', add('na')); O('ca').addEventListener('click', add('ca'));
      O('run').addEventListener('click', () => {
        if (!na || !ca) return say('탄산 나트륨과 염화 칼슘을 모두 넣어야 반응이 일어난다.');
        if (done) return say('이미 반응했다.');
        before = cnt(); done = true; draw();
        say(`칼슘 이온과 탄산 이온이 만나 탄산 칼슘 앙금이 되었다. 표를 보면 이온의 종류와 개수가 반응 전과 같다 — 그래서 질량이 보존된다.` + (na !== ca ? ' (남은 이온은 수용액에 그대로 있다.)' : ''));
      });
      O('reset').addEventListener('click', () => { na = 0; ca = 0; done = false; before = null; draw(); say('탄산 나트륨과 염화 칼슘을 같은 개수로 넣고 반응을 실행해 보자.'); });
      draw(); say('탄산 나트륨과 염화 칼슘을 같은 개수로 넣고 반응을 실행해 보자.');
    },
  };
})();

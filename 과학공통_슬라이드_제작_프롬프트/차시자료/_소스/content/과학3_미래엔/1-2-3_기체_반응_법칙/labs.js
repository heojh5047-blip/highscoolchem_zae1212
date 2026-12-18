/* 1-2-3 기체 반응 법칙 — 실험실 (덱 접두어 ms3123) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const C = {H: ['#FFFFFF', '#8A97A6'], O: ['#E35D5B', '#A33533'], N: ['#4A7FD6', '#2B5AA8']};
  const mol = (API, g, x, y, k, r = 9) => {
    const at = (a, b, e, rr) => API.mk('circle', {cx: a, cy: b, r: rr, fill: C[e][0], stroke: C[e][1], 'stroke-width': 2}, g), q = r * 1.25;
    if (k === 'H2' || k === 'O2' || k === 'N2') { at(x - q / 2, y, k[0], r); at(x + q / 2, y, k[0], r); }
    else if (k === 'H2O') { at(x - q, y + q * .6, 'H', r * .8); at(x + q, y + q * .6, 'H', r * .8); at(x, y, 'O', r); }
    else if (k === 'NH3') { at(x - q, y + q * .5, 'H', r * .8); at(x + q, y + q * .5, 'H', r * .8); at(x, y + q * 1.1, 'H', r * .8); at(x, y, 'N', r); }
    else if (k === 'NO2') { at(x - q * 1.1, y + q * .5, 'O', r * .9); at(x + q * 1.1, y + q * .5, 'O', r * .9); at(x, y, 'N', r); }
  };

  window.DECK_LABS = {
    /* 전극 달린 주사기: 수소 + 산소 반응 */
    ms3123gas(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let h = 0, o = 0, done = false, rows = [], flash = false;
      const say = m => { O('msg').textContent = m; };
      const after = () => { const rh = Math.min(h, 2 * o), ro = rh / 2; return {lh: h - rh, lo: o - ro}; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        // 주사기 (세로): 0–40 mL, 1 mL = 6 px
        const x = 60, w = 80, y0 = 290, k = 6;
        API.mk('rect', {x, y: y0 - 40 * k, width: w, height: 40 * k, fill: '#FFFFFF', stroke: '#7FA6C9', 'stroke-width': 3}, g);
        for (let v = 0; v <= 40; v += 5) { API.mk('line', {x1: x + w, y1: y0 - v * k, x2: x + w + (v % 10 ? 6 : 12), y2: y0 - v * k, stroke: '#5B6B7F'}, g); if (v % 10 === 0) T(g, x + w + 16, y0 - v * k + 6, String(v), {size: 16}); }
        T(g, x + w + 16, y0 - 40 * k - 14, 'mL', {size: 16});
        let top = y0;
        if (!done) {
          if (h) { API.mk('rect', {x: x + 2, y: top - h * k, width: w - 4, height: h * k, fill: '#DCE8F7'}, g); T(g, x + w / 2, top - h * k / 2 + 6, `수소 ${h}`, {size: 16, anchor: 'middle'}); top -= h * k; }
          if (o) { API.mk('rect', {x: x + 2, y: top - o * k, width: w - 4, height: o * k, fill: '#FBDADA'}, g); T(g, x + w / 2, top - o * k / 2 + 6, `산소 ${o}`, {size: 16, anchor: 'middle'}); top -= o * k; }
        } else {
          const a = after();
          API.mk('ellipse', {cx: x + w / 2, cy: y0 - 4, rx: 30, ry: 4, fill: '#A9CDEB'}, g);
          if (a.lh) { API.mk('rect', {x: x + 2, y: y0 - 8 - a.lh * k, width: w - 4, height: a.lh * k, fill: '#DCE8F7'}, g); T(g, x + w / 2, y0 - 8 - a.lh * k / 2 + 6, `수소 ${a.lh}`, {size: 16, anchor: 'middle'}); }
          if (a.lo) { API.mk('rect', {x: x + 2, y: y0 - 8 - a.lo * k, width: w - 4, height: a.lo * k, fill: '#FBDADA'}, g); T(g, x + w / 2, y0 - 8 - a.lo * k / 2 + 6, `산소 ${a.lo}`, {size: 16, anchor: 'middle'}); }
          T(g, x + w + 40, y0 + 34, '← 생성된 물 몇 방울', {size: 16, fill: '#2B5AA8'});
        }
        API.mk('rect', {x: x - 10, y: y0, width: w + 20, height: 12, fill: '#9AA6B2'}, g);
        API.mk('line', {x1: x + 20, y1: y0 + 12, x2: x + 20, y2: y0 + 46, stroke: '#2E2E2E', 'stroke-width': 3}, g);
        API.mk('line', {x1: x + w - 20, y1: y0 + 12, x2: x + w - 20, y2: y0 + 46, stroke: '#C62828', 'stroke-width': 3}, g);
        T(g, x + w / 2, y0 + 70, '전극', {size: 16, anchor: 'middle'});
        if (flash) API.mk('path', {d: `M${x + 30} ${y0 - 20} l12 -16 l-6 0 l12 -16`, fill: 'none', stroke: '#F2B84B', 'stroke-width': 4}, g);
        // 기록표
        const tx = 250, ty = 40, cw = [70, 70, 80, 80], rh = 38;
        const head = ['수소', '산소', '남은 부피', '남은 기체'];
        T(g, tx + 70, ty - 10, '넣은 기체(mL)', {size: 16, anchor: 'middle', weight: 700});
        const all = [head].concat(rows.slice(-6));
        all.forEach((r, ri) => { let xx = tx; r.forEach((v, ci) => {
          API.mk('rect', {x: xx, y: ty + ri * rh, width: cw[ci], height: rh, fill: ri === 0 ? '#E9EEF4' : '#FFFFFF', stroke: '#B8C2CC'}, g);
          T(g, xx + cw[ci] / 2, ty + ri * rh + 25, String(v), {size: 16, anchor: 'middle', weight: ri === 0 ? 700 : 400, fill: ri && ci >= 2 ? '#C62828' : API.COL.ink}); xx += cw[ci]; }); });
      }
      const add = (k) => () => {
        if (done) { h = 0; o = 0; done = false; }
        if (k === 'h') { if (h >= 20) return say('수소는 20 mL까지 넣을 수 있다.'); h += 5; } else { if (o >= 20) return say('산소는 20 mL까지 넣을 수 있다.'); o += 5; }
        draw(); say(`수소 ${h} mL, 산소 ${o} mL를 넣었다.`);
      };
      O('h').addEventListener('click', add('h')); O('o').addEventListener('click', add('o'));
      O('spark').addEventListener('click', () => {
        if (done) return say('이미 반응했다. 기체를 다시 넣어 보자.');
        if (!h || !o) return say('수소와 산소를 모두 넣고 전기 불꽃을 일으키자.');
        flash = true; draw();
        setTimeout(() => {
          flash = false; done = true; const a = after();
          const rest = a.lh ? `수소 ${a.lh} mL` : a.lo ? `산소 ${a.lo} mL` : '없음';
          rows.push([h, o, a.lh + a.lo, a.lh ? '수소' : a.lo ? '산소' : '없음']); draw();
          say(`반응한 기체: 수소 ${h - a.lh} mL, 산소 ${o - a.lo} mL → 2 : 1. 남은 기체: ${rest}. 생성된 수증기는 물로 응결되어 부피를 거의 차지하지 않는다.`);
        }, 600);
      });
      O('reset').addEventListener('click', () => { h = 0; o = 0; done = false; rows = []; draw(); say('수소와 산소를 넣고 전기 불꽃으로 반응시키자. 먼저 수소 10 mL, 산소 5 mL!'); });
      draw(); say('수소와 산소를 넣고 전기 불꽃으로 반응시키자. 먼저 수소 10 mL, 산소 5 mL!');
    },

    /* 부피비 = 계수의 비 = 분자 수의 비 */
    ms3123vol(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const R = [
        {name: '수증기 생성', sp: [['수소', 'H2', 2], ['산소', 'O2', 1], ['수증기', 'H2O', 2]]},
        {name: '암모니아 생성', sp: [['질소', 'N2', 1], ['수소', 'H2', 3], ['암모니아', 'NH3', 2]]},
        {name: '이산화 질소 생성', sp: [['질소', 'N2', 1], ['산소', 'O2', 2], ['이산화 질소', 'NO2', 2]]}
      ];
      let r = 0, k = 1;
      const say = m => { O('msg').textContent = m; };
      const btnOn = () => ['r0', 'r1', 'r2'].forEach((b, i) => O(b).classList.toggle('on', i === r));
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const sp = R[r].sp, xs = [80, 270, 460], bh = 44, yb = 360;
        sp.forEach(([nm, f, c], i) => {
          const n = c * k, x = xs[i];
          for (let j = 0; j < n; j++) { API.mk('rect', {x: x - 55, y: yb - (j + 1) * bh, width: 110, height: bh, fill: '#FFFFFF', stroke: '#7FA6C9', 'stroke-width': 2}, g); mol(API, g, x, yb - (j + .5) * bh - 4, f, 11); }
          T(g, x, yb + 26, nm, {size: 18, anchor: 'middle', weight: 700});
          T(g, x, yb + 50, `${n * 10} mL · 분자 ${n}개`, {size: 16, anchor: 'middle', fill: '#C62828'});
        });
        T(g, 175, 340, '+', {size: 30, anchor: 'middle'}); T(g, 365, 340, '→', {size: 30, anchor: 'middle'});
        const c = sp.map(s => s[2]);
        T(g, 280, 30, `계수의 비 ${c.join(' : ')}  =  부피비  =  분자 수의 비`, {size: 18, anchor: 'middle', weight: 700});
        T(g, 280, 54, '(한 칸 = 10 mL, 같은 온도·압력에서 같은 부피 속 분자 수는 같다)', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
      }
      R.forEach((x, i) => O('r' + i).addEventListener('click', () => { r = i; btnOn(); draw(); const s = R[r].sp; say(`${R[r].name}: ${s[0][0]} ${s[0][2] * 10 * k} mL와 ${s[1][0]} ${s[1][2] * 10 * k} mL가 반응해 ${s[2][0]} ${s[2][2] * 10 * k} mL가 생긴다.`); }));
      O('up').addEventListener('click', () => { if (k >= 2) return say('최대 2배까지 볼 수 있다.'); k++; draw(); say('모든 기체의 부피가 2배가 되어도 부피비는 그대로이다.'); });
      O('dn').addEventListener('click', () => { if (k <= 1) return say('가장 작은 양이다.'); k--; draw(); say('부피비는 계수의 비와 같다.'); });
      btnOn(); draw(); say('반응을 골라 보자. 칸 하나는 10 mL이고 분자 1개를 나타낸다.');
    },

    /* ○× 퀴즈 */
    ms3123ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['기체가 발생하는 화학 반응은 질량 보존 법칙이 성립하지 않는다.', false, '빠져나간 기체의 질량까지 더하면 질량 보존 법칙이 성립한다.'],
        ['밀폐된 용기에서 기체가 발생하는 반응이 일어나도 전체 질량은 변하지 않는다.', true, '물질이 드나들지 않으므로 전체 질량이 일정하다.'],
        ['화학 반응이 일어날 때 원자의 종류는 변하지만 개수는 변하지 않는다.', false, '원자의 배열만 달라지고 종류와 개수는 변하지 않는다.'],
        ['물을 구성하는 수소와 산소의 질량비는 1 : 8이다.', true, '개수비 2 : 1, 상대적 질량 1 : 16 → 2 : 16 = 1 : 8.'],
        ['물과 과산화 수소는 구성 원소가 같으므로 질량비도 같다.', false, '원자의 개수비가 달라 질량비도 다르다(1 : 8, 1 : 16).'],
        ['수소 기체와 산소 기체는 2 : 1의 부피비로 반응한다.', true, '수소 : 산소 : 수증기 = 2 : 1 : 2.'],
        ['기체 반응에서 반응 전후 기체의 전체 부피는 항상 같다.', false, '수소 2부피 + 산소 1부피 → 수증기 2부피로 줄어든다. 보존되는 것은 질량이다.'],
        ['암모니아 생성 반응에서 질소 : 수소 : 암모니아의 부피비는 1 : 3 : 2이다.', true, '부피비는 화학 반응식의 계수의 비와 같다.']
      ];
      let i = 0, sc = 0, ans = null;
      const say = m => { O('msg').textContent = m; };
      function wrap(s, n){ const out = []; let line = ''; s.split(' ').forEach(w => { if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w; }); out.push(line.trim()); return out; }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        if (i >= Q.length) { T(g, 280, 190, `${Q.length}문제 중 ${sc}문제 정답!`, {size: 30, anchor: 'middle', weight: 700, fill: '#2E7D32'}); T(g, 280, 240, '처음으로를 눌러 다시 도전해 보자.', {size: 18, anchor: 'middle'}); return; }
        T(g, 280, 40, `문제 ${i + 1} / ${Q.length}   ·   점수 ${sc}`, {size: 17, anchor: 'middle', fill: '#5B6B7F'});
        API.mk('rect', {x: 30, y: 60, width: 500, height: 150, rx: 14, fill: '#FFF6D8', stroke: '#E0B84A', 'stroke-width': 3}, g);
        const ls = wrap(Q[i][0], 22); ls.forEach((l, j) => T(g, 280, 135 - (ls.length - 1) * 16 + j * 32, l, {size: 22, anchor: 'middle', weight: 700}));
        [['○', 150, true], ['×', 410, false]].forEach(([s, x, v]) => {
          const hit = ans !== null && v === Q[i][1];
          API.mk('circle', {cx: x, cy: 310, r: 70, fill: hit ? '#E3F4E8' : '#FFFFFF', stroke: hit ? '#2E9E6A' : '#B8C2CC', 'stroke-width': 4}, g);
          T(g, x, 336, s, {size: 72, anchor: 'middle', weight: 700, fill: v ? '#2F6FD0' : '#C62828'});
        });
      }
      const pick = v => () => {
        if (i >= Q.length) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (ans !== null) return say('다음 문제를 눌러 넘어가자.');
        ans = v; const ok = v === Q[i][1]; if (ok) sc++; draw();
        say((ok ? '정답! ' : `아쉽다. 정답은 ${Q[i][1] ? '○' : '×'}. `) + Q[i][2]);
      };
      O('yes').addEventListener('click', pick(true)); O('no').addEventListener('click', pick(false));
      O('nx').addEventListener('click', () => { if (ans === null && i < Q.length) return say('먼저 ○나 ×를 골라 보자.'); i++; ans = null; draw(); say(i >= Q.length ? `끝! ${sc}문제를 맞혔다.` : '○일까, ×일까?'); });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; ans = null; draw(); say('○일까, ×일까?'); });
      draw(); say('○일까, ×일까?');
    },
  };
})();

/* 8-2-1 우리은하의 구조와 구성 천체 — 실험실 (덱 접두어 ms2821) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const BG = '#101B33';
  const jo = (w, a, b) => { const ch = w[w.length - 1]; if (/\d/.test(ch)) return w + ('2459'.includes(ch) ? b : a); const c = ch.charCodeAt(0); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };
  /* 시드 고정 난수 */
  const rng = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const gauss = r => { const u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  function galaxySide(API, g, cx, cy, R, seed){
    const r = rng(seed);
    API.mk('ellipse', {cx, cy, rx: R, ry: R * 0.07, fill: '#3A4D7A', opacity: 0.8}, g);
    API.mk('ellipse', {cx, cy, rx: R * 0.22, ry: R * 0.15, fill: '#FFE9B0', opacity: 0.85}, g);
    for (let k = 0; k < 200; k++) { const x = gauss(r) * R * 0.45; if (Math.abs(x) > R * 0.97) continue; API.mk('circle', {cx: cx + x, cy: cy + gauss(r) * R * 0.025, r: 0.9, fill: '#DDE8FF', opacity: 0.8}, g); }
  }

  window.DECK_LABS = {
    /* 우리은하 안에서 하늘 바라보기 */
    ms2821view(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const CX = 280, CY = 110, R = 240;
      let pos = 'sun', dir = 'in';
      const say = m => { O('msg').textContent = m; };
      function sky(){
        const r = rng(pos === 'sun' ? (dir === 'in' ? 11 : dir === 'out' ? 12 : 13) : 14);
        const x0 = 20, y0 = 240, W = 520, H = 170, my = y0 + H / 2;
        API.mk('rect', {x: x0, y: y0, width: W, height: H, rx: 10, fill: '#070D1C', stroke: '#3A4D7A'}, g);
        let n, band, bright;
        if (pos === 'ctr') { n = 700; band = 999; bright = 0.9; }
        else if (dir === 'in') { n = 650; band = 18; bright = 0.95; }
        else if (dir === 'out') { n = 260; band = 9; bright = 0.6; }
        else { n = 60; band = 999; bright = 0.7; }
        if (band < 999) API.mk('rect', {x: x0, y: my - band * 1.6, width: W, height: band * 3.2, fill: '#C9D6EA', opacity: dir === 'in' ? 0.22 : 0.1}, g);
        if (pos === 'ctr') API.mk('rect', {x: x0, y: y0, width: W, height: H, rx: 10, fill: '#FFE9B0', opacity: 0.2}, g);
        for (let k = 0; k < n; k++) {
          const x = x0 + 4 + r() * (W - 8);
          const y = band < 999 ? my + Math.max(-H / 2 + 4, Math.min(H / 2 - 4, gauss(r) * band)) : y0 + 4 + r() * (H - 8);
          API.mk('circle', {cx: x, cy: y, r: r() < 0.1 ? 1.6 : 1, fill: '#FFFFFF', opacity: bright * (0.4 + 0.6 * r())}, g);
        }
        T(g, x0 + 10, y0 + 22, '하늘에 보이는 모습', {size: 16, fill: '#C9D6EA'});
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: BG}, g);
        T(g, 20, 28, '옆에서 본 우리은하', {size: 16, fill: '#C9D6EA'});
        galaxySide(API, g, CX, CY, R, 7);
        const ox = pos === 'sun' ? CX - 0.57 * R : CX, oy = CY;
        const [dx, dy] = dir === 'in' ? [1, 0] : dir === 'out' ? [-1, 0] : [0, -1];
        const real = pos === 'ctr' && dir !== 'up' ? [dir === 'in' ? 1 : -1, 0] : [dx, dy];
        API.mk('line', {x1: ox, y1: oy, x2: ox + real[0] * 90, y2: oy + real[1] * 70, stroke: '#FFD166', 'stroke-width': 3}, g);
        API.mk('polygon', {points: real[1] ? `${ox - 7},${oy - 62} ${ox + 7},${oy - 62} ${ox},${oy - 76}` : `${ox + real[0] * 84},${oy - 7} ${ox + real[0] * 84},${oy + 7} ${ox + real[0] * 98},${oy}`, fill: '#FFD166'}, g);
        API.mk('circle', {cx: ox, cy: oy, r: 7, fill: '#3E8EDE', stroke: '#FFFFFF', 'stroke-width': 2}, g);
        T(g, ox, oy + 34, pos === 'sun' ? '관측자(태양계)' : '관측자(은하 중심)', {size: 16, anchor: 'middle', fill: '#FFFFFF'});
        sky();
      }
      const MSG = {
        'sun-in': '은하 중심 쪽(북반구 여름철)을 보면 별이 많은 띠가 폭넓고 뚜렷하게 보인다.',
        'sun-out': '은하 중심의 반대쪽(겨울철)을 보면 띠가 보이지만 별이 적어 폭이 좁고 희미하다.',
        'sun-up': '원반 위쪽을 보면 별이 듬성듬성할 뿐 띠가 보이지 않는다. 별들이 원반에 모여 있기 때문이다.',
        'ctr': '은하 중심부에서는 볼록한 중심부의 별들이 사방을 둘러싸서 하늘 전체에 별이 고르게 보인다. 띠 모양의 은하수로 보이지 않는다.'
      };
      const set = () => {
        ['sun', 'ctr'].forEach(k => O(k).classList.toggle('on', k === pos));
        ['in', 'out', 'up'].forEach(k => O(k).classList.toggle('on', k === dir));
        draw(); say(pos === 'ctr' ? MSG.ctr : MSG[`sun-${dir}`]);
      };
      O('sun').addEventListener('click', () => { pos = 'sun'; set(); });
      O('ctr').addEventListener('click', () => { pos = 'ctr'; set(); });
      ['in', 'out', 'up'].forEach(k => O(k).addEventListener('click', () => { dir = k; set(); }));
      set();
    },

    /* 천체 분류하기 */
    ms2821sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const KIND = ['방출 성운', '반사 성운', '암흑 성운', '산개 성단', '구상 성단'];
      const OBJ = [
        {nm: '초승달 성운', con: '백조자리', k: 0, hint: '붉은 구름이 빛나고 있다.'},
        {nm: '마귀할멈 성운', con: '오리온자리', k: 1, hint: '근처 밝은 별 옆에서 푸른 구름이 빛난다.'},
        {nm: '흑상어 성운', con: '세페우스자리', k: 2, hint: '별이 가득한 곳에 별이 없는 어두운 모양이 있다.'},
        {nm: 'M44', con: '게자리', k: 3, hint: '파란 별 수십 개가 듬성듬성 모여 있다.'},
        {nm: 'M5', con: '뱀자리', k: 4, hint: '붉은 별 수많은 개가 공 모양으로 빽빽하다.'}
      ];
      const PLACE = [[140, 345], [420, 345], [470, 345], [200, 345], [370, 265]];
      let cur = 0, done = {};
      const say = m => { O('msg').textContent = m; };
      function pic(o){
        const r = rng(31 + cur), cx = 280, cy = 96;
        API.mk('rect', {x: 120, y: 16, width: 320, height: 160, rx: 10, fill: '#070D1C'}, g);
        for (let i = 0; i < 70; i++) API.mk('circle', {cx: 124 + r() * 312, cy: 20 + r() * 152, r: 0.9, fill: '#FFFFFF', opacity: 0.6}, g);
        const cloud = (col, op) => [[0, 0, 70, 44], [-36, 16, 44, 30], [40, -12, 48, 32]].forEach(([dx, dy, rx, ry]) => API.mk('ellipse', {cx: cx + dx, cy: cy + dy, rx, ry, fill: col, opacity: op}, g));
        if (o.k === 0) { cloud('#E2546B', 0.45); }
        else if (o.k === 1) { cloud('#6F9BFF', 0.42); API.mk('circle', {cx: cx + 30, cy: cy - 20, r: 6, fill: '#FFFFFF'}, g); }
        else if (o.k === 2) { for (let i = 0; i < 260; i++) API.mk('circle', {cx: 124 + r() * 312, cy: 20 + r() * 152, r: 1.1, fill: '#FFFFFF', opacity: 0.85}, g); cloud('#070D1C', 1); }
        else if (o.k === 3) { for (let i = 0; i < 30; i++) API.mk('circle', {cx: cx + gauss(r) * 55, cy: cy + gauss(r) * 38, r: 2.2 + r() * 1.6, fill: r() < 0.6 ? '#9FC0FF' : '#FFFFFF'}, g); }
        else { for (let i = 0; i < 420; i++) { const d = Math.abs(gauss(r)) * 26, a = r() * 6.283; API.mk('circle', {cx: cx + d * Math.cos(a), cy: cy + d * Math.sin(a), r: 1.1, fill: r() < 0.7 ? '#FFB27A' : '#FFD0A0'}, g); } }
        T(g, 280, 202, `${o.nm} (${o.con})`, {size: 18, anchor: 'middle', fill: '#FFFFFF', weight: 700});
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: BG}, g);
        pic(OBJ[cur]);
        /* 우리은하(옆) */
        API.mk('circle', {cx: 300, cy: 345, r: 100, fill: 'none', stroke: '#5B6B8F', 'stroke-width': 1.5, 'stroke-dasharray': '6 6'}, g);
        galaxySide(API, g, 300, 345, 200, 9);
        T(g, 20, 236, '우리은하(옆에서 본 모습)', {size: 16, fill: '#C9D6EA'});
        Object.keys(done).forEach(i => {
          const o = OBJ[i], [x, y] = PLACE[i], col = ['#E2546B', '#6F9BFF', '#C9D6EA', '#7FA8FF', '#FFB27A'][o.k];
          API.mk('circle', {cx: x, cy: y, r: 7, fill: col, stroke: '#FFFFFF', 'stroke-width': 1.5}, g);
          if (i == 4) T(g, x + 12, y + 6, o.nm, {size: 16, fill: '#FFFFFF'}); else T(g, x, (i == 1 || i == 3) ? y - 16 : y + 30, o.nm, {size: 16, anchor: 'middle', fill: '#FFFFFF'});
        });
      }
      const pick = i => { cur = i; OBJ.forEach((_, j) => O('o' + j).classList.toggle('on', j === i)); KIND.forEach((_, j) => O('k' + j).classList.remove('on')); draw(); say(`${OBJ[i].nm}: ${OBJ[i].hint} 어떤 종류일까?`); };
      OBJ.forEach((_, i) => O('o' + i).addEventListener('click', () => pick(i)));
      KIND.forEach((nm, j) => O('k' + j).addEventListener('click', () => {
        const o = OBJ[cur];
        KIND.forEach((_, q) => O('k' + q).classList.toggle('on', q === j));
        if (j !== o.k) return say(`${jo(nm, '은', '는')} 아니다. ${o.hint} 다시 골라 보자.`);
        done[cur] = 1; draw();
        const where = o.k === 4 ? '은하 원반을 둘러싼 구형의 공간' : '나선팔(원반)';
        const n = Object.keys(done).length;
        say(`정답! ${jo(o.nm, '은', '는')} ${nm}이다. 우리은하에서 주로 ${where}에 분포한다.` + (n === 5 ? ' 다섯 천체를 모두 분류했다.' : ` (${n}/5)`));
      }));
      pick(0);
    }
  };
})();

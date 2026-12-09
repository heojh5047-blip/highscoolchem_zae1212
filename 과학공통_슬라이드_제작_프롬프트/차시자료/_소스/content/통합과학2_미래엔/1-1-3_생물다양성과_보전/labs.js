/* 1-1-3 생물다양성과 보전 — 실험실 (덱 접두어 is2113) */
window.DECK_LABS = {
  /* 먹이사슬 vs 먹이그물: 한 종을 없애면 먹이가 모두 사라진 소비자가 연쇄적으로 사라진다(교과서 28쪽, 지도서 93쪽 먹이사슬·먹이그물 그림을 바탕으로 한 모식 생태계) */
  is2113web(root, API){
    const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
    const T = (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
    const WEB = {
      name: '먹이그물',
      sp: [
        {n: '풀', x: 140, y: 395, eat: []}, {n: '수초', x: 420, y: 395, eat: []},
        {n: '메뚜기', x: 60, y: 300, eat: [0]}, {n: '생쥐', x: 175, y: 300, eat: [0]}, {n: '새우류', x: 380, y: 300, eat: [1]}, {n: '작은 물고기', x: 485, y: 300, eat: [1, 4]},
        {n: '뒤쥐', x: 60, y: 190, eat: [2]}, {n: '참새', x: 200, y: 200, eat: [0, 2]}, {n: '오리', x: 360, y: 190, eat: [1, 4]}, {n: '백로', x: 495, y: 190, eat: [4, 5]},
        {n: '수리부엉이', x: 270, y: 80, eat: [3, 6, 7, 8]}]
    };
    const CHAIN = {
      name: '먹이사슬',
      sp: [{n: '풀', x: 100, y: 395, eat: []}, {n: '메뚜기', x: 210, y: 300, eat: [0]}, {n: '뒤쥐', x: 320, y: 200, eat: [1]}, {n: '수리부엉이', x: 430, y: 100, eat: [2]}]
    };
    let mode = 1, gone = new Set(), cut = -1;
    const eco = () => mode ? WEB : CHAIN;
    const g = API.mk('g', {}, svg);
    function cascade(){
      const sp = eco().sp; let ch = true;
      while (ch) { ch = false; sp.forEach((s, i) => { if (!gone.has(i) && s.eat.length && s.eat.every(j => gone.has(j))) { gone.add(i); ch = true; } }); }
    }
    function arrow(a, b, dead){
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      const x1 = a.x + ux * 22, y1 = a.y + uy * 18, x2 = b.x - ux * 24, y2 = b.y - uy * 20;
      const col = dead ? '#C9D3DD' : '#5B6B7F';
      API.mk('line', {x1, y1, x2, y2, stroke: col, 'stroke-width': 2}, g);
      API.mk('path', {d: `M${x2} ${y2} L${x2 - ux * 10 - uy * 5} ${y2 - uy * 10 + ux * 5} L${x2 - ux * 10 + uy * 5} ${y2 - uy * 10 - ux * 5} Z`, fill: col}, g);
    }
    function draw(){
      g.innerHTML = '';
      const sp = eco().sp;
      T(g, 10, 26, `${eco().name} — 화살표: 먹이 → 먹는 생물`, {size: 17, weight: 700});
      sp.forEach((s, i) => s.eat.forEach(j => arrow(sp[j], s, gone.has(i) || gone.has(j))));
      sp.forEach((s, i) => {
        const w = s.n.length * 18 + 24, dead = gone.has(i), prod = !s.eat.length;
        API.mk('rect', {x: s.x - w / 2, y: s.y - 18, width: w, height: 34, rx: 17, fill: dead ? '#F2F4F7' : prod ? '#E8F5EE' : '#FFFFFF', stroke: i === cut ? '#D7263D' : dead ? '#C9D3DD' : prod ? '#2E9E6A' : '#8C99A6', 'stroke-width': i === cut ? 3 : 2}, g);
        T(g, s.x, s.y + 6, s.n, {size: 17, anchor: 'middle', fill: dead ? '#8C99A6' : API.COL.ink, weight: i === cut ? 700 : 400});
        if (dead) API.mk('path', {d: `M${s.x - w / 2 + 4} ${s.y - 14} L${s.x + w / 2 - 4} ${s.y + 12}`, stroke: '#D7263D', 'stroke-width': 2, opacity: .6}, g);
      });
      const left = sp.length - gone.size;
      T(g, 550, 26, `남은 종 ${left} / ${sp.length}`, {size: 18, anchor: 'end', weight: 700, fill: gone.size ? '#D7263D' : '#2E9E6A'});
    }
    function buttons(){
      const box = O('sp'); box.innerHTML = '';
      eco().sp.forEach((s, i) => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.i = i; b.textContent = s.n; box.appendChild(b); });
      box.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.i; gone = new Set([i]); cut = i; cascade(); draw(); sync(); say();
      }));
    }
    function sync(){
      O('mode').querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', +b.dataset.m === mode));
      O('sp').querySelectorAll('[data-i]').forEach(b => b.classList.toggle('on', +b.dataset.i === cut));
    }
    function say(){
      const sp = eco().sp;
      if (cut < 0) { O('msg').textContent = `${eco().name}에서 사라질 종을 하나 골라 보자. 그 종을 먹던 생물은 어떻게 될까?`; return; }
      const more = [...gone].filter(i => i !== cut).map(i => sp[i].n);
      const w = sp[cut].n, ga = (w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '이' : '가';
      let s = `${w}${ga} 사라지자 ` + (more.length ? `먹이가 모두 없어진 ${more.join(', ')}까지 연쇄적으로 사라졌다.` : '다른 생물은 다른 먹이를 먹으며 살아남았다.');
      if (mode === 0 && more.length) s += ' 먹이사슬은 대체할 먹이가 없어 생태계평형이 쉽게 깨진다 — 「먹이그물」로 바꿔 같은 종을 없애 보자.';
      if (mode === 1) s += ` 남은 종 ${sp.length - gone.size}/${sp.length}. 종다양성이 높아 먹이그물이 복잡하면 다른 생물이 역할을 대신한다.`;
      O('msg').textContent = s;
    }
    O('mode').querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { mode = +b.dataset.m; gone = new Set(); cut = -1; buttons(); draw(); sync(); say(); }));
    O('reset').addEventListener('click', () => { gone = new Set(); cut = -1; draw(); sync(); say(); });
    buttons(); draw(); sync(); say();
  }
};

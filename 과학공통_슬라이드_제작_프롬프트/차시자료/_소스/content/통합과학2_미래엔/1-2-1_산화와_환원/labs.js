/* 1-2-1 산화와 환원 — 실험실 (덱 접두어 is2121) */
window.DECK_LABS = {
  /* 금속판과 금속 이온 수용액의 입자 모형(교과서 42–43쪽 그림 Ⅰ-23, 해 보기):
     「반응 진행」 한 번 = 판의 금속 원자 1개가 전자 2개를 잃고 이온이 되어 녹아 들어가고,
     같은 수의 전자를 수용액의 금속 이온이 얻어 석출된다(Zn/Cu2+ 1:1, Cu/Ag+ 1:2). */
  is2121ion(root, API){
    const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
    const T = (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
    const FX = (par, x, y, t, o = {}) => { const sz = o.size || 20, W = o.w || 320, an = o.anchor || 'start';
      const fo = API.mk('foreignObject', {x: an === 'middle' ? x - W / 2 : an === 'end' ? x - W : x, y: y - sz * 1.15, width: W, height: sz * 1.7}, par);
      const d = document.createElementNS('http://www.w3.org/1999/xhtml', 'div');
      d.style.cssText = `font-size:${sz}px;line-height:1.3;white-space:nowrap;text-align:${an === 'middle' ? 'center' : an === 'end' ? 'right' : 'left'};color:${o.fill || API.COL.ink};font-weight:${o.weight || 400}`;
      d.innerHTML = API.tex(t); fo.appendChild(d); return fo; };
    const AT = (par, x, y, r, el, lab, dashed) => { API.atom(par, x, y, r, el, '-', dashed); if (!dashed) FX(par, x, y + r * .3, lab || `\\mathrm{${el}}`, {size: Math.round(r * (lab ? .72 : .8)), anchor: 'middle', w: r * 3, weight: 700}); };
    const RED = '#D7263D', BLUE = '#1F6FD1';
    const M = [
      {eq: '\\ce{Zn + Cu^2+ -> Zn^2+ + Cu}', plate: 'Zn', pion: '\\mathrm{Zn^{2+}}', ion: 'Cu', iion: '\\mathrm{Cu^{2+}}', dep: 'Cu', n0: 6, p0: 5, per: 1,
       ox: '\\ce{Zn -> Zn^2+ + 2e-}', rd: '\\ce{Cu^2+ + 2e- -> Cu}', sol: '황산 구리(Ⅱ) 수용액', blueIon: 'ion'},
      {eq: '\\ce{Cu + 2Ag+ -> Cu^2+ + 2Ag}', plate: 'Cu', pion: '\\mathrm{Cu^{2+}}', ion: 'Ag', iion: '\\mathrm{Ag^{+}}', dep: 'Ag', n0: 8, p0: 4, per: 2,
       ox: '\\ce{Cu -> Cu^2+ + 2e-}', rd: '\\ce{2Ag+ + 2e- -> 2Ag}', sol: '질산 은 수용액', blueIon: 'pion'}];
    const SLOTS = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) SLOTS.push([318 + c * 56 + (r % 2) * 18, 175 + r * 58]);
    let mode = 0, st;
    function reset(){ const m = M[mode]; st = {p: m.p0, dep: 0, step: 0, lost: 0, got: 0, slot: SLOTS.map((_, i) => i < m.n0 ? 'ion' : null)}; }
    const g = API.mk('g', {}, svg);
    function draw(flash){
      g.innerHTML = '';
      const m = M[mode];
      FX(g, 280, 44, m.eq, {size: 24, anchor: 'middle', w: 520});
      const blue = st.slot.filter(s => s === m.blueIon).length;
      const a = Math.min(.55, blue * .07);
      API.mk('path', {d: 'M120 90 L120 395 Q120 410 135 410 L525 410 Q540 410 540 395 L540 90', fill: 'none', stroke: '#8C99A6', 'stroke-width': 3}, g);
      API.mk('rect', {x: 123, y: 140, width: 414, height: 267, fill: `rgba(31,111,209,${a})`}, g);
      API.mk('rect', {x: 123, y: 140, width: 414, height: 267, fill: 'none', stroke: 'rgba(31,111,209,.25)'}, g);
      // 금속판
      API.mk('rect', {x: 147, y: 70, width: 50, height: 320, rx: 4, fill: '#E6EBF0', stroke: '#8C99A6', 'stroke-width': 2}, g);
      for (let i = 0; i < m.p0; i++) {
        const y = 175 + i * 46;
        AT(g, 172, y, 22, m.plate, null, i < m.p0 - st.p);
      }
      for (let k = 0; k < st.dep; k++) AT(g, 222 + (k % 2) * 46, 175 + Math.floor(k / 2) * 46, 22, m.dep);
      st.slot.forEach((s, i) => {
        if (!s) return; const [x, y] = SLOTS[i];
        const isIon = s === 'ion', el = isIon ? m.ion : m.plate, lab = isIon ? m.iion : m.pion;
        API.mk('circle', {cx: x, cy: y, r: 26, fill: isIon ? (el === 'Cu' ? '#BFD8F5' : '#F2F4F7') : (el === 'Cu' ? '#BFD8F5' : '#DCE3EA'), stroke: isIon ? '#5B6B7F' : RED, 'stroke-width': isIon ? 1.5 : 2.5}, g);
        FX(g, x, y + 6, lab, {size: 17, anchor: 'middle', w: 70});
      });
      if (flash) {
        API.arrow(g, 196, 175 + (m.p0 - st.p - 1) * 46, 290, 150, '#E08A2C', 2.5);
        FX(g, 250, 140, '\\mathrm{e^{-}}', {size: 18, anchor: 'middle', fill: '#E08A2C', w: 60});
      }
      T(g, 330, 132, m.sol, {size: 17, anchor: 'middle', fill: API.COL.muted});
      T(g, 172, 64, `${m.plate === 'Zn' ? '아연판' : '구리판'}`, {size: 17, anchor: 'middle'});
      // 계산판
      T(g, 20, 432, `반응 ${st.step}회 · 잃은 전자 ${st.lost}개 = 얻은 전자 ${st.got}개`, {size: 18, weight: 700, fill: st.step ? API.COL.ink : API.COL.muted});
    }
    function say(extra){
      const m = M[mode];
      let s;
      if (extra) s = extra;
      else if (!st.step) s = `${m.sol}에 ${m.plate === 'Zn' ? '아연판' : '구리판'}을 넣었다. 「반응 진행」을 눌러 입자의 변화를 보자.`;
      else if (mode === 0) s = `아연 원자가 전자 2개를 잃고(산화) 아연 이온으로 녹아 들어가고, 구리 이온이 그 전자를 얻어(환원) 구리로 석출된다. 구리 이온이 줄어 푸른색이 옅어진다.`;
      else s = `구리 원자 1개가 잃은 전자 2개를 은 이온 2개가 1개씩 얻는다 — 그래서 은 이온은 구리의 2배가 반응한다. 생긴 구리 이온 때문에 수용액이 푸르게 변한다.`;
      if (st.step && st.p === 0) s += ' ✔ 판의 원자를 다 썼다. 어떤 물질이 전자를 잃으면 다른 물질이 그만큼 얻는다: 산화와 환원은 동시에 일어난다.';
      O('msg').textContent = s;
      O('half').innerHTML = '';
      if (st.step) {
        const a = document.createElement('div'); a.className = 'f21'; a.innerHTML = '<span class="is2121-ox">산화</span> ' + API.tex(m.ox);
        const b = document.createElement('div'); b.className = 'f21 mt8'; b.innerHTML = '<span class="is2121-rd">환원</span> ' + API.tex(m.rd);
        O('half').append(a, b);
      }
      O('mode').querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', +x.dataset.m === mode));
    }
    function go(){
      const m = M[mode];
      if (st.p <= 0) { say('판의 원자를 모두 반응시켰다. 「처음부터」로 다시 해 보자.'); return; }
      const ions = st.slot.map((s, i) => s === 'ion' ? i : -1).filter(i => i >= 0);
      if (ions.length < m.per) { say('수용액 속 이온이 부족해 더 반응하지 않는다.'); return; }
      const used = ions.slice(0, m.per);
      used.forEach(i => st.slot[i] = null);
      st.slot[used[0]] = 'pion';
      st.p--; st.dep += m.per; st.step++; st.lost += 2; st.got += 2;
      draw(true); say();
    }
    O('go').addEventListener('click', go);
    O('reset').addEventListener('click', () => { reset(); draw(); say(); });
    O('mode').querySelectorAll('[data-m]').forEach(x => x.addEventListener('click', () => { mode = +x.dataset.m; reset(); draw(); say(); }));
    reset(); draw(); say();
  },

  /* 산화·환원 판별: 반응을 고르고 산화된 물질·환원된 물질을 고른다(교과서 41–45쪽 반응식). 기준은 산소의 이동 또는 전자의 이동. */
  is2121rx(root, API){
    const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
    const T = (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
    const FX = (par, x, y, t, o = {}) => { const sz = o.size || 20, W = o.w || 320, an = o.anchor || 'start';
      const fo = API.mk('foreignObject', {x: an === 'middle' ? x - W / 2 : an === 'end' ? x - W : x, y: y - sz * 1.15, width: W, height: sz * 1.7}, par);
      const d = document.createElementNS('http://www.w3.org/1999/xhtml', 'div');
      d.style.cssText = `font-size:${sz}px;line-height:1.3;white-space:nowrap;text-align:${an === 'middle' ? 'center' : an === 'end' ? 'right' : 'left'};color:${o.fill || API.COL.ink};font-weight:${o.weight || 400}`;
      d.innerHTML = API.tex(t); fo.appendChild(d); return fo; };
    const AT = (par, x, y, r, el, lab, dashed) => { API.atom(par, x, y, r, el, '-', dashed); if (!dashed) FX(par, x, y + r * .3, lab || `\\mathrm{${el}}`, {size: Math.round(r * (lab ? .72 : .8)), anchor: 'middle', w: r * 3, weight: 700}); };
    const R = [
      {n: '구리의 산화', eq: '\\ce{2Cu + O2 -> 2CuO}', r: ['\\ce{Cu}', '\\ce{O2}'], ox: 0, op: '\\ce{CuO}', rp: '\\ce{CuO}', by: 'o', why: ['산소를 얻음 (전자를 잃어 구리 이온이 됨)', '산소 분자 입장에서는 산소를 잃음 (전자를 얻어 산화 이온이 됨)']},
      {n: '산화 구리(Ⅱ)의 환원', eq: '\\ce{CuO + CO -> Cu + CO2}', r: ['\\ce{CuO}', '\\ce{CO}'], ox: 1, op: '\\ce{CO2}', rp: '\\ce{Cu}', by: 'o', why: ['산소를 얻음', '산소를 잃음']},
      {n: '아연과 구리 이온', eq: '\\ce{Zn + Cu^2+ -> Zn^2+ + Cu}', r: ['\\ce{Zn}', '\\ce{Cu^2+}'], ox: 0, op: '\\ce{Zn^2+}', rp: '\\ce{Cu}', by: 'e', why: ['전자 2개를 잃음', '전자 2개를 얻음']},
      {n: '구리와 은 이온', eq: '\\ce{Cu + 2Ag+ -> Cu^2+ + 2Ag}', r: ['\\ce{Cu}', '\\ce{Ag+}'], ox: 0, op: '\\ce{Cu^2+}', rp: '\\ce{Ag}', by: 'e', why: ['전자 2개를 잃음', '은 이온 2개가 전자를 1개씩 얻음']},
      {n: '마그네슘의 연소', eq: '\\ce{2Mg + O2 -> 2MgO}', r: ['\\ce{Mg}', '\\ce{O2}'], ox: 0, op: '\\ce{MgO}', rp: '\\ce{MgO}', by: 'e', why: ['전자를 잃어 마그네슘 이온이 됨 (산소를 얻음)', '전자를 얻어 산화 이온이 됨']},
      {n: '철의 제련', eq: '\\ce{Fe2O3 + 3CO -> 2Fe + 3CO2}', r: ['\\ce{Fe2O3}', '\\ce{CO}'], ox: 1, op: '\\ce{CO2}', rp: '\\ce{Fe}', by: 'o', why: ['산소를 얻음', '산소를 잃음']},
      {n: '광합성', eq: '\\ce{6CO2 + 6H2O -> C6H12O6 + 6O2}', r: ['\\ce{CO2}', '\\ce{H2O}'], ox: 1, op: '\\ce{O2}', rp: '\\ce{C6H12O6}', by: 'o', why: ['산소를 얻음 — 물이 산소로', '산소를 잃음 — 이산화 탄소가 포도당으로']},
      {n: '세포호흡', eq: '\\ce{C6H12O6 + 6O2 -> 6CO2 + 6H2O}', r: ['\\ce{C6H12O6}', '\\ce{O2}'], ox: 0, op: '\\ce{CO2}', rp: '\\ce{H2O}', by: 'o', why: ['산소를 얻어 이산화 탄소로', '산소 분자 입장에서 산소를 잃음']},
      {n: '뷰테인의 연소', eq: '\\ce{2C4H10 + 13O2 -> 8CO2 + 10H2O}', r: ['\\ce{C4H10}', '\\ce{O2}'], ox: 0, op: '\\ce{CO2}', rp: '\\ce{H2O}', by: 'o', why: ['산소를 얻어 이산화 탄소로', '산소 분자 입장에서 산소를 잃음']}];
    let k = 0, pick = -1, done = new Set();
    const g = API.mk('g', {}, svg);
    function draw(){
      g.innerHTML = '';
      const r = R[k];
      T(g, 280, 30, r.n, {size: 20, anchor: 'middle', weight: 700});
      API.mk('rect', {x: 10, y: 50, width: 540, height: 80, rx: 12, fill: '#F7F9FB', stroke: '#C9D3DD'}, g);
      FX(g, 280, 100, r.eq, {size: 26, anchor: 'middle', w: 540});
      if (!done.has(k)) {
        T(g, 280, 200, '왼쪽에서 「산화된 물질」을 골라 보자', {size: 19, anchor: 'middle', fill: API.COL.muted});
        T(g, 280, 232, '(반응물 두 가지 중 하나)', {size: 17, anchor: 'middle', fill: API.COL.muted});
      } else {
        const oi = r.ox, ri = 1 - r.ox;
        [[oi, r.op, '산화', '#D7263D', 160, r.why[0]], [ri, r.rp, '환원', '#1F6FD1', 270, r.why[1]]].forEach(([i, p, nm, col, y, why]) => {
          API.mk('rect', {x: 10, y, width: 540, height: 92, rx: 12, fill: '#FFFFFF', stroke: col, 'stroke-width': 2.5}, g);
          T(g, 26, y + 34, nm, {size: 22, weight: 700, fill: col});
          FX(g, 110, y + 38, r.r[i], {size: 24, w: 130});
          API.arrow(g, 240, y + 30, 300, y + 30, col, 3);
          FX(g, 312, y + 38, p, {size: 24, w: 200});
          T(g, 26, y + 74, why, {size: 18});
        });
      }
      T(g, 10, 400, `판별한 반응 ${done.size} / ${R.length}`, {size: 18, weight: 700, fill: done.size === R.length ? '#2E9E6A' : API.COL.ink});
      T(g, 550, 400, done.has(k) ? (r.by === 'o' ? '기준: 산소의 이동' : '기준: 전자의 이동') : '', {size: 18, anchor: 'end', fill: API.COL.muted});
      T(g, 10, 430, '산화와 환원은 항상 동시에 — 한쪽이 얻으면 다른 쪽이 잃는다', {size: 17, fill: API.COL.muted});
    }
    function chips(){
      const r = R[k], box = O('who'); box.innerHTML = '';
      r.r.forEach((t, i) => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.i = i; b.innerHTML = API.tex(t); box.appendChild(b); });
      box.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.i;
        if (i === r.ox) { done.add(k); O('msg').textContent = `맞다! ${r.n}에서 산화된 물질을 찾았다. 나머지 반응물은 동시에 환원된다.` + (done.size === R.length ? ' ✔ 아홉 반응을 모두 판별했다.' : ' 다른 반응도 골라 보자.'); }
        else O('msg').textContent = r.by === 'o' ? '산소를 얻는 쪽이 산화된다. 생성물에서 산소가 어디로 갔는지 따라가 보자.' : '전자를 잃는 쪽이 산화된다. 원자가 이온이 되는지, 이온이 원자가 되는지 보자.';
        draw();
      }));
    }
    function sync(){ O('rx').querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', +b.dataset.k === k)); }
    R.forEach((r, i) => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.k = i; b.textContent = r.n; O('rx').appendChild(b); });
    O('rx').querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { k = +b.dataset.k; chips(); sync(); draw(); O('msg').textContent = done.has(k) ? '이미 판별한 반응이다.' : '이 반응에서 산화된 물질은?'; }));
    chips(); sync(); draw(); O('msg').textContent = '반응을 고르고, 산화된 물질을 골라 보자.';
  }
};

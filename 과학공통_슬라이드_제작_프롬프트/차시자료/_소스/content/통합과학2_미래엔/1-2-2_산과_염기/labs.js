/* 1-2-2 산과 염기 — 실험실 (덱 접두어 is2122) */
(() => {
  /* 공통: 다시 그리는 라벨은 foreignObject로(texSVG는 로드 때 1회만 변환) */
  const mkFX = API => (par, x, y, t, o = {}) => {
    const sz = o.size || 20, W = o.w || 320, an = o.anchor || 'start';
    const fo = API.mk('foreignObject', {x: an === 'middle' ? x - W / 2 : an === 'end' ? x - W : x, y: y - sz * 1.15, width: W, height: sz * 1.7}, par);
    const d = document.createElementNS('http://www.w3.org/1999/xhtml', 'div');
    d.style.cssText = `font-size:${sz}px;line-height:1.3;white-space:nowrap;text-align:${an === 'middle' ? 'center' : an === 'end' ? 'right' : 'left'};color:${o.fill || API.COL.ink};font-weight:${o.weight || 400}`;
    d.innerHTML = API.tex(t); fo.appendChild(d); return fo;
  };
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  /* 이온 색(교과서 그림 Ⅰ-26 범례에 맞춤) */
  const ION = {
    H: ['#FFFFFF', '\\ce{H+}'], Cl: ['#5DBB63', '\\ce{Cl-}'], Na: ['#F2D33A', '\\ce{Na+}'], OH: ['#F08A3E', '\\ce{OH-}'],
    W: ['#9CCBF0', '\\ce{H2O}'], SO4: ['#E8C547', '\\ce{SO4^2-}'], Ac: ['#C9D3DD', '\\ce{CH3COO-}'], K: ['#B99BE0', '\\ce{K+}'], Ca: ['#A9C8B4', '\\ce{Ca^2+}']};
  const mkION = (API, FX) => (par, x, y, k, r = 23) => {
    const [fill, lab] = ION[k];
    API.mk('circle', {cx: x, cy: y, r, fill, stroke: '#5B6B7F', 'stroke-width': 1.5}, par);
    FX(par, x, y + 6, lab, {size: 16, anchor: 'middle', w: 110});
  };

  window.DECK_LABS = {
    /* 리트머스 종이와 이온의 이동(교과서 48–49쪽): 수용액을 고르고 전류를 흘리면
       양이온은 (−)극, 음이온은 (+)극으로 이동한다. H+이 지나간 푸른 리트머스는 붉게, OH−이 지나간 붉은 리트머스는 푸르게 변한다. */
    is2122mig(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const FX = mkFX(API), T = mkT(API), IO = mkION(API, FX);
      const S = [
        {n: '염산', eq: '\\ce{HCl -> H+ + Cl-}', cat: ['H', 'H'], an: ['Cl', 'Cl'], acid: 1},
        {n: '황산', eq: '\\ce{H2SO4 -> 2H+ + SO4^2-}', cat: ['H', 'H', 'H', 'H'], an: ['SO4', 'SO4'], acid: 1},
        {n: '아세트산', eq: '\\ce{CH3COOH -> H+ + CH3COO-}', cat: ['H', 'H'], an: ['Ac', 'Ac'], acid: 1},
        {n: '수산화 나트륨', eq: '\\ce{NaOH -> Na+ + OH-}', cat: ['Na', 'Na'], an: ['OH', 'OH'], acid: 0},
        {n: '수산화 칼륨', eq: '\\ce{KOH -> K+ + OH-}', cat: ['K', 'K'], an: ['OH', 'OH'], acid: 0},
        {n: '수산화 칼슘', eq: '\\ce{Ca(OH)2 -> Ca^2+ + 2OH-}', cat: ['Ca', 'Ca'], an: ['OH', 'OH', 'OH', 'OH'], acid: 0}];
      const MAX = 5, CX = 280, DX = 28;
      let k = 0, paper = 0, step = 0;
      const seen = new Set();
      const g = API.mk('g', {}, svg);
      const PAPER = ['#B8CBEA', '#EFB8BE'], TURN = ['#E5707A', '#6E9BE0'];
      function draw(){
        g.innerHTML = '';
        const s = S[k];
        FX(g, 280, 44, s.eq, {size: 24, anchor: 'middle', w: 520});
        T(g, 280, 84, `${s.n}을 적신 거름종이 · 질산 칼륨 수용액을 적신 ${paper ? '붉은색' : '푸른색'} 리트머스 종이`, {size: 17, anchor: 'middle', fill: API.COL.muted});
        // 전극
        API.mk('rect', {x: 6, y: 170, width: 26, height: 190, rx: 4, fill: '#5B6B7F'}, g);
        API.mk('rect', {x: 528, y: 170, width: 26, height: 190, rx: 4, fill: '#5B6B7F'}, g);
        T(g, 19, 160, '(−)극', {size: 18, anchor: 'middle', weight: 700});
        T(g, 541, 160, '(+)극', {size: 18, anchor: 'middle', weight: 700});
        // 리트머스 종이
        API.mk('rect', {x: 40, y: 200, width: 480, height: 130, rx: 6, fill: PAPER[paper], stroke: '#5B6B7F', 'stroke-width': 2}, g);
        // 색이 변한 구간: 지시 이온(H+ 왼쪽, OH− 오른쪽)이 지나간 곳
        const turns = (s.acid && paper === 0) || (!s.acid && paper === 1);
        if (turns && step) {
          const n = (s.acid ? s.cat : s.an).length, w = step * DX + (n - 1) * 47 / 2 + 24;
          API.mk('rect', {x: s.acid ? CX - w : CX, y: 200, width: w, height: 130, fill: TURN[paper], opacity: .85}, g);
        }
        API.mk('rect', {x: CX - 30, y: 215, width: 60, height: 100, fill: '#F5F5F0', stroke: '#8C99A6', 'stroke-width': 2, opacity: step ? .55 : 1}, g);
        // 이온
        const off = step * DX;
        const sp = () => 47;
        s.cat.forEach((c, i) => IO(g, CX - off - i * sp(s.cat.length) + (s.cat.length - 1) * sp(s.cat.length) / 2, 236, c));
        s.an.forEach((a, i) => IO(g, CX + off + i * sp(s.an.length) - (s.an.length - 1) * sp(s.an.length) / 2, 294, a));
        if (step) {
          API.arrow(g, CX - 40, 352, CX - 40 - off, 352, '#5B6B7F', 2.5);
          API.arrow(g, CX + 40, 352, CX + 40 + off, 352, '#5B6B7F', 2.5);
          T(g, CX - 44, 380, '양이온 →(−)극', {size: 17, anchor: 'end'});
          T(g, CX + 44, 380, '음이온 →(+)극', {size: 17});
        }
        T(g, 20, 425, `관찰한 수용액 ${seen.size} / ${S.length * 2} (수용액 6 × 리트머스 2)`, {size: 17, weight: 700, fill: seen.size === S.length * 2 ? '#2E9E6A' : API.COL.ink});
      }
      function say(){
        const s = S[k];
        let m;
        if (!step) m = `${s.n}을 적신 거름종이를 ${paper ? '붉은색' : '푸른색'} 리트머스 종이 가운데에 올렸다. 「전류 흘리기」를 눌러 보자.`;
        else {
          const turns = (s.acid && paper === 0) || (!s.acid && paper === 1);
          if (turns) m = s.acid ? `푸른색 리트머스 종이가 (−)극 쪽으로 붉게 변한다 → 산성을 나타내는 이온은 양이온인 수소 이온(H⁺)이다.` : `붉은색 리트머스 종이가 (+)극 쪽으로 푸르게 변한다 → 염기성을 나타내는 이온은 음이온인 수산화 이온(OH⁻)이다.`;
          else m = s.acid ? `${s.n}은 산이라 붉은색 리트머스 종이의 색은 변하지 않는다. 푸른색 종이로 바꿔 보자.` : `${s.n}은 염기라 푸른색 리트머스 종이의 색은 변하지 않는다. 붉은색 종이로 바꿔 보자.`;
          if (step >= MAX) seen.add(`${k}-${paper}`);
          if (seen.size === S.length * 2) m += ' ✔ 모든 경우를 관찰했다. 산은 H⁺, 염기는 OH⁻을 공통으로 내놓는다.';
        }
        O('msg').textContent = m;
        O('eq').innerHTML = '';
        const d = document.createElement('div'); d.className = 'f21';
        d.innerHTML = s.acid ? '<span class="is2122-ac">산</span> → 수소 이온 + 음이온' : '<span class="is2122-ba">염기</span> → 양이온 + 수산화 이온';
        O('eq').appendChild(d);
        O('sub').querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', +b.dataset.k === k));
        O('paper').querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', +b.dataset.p === paper));
      }
      S.forEach((s, i) => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.k = i; b.textContent = s.n; O('sub').appendChild(b); });
      O('sub').querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { k = +b.dataset.k; step = 0; draw(); say(); }));
      O('paper').querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { paper = +b.dataset.p; step = 0; draw(); say(); }));
      O('go').addEventListener('click', () => { step = Math.min(MAX, step + 1); say(); draw(); });
      O('reset').addEventListener('click', () => { step = 0; seen.clear(); draw(); say(); });
      draw(); say();
    },

    /* 산과 염기를 혼합할 때의 최고 온도(교과서 50–51쪽 탐구, 지도서 예시 결과):
       농도가 같은 HCl과 NaOH를 합 12 mL로 섞는다. 2 mL에 이온 1개씩으로 나타내고, H+ + OH− → H2O 개수만큼 온도가 오른다. */
    is2122neu(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const FX = mkFX(API), T = mkT(API), IO = mkION(API, FX);
      const NAME = ['가', '나', '다', '라', '마'], HCL = [2, 4, 6, 8, 10];
      const TMAX = [25.9, 27.2, 28.5, 27.1, 25.8], T0 = 24.5;
      const BTB = {ac: ['#F2D33A', '노란색'], ne: ['#4CAF50', '초록색'], ba: ['#2F6FD1', '파란색']};
      let c = 0; const st = NAME.map(() => ({mix: 0, btb: 0}));
      const g = API.mk('g', {}, svg);
      const info = i => { const h = HCL[i] / 2, o = (12 - HCL[i]) / 2, w = Math.min(h, o); return {h, o, w, lh: h - w, lo: o - w, kind: h > o ? 'ac' : h < o ? 'ba' : 'ne'}; };
      const gx = i => 340 + i * 47, gy = t => 270 - (t - 24) * 40;
      function draw(){
        g.innerHTML = '';
        const I = info(c), s = st[c];
        T(g, 10, 30, `${NAME[c]}: 염산 ${HCL[c]} mL + 수산화 나트륨 ${12 - HCL[c]} mL`, {size: 18, weight: 700});
        // 비커
        const fill = s.btb ? BTB[I.kind][0] : (s.mix ? '#EEF3F8' : '#F7F7F2');
        API.mk('rect', {x: 23, y: 96, width: 234, height: 211, fill, opacity: s.btb ? .45 : 1}, g);
        API.mk('path', {d: 'M20 50 L20 295 Q20 310 35 310 L245 310 Q260 310 260 295 L260 50', fill: 'none', stroke: '#8C99A6', 'stroke-width': 3}, g);
        const list = [];
        if (!s.mix) {
          for (let i = 0; i < I.h; i++) list.push('H', 'Cl');
          for (let i = 0; i < I.o; i++) list.push('Na', 'OH');
        } else {
          for (let i = 0; i < I.w; i++) list.push('W');
          for (let i = 0; i < I.lh; i++) list.push('H');
          for (let i = 0; i < I.lo; i++) list.push('OH');
          for (let i = 0; i < I.h; i++) list.push('Cl');
          for (let i = 0; i < I.o; i++) list.push('Na');
        }
        list.forEach((k, i) => IO(g, 52 + (i % 4) * 58, 128 + Math.floor(i / 4) * 60, k));
        T(g, 140, 334, s.mix ? `물 ${I.w}개 생성 · 남은 ${I.lh ? 'H⁺ ' + I.lh + '개' : I.lo ? 'OH⁻ ' + I.lo + '개' : '이온 없음(H⁺, OH⁻)'}` : '섞기 전', {size: 18, anchor: 'middle', weight: s.mix ? 700 : 400});
        if (s.btb) T(g, 140, 360, `BTB: ${BTB[I.kind][1]} → ${I.kind === 'ac' ? '산성' : I.kind === 'ba' ? '염기성' : '중성'}`, {size: 18, anchor: 'middle', fill: I.kind === 'ac' ? '#B08A00' : I.kind === 'ba' ? '#1F6FD1' : '#2E9E6A', weight: 700});
        // 그래프
        API.mk('line', {x1: 310, y1: 60, x2: 310, y2: 270, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        API.mk('line', {x1: 310, y1: 270, x2: 550, y2: 270, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        T(g, 310, 48, '최고 온도(℃)', {size: 17});
        [24, 26, 28].forEach(t => { API.mk('line', {x1: 306, y1: gy(t), x2: 550, y2: gy(t), stroke: '#E3E8EE', 'stroke-width': 1}, g); T(g, 302, gy(t) + 6, t, {size: 16, anchor: 'end'}); });
        API.mk('line', {x1: 310, y1: gy(T0), x2: 550, y2: gy(T0), stroke: '#8C99A6', 'stroke-width': 1.5, 'stroke-dasharray': '5 4'}, g);
        T(g, 548, gy(T0) - 6, `혼합 전 ${T0}`, {size: 16, anchor: 'end', fill: API.COL.muted});
        NAME.forEach((n, i) => { T(g, gx(i), 292, n, {size: 17, anchor: 'middle', weight: i === c ? 700 : 400, fill: i === c ? '#2E9E6A' : API.COL.ink}); T(g, gx(i), 314, HCL[i], {size: 16, anchor: 'middle', fill: API.COL.muted}); });
        T(g, 296, 314, 'HCl', {size: 16, anchor: 'end', fill: API.COL.muted});
        const pts = NAME.map((_, i) => st[i].mix ? [gx(i), gy(TMAX[i])] : null);
        if (pts.every(p => p)) API.mk('polyline', {points: pts.map(p => p.join(',')).join(' '), fill: 'none', stroke: '#D7263D', 'stroke-width': 3}, g);
        pts.forEach((p, i) => { if (!p) return; API.mk('circle', {cx: p[0], cy: p[1], r: 6, fill: '#D7263D'}, g); if (i === c) T(g, p[0], p[1] - 12, TMAX[i], {size: 16, anchor: 'middle', weight: 700}); });
        // BTB 색 칸
        NAME.forEach((_, i) => { const k = info(i).kind; API.mk('rect', {x: gx(i) - 18, y: 330, width: 36, height: 26, rx: 6, fill: st[i].btb ? BTB[k][0] : '#FFFFFF', stroke: '#8C99A6', 'stroke-width': 1.5}, g); });
        T(g, 296, 350, 'BTB', {size: 16, anchor: 'end', fill: API.COL.muted});
        const done = st.filter(x => x.mix).length, bt = st.filter(x => x.btb).length;
        T(g, 20, 425, `측정 ${done} / 5 · BTB ${bt} / 5`, {size: 18, weight: 700, fill: done === 5 && bt === 5 ? '#2E9E6A' : API.COL.ink});
        if (done) FX(g, 300, 410, '\\ce{H+ + OH- -> H2O}', {size: 22, w: 250});
      }
      function say(x){
        const I = info(c), s = st[c];
        let m;
        if (x) m = x;
        else if (!s.mix) m = `${NAME[c]} 홈: 수소 이온 ${I.h}개, 수산화 이온 ${I.o}개(2 mL를 이온 1개로 나타냄). 「섞고 최고 온도 재기」를 눌러 보자.`;
        else m = `H⁺과 OH⁻이 1 : 1로 반응해 물 ${I.w}개가 생기고 최고 온도는 ${TMAX[c]} ℃(지도서 예시)다.` + (I.w === 3 ? ' 같은 부피로 섞어 가장 많이 반응했다!' : ' 다른 홈과 비교해 보자.');
        const done = st.filter(x => x.mix).length, bt = st.filter(x => x.btb).length;
        if (!x && done === 5 && bt === 5) m += ' ✔ 다(6 mL + 6 mL)가 가장 높다: 전체 부피가 같으므로 온도가 높을수록 많이 반응한 것이다.';
        O('msg').textContent = m;
        O('cup').querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', +b.dataset.c === c));
      }
      NAME.forEach((n, i) => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.c = i; b.textContent = n; O('cup').appendChild(b); });
      O('cup').querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { c = +b.dataset.c; draw(); say(); }));
      O('mix').addEventListener('click', () => { st[c].mix = 1; draw(); say(); });
      O('btb').addEventListener('click', () => {
        if (!st[c].mix) { say('먼저 두 수용액을 섞고 온도를 재자.'); return; }
        st[c].btb = 1; draw(); const k = info(c).kind;
        say(k === 'ne' ? '초록색 — H⁺과 OH⁻이 모두 반응해 중성이다.' : k === 'ac' ? '노란색 — 반응하지 않고 남은 H⁺ 때문에 산성이다.' : '파란색 — 반응하지 않고 남은 OH⁻ 때문에 염기성이다.');
        const done = st.filter(x => x.mix).length, bt = st.filter(x => x.btb).length;
        if (done === 5 && bt === 5) O('msg').textContent += ' ✔ 다(6 mL + 6 mL)가 가장 높다: 전체 부피가 같으므로 온도가 높을수록 많이 반응한 것이다.';
      });
      O('reset').addEventListener('click', () => { st.forEach(x => { x.mix = 0; x.btb = 0; }); c = 0; draw(); say(); });
      draw(); say();
    }
  };
})();

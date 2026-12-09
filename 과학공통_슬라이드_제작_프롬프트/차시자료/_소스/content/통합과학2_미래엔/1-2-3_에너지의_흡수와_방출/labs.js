/* 1-2-3 에너지의 흡수와 방출 — 실험실 (덱 접두어 is2123) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const AB = '#1F6FD1', EM = '#D7263D';
  const JS = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };

  window.DECK_LABS = {
    /* 흡수일까 방출일까(교과서 54–57쪽 현상): 현상을 고르면 주변 온도계가 변하고, 그 증거로 흡수/방출을 판단해 분류판에 넣는다. */
    is2123sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const P = [
        {n: '손 소독제 증발', k: 'ab', d: -5, ev: ['알코올이 기체로 증발할 때', '손이 시원해진다.']},
        {n: '얼음 융해', k: 'ab', d: -6, ev: ['얼음이 녹는 동안', '주변 공기가 차가워진다.']},
        {n: '냉찜질 팩', k: 'ab', d: -8, ev: ['질산 암모늄이 물에 녹으면', '팩이 차가워진다.']},
        {n: '빵 반죽 부풂', k: 'ab', d: -2, ev: ['탄산수소 나트륨이 분해되려면', '오븐의 열을 계속 받아야 한다.']},
        {n: '광합성', k: 'ab', d: 0, ev: ['식물이 빛에너지를 받아', '포도당을 만든다.']},
        {n: '바닷물 증발', k: 'ab', d: -3, ev: ['물이 수증기가 될 때', '주변의 열을 가져간다.']},
        {n: '뷰테인 연소', k: 'em', d: 40, ev: ['휴대용 버너의 불꽃 위에서', '냄비가 뜨거워진다.']},
        {n: '손난로', k: 'em', d: 18, ev: ['철 가루가 산소와 반응하면', '손난로가 따뜻해진다.']},
        {n: '중화 반응', k: 'em', d: 4, ev: ['염산과 수산화 나트륨을 섞으면', '혼합 용액의 온도가 오른다.']},
        {n: '염화 칼슘 용해', k: 'em', d: 5, ev: ['염화 칼슘이 물에 녹으면', '비커가 따뜻해진다(25 ℃).']},
        {n: '수증기 응결', k: 'em', d: 3, ev: ['수증기가 물방울(구름)이 될 때', '주변이 데워진다.']},
        {n: '세포호흡', k: 'em', d: 0, ev: ['세포호흡으로 얻은 에너지로', '체온을 유지한다.']}];
      let k = -1; const done = new Set(); let wrong = 0;
      const g = API.mk('g', {}, svg);
      const ty = t => 300 - (t - 0) * 3.4;
      function therm(x, t){
        API.mk('rect', {x: x - 10, y: 60, width: 20, height: 250, rx: 10, fill: '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 2}, g);
        API.mk('circle', {cx: x, cy: 320, r: 18, fill: t < 20 ? AB : t > 20 ? EM : '#8C99A6'}, g);
        API.mk('rect', {x: x - 5, y: ty(Math.min(70, t)), width: 10, height: 320 - ty(Math.min(70, t)), fill: t < 20 ? AB : t > 20 ? EM : '#8C99A6'}, g);
        [0, 20, 40, 60].forEach(v => { API.mk('line', {x1: x + 10, y1: ty(v), x2: x + 18, y2: ty(v), stroke: '#5B6B7F', 'stroke-width': 1.5}, g); T(g, x + 22, ty(v) + 6, v, {size: 16}); });
        API.mk('line', {x1: x - 18, y1: ty(20), x2: x + 10, y2: ty(20), stroke: '#8C99A6', 'stroke-width': 1.5, 'stroke-dasharray': '4 3'}, g);
      }
      function draw(){
        g.innerHTML = '';
        const p = P[k];
        therm(60, p ? 20 + p.d : 20);
        T(g, 60, 372, '주변 온도(℃)', {size: 16, anchor: 'middle', fill: API.COL.muted});
        if (p) {
          T(g, 150, 60, p.n, {size: 24, weight: 700});
          T(g, 150, 98, p.ev[0], {size: 19}); T(g, 150, 126, p.ev[1], {size: 19});
          T(g, 150, 162, p.d ? `주변 온도: 20 ℃ → ${20 + p.d} ℃` : '증거: 온도보다 에너지의 쓰임을 보자', {size: 18, weight: 700, fill: p.d < 0 ? AB : p.d > 0 ? EM : API.COL.muted});
        } else T(g, 150, 80, '왼쪽에서 현상을 골라 보자', {size: 20, fill: API.COL.muted});
        [['ab', '흡수 — 주변 온도 ↓', 150, AB, '#F2F7FD'], ['em', '방출 — 주변 온도 ↑', 355, EM, '#FDF4F2']].forEach(([key, title, x, col, bg]) => {
          API.mk('rect', {x, y: 190, width: 195, height: 215, rx: 12, fill: bg, stroke: col, 'stroke-width': 2}, g);
          T(g, x + 97, 216, title, {size: 17, anchor: 'middle', weight: 700, fill: col});
          [...done].filter(i => P[i].k === key).forEach((i, j) => T(g, x + 14, 244 + j * 26, '· ' + P[i].n, {size: 17}));
        });
        T(g, 20, 430, `분류 ${done.size} / ${P.length}` + (wrong ? ` · 다시 생각한 횟수 ${wrong}` : ''), {size: 18, weight: 700, fill: done.size === P.length ? '#2E9E6A' : API.COL.ink});
      }
      function sync(){ O('list').querySelectorAll('[data-k]').forEach(b => { const i = +b.dataset.k; b.classList.toggle('on', i === k); b.classList.toggle('ab', done.has(i) && P[i].k === 'ab' && i !== k); b.classList.toggle('em', done.has(i) && P[i].k === 'em' && i !== k); }); }
      function judge(ans){
        if (k < 0) { O('msg').textContent = '먼저 현상을 고르자.'; return; }
        const p = P[k];
        if (done.has(k)) { O('msg').textContent = '이미 분류했다. 다른 현상을 골라 보자.'; return; }
        if (ans === p.k) {
          done.add(k);
          O('msg').textContent = (p.k === 'ab' ? `맞다! ${JS(p.n, '은', '는')} 주변으로부터 에너지를 흡수한다.` : `맞다! ${JS(p.n, '은', '는')} 주변으로 에너지를 방출한다.`) + (done.size === P.length ? ' ✔ 모두 분류했다. 주변 온도가 낮아지면 흡수, 높아지면 방출!' : '');
        } else {
          wrong++;
          O('msg').textContent = p.d ? `온도계를 다시 보자. 주변 온도가 ${p.d < 0 ? '낮아졌다 → 에너지를 빼앗겼다(흡수)' : '높아졌다 → 에너지를 받았다(방출)'}.` : (p.k === 'ab' ? '광합성은 빛에너지를 받아들여 포도당에 저장한다.' : '세포호흡에서 나온 에너지로 생명 활동을 한다.');
        }
        draw(); sync();
      }
      P.forEach((p, i) => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.k = i; b.textContent = p.n; O('list').appendChild(b); });
      O('list').querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { k = +b.dataset.k; draw(); sync(); O('msg').textContent = done.has(k) ? '이미 분류했다.' : '증거를 보고 흡수인지 방출인지 판단하자.'; }));
      O('ab').addEventListener('click', () => judge('ab'));
      O('em').addEventListener('click', () => judge('em'));
      draw(); sync(); O('msg').textContent = '현상을 고르고 주변 온도의 변화를 증거로 판단해 보자.';
    },

    /* 산화 칼슘 주머니와 조리 용기의 온도(교과서 58–59쪽 탐구). 지도서 예: 주머니 3개 + 물 120 mL → 물 300 mL가 약 80 ℃, 5분 정도 유지.
       나머지 개수의 곡선은 그 값을 기준으로 만든 모식이다. */
    is2123cao(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const PEAK = [42, 63, 80, 88, 92], HOLD = [2, 3.5, 5, 6.5, 8], T0 = 20, TR = 3, TAU = 10;
      const COLS = ['#8C99A6', '#E08A2C', '#D7263D', '#8E3B9E', '#1F6FD1'];
      const FOOD = [
        {n: '우유 데우기', t: 50, m: 3}, {n: '크림 수프', t: 65, m: 4}, {n: '달걀찜', t: 75, m: 5}, {n: '라면 끓이기', t: 98, m: 3}];
      let n = 2, f = -1; const runs = [];
      const temp = (i, t) => {
        const P = PEAK[i], H = HOLD[i];
        if (t <= TR) return T0 + (P - T0) * (1 - (1 - t / TR) ** 2);
        if (t <= TR + H) return P - 1.2 * (t - TR) / H;
        return T0 + (P - 1.2 - T0) * Math.exp(-(t - TR - H) / TAU);
      };
      const X = t => 70 + t * 23, Y = v => 350 - (v - 20) * 3.4;
      const g = API.mk('g', {}, svg);
      const dur = (i, th) => { let c = 0; for (let t = 0; t <= 20; t += .1) if (temp(i, t) >= th) c += .1; return c; };
      function draw(){
        g.innerHTML = '';
        API.mk('line', {x1: 70, y1: 50, x2: 70, y2: 350, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        API.mk('line', {x1: 70, y1: 350, x2: 535, y2: 350, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        [20, 40, 60, 80, 100].forEach(v => { API.mk('line', {x1: 70, y1: Y(v), x2: 535, y2: Y(v), stroke: '#E3E8EE', 'stroke-width': 1}, g); T(g, 62, Y(v) + 6, v, {size: 16, anchor: 'end'}); });
        [0, 5, 10, 15, 20].forEach(t => T(g, X(t), 374, t, {size: 16, anchor: 'middle'}));
        T(g, 300, 398, '시간(분)', {size: 17, anchor: 'middle'});
        T(g, 70, 36, '조리 용기 물 300 mL의 온도(℃)', {size: 17});
        if (f >= 0) {
          const F = FOOD[f];
          API.mk('line', {x1: 70, y1: Y(F.t), x2: 535, y2: Y(F.t), stroke: '#2E9E6A', 'stroke-width': 2, 'stroke-dasharray': '7 5'}, g);
          T(g, 533, Y(F.t) - 8, `${F.n}: ${F.t} ℃ 이상 ${F.m}분`, {size: 16, anchor: 'end', fill: '#2E9E6A', weight: 700});
        }
        runs.forEach((i, j) => {
          const pts = []; for (let t = 0; t <= 20.001; t += .25) pts.push(`${X(t).toFixed(1)},${Y(temp(i, t)).toFixed(1)}`);
          API.mk('polyline', {points: pts.join(' '), fill: 'none', stroke: COLS[i], 'stroke-width': j === runs.length - 1 ? 3.5 : 2, opacity: j === runs.length - 1 ? 1 : .7}, g);
          T(g, X(TR + HOLD[i]) + 4, Y(PEAK[i]) - 6, `${i + 1}개`, {size: 16, fill: COLS[i], weight: 700});
        });
        T(g, 20, 430, runs.length ? `측정 ${new Set(runs).size} / 5 · 최고 ${PEAK[runs[runs.length - 1]]} ℃ (모식, 지도서 예: 3개 약 80 ℃)` : '주머니 개수를 고르고 물을 부어 보자', {size: 17, weight: 700});
      }
      function say(x){
        let m = x;
        if (!m) {
          if (!runs.length) m = `산화 칼슘 주머니 ${n + 1}개를 반응 용기에 넣었다. 「물 120 mL 붓기」를 눌러 보자.`;
          else {
            const i = runs[runs.length - 1];
            m = `주머니 ${i + 1}개: 물과 산화 칼슘이 반응하며 에너지를 방출해 물이 약 ${PEAK[i]} ℃까지 올랐다가 식는다.`;
            if (f >= 0) {
              const F = FOOD[f], d = dur(i, F.t);
              m += d >= F.m ? ` ✔ ${F.n} 가능(${F.t} ℃ 이상 약 ${d.toFixed(1)}분).` : (F.t > 95 ? ` ✘ ${JS(F.n, '은', '는')} 물이 끓어야 해서 이 장치로는 어렵다.` : ` ✘ ${F.n}에는 부족(${F.t} ℃ 이상 ${d.toFixed(1)}분) — 주머니를 늘리거나 뚜껑·단열로 열 손실을 줄이자.`);
            }
          }
        }
        O('msg').textContent = m;
        O('n').querySelectorAll('[data-n]').forEach(b => b.classList.toggle('on', +b.dataset.n === n));
        O('food').querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', +b.dataset.f === f));
      }
      for (let i = 0; i < 5; i++) { const b = document.createElement('button'); b.className = 'btn'; b.dataset.n = i; b.textContent = `${i + 1}개`; O('n').appendChild(b); }
      FOOD.forEach((F, i) => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.f = i; b.textContent = F.n; O('food').appendChild(b); });
      O('n').querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => { n = +b.dataset.n; say(runs.length ? `주머니 ${n + 1}개를 골랐다. 「물 120 mL 붓기」로 측정해 비교하자.` : ''); }));
      O('food').querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { f = +b.dataset.f; draw(); say(); }));
      O('go').addEventListener('click', () => { const j = runs.indexOf(n); if (j >= 0) runs.splice(j, 1); runs.push(n); draw(); say(); });
      O('clear').addEventListener('click', () => { runs.length = 0; draw(); say(); });
      draw(); say();
    }
  };
})();

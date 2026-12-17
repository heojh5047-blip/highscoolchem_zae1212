/* 8-1-2 별의 밝기와 색 — 실험실 (덱 접두어 ms2812) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const INK2 = '#5B6B7F', GRN = '#2E9E6A', RED = '#C8323F', BLU = '#2F6FD0';
  const glow = (API, par, x, y, r, c) => { API.mk('circle', {cx: x, cy: y, r: r * 1.9, fill: c, opacity: 0.2}, par); API.mk('circle', {cx: x, cy: y, r, fill: c}, par); };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };
  const COLS = ['#E2433B', '#F07A2E', '#F5C431', '#F7E89A', '#FFFFFF', '#CFE3FF', '#7FA8FF'];
  const NAMES = ['적색', '주황색', '황색', '황백색', '백색', '청백색', '청색'];

  window.DECK_LABS = {
    /* 거리에 따른 빛의 밝기 측정 */
    ms2812lux(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const LUX = {20: 2256, 40: 569, 60: 275, 80: 167, 100: 109}, DS = [20, 40, 60, 80, 100];
      const X0 = 60, SC = 4.4; /* 1 cm = 4.4 px */
      let d = 20, rec = {};
      const say = m => { O('msg').textContent = m; };
      function draw(shown){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        /* 줄자 */
        API.mk('rect', {x: X0 - 10, y: 150, width: 100 * SC + 20, height: 22, rx: 4, fill: '#FFE9A8', stroke: '#E0A100'}, g);
        for (let c = 0; c <= 100; c += 10) { API.mk('line', {x1: X0 + c * SC, y1: 150, x2: X0 + c * SC, y2: c % 20 ? 158 : 164, stroke: '#8A5A00', 'stroke-width': 1.5}, g); if (c % 20 === 0) T(g, X0 + c * SC, 194, String(c), {size: 16, anchor: 'middle'}); }
        T(g, X0 + 100 * SC + 14, 194, 'cm', {size: 16});
        /* 전등 */
        API.mk('circle', {cx: X0, cy: 110, r: 60, fill: '#FFE27A', opacity: 0.25}, g);
        API.mk('circle', {cx: X0, cy: 110, r: 16, fill: '#FFD54A', stroke: '#C99400', 'stroke-width': 2}, g);
        API.mk('rect', {x: X0 - 6, y: 126, width: 12, height: 24, fill: '#8FA3C0'}, g);
        T(g, X0, 40, '전등', {size: 16, anchor: 'middle'});
        /* 스마트 기기 */
        const px = X0 + d * SC;
        API.mk('rect', {x: px - 16, y: 70, width: 32, height: 80, rx: 6, fill: '#22314F', stroke: '#101B33', 'stroke-width': 2}, g);
        API.mk('rect', {x: px - 12, y: 78, width: 24, height: 56, rx: 3, fill: shown ? '#BDE8CF' : '#3A4A6A'}, g);
        T(g, px, 58, shown ? `${LUX[d]} lx` : '', {size: 17, anchor: 'middle', weight: 700, fill: GRN});
        /* 그래프 */
        const gx = 90, gy = 410, gw = 420, gh = 170;
        API.mk('line', {x1: gx, y1: gy, x2: gx + gw, y2: gy, stroke: INK2, 'stroke-width': 2}, g);
        API.mk('line', {x1: gx, y1: gy, x2: gx, y2: gy - gh - 10, stroke: INK2, 'stroke-width': 2}, g);
        T(g, gx - 10, gy - gh - 18, '밝기(lx)', {size: 16});
        [0, 1000, 2000].forEach(v => { const y = gy - v / 2300 * gh; T(g, gx - 8, y + 6, String(v), {size: 16, anchor: 'end'}); if (v) API.mk('line', {x1: gx, y1: y, x2: gx + gw, y2: y, stroke: '#D5DCE6', 'stroke-width': 1}, g); });
        let prev = null;
        DS.forEach((c, i) => {
          const x = gx + 40 + i * 85;
          T(g, x, gy + 22, `${c}`, {size: 16, anchor: 'middle'});
          if (rec[c]) {
            const y = gy - rec[c] / 2300 * gh;
            if (prev) API.mk('line', {x1: prev[0], y1: prev[1], x2: x, y2: y, stroke: BLU, 'stroke-width': 2}, g);
            API.mk('circle', {cx: x, cy: y, r: 6, fill: BLU}, g);
            T(g, x + 8, y - 10, String(rec[c]), {size: 16, fill: BLU});
            prev = [x, y];
          } else prev = null;
        });
      }
      const pick = c => { d = c; DS.forEach(v => O('d' + v).classList.toggle('on', v === c)); draw(false); say(`스마트 기기를 ${c} cm 위치에 놓았다. 측정하기를 눌러 보자.`); };
      DS.forEach(v => O('d' + v).addEventListener('click', () => pick(v)));
      O('meas').addEventListener('click', () => {
        rec[d] = LUX[d]; draw(true);
        const n = Object.keys(rec).length;
        if (n === 5) say(`다섯 곳을 모두 측정했다. 거리가 멀어질수록 밝기가 어두워진다. 20 cm → 40 cm로 거리가 2배가 되면 ${LUX[20]} lx → ${LUX[40]} lx로 약 1/4이 된다.`);
        else say(`${d} cm에서 ${LUX[d]} lx. (${n}/5곳 측정) 다른 거리도 재 보자.`);
      });
      O('reset').addEventListener('click', () => { rec = {}; pick(20); });
      pick(20);
    },

    /* 겉보기 등급과 절대 등급: 10 pc로 옮기기 */
    ms2812mag(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const ST = {
        sun: {nm: '태양', app: -26.8, abs: 4.8, x: 90, c: '#F5C431'},
        sir: {nm: '시리우스', app: -1.5, abs: 1.4, x: 190, c: '#FFFFFF'},
        pol: {nm: '북극성', app: 2.1, abs: -3.7, x: 400, c: '#F7E89A'},
        den: {nm: '데네브', app: 1.3, abs: -8.7, x: 500, c: '#FFFFFF'}
      };
      const EX = 50, TEN = 300, Y = 170;
      let cur = 'sir', at = 'real', seen = {};
      const say = m => { O('msg').textContent = m; };
      const rad = m => Math.max(4, Math.min(34, 10 - m * 2.2));
      const fmt = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(1);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#101B33'}, g);
        API.mk('circle', {cx: EX, cy: Y, r: 13, fill: '#3E8EDE'}, g); T(g, EX, Y + 38, '지구', {size: 16, anchor: 'middle', fill: '#FFFFFF'});
        API.mk('line', {x1: TEN, y1: 40, x2: TEN, y2: 290, stroke: '#7FE0A8', 'stroke-width': 2.5, 'stroke-dasharray': '8 6'}, g);
        T(g, TEN, 30, '10 pc', {size: 17, anchor: 'middle', fill: '#7FE0A8', weight: 700});
        T(g, 160, 290, '가깝다', {size: 16, anchor: 'middle', fill: '#C9D6EA'}); T(g, 450, 290, '멀다', {size: 16, anchor: 'middle', fill: '#C9D6EA'});
        const s = ST[cur], x = at === 'real' ? s.x : TEN, m = at === 'real' ? s.app : s.abs;
        if (at === 'ten' && s.x !== TEN) { API.mk('circle', {cx: s.x, cy: Y, r: 8, fill: 'none', stroke: '#8FA3C0', 'stroke-width': 2, 'stroke-dasharray': '4 3'}, g); API.mk('line', {x1: s.x + (s.x < TEN ? 12 : -12), y1: Y, x2: TEN + (s.x < TEN ? -40 : 40), y2: Y, stroke: '#FF8A8A', 'stroke-width': 2.5}, g); }
        glow(API, g, x, Y, rad(m), s.c);
        T(g, x, Y - Math.max(rad(m) * 1.9, 24) - 8, s.nm, {size: 17, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        /* 표 */
        const ty = 330;
        API.mk('rect', {x: 20, y: ty, width: 520, height: 92, rx: 10, fill: '#1C2A48'}, g);
        T(g, 40, ty + 30, '별', {size: 16, fill: '#C9D6EA'}); T(g, 230, ty + 30, '겉보기 등급', {size: 16, anchor: 'middle', fill: '#C9D6EA'}); T(g, 400, ty + 30, '절대 등급', {size: 16, anchor: 'middle', fill: '#C9D6EA'});
        T(g, 40, ty + 68, s.nm, {size: 18, fill: '#FFFFFF', weight: 700});
        T(g, 230, ty + 68, fmt(s.app), {size: 20, anchor: 'middle', fill: at === 'real' ? '#FFD166' : '#FFFFFF', weight: at === 'real' ? 700 : 400});
        T(g, 400, ty + 68, seen[cur] ? fmt(s.abs) : '?', {size: 20, anchor: 'middle', fill: at === 'ten' ? '#FFD166' : '#FFFFFF', weight: at === 'ten' ? 700 : 400});
      }
      function msg(){
        const s = ST[cur];
        if (at === 'real') return say(`${s.nm}의 실제 위치에서 보이는 밝기: 겉보기 등급 ${fmt(s.app)}. 10 pc로 옮겨 보자.`);
        const near = s.app < s.abs;
        say(`10 pc로 옮기니 ${near ? '어두워졌다' : '밝아졌다'}: 절대 등급 ${fmt(s.abs)}. 겉보기 등급 ${near ? '<' : '>'} 절대 등급이므로 ${jo(s.nm, '은', '는')} 10 pc보다 ${near ? '가까이' : '멀리'} 있다.` + (Object.keys(seen).length === 4 ? ' 네 별 중 실제로 가장 밝은 별은 절대 등급이 가장 작은 데네브이다.' : ''));
      }
      const setAt = a => { at = a; if (a === 'ten') seen[cur] = 1; O('real').classList.toggle('on', a === 'real'); O('ten').classList.toggle('on', a === 'ten'); draw(); msg(); };
      const pick = k => { cur = k; Object.keys(ST).forEach(q => O(q).classList.toggle('on', q === k)); setAt('real'); };
      Object.keys(ST).forEach(k => O(k).addEventListener('click', () => pick(k)));
      O('real').addEventListener('click', () => setAt('real'));
      O('ten').addEventListener('click', () => setAt('ten'));
      pick('sir');
    },

    /* 표면 온도와 별의 색 */
    ms2812heat(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const inp = $('[data-i="t"]');
      const LV = ['매우 낮다', '낮다', '조금 낮다', '중간', '조금 높다', '높다', '매우 높다'];
      const EX = [['베텔게우스', 0], ['알데바란', 1], ['태양', 2], ['시리우스', 4], ['리겔', 5]];
      let quiz = null, qi = 0;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        const t = +inp.value; O('tv').textContent = LV[t];
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#101B33'}, g);
        const c = quiz ? COLS[quiz[1]] : COLS[t];
        glow(API, g, 280, 140, 54, c);
        T(g, 280, 40, quiz ? `이 별은? (${quiz[0]})` : `${NAMES[t]} 별`, {size: 20, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        /* 색 막대 */
        for (let k = 0; k < 7; k++) {
          const x = 70 + k * 70;
          API.mk('rect', {x: x - 30, y: 290, width: 60, height: 30, rx: 6, fill: COLS[k], stroke: k === t ? '#FFD166' : 'none', 'stroke-width': 4}, g);
          T(g, x, 346, NAMES[k], {size: 16, anchor: 'middle', fill: '#FFFFFF'});
        }
        API.mk('line', {x1: 40, y1: 380, x2: 520, y2: 380, stroke: '#FFD166', 'stroke-width': 2}, g);
        API.mk('polygon', {points: '520,374 534,380 520,386', fill: '#FFD166'}, g);
        T(g, 40, 410, '표면 온도 낮다', {size: 16, fill: '#FFD166'}); T(g, 530, 410, '높다', {size: 16, anchor: 'end', fill: '#FFD166'});
      }
      inp.addEventListener('input', () => { draw(); if (!quiz) say(`표면 온도가 ${LV[+inp.value]} → ${NAMES[+inp.value]}을 띤다.` + (+inp.value >= 5 ? ' 표면 온도가 높을수록 파란색을 띤다.' : +inp.value <= 1 ? ' 표면 온도가 낮을수록 붉은색을 띤다.' : '')); });
      O('quiz').addEventListener('click', () => { quiz = EX[qi % EX.length]; qi++; draw(); say(`${quiz[0]}의 색을 보고 표면 온도 막대를 맞는 칸으로 옮긴 뒤 확인하기를 누르자.`); });
      O('check').addEventListener('click', () => {
        if (!quiz) return say('먼저 문제 내기를 눌러 보자.');
        const t = +inp.value, ok = t === quiz[1];
        say(ok ? `정답! ${jo(quiz[0], '은', '는')} ${NAMES[quiz[1]]} 별이다. 문제 내기로 다음 별도 해 보자.` : `아직 아니다. 별의 색과 막대의 색을 비교해 보자. 표면 온도를 ${t < quiz[1] ? '더 높여' : '더 낮춰'} 보자.`);
        if (ok) { quiz = null; draw(); }
      });
      draw(); say('표면 온도 막대를 옮겨 별의 색이 어떻게 바뀌는지 보자.');
    }
  };
})();

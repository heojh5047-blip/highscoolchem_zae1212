/* 3-1-3 거울과 렌즈 — 실험실 (덱 접두어 ms2313) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  /* 꽃 모양 물체: 기준 높이 80, 아래 끝(cx, by) 기준. s<0이면 거꾸로 */
  const flower = (API, par, cx, by, s, op) => {
    const g = API.mk('g', {transform: `translate(${cx} ${by}) scale(${Math.abs(s)} ${s})`, opacity: op == null ? 1 : op}, par);
    API.mk('line', {x1: 0, y1: 0, x2: 0, y2: -56, stroke: '#2E9E6A', 'stroke-width': 5}, g);
    API.mk('path', {d: 'M0 -28 Q18 -40 26 -26 Q14 -20 0 -24 Z', fill: '#2E9E6A'}, g);
    [0, 72, 144, 216, 288].forEach(a => API.mk('circle', {cx: 11 * Math.sin(a * Math.PI / 180), cy: -66 - 11 * Math.cos(a * Math.PI / 180), r: 8, fill: '#E53935'}, g));
    API.mk('circle', {cx: 0, cy: -66, r: 6, fill: '#F6C343'}, g);
  };
  /* 거울·렌즈 관찰 공통 */
  const viewLab = (pfx, TOOLS) => function (root, API){
    const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
    const isLens = TOOLS[0].lens; let ti = 0, d = 1, rec = [];
    const say = s => { O('msg').textContent = s; };
    const desc = s => `${Math.abs(s) > 1 ? '크고' : '작고'} ${s > 0 ? '바로' : '거꾸로'} 선 상`;
    const defs = API.mk('defs', {}, svg); const cp = API.mk('clipPath', {id: pfx + 'c'}, defs); API.mk('circle', {cx: 265, cy: 322, r: 92}, cp);
    function drawTool(x, k){
      if (!isLens) API.mk('path', {d: k === 0 ? `M${x} 40 Q${x + 34} 100 ${x} 160` : `M${x + 30} 40 Q${x - 4} 100 ${x + 30} 160`, fill: 'none', stroke: '#5B6B8E', 'stroke-width': 9}, g);
      else if (k === 0) API.mk('path', {d: `M${x} 40 Q${x + 30} 100 ${x} 160 Q${x - 30} 100 ${x} 40 Z`, fill: '#CFE6F7', stroke: '#5B6B8E', 'stroke-width': 3}, g);
      else API.mk('path', {d: `M${x - 20} 40 L${x + 20} 40 Q${x} 100 ${x + 20} 160 L${x - 20} 160 Q${x} 100 ${x - 20} 40 Z`, fill: '#CFE6F7', stroke: '#5B6B8E', 'stroke-width': 3}, g);
    }
    function draw(){
      g.innerHTML = ''; const t = TOOLS[ti], s = t.s[d - 1];
      API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F7F9FC'}, g);
      API.mk('rect', {x: 10, y: 10, width: 540, height: 170, rx: 10, fill: '#FFFFFF', stroke: '#DDE3EA'}, g);
      const TX = isLens ? 400 : 470; drawTool(TX, ti);
      const ox = TX - 55 * d - 10; flower(API, g, ox, 150, 0.9);
      API.mk('line', {x1: ox, y1: 166, x2: TX, y2: 166, stroke: '#9AA6B2', 'stroke-width': 2, 'stroke-dasharray': '5 4'}, g);
      if (isLens) { API.mk('ellipse', {cx: 520, cy: 100, rx: 18, ry: 11, fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 3}, g); API.mk('circle', {cx: 514, cy: 101, r: 5, fill: '#3B4A5E'}, g); T(g, 520, 136, '눈', {size: 16, anchor: 'middle'}); }
      T(g, 22, 34, `${t.name} · 거리 ${d}단계`, {size: 18, weight: 700});
      /* 보이는 모습 */
      API.mk('circle', {cx: 265, cy: 322, r: 96, fill: '#E3F1FB', stroke: '#5B6B8E', 'stroke-width': 6}, g);
      const v = API.mk('g', {'clip-path': `url(#${pfx}c)`}, g);
      flower(API, v, 265, s > 0 ? 322 + 40 * Math.abs(s) : 322 - 40 * Math.abs(s), s * 1.0);
      T(g, 265, 212, `${t.short}에 보이는 모습`, {size: 16, anchor: 'middle', weight: 700, fill: '#3B4A5E'});
      T(g, 70, 212, '실제 크기', {size: 16, anchor: 'middle', weight: 700, fill: '#3B4A5E'}); flower(API, g, 70, 330, 1);
      T(g, 70, 360, '물체', {size: 16, anchor: 'middle'});
      T(g, 265, 434, desc(s), {size: 18, anchor: 'middle', weight: 700, fill: '#C62828'});
      T(g, 396, 214, '관찰 기록', {size: 16, weight: 700});
      rec.slice(-7).forEach((r, k) => T(g, 396, 240 + k * 24, r, {size: 16, fill: '#3B4A5E'}));
    }
    const pick = k => { ti = k; d = 1; [0, 1].forEach(j => O('t' + j).classList.toggle('on', j === k)); draw(); say(`${TOOLS[k].name}에 물체를 가까이 두었다. ${desc(TOOLS[k].s[0])}이 보인다.`); };
    O('t0').addEventListener('click', () => pick(0)); O('t1').addEventListener('click', () => pick(1));
    const move = v => { const n = Math.max(1, Math.min(5, v)); if (n === d) { say(n === 1 ? '더 가까이 둘 수 없다.' : '더 멀리 둘 수 없다.'); return; }
      const before = TOOLS[ti].s[d - 1]; d = n; draw(); const s = TOOLS[ti].s[d - 1];
      say(before > 0 && s < 0 ? `어느 순간 상이 거꾸로 섰다! ${desc(s)}이 보인다.` : `${desc(s)}이 보인다. 앞의 상보다 ${Math.abs(s) > Math.abs(before) ? '커졌다' : '작아졌다'}.`); };
    O('near').addEventListener('click', () => move(d - 1)); O('far').addEventListener('click', () => move(d + 1));
    O('rec').addEventListener('click', () => { const sv = TOOLS[ti].s[d - 1], r = `${TOOLS[ti].short.split(' ')[0]} ${d}단계: ${Math.abs(sv) > 1 ? '큼' : '작음'}·${sv > 0 ? '바로' : '거꾸로'}`; if (!rec.includes(r)) rec.push(r); draw(); say('관찰 결과를 기록했다. 거리를 바꾸어 더 기록해 보자.'); });
    O('reset').addEventListener('click', () => { rec = []; pick(0); });
    draw(); say(`${TOOLS[0].name}에 물체를 가까이 두었다. ${desc(TOOLS[0].s[0])}이 보인다.`);
  };
  const SMALL = [0.8, 0.64, 0.52, 0.43, 0.36], BIG = [1.35, 1.8, -0.9, -0.62, -0.45];

  window.DECK_LABS = {
    /* 106쪽 탐구 1 */
    ms2313mirror: viewLab('ms2313m', [{name: '볼록 거울', short: '볼록 거울', s: SMALL}, {name: '오목 거울', short: '오목 거울', s: BIG}]),
    /* 107쪽 탐구 2 */
    ms2313lens: viewLab('ms2313l', [{name: '볼록 렌즈', short: '볼록 렌즈', s: BIG, lens: true}, {name: '오목 렌즈', short: '오목 렌즈', s: SMALL, lens: true}]),

    /* 111쪽 해 보기: 거울과 렌즈 분류 */
    ms2313sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const BIN = ['평면거울', '볼록 거울', '오목 거울', '볼록 렌즈', '오목 렌즈'];
      const CARDS = [
        ['자동차 측면 거울', 1, '작게 보이지만 넓은 범위를 볼 수 있다.'], ['전신 거울', 0, '실물과 같은 크기의 상을 볼 수 있다.'],
        ['화장 거울', 2, '가까이 하면 실물보다 크게 보인다.'], ['근시 안경', 4, '멀리 있는 물체가 잘 보이도록 교정한다.'],
        ['굽은 도로의 거울', 1, '넓은 범위를 보아 사고를 막는다.'], ['돋보기', 3, '가까이 있는 물체가 크게 보인다.'],
        ['치과용 거울', 2, '이를 크게 확대해 볼 수 있다.'], ['원시 안경', 3, '가까이 있는 물체가 잘 보이도록 교정한다.'],
        ['가게 보안 거울', 1, '가게 안 넓은 곳을 한눈에 본다.'], ['손전등 반사판', 2, '빛을 모아 한쪽으로 보낸다.']];
      let i = 0, placed = [[], [], [], [], []], miss = 0;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F7F9FC'}, g);
        if (i < CARDS.length) {
          API.mk('rect', {x: 150, y: 24, width: 260, height: 130, rx: 14, fill: '#FFFFFF', stroke: '#5B6B8E', 'stroke-width': 3}, g);
          T(g, 280, 60, `카드 ${i + 1} / ${CARDS.length}`, {size: 16, anchor: 'middle', fill: '#5B6B8E'});
          T(g, 280, 106, CARDS[i][0], {size: 28, anchor: 'middle', weight: 700});
          T(g, 280, 138, '무엇을 이용할까?', {size: 16, anchor: 'middle', fill: '#5B6B8E'});
        } else T(g, 280, 96, `분류 완료! (틀린 횟수 ${miss}번)`, {size: 26, anchor: 'middle', weight: 700, fill: '#2E9E6A'});
        BIN.forEach((b, k) => { const x = 8 + k * 110;
          API.mk('rect', {x, y: 180, width: 104, height: 250, rx: 10, fill: k < 3 ? '#EEF3F8' : '#EAF6EF', stroke: '#9AA6B2'}, g);
          T(g, x + 52, 206, b, {size: 16, anchor: 'middle', weight: 700});
          placed[k].forEach((n, j) => { const words = n.split(' '); const lines = words.length > 1 && n.length > 6 ? [words.slice(0, -1).join(' '), words[words.length - 1]] : [n];
            lines.forEach((ln, q) => T(g, x + 52, 236 + j * 62 + q * 20, ln, {size: 16, anchor: 'middle', fill: '#3B4A5E'})); });
        });
      }
      BIN.forEach((b, k) => O('b' + k).addEventListener('click', () => {
        if (i >= CARDS.length) { say('모두 분류했다. ‘처음으로’를 눌러 다시 해 보자.'); return; }
        const [n, a, why] = CARDS[i];
        if (k !== a) { miss++; say(`다시 생각해 보자. ${n}은(는) ${why}`.replace('은(는)', /[가-힣]/.test(n.slice(-1)) && (n.slice(-1).charCodeAt(0) - 0xAC00) % 28 ? '은' : '는')); return; }
        placed[k].push(n); i++; draw();
        say(i < CARDS.length ? `정답! ${n}: ${BIN[a]} — ${why}` : `정답! 거울은 반사, 렌즈는 굴절을 이용한 도구이다.`);
      }));
      O('reset').addEventListener('click', () => { i = 0; miss = 0; placed = [[], [], [], [], []]; draw(); say('카드의 물건에 쓰인 거울이나 렌즈를 골라 보자.'); });
      draw(); say('카드의 물건에 쓰인 거울이나 렌즈를 골라 보자.');
    }
  };
})();

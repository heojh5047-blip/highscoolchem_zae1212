/* 2-2-1 태양 에너지의 생성과 전환 — 실험실 (덱 접두어 is2221) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const KIND = {l: ['빛에너지', '#E0A100', '#FFF4C2'], h: ['열에너지', '#D7263D', '#FDE2E4'], c: ['화학 에너지', '#2E9E6A', '#DDF2E6'], e: ['전기 에너지', '#1F6FD1', '#DCEAFB'], m: ['역학적 에너지', '#7A5AB8', '#ECE5F7'], n: ['핵에너지', '#C2416B', '#F9E0EA']};

  window.DECK_LABS = {
    /* 여러 가지 에너지(교과서 98쪽 그림 Ⅱ-16). 예를 골라 에너지의 형태로 분류한다. */
    is2221kind(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const C = [['손전등에서', '나오는 빛', 'l'], ['달리는', '자동차', 'm'], ['음식물', '', 'c'], ['난로 옆에서', '따뜻해지는 손', 'h'],
        ['전선을 따라', '흐르는 전류', 'e'], ['태양 중심부의', '수소 핵융합', 'n'], ['높은 곳에 있는', '댐의 물', 'm'], ['자동차 연료', '(휘발유)', 'c'],
        ['식물 잎에', '닿는 햇빛', 'l'], ['원자력 발전소의', '핵반응', 'n'], ['휴대 전화를', '충전하는 전류', 'e'], ['뜨거운 물에', '녹는 얼음', 'h']];
      const done = new Set(); let sel = -1, wrong = 0;
      const g = API.mk('g', {}, svg);
      const say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        C.forEach((c, i) => {
          const x = 10 + (i % 3) * 182, y = 10 + Math.floor(i / 3) * 96, ok = done.has(i), K = KIND[c[2]];
          const gg = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y, width: 172, height: 86, rx: 10, fill: ok ? K[2] : i === sel ? '#FFF4C2' : '#FFFFFF', stroke: ok ? K[1] : i === sel ? '#C99A06' : '#9AA6B2', 'stroke-width': ok || i === sel ? 3 : 2}, gg);
          if (c[1]) { T(gg, x + 86, y + 30, c[0], {size: 17, anchor: 'middle', weight: 700}); T(gg, x + 86, y + 53, c[1], {size: 17, anchor: 'middle', weight: 700}); }
          else T(gg, x + 86, y + 44, c[0], {size: 18, anchor: 'middle', weight: 700});
          if (ok) T(gg, x + 164, y + 80, K[0], {size: 16, anchor: 'end', weight: 700, fill: K[1]});
          gg.addEventListener('click', () => { if (ok) return; sel = i; say(`「${c[0]} ${c[1]}」은(는) 어떤 형태의 에너지일까?`); draw(); });
        });
        T(g, 10, 410, `분류 ${done.size}/12`, {size: 19, weight: 700});
        T(g, 150, 410, `틀린 횟수 ${wrong}`, {size: 19, weight: 700, fill: API.COL.muted});
      }
      const HINT = {l: '빛의 형태로 전달되는 에너지', h: '온도가 다른 두 물체 사이에서 이동하며 온도나 상태를 바꾸는 에너지', c: '물질에 저장되어 있다가 화학 반응 때 나오는 에너지', e: '전류가 흐를 때 전달되는 에너지', m: '운동 에너지와 위치 에너지의 합', n: '원자핵이 핵반응할 때 발생하는 에너지'};
      function judge(k){
        if (sel < 0) { say('먼저 오른쪽 그림에서 카드를 하나 고르자.'); return; }
        const c = C[sel];
        if (c[2] === k) { done.add(sel); say(`정답! ${KIND[k][0]}: ${HINT[k]}${done.size === C.length ? ' — 모두 분류했다.' : ''}`); sel = -1; }
        else { wrong++; say(`다시 생각해 보자. ${KIND[k][0]}는 ‘${HINT[k]}’이다.`); }
        draw();
      }
      Object.keys(KIND).forEach(k => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.k = k; b.textContent = KIND[k][0]; b.style.borderColor = KIND[k][1]; b.addEventListener('click', () => judge(k)); O('kinds').appendChild(b); });
      O('reset').addEventListener('click', () => { done.clear(); sel = -1; wrong = 0; say('카드를 고른 뒤 에너지의 형태를 누르자.'); draw(); });
      say('카드를 고른 뒤 에너지의 형태를 누르자.');
      draw();
    },

    /* 수소 핵융합(교과서 99쪽 그림 Ⅱ-17). 온도 조건과 단계에 따라 모식도로 보인다.
       질량 감소 약 0.7 %는 지도서 183쪽 값이며, 질량–에너지 관계는 정성적으로만 다룬다. */
    is2221fus(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const P = '#D7263D', N = '#8C99A6';
      let hot = false, st = 0;
      const g = API.mk('g', {}, svg);
      const nuc = (x, y, c, lbl) => { API.mk('circle', {cx: x, cy: y, r: 17, fill: c, stroke: '#1B2430', 'stroke-width': 1.5}, g); if (lbl) T(g, x, y + 6, lbl, {size: 17, anchor: 'middle', weight: 700, fill: '#FFFFFF'}); };
      const MSG = ['태양 중심부: 온도 약 1500만 K로 매우 높고 압력도 크다. 수소 원자핵(양성자)이 매우 빠르게 움직인다. 「다음 단계」를 눌러 보자.',
        '수소 원자핵 4개가 전기적 반발력을 이기고 가까이 접근해 융합한다(실제로는 여러 단계를 거친다).',
        '헬륨 원자핵 1개(양성자 2개 + 중성자 2개)가 생성되고 막대한 에너지가 방출된다.',
        '반응 후 헬륨 원자핵 1개의 질량은 반응 전 수소 원자핵 4개의 질량 합보다 작다(약 0.7 %). 줄어든 질량이 에너지로 전환된다.'];
      function say(){ O('msg').textContent = hot ? MSG[st] : '태양 표면: 온도 약 6000 K. 수소 원자핵은 모두 (+) 전하를 띠어 서로 밀어낸다. 속력이 충분하지 않아 가까이 다가가지 못하고 튕겨 나간다 → 핵융합이 일어나지 않는다.'; }
      function draw(){
        say();
        root.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', (b.dataset.t === 'hot') === hot));
        O('next').disabled = !hot || st >= 3;
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: hot ? '#FFF1E0' : '#F3F8FD'}, g);
        T(g, 20, 34, hot ? `태양 중심부 · 약 1500만 K · ${st}단계` : '태양 표면 · 약 6000 K', {size: 21, weight: 700});
        if (!hot) {
          API.mk('path', {d: 'M60 140 Q220 200 250 210 Q230 230 70 330', fill: 'none', stroke: P, 'stroke-width': 2.5, 'stroke-dasharray': '6 5'}, g);
          API.mk('path', {d: 'M500 140 Q340 200 310 210 Q330 230 490 330', fill: 'none', stroke: P, 'stroke-width': 2.5, 'stroke-dasharray': '6 5'}, g);
          nuc(250, 210, P, '+'); nuc(310, 210, P, '+');
          API.arrow(g, 232, 210, 200, 210, '#1F6FD1', 3); API.arrow(g, 328, 210, 360, 210, '#1F6FD1', 3);
          T(g, 280, 170, '전기적 반발력', {size: 18, anchor: 'middle', weight: 700, fill: '#1F6FD1'});
          T(g, 280, 400, '점선: 접근했다가 튕겨 나가는 경로', {size: 17, anchor: 'middle', fill: API.COL.muted});
          return;
        }
        if (st <= 1) {
          const pts = st === 0 ? [[110, 120], [450, 130], [120, 330], [440, 320]] : [[245, 195], [315, 195], [245, 255], [315, 255]];
          pts.forEach(([x, y], i) => { nuc(x, y, P, '+'); if (st === 0) API.arrow(g, x + (x < 280 ? 24 : -24), y + (y < 220 ? 16 : -16), x + (x < 280 ? 80 : -80), y + (y < 220 ? 50 : -50), '#C26A00', 3); void i; });
          T(g, 280, 400, st === 0 ? '수소 원자핵(양성자) 4개' : '고온·고압에서 서로 접근', {size: 18, anchor: 'middle', weight: 700});
        }
        if (st >= 2) {
          const cx = st === 2 ? 280 : 400, cy = st === 2 ? 210 : 150;
          nuc(cx - 13, cy - 13, P, '+'); nuc(cx + 13, cy + 13, P, '+'); nuc(cx + 13, cy - 13, N); nuc(cx - 13, cy + 13, N);
          if (st === 2) {
            for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; API.arrow(g, cx + 50 * Math.cos(a), cy + 50 * Math.sin(a), cx + 110 * Math.cos(a), cy + 110 * Math.sin(a), '#E0A100', 4); }
            T(g, 280, 380, '헬륨 원자핵 1개 + 에너지', {size: 20, anchor: 'middle', weight: 700});
            T(g, 280, 408, '빨강: 양성자 · 회색: 중성자', {size: 17, anchor: 'middle', fill: API.COL.muted});
          } else {
            [[120, 110], [170, 110], [120, 160], [170, 160]].forEach(([x, y]) => nuc(x, y, P, '+'));
            T(g, 145, 210, '반응 전: 수소 원자핵 4개', {size: 17, anchor: 'middle', weight: 700});
            T(g, 400, 210, '반응 후: 헬륨 원자핵 1개', {size: 17, anchor: 'middle', weight: 700});
            API.arrow(g, 215, 135, 345, 135, '#5B6B7F', 3);
            const Y0 = 260, W = 420;
            API.mk('rect', {x: 70, y: Y0, width: W, height: 34, fill: '#F7B2BD', stroke: P, 'stroke-width': 2}, g);
            T(g, 80, Y0 + 24, '수소 원자핵 4개의 질량 합', {size: 17, weight: 700});
            API.mk('rect', {x: 70, y: Y0 + 50, width: W - 60, height: 34, fill: '#D5DBE2', stroke: '#5B6B7F', 'stroke-width': 2}, g);
            T(g, 80, Y0 + 74, '헬륨 원자핵 1개의 질량', {size: 17, weight: 700});
            API.mk('rect', {x: 70 + W - 60, y: Y0 + 50, width: 60, height: 34, fill: '#FFF4C2', stroke: '#E0A100', 'stroke-width': 2, 'stroke-dasharray': '5 4'}, g);
            T(g, 70 + W - 30, Y0 + 116, '줄어든 질량 → 에너지', {size: 17, anchor: 'middle', weight: 700, fill: '#B8860B'});
            T(g, 280, 420, '막대 길이 차이는 실제(약 0.7 %)보다 크게 과장했다.', {size: 16, anchor: 'middle', fill: API.COL.muted});
          }
        }
      }
      root.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { hot = b.dataset.t === 'hot'; st = 0; draw(); }));
      O('next').addEventListener('click', () => { if (hot && st < 3) st++; draw(); });
      O('back').addEventListener('click', () => { st = 0; draw(); });
      draw();
    },

    /* 태양 에너지의 전환(교과서 101쪽 그림 Ⅱ-18). 결과를 고르면 태양에서 시작하는 전환 경로를 강조한다. */
    is2221flow(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const ND = {S: [55, 220, '태양', ''], L: [165, 120, '빛에너지', ''], H: [165, 320, '열에너지', ''],
        C1: [320, 50, '화학 에너지', '(광합성)'], E1: [320, 150, '전기 에너지', '(태양 전지)'], K1: [320, 270, '운동 에너지', '(바람)'], P: [320, 370, '위치 에너지', '(구름)'],
        C2: [485, 50, '화학 에너지', '(화석 연료)'], M: [485, 150, '운동 에너지', '(자동차·몸)'], E2: [485, 270, '전기 에너지', '(발전)'], K2: [485, 370, '운동 에너지', '(빗물·강물)']};
      const ED = [['S', 'L'], ['S', 'H'], ['L', 'C1'], ['L', 'E1'], ['H', 'K1'], ['H', 'P'], ['C1', 'C2'], ['C1', 'M'], ['C2', 'M'], ['K1', 'E2'], ['P', 'K2'], ['K2', 'E2']];
      const COL = {L: '#E0A100', H: '#D7263D', C1: '#2E9E6A', C2: '#2E9E6A', E1: '#1F6FD1', E2: '#1F6FD1', K1: '#7A5AB8', K2: '#7A5AB8', M: '#7A5AB8', P: '#7A5AB8', S: '#E0A100'};
      const PATH = [['자동차가 달린다', ['S', 'L', 'C1', 'C2', 'M'], '태양의 빛에너지 → 광합성으로 식물의 화학 에너지 → 오랜 세월 땅속에서 화석 연료의 화학 에너지 → 자동차의 운동 에너지'],
        ['내가 달리기를 한다', ['S', 'L', 'C1', 'M'], '태양의 빛에너지 → 광합성으로 음식물(식물)의 화학 에너지 → 우리 몸의 운동 에너지'],
        ['태양광 발전', ['S', 'L', 'E1'], '태양의 빛에너지 → 태양 전지에서 바로 전기 에너지'],
        ['풍력 발전', ['S', 'H', 'K1', 'E2'], '태양의 열에너지가 지표를 불균등하게 가열 → 기압 차로 바람의 운동 에너지 → 풍력 발전기의 전기 에너지'],
        ['수력 발전', ['S', 'H', 'P', 'K2', 'E2'], '태양의 열에너지로 물이 증발 → 구름(수증기)의 위치 에너지 → 비가 되어 흐르는 물의 운동 에너지 → 수력 발전기의 전기 에너지']];
      let cur = -1;
      const g = API.mk('g', {}, svg);
      function draw(){
        g.innerHTML = '';
        const on = cur < 0 ? null : PATH[cur][1], onE = e => on && on.includes(e[0]) && on.includes(e[1]) && on.indexOf(e[1]) === on.indexOf(e[0]) + 1;
        ED.forEach(e => {
          const [x1, y1] = ND[e[0]], [x2, y2] = ND[e[1]];
          let X1, Y1, X2, Y2;
          if (x1 === x2) { const d = Math.sign(y2 - y1); X1 = x1; Y1 = y1 + 27 * d; X2 = x2; Y2 = y2 - 27 * d; }
          else { X2 = x2 - 66; Y2 = y2; if (e[0] === 'S') { const a = Math.atan2(Y2 - y1, X2 - x1); X1 = x1 + 42 * Math.cos(a); Y1 = y1 + 42 * Math.sin(a); } else { X1 = x1 + 66; Y1 = y1; } }
          API.arrow(g, X1, Y1, X2, Y2, onE(e) ? COL[e[1]] : '#C9D1DB', onE(e) ? 4.5 : 2.5);
        });
        Object.entries(ND).forEach(([k, [x, y, a, b]]) => {
          const lit = !on || on.includes(k);
          if (k === 'S') { API.mk('circle', {cx: x, cy: y, r: 40, fill: '#F2CC4E', stroke: '#E0A100', 'stroke-width': 3}, g); T(g, x, y + 7, a, {size: 20, anchor: 'middle', weight: 700}); return; }
          API.mk('rect', {x: x - 65, y: y - 26, width: 130, height: 52, rx: 10, fill: lit && on ? '#FFFFFF' : '#F6F8FA', stroke: lit ? COL[k] : '#C9D1DB', 'stroke-width': lit && on ? 3.5 : 2}, g);
          T(g, x, y + (b ? -3 : 6), a, {size: 17, anchor: 'middle', weight: 700, fill: lit ? API.COL.ink : '#9AA6B2'});
          if (b) T(g, x, y + 18, b, {size: 16, anchor: 'middle', fill: lit ? API.COL.ink : '#9AA6B2'});
        });
        O('msg').textContent = cur < 0 ? '왼쪽에서 현상을 골라 태양 에너지가 어떤 경로로 전환되는지 확인하자.' : PATH[cur][2];
        O('ps').querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', +b.dataset.p === cur));
      }
      PATH.forEach((p, i) => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.p = i; b.textContent = p[0]; b.addEventListener('click', () => { cur = i; draw(); }); O('ps').appendChild(b); });
      draw();
    }
  };
})();

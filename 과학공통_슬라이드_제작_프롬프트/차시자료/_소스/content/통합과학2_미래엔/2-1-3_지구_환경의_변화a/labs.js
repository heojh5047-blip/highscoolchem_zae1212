/* 2-1-3 지구 환경의 변화 (1) — 실험실 (덱 접두어 is2213) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const SUN = '#E0A100', EAR = '#D7263D', REF = '#8C99A6', ATM = '#8EC3EA';

  window.DECK_LABS = {
    /* 온실 효과(교과서 82쪽 그림 Ⅱ-10). 대기를 한 겹으로 본 단순 모형:
       지표 온도 Ts = 255 K × (2/(2−ε))^(1/4), ε = 대기가 흡수하는 지구 복사의 비율.
       ε ≈ 0.77일 때 약 15 ℃가 되어 현재 지구 평균 기온과 비슷하다. */
    is2213gh(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), I = k => $(`[data-i="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const g = API.mk('g', {}, svg);
      function say(e, c){
        O('msg').textContent = e < .02 ? `대기가 지구 복사를 흡수하지 못한다 → 지구 복사 에너지가 그대로 우주로 빠져나가 평균 기온이 약 −${-c} ℃로 매우 춥다.`
          : e < .7 ? '온실 기체가 지구 복사 에너지의 일부를 흡수했다가 지표로 다시 방출한다 → 지표가 받는 에너지가 늘어 기온이 올라간다.'
          : e < .86 ? `현재 지구와 비슷하다. 온실 효과 덕분에 평균 기온이 약 ${c} ℃로 생물이 살기 알맞게 유지된다.`
          : '온실 기체가 더 늘어 온실 효과가 강화되었다 → 지표로 되돌아오는 에너지가 늘어 기온이 더 올라간다(지구 온난화).';
      }
      function draw(){
        const e = +I('e').value / 100, Ts = 255 * Math.pow(2 / (2 - e), .25), c = Math.round(Ts - 273);
        O('e').textContent = `${Math.round(e * 100)} %`;
        say(e, c);
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, fill: '#0F2340'}, g);
        T(g, 20, 34, '우주', {size: 20, weight: 700, fill: '#FFFFFF'});
        API.mk('rect', {x: 0, y: 140, width: 560, height: 120, fill: ATM, 'fill-opacity': e < .02 ? 0 : .12 + .55 * e}, g);
        if (e >= .02) T(g, 20, 250, '대기 (온실 기체)', {size: 18, weight: 700, fill: e > .5 ? '#0F2340' : '#FFFFFF'});
        API.mk('rect', {x: 0, y: 330, width: 560, height: 110, fill: '#6E8B3D'}, g);
        T(g, 20, 424, '지표', {size: 20, weight: 700, fill: '#FFFFFF'});
        const sw = 10;
        API.arrow(g, 150, 40, 200, 330, SUN, sw);
        T(g, 20, 70, '태양 복사', {size: 17, fill: SUN, weight: 700});
        T(g, 20, 90, '(대부분 통과)', {size: 16, fill: SUN});
        const up = 2 / (2 - e), esc = (1 - e) * up, back = e / (2 - e);
        const W = v => Math.max(2, 9 * v);
        API.arrow(g, 260, 330, 260, e < .02 ? 30 : 205, EAR, W(up));
        if (esc > .03 && e >= .02) API.arrow(g, 260, 140, 260, 30, EAR, W(esc));
        if (e >= .02) {
          API.arrow(g, 400, 200, 400, 30, EAR, W(back));
          API.arrow(g, 470, 210, 470, 330, EAR, W(back));
          T(g, 410, 70, '대기 복사', {size: 17, fill: '#FFB3BD', weight: 700});
          T(g, 480, 300, '지표로', {size: 17, fill: '#FFFFFF', weight: 700});
        }
        T(g, 272, 312, '지구 복사', {size: 17, fill: '#FFFFFF', weight: 700});
        API.mk('rect', {x: 340, y: 345, width: 200, height: 70, rx: 10, fill: '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 2}, g);
        T(g, 440, 372, '지표 평균 기온', {size: 17, anchor: 'middle', fill: '#1B2430'});
        T(g, 440, 404, `약 ${c < 0 ? '−' + (-c) : c} ℃`, {size: 26, anchor: 'middle', weight: 700, fill: c >= 20 ? EAR : c >= 0 ? '#C26A00' : '#1F6FD1'});
        T(g, 20, 392, '화살표 굵기 = 에너지양', {size: 16, fill: '#FFFFFF'});
      }
      I('e').addEventListener('input', draw);
      root.querySelectorAll('[data-e]').forEach(b => b.addEventListener('click', () => { I('e').value = b.dataset.e; draw(); }));
      draw();
    },

    /* 해 보기(교과서 83쪽). 1950–2023년 지구 평균 기온 편차(1991–2020년 평균 기준)와 대기 중 CO₂ 농도.
       교과서 그래프(출처: 기상청)를 눈으로 읽어 맞춘 근삿값이며, 양 끝값은 지도서 답(−0.63 ℃, 0.54 ℃)에 맞췄다. */
    is2213co2(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), I = k => $(`[data-i="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const G = [-.17,-.07,.01,.08,-.13,-.14,-.19,.05,.06,.03,-.03,.06,.03,.05,-.2,-.11,-.06,-.02,-.08,.05,.03,-.08,.01,.16,-.07,-.01,-.1,.18,.07,.16,.26,.32,.14,.31,.16,.12,.18,.32,.39,.27,.45,.4,.22,.23,.32,.45,.33,.46,.61,.38,.39,.54,.63,.62,.54,.68,.64,.66,.54,.65,.72,.61,.65,.68,.75,.9,1.01,.92,.85,.98,1.02,.85,.89,1.17];
      const TA = G.map(v => +(v * .873 - .482).toFixed(2));
      const CP = [[1950, 311], [1960, 317], [1970, 326], [1980, 339], [1990, 354], [2000, 369], [2010, 390], [2020, 414], [2023, 420]];
      const co2 = y => { for (let i = 1; i < CP.length; i++) if (y <= CP[i][0]) { const [a, b] = CP[i - 1], [c, d] = CP[i]; return b + (d - b) * (y - a) / (c - a); } return 420; };
      const X = y => 70 + (y - 1950) * 5.9, YT = v => 210 - v * 150, YC = v => 360 - (v - 295) * 2.4;
      const g = API.mk('g', {}, svg);
      function say(yr, t, cc){
        O('msg').textContent = yr === 1950 ? '1950년: 기온 편차 약 −0.63 ℃, 이산화 탄소 농도 약 311 ppm이다. 슬라이더를 옮겨 보자.'
          : yr < 1980 ? '기온은 해마다 오르내리지만 큰 변화가 없고, 이산화 탄소 농도는 꾸준히 증가한다.'
          : yr < 2023 ? '이산화 탄소 농도가 빠르게 증가하는 동안 기온 편차도 오르내리며 함께 높아진다.'
          : `2023년: 기온 편차 약 ${t.toFixed(2)} ℃, 이산화 탄소 농도 약 ${Math.round(cc)} ppm → 1950년보다 기온이 약 1.17 ℃ 높다.`;
      }
      function draw(){
        const yr = +I('y').value, t = TA[yr - 1950], cc = co2(yr);
        O('y').textContent = `${yr}년`;
        say(yr, t, cc);
        g.innerHTML = '';
        API.mk('line', {x1: 70, y1: 50, x2: 70, y2: 360, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        API.mk('line', {x1: 500, y1: 50, x2: 500, y2: 360, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        API.mk('line', {x1: 70, y1: 360, x2: 500, y2: 360, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        API.mk('line', {x1: 70, y1: YT(0), x2: 500, y2: YT(0), stroke: '#C9D1DB', 'stroke-width': 1.5, 'stroke-dasharray': '5 4'}, g);
        [-.8, -.4, 0, .4].forEach(v => T(g, 62, YT(v) + 6, v.toFixed(1), {size: 16, anchor: 'end', fill: '#D9480F'}));
        [320, 360, 400, 440].forEach(v => T(g, 508, YC(v) + 6, v, {size: 16, fill: '#1F6FD1'}));
        [1950, 1970, 1990, 2010].forEach(y => T(g, X(y), 382, y, {size: 16, anchor: 'middle'}));
        T(g, 285, 404, '연도(년)', {size: 16, anchor: 'middle'});
        T(g, 14, 36, '기온 편차(℃)', {size: 17, fill: '#D9480F', weight: 700});
        T(g, 546, 36, '이산화 탄소 농도(ppm)', {size: 17, fill: '#1F6FD1', weight: 700, anchor: 'end'});
        const pc = [], pt = [];
        for (let y = 1950; y <= yr; y++) { pt.push(`${X(y)},${YT(TA[y - 1950]).toFixed(1)}`); pc.push(`${X(y)},${YC(co2(y)).toFixed(1)}`); }
        if (pt.length > 1) { API.mk('polyline', {points: pc.join(' '), fill: 'none', stroke: '#1F6FD1', 'stroke-width': 3.5}, g); API.mk('polyline', {points: pt.join(' '), fill: 'none', stroke: '#D9480F', 'stroke-width': 2.5}, g); }
        API.mk('circle', {cx: X(yr), cy: YT(t), r: 6, fill: '#D9480F'}, g);
        API.mk('circle', {cx: X(yr), cy: YC(cc), r: 6, fill: '#1F6FD1'}, g);
        API.mk('line', {x1: X(yr), y1: 50, x2: X(yr), y2: 360, stroke: '#8C99A6', 'stroke-width': 1.5, 'stroke-dasharray': '5 4'}, g);
        T(g, 20, 430, `기온 편차 ${t > 0 ? '+' : ''}${t.toFixed(2)} ℃`, {size: 19, weight: 700, fill: '#D9480F'});
        T(g, 300, 430, `이산화 탄소 약 ${Math.round(cc)} ppm`, {size: 19, weight: 700, fill: '#1F6FD1'});
      }
      I('y').addEventListener('input', draw);
      draw();
    },

    /* 지구 열수지(교과서 84쪽 탐구, 통2-탐06). 0단계는 교과서 그림의 값이고,
       1–3단계는 지표·대기·우주의 유입량 = 유출량이 맞도록 만든 가상의 예시 값이다. */
    is2213bud(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), I = k => $(`[data-i="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const ST = [{esc: 12, A: 132, up: 58, dn: 94}, {esc: 9, A: 140, up: 61, dn: 99}, {esc: 6, A: 148, up: 64, dn: 104}, {esc: 3, A: 156, up: 67, dn: 109}];
      const NM = ['현재(교과서 그림)', '조금 증가', '많이 증가', '매우 많이 증가'];
      const g = API.mk('g', {}, svg);
      function say(k){
        const s = ST[k];
        O('msg').textContent = k === 0 ? '평형 상태: 지표, 대기, 우주 각각 들어오는 에너지양과 나가는 에너지양이 같다.'
          : `대기가 흡수하는 에너지 ${s.A}(132보다 증가) → 대기가 지표로 방출하는 에너지 ${s.dn}(94보다 증가) → 지표가 흡수하는 에너지 ${50 + s.dn}(144보다 증가) → 지표 온도 상승`;
      }
      function draw(){
        const k = +I('k').value, s = ST[k], b = ST[0];
        O('k').textContent = NM[k];
        say(k);
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 70, fill: '#0F2340'}, g);
        T(g, 14, 28, '우주', {size: 18, weight: 700, fill: '#FFFFFF'});
        API.mk('rect', {x: 0, y: 160, width: 560, height: 120, fill: ATM, 'fill-opacity': .3 + .12 * k}, g);
        T(g, 14, 186, '대기', {size: 18, weight: 700});
        API.mk('rect', {x: 0, y: 370, width: 560, height: 70, fill: '#C9B48A'}, g);
        T(g, 14, 430, '지표', {size: 18, weight: 700});
        const W = v => 1.5 + v / 14;
        const lab = (x, y, v, v0, col, anc) => { T(g, x, y, v, {size: 19, weight: 700, fill: col, anchor: anc || 'middle'}); if (v !== v0) T(g, x, y + 20, v > v0 ? '▲' : '▼', {size: 16, weight: 700, fill: v > v0 ? EAR : '#1F6FD1', anchor: anc || 'middle'}); };
        API.arrow(g, 70, 20, 70, 220, SUN, W(100)); lab(98, 54, 100, 100, '#FFD34D', 'start');
        API.arrow(g, 70, 220, 70, 370, SUN, W(50)); lab(98, 330, 50, 50, '#8A5A00', 'start');
        T(g, 98, 252, '흡수 20', {size: 17, fill: '#8A5A00', weight: 700});
        API.arrow(g, 150, 200, 150, 20, REF, W(30)); lab(170, 120, 30, 30, '#5B6B7F', 'start'); T(g, 170, 100, '반사', {size: 16, fill: '#5B6B7F'});
        API.arrow(g, 250, 370, 250, 30, EAR, W(s.esc)); lab(268, 120, s.esc, b.esc, EAR, 'start');
        API.arrow(g, 330, 370, 330, 230, EAR, W(s.A)); lab(348, 330, s.A, b.A, EAR, 'start'); T(g, 348, 306, '지표 방출', {size: 16, fill: EAR});
        API.arrow(g, 440, 230, 440, 370, '#C2416B', W(s.dn)); lab(458, 330, s.dn, b.dn, '#C2416B', 'start'); T(g, 458, 306, '대기 복사', {size: 16, fill: '#C2416B'});
        API.arrow(g, 480, 180, 480, 30, '#C2416B', W(s.up)); lab(500, 120, s.up, b.up, '#C2416B', 'start');
        T(g, 546, 430, '단위: 태양 복사 = 100', {size: 16, fill: '#3B2F1A', anchor: 'end'});
        const tb = O('tb'), rows = [['지표', 50 + s.dn, s.esc + s.A], ['대기', 20 + s.A, s.dn + s.up], ['우주', 100, 30 + s.esc + s.up]];
        tb.innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('');
      }
      I('k').addEventListener('input', draw);
      draw();
    },

    /* 엘니뇨(교과서 86쪽 그림 Ⅱ-13). 적도 태평양 동서 단면의 모식도이다.
       무역풍 세기에 따라 따뜻한 해수층의 두께, 용승, 상승 기류의 위치가 바뀐다(수치는 정성적 표현). */
    is2213eln(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), I = k => $(`[data-i="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const g = API.mk('g', {}, svg);
      const SEA = 230, BOT = 400, XL = 60, XR = 500;
      function say(w){
        O('msg').textContent = w >= 80 ? '평상시: 강한 무역풍이 따뜻한 해수를 서쪽으로 밀어 서태평양에 두껍게 쌓인다. 서태평양은 상승 기류로 비가 잦고, 동태평양은 용승으로 수온이 낮고 맑다.'
          : w >= 50 ? '무역풍이 약해지기 시작한다 → 서쪽으로 가는 해수의 흐름이 약해지고, 동태평양의 용승도 약해진다.'
          : '엘니뇨: 서태평양의 따뜻한 해수층은 얇아지고, 동태평양은 용승이 약해져 수온이 평상시보다 높아진다. 서태평양은 하강 기류(가뭄·산불), 동태평양은 상승 기류(홍수)가 나타난다.';
      }
      function draw(){
        const w = +I('w').value, f = w / 100;
        O('w').textContent = w >= 80 ? `${w} % (평상시)` : w >= 50 ? `${w} % (약해짐)` : `${w} % (엘니뇨)`;
        say(w);
        root.querySelectorAll('[data-w]').forEach(b => b.classList.toggle('on', +b.dataset.w === w));
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: SEA, fill: '#EAF3FB'}, g);
        const dW = 40 + 110 * f, dE = 68 - 50 * f;
        API.mk('rect', {x: XL, y: SEA, width: XR - XL, height: BOT - SEA, fill: '#2B5C8A'}, g);
        API.mk('path', {d: `M${XL} ${SEA} L${XR} ${SEA} L${XR} ${SEA + dE} Q${(XL + XR) / 2} ${SEA + (dW + dE) / 2 + 6} ${XL} ${SEA + dW} Z`, fill: '#F08C5A'}, g);
        T(g, XL + 14, SEA + Math.min(dW, 60) - 8, '따뜻한 해수', {size: 17, weight: 700, fill: '#5A1E00'});
        T(g, (XL + XR) / 2, BOT - 16, '찬 해수', {size: 17, weight: 700, fill: '#FFFFFF', anchor: 'middle'});
        API.mk('rect', {x: 0, y: SEA - 10, width: XL, height: BOT - SEA + 40, fill: '#9C7B4F'}, g);
        API.mk('rect', {x: XR, y: SEA - 30, width: 560 - XR, height: BOT - SEA + 60, fill: '#9C7B4F'}, g);
        T(g, 30, SEA + 60, '서', {size: 20, weight: 700, fill: '#FFFFFF', anchor: 'middle'});
        T(g, 530, SEA + 60, '동', {size: 20, weight: 700, fill: '#FFFFFF', anchor: 'middle'});
        T(g, 6, 424, '동남아시아·오스트레일리아', {size: 16, fill: API.COL.ink});
        T(g, 556, 424, '남아메리카', {size: 16, fill: API.COL.ink, anchor: 'end'});
        if (f > .05) API.arrow(g, 440, 120, 440 - 220 * f, 120, '#1F6FD1', 2 + 7 * f);
        T(g, 450, 126, w >= 80 ? '무역풍' : '무역풍 약화', {size: 18, weight: 700, fill: '#1F6FD1'});
        API.arrow(g, 420, SEA + 14, 420 - 200 * f, SEA + 14, '#FFFFFF', 1.5 + 4 * f);
        if (f > .2) API.arrow(g, 470, BOT - 30, 470, SEA + dE + 18, '#9CD3FF', 1.5 + 6 * (f - .2));
        if (f > .2) T(g, 452, BOT - 50, '용승', {size: 17, weight: 700, fill: '#9CD3FF', anchor: 'end'});
        const xr = 130 + (1 - f) * 260, xs = f >= .5 ? 440 : 120;
        API.arrow(g, xr, 190, xr, 50, '#D7263D', 4);
        const cl = API.mk('g', {}, g);
        [[-24, 0, 26], [0, -12, 30], [26, 0, 24]].forEach(([dx, dy, r]) => API.mk('circle', {cx: xr + dx, cy: 46 + dy, r, fill: '#8C99A6'}, cl));
        for (let i = 0; i < 4; i++) API.mk('line', {x1: xr - 30 + i * 20, y1: 80, x2: xr - 36 + i * 20, y2: 100, stroke: '#1F6FD1', 'stroke-width': 3}, cl);
        T(g, xr + 14, 180, '상승 기류', {size: 17, weight: 700, fill: '#D7263D'});
        API.arrow(g, xs, 50, xs, 190, '#5B6B7F', 4);
        T(g, xs + 12, 70, '하강 기류', {size: 17, weight: 700, fill: '#5B6B7F'});
        API.mk('circle', {cx: xs, cy: 30, r: 13, fill: '#F2CC4E'}, g);
        const sst = Math.round(20 + 8 * (1 - f));
        T(g, 496, SEA - 14, `동태평양 수온 ${sst > 24 ? '높음' : '낮음'}`, {size: 17, weight: 700, fill: sst > 24 ? EAR : '#1F6FD1', anchor: 'end'});
      }
      I('w').addEventListener('input', draw);
      root.querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => { I('w').value = b.dataset.w; draw(); }));
      draw();
    }
  };
})();

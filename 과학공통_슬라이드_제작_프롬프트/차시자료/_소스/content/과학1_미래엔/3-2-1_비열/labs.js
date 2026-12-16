/* 3-2-1 비열 — 실험실 (덱 접두어 ms1321) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 과1-탐05(96–97쪽) 가상 실험. 상대 비열(물 1, 콩기름 0.47, 에탄올 0.57)은 그림 Ⅲ-8 값.
       가열 세기는 물이 5분에 30 ℃ 오르도록, 식힐 때는 주변 20 ℃로 열이 빠져나가는 단순 모형으로 정했다. */
    ms1321heat(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const B = [['식용유', 0.47, '#E0A100', '는'], ['에탄올', 0.57, '#9E7BC7', '은']];
      let b = 0, mode = 'idle', t = 0, hist = [], Tw = 20, Tb = 20, timer = null;
      const RATE = 0.1, g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      const X = s => 70 + s * 0.75, Y = v => 400 - (v - 10) * 2.6;
      function beaker(x, temp, name, col){
        API.mk('path', {d: `M${x} 30 L${x} 140 Q${x} 150 ${x + 10} 150 L${x + 130} 150 Q${x + 140} 150 ${x + 140} 140 L${x + 140} 30`, fill: 'none', stroke: '#5B6B7F', 'stroke-width': 4}, g);
        API.mk('rect', {x: x + 4, y: 70, width: 132, height: 76, fill: col, opacity: 0.35}, g);
        T(g, x + 70, 112, `${temp.toFixed(1)} ℃`, {size: 22, anchor: 'middle', weight: 700});
        T(g, x + 70, 174, `${name} 200 g`, {size: 17, anchor: 'middle'});
      }
      function draw(){
        g.innerHTML = '';
        beaker(60, Tw, '물', '#1F6FD1'); beaker(330, Tb, B[b][0], B[b][2]);
        if (mode === 'heat') { [130, 400].forEach(cx => API.mk('path', {d: `M${cx - 16} 170 Q${cx} 140 ${cx + 16} 170 Z`, fill: '#F2A93B'}, g)); }
        API.mk('path', {d: 'M70 400 L520 400 M70 400 L70 196', stroke: '#3B4A5E', 'stroke-width': 2}, g);
        [20, 50, 80].forEach(v => T(g, 62, Y(v) + 6, `${v}`, {size: 16, anchor: 'end', fill: '#5B6B7F'}));
        T(g, 76, 210, '온도(℃)', {size: 16, fill: '#5B6B7F'});
        T(g, 520, 428, '시간(초) 0–600', {size: 16, anchor: 'end', fill: '#5B6B7F'});
        if (hist.length > 1) {
          const pw = hist.map((h, i) => `${i ? 'L' : 'M'}${X(h[0]).toFixed(1)} ${Y(h[1]).toFixed(1)}`).join(' ');
          const pb = hist.map((h, i) => `${i ? 'L' : 'M'}${X(h[0]).toFixed(1)} ${Y(h[2]).toFixed(1)}`).join(' ');
          API.mk('path', {d: pw, stroke: '#1F6FD1', 'stroke-width': 4, fill: 'none'}, g);
          API.mk('path', {d: pb, stroke: B[b][2], 'stroke-width': 4, fill: 'none'}, g);
        }
        O('b0').classList.toggle('on', b === 0); O('b1').classList.toggle('on', b === 1);
      }
      const stop = () => { clearInterval(timer); timer = null; };
      function run(kind){
        if (timer) return say('실험이 진행 중이다.');
        if (kind === 'heat') { t = 0; Tw = 20; Tb = 20; hist = [[0, 20, 20]]; mode = 'heat'; say('같은 가열 장치로 두 액체를 가열하는 중…'); }
        else { if (!(hist.length && t >= 300)) return say('먼저 5분 가열을 하자.'); if (t >= 600) return say('이미 식히기를 했다. 처음으로를 눌러 다시 하자.'); mode = 'cool'; say('가열 장치를 끄고 식히는 중…'); }
        const end = kind === 'heat' ? 300 : 600, w0 = Tw, b0 = Tb;
        timer = setInterval(() => {
          t += 10;
          if (kind === 'heat') { Tw = 20 + RATE * t; Tb = 20 + RATE * t / B[b][1]; }
          else { const k = 0.004, s = t - 300; Tw = 20 + (w0 - 20) * Math.exp(-k * s); Tb = 20 + (b0 - 20) * Math.exp(-k * s / B[b][1]); }
          hist.push([t, Tw, Tb]); draw();
          if (t >= end) {
            stop(); mode = 'idle'; draw();
            if (kind === 'heat') say(`5분 동안 물은 ${(Tw - 20).toFixed(1)} ℃, ${B[b][0]}${B[b][3]} ${(Tb - 20).toFixed(1)} ℃ 올랐다. 같은 열을 받아도 비열이 작은 ${B[b][0]}의 온도 변화가 더 크다.`);
            else say(`5분 동안 식히니 물은 ${(w0 - Tw).toFixed(1)} ℃, ${B[b][0]}${B[b][3]} ${(b0 - Tb).toFixed(1)} ℃ 내려갔다. 식을 때도 비열이 작은 쪽의 온도 변화가 크다.`);
          }
        }, 50);
      }
      O('b0').addEventListener('click', () => { if (timer) return say('실험이 진행 중이다.'); b = 0; t = 0; hist = []; Tw = Tb = 20; mode = 'idle'; draw(); say('물과 식용유(상대 비열 0.47)를 비교한다. 5분 가열을 누르자.'); });
      O('b1').addEventListener('click', () => { if (timer) return say('실험이 진행 중이다.'); b = 1; t = 0; hist = []; Tw = Tb = 20; mode = 'idle'; draw(); say('물과 에탄올(상대 비열 0.57)을 비교한다. 5분 가열을 누르자.'); });
      O('heat').addEventListener('click', () => run('heat'));
      O('cool').addEventListener('click', () => run('cool'));
      O('reset').addEventListener('click', () => { stop(); b = 0; t = 0; hist = []; Tw = Tb = 20; mode = 'idle'; draw(); say('비교할 액체를 고르고 5분 가열을 누르자.'); });
      draw(); say('비교할 액체를 고르고 5분 가열을 누르자.');
    },

    /* 비열 활용 분류 — 교과서·지도서 예(뚝배기, 찜질 팩, 프라이팬)에 수업용 예를 더했다. */
    ms1321use(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const K = ['비열이 큼', '비열이 작음'], KC = ['#1F6FD1', '#C26A00'];
      const C = [['뚝배기에 담은 찌개', 0, '오래 따뜻함'], ['프라이팬', 1, '빨리 뜨거워짐'], ['물을 넣은 찜질 팩', 0, '천천히 식음'], ['자동차 엔진 냉각수(물)', 0, '열을 많이 받아도 덜 뜨거워짐'],
                 ['한낮 해변의 뜨거운 모래', 1, '햇볕에 빨리 데워짐'], ['얇은 금속 냄비로 라면 끓이기', 1, '빨리 끓음'], ['바닷가 마을은 기온 변화가 작음', 0, '바닷물 온도가 잘 안 변함'], ['사막은 낮과 밤의 기온 차가 큼', 1, '모래가 빨리 데워지고 식음']];
      const done = new Set(); let sel = -1, wrong = 0;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        C.forEach((c, i) => {
          const x = 8 + (i % 2) * 276, y = 8 + Math.floor(i / 2) * 100, ok = done.has(i);
          const gg = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y, width: 268, height: 92, rx: 10, fill: ok ? '#F4F8FC' : i === sel ? '#FFF4C2' : '#FFFFFF', stroke: ok ? KC[c[1]] : i === sel ? '#C99A06' : '#9AA6B2', 'stroke-width': ok || i === sel ? 3 : 2}, gg);
          T(gg, x + 12, y + 32, c[0], {size: 17, weight: 700});
          T(gg, x + 12, y + 58, c[2], {size: 16, fill: '#5B6B7F'});
          if (ok) T(gg, x + 256, y + 82, K[c[1]], {size: 17, anchor: 'end', weight: 700, fill: KC[c[1]]});
          gg.addEventListener('click', () => { if (done.has(i)) return; sel = i; say(`「${c[0]}」 — 비열이 클까, 작을까?`); draw(); });
        });
        T(g, 10, 428, `맞힌 카드 ${done.size}/8`, {size: 19, weight: 700, fill: '#2E9E6A'});
        T(g, 220, 428, `틀린 횟수 ${wrong}`, {size: 19, weight: 700, fill: '#5B6B7F'});
      }
      K.forEach((_, k) => O('k' + k).addEventListener('click', () => {
        if (sel < 0) return say('먼저 그림에서 카드를 하나 고르자.');
        const c = C[sel];
        if (c[1] === k) { done.add(sel); say(`정답! ${c[0]} → ${K[k]}${done.size === 8 ? ' — 모두 분류했다!' : ''}`); sel = -1; }
        else { wrong++; say(`아니다. 힌트: ${c[1] === 0 ? '온도가 잘 변하지 않는 성질을 이용했나?' : '온도가 빨리 변하는 성질을 이용했나?'}`); }
        draw();
      }));
      O('reset').addEventListener('click', () => { done.clear(); sel = -1; wrong = 0; say('카드를 고른 뒤 비열이 큰지 작은지 누르자.'); draw(); });
      say('카드를 고른 뒤 비열이 큰지 작은지 누르자.'); draw();
    }
  };
})();

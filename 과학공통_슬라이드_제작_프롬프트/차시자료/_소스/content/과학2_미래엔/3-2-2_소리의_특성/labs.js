/* 3-2-2 소리의 특성 — 실험실 (덱 접두어 ms2322) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const TAU = Math.PI * 2;
  /* 파형: 한 주기 u∈[0,1) → -1..1 */
  const SHAPE = {
    sine: u => Math.sin(TAU * u),
    flute: u => (Math.sin(TAU * u) + 0.18 * Math.sin(2 * TAU * u)) / 1.1,
    violin: u => { let s = 0; for (let k = 1; k < 8; k++) s += (k % 2 ? 1 : -1) * Math.sin(k * TAU * u) / k; return s * 0.62; },
    square: u => { let s = 0; for (let k = 1; k < 10; k += 2) s += Math.sin(k * TAU * u) / k; return s * 1.1; }
  };
  const wavePath = (fn, x0, w, yc, A, cyc, decay) => { let d = ''; for (let i = 0; i <= w; i += 2) { const u = i / w, env = decay ? Math.exp(-decay * u) : 1; d += `${i ? 'L' : 'M'}${x0 + i} ${(yc - A * env * fn(u * cyc)).toFixed(1)}`; } return d; };
  const screen = (API, g, T, x, y, w, h, title, d, col) => {
    API.mk('rect', {x, y, width: w, height: h, rx: 10, fill: '#0F1B2A'}, g);
    for (let k = 1; k < 4; k++) API.mk('line', {x1: x, y1: y + h * k / 4, x2: x + w, y2: y + h * k / 4, stroke: '#24364D', 'stroke-width': 1}, g);
    for (let k = 1; k < 8; k++) API.mk('line', {x1: x + w * k / 8, y1: y, x2: x + w * k / 8, y2: y + h, stroke: '#24364D', 'stroke-width': 1}, g);
    API.mk('line', {x1: x, y1: y + h / 2, x2: x + w, y2: y + h / 2, stroke: '#4A6380', 'stroke-width': 1.5}, g);
    if (d) API.mk('path', {d, fill: 'none', stroke: col || '#4DF0A0', 'stroke-width': 3}, g);
    T(g, x + 10, y + 22, title, {size: 16, weight: 700, fill: '#E6EEF6'}); T(g, x + w - 8, y + h - 8, '시간 →', {size: 16, anchor: 'end', fill: '#9AA6B2'});
  };
  const playTone = (f, A, type) => { try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const ac = playTone.ac || (playTone.ac = new AC());
      const o = ac.createOscillator(), gn = ac.createGain();
      if (type === 'sine') o.type = 'sine'; else { const n = 10, re = new Float32Array(n), im = new Float32Array(n);
        for (let k = 1; k < n; k++) im[k] = type === 'flute' ? (k === 1 ? 1 : k === 2 ? 0.18 : 0) : (k % 2 ? 1 : -1) / k; o.setPeriodicWave(ac.createPeriodicWave(re, im)); }
      o.frequency.value = f; const t0 = ac.currentTime; gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(0.25 * A, t0 + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2);
      o.connect(gn).connect(ac.destination); o.start(t0); o.stop(t0 + 1.25); } catch (e) {} };

  window.DECK_LABS = {
    /* 122–123쪽 탐구 */
    ms2322scope(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const INS = [['칼림바', 'sine', 2.2], ['플루트', 'flute', 0], ['바이올린', 'violin', 0]];
      let ins = 0, hard = false, short = false, cur = null, prev = null;
      const say = s => { O('msg').textContent = s; };
      const desc = () => `${INS[ins][0]} · ${hard ? '세게' : '약하게'} · ${short ? '높은 음' : '낮은 음'}`;
      const mk = () => ({label: desc(), fn: SHAPE[INS[ins][1]], A: hard ? 62 : 26, cyc: short ? 10 : 5, decay: INS[ins][2]});
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F7F9FC'}, g);
        screen(API, g, T, 20, 20, 520, 190, cur ? `지금: ${cur.label}` : '지금: (소리를 내 보자)', cur && wavePath(cur.fn, 20, 520, 115, cur.A, cur.cyc, cur.decay));
        screen(API, g, T, 20, 230, 520, 190, prev ? `비교: ${prev.label}` : '비교: (‘화면 비교’로 저장)', prev && wavePath(prev.fn, 20, 520, 325, prev.A, prev.cyc, prev.decay), '#FFB74D');
      }
      const grp = (ks, k) => ks.forEach(j => O(j).classList.toggle('on', j === k));
      [0, 1, 2].forEach(k => O('i' + k).addEventListener('click', () => { ins = k; grp(['i0', 'i1', 'i2'], 'i' + k); say(`${INS[k][0]}을(를) 골랐다.`.replace('칼림바을(를)', '칼림바를').replace('플루트을(를)', '플루트를').replace('바이올린을(를)', '바이올린을')); }));
      O('soft').addEventListener('click', () => { hard = false; grp(['soft', 'hard'], 'soft'); say('약하게 소리 내도록 정했다.'); });
      O('hard').addEventListener('click', () => { hard = true; grp(['soft', 'hard'], 'hard'); say('세게 소리 내도록 정했다.'); });
      O('long').addEventListener('click', () => { short = false; grp(['long', 'short'], 'long'); say('긴 막대(낮은 음)를 골랐다.'); });
      O('short').addEventListener('click', () => { short = true; grp(['long', 'short'], 'short'); say('짧은 막대(높은 음)를 골랐다.'); });
      O('play').addEventListener('click', () => { cur = mk(); draw(); playTone(short ? 660 : 330, hard ? 1 : 0.35, INS[ins][1]);
        if (!prev) { say('소리 분석 화면에 파동이 나타났다. ‘화면 비교’를 눌러 저장하고 조건을 바꾸어 보자.'); return; }
        const dA = cur.A !== prev.A, dF = cur.cyc !== prev.cyc, dW = cur.fn !== prev.fn, diff = [];
        if (dA) diff.push(`진폭이 더 ${cur.A > prev.A ? '크다' : '작다'}(소리의 세기)`); if (dF) diff.push(`진동수가 더 ${cur.cyc > prev.cyc ? '크다' : '작다'}(소리의 높낮이)`); if (dW) diff.push('파형이 다르다(음색)');
        say(diff.length ? `비교 화면과 견주면 ${diff.join(', ')}.` : '비교 화면과 같은 조건이라 파동의 모습이 같다.'); });
      O('keep').addEventListener('click', () => { if (!cur) { say('먼저 소리를 내 보자.'); return; } prev = cur; draw(); say('지금 화면을 아래쪽 비교 화면에 저장했다. 한 가지 조건만 바꾸어 다시 소리 내 보자.'); });
      draw(); say('칼림바, 약하게, 긴 막대로 정해져 있다. ‘소리 내기’를 눌러 보자.');
    },

    /* 124–125쪽: 소리의 3요소 비교 */
    ms2322quiz(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const NAME = ['세기(진폭)', '높낮이(진동수)', '음색(파형)'];
      const Q = [ /* [가, 나, 정답] : [shape, A, cyc] */
        [['sine', 60, 4], ['sine', 25, 4], 0], [['sine', 45, 3], ['sine', 45, 7], 1], [['flute', 45, 4], ['violin', 50, 4], 2],
        [['square', 30, 5], ['square', 30, 2], 1], [['violin', 25, 4], ['violin', 60, 4], 0], [['sine', 45, 5], ['square', 40, 5], 2]];
      let q = 0, score = 0, done = false, tried = false;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F7F9FC'}, g);
        const [a, b] = Q[q];
        screen(API, g, T, 20, 40, 520, 170, '(가)', wavePath(SHAPE[a[0]], 20, 520, 125, a[1], a[2]));
        screen(API, g, T, 20, 230, 520, 170, '(나)', wavePath(SHAPE[b[0]], 20, 520, 315, b[1], b[2]), '#FFB74D');
        T(g, 20, 28, `문제 ${q + 1} / ${Q.length}`, {size: 17, weight: 700}); T(g, 540, 28, `맞힌 문제 ${score}`, {size: 17, anchor: 'end', weight: 700});
        T(g, 280, 428, '같은 시간 동안 나타낸 두 소리', {size: 16, anchor: 'middle', fill: '#5B6B8E'});
      }
      [0, 1, 2].forEach(k => O('a' + k).addEventListener('click', () => { if (done) { say('이미 맞혔다. ‘다음 문제’를 눌러 보자.'); return; }
        const ans = Q[q][2];
        if (k === ans) { done = true; if (!tried) score++; draw();
          say(`정답! 두 소리는 ${NAME[ans]}이(가) 다르다. ${ans === 0 ? '진폭이 큰 쪽이 더 큰 소리이다.' : ans === 1 ? '진동수가 큰 쪽이 더 높은 소리이다.' : '파형이 다르면 음색이 다르다.'}`.replace('세기(진폭)이(가)', '세기(진폭)가').replace('높낮이(진동수)이(가)', '높낮이(진동수)가').replace('음색(파형)이(가)', '음색(파형)이')); }
        else { tried = true; say(`다시 보자. ${k === 0 ? '두 파동의 높이(진폭)를 비교해 보자.' : k === 1 ? '같은 시간 동안 반복 횟수(진동수)를 세어 보자.' : '두 파동의 모양(파형)을 비교해 보자.'}`); } }));
      O('next').addEventListener('click', () => { if (q === Q.length - 1) { say(`모든 문제를 풀었다. 처음에 바로 맞힌 문제 ${score}개.`); return; } q++; done = false; tried = false; draw(); say('두 소리에서 다른 요소를 골라 보자.'); });
      O('reset').addEventListener('click', () => { q = 0; score = 0; done = false; tried = false; draw(); say('두 소리에서 다른 요소를 골라 보자.'); });
      draw(); say('두 소리에서 다른 요소를 골라 보자.');
    }
  };
})();

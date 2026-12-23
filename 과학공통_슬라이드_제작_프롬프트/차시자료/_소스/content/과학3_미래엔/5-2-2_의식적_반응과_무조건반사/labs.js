/* 5-2-2 의식적 반응과 무조건반사 — 실험실 (덱 접두어 ms3522) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const bx = (API, T, g, x, y, w, h, s, f, st) => { API.mk('rect', {x, y, width: w, height: h, rx: 10, fill: f, stroke: st, 'stroke-width': 2}, g); T(g, x + w / 2, y + h / 2 + 6, s, {size: 16, anchor: 'middle', weight: 700}); };

  window.DECK_LABS = {

    /* 두 경로 경주 */
    ms3522path(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg), dots = API.mk('g', {}, svg);
      const say = s => { O('msg').textContent = s; };
      // 왼쪽: 의식적 반응, 오른쪽: 무조건반사 (경로 좌표)
      const PA = [[70, 110], [140, 230], [210, 110], [140, 230], [70, 318]];
      const PB = [[350, 110], [420, 230], [350, 318]];
      const cum = P => { const d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return d; };
      const at = (P, D, s) => { for (let i = 1; i < P.length; i++) if (s <= D[i]) { const t = (s - D[i - 1]) / (D[i] - D[i - 1]); return [P[i - 1][0] + t * (P[i][0] - P[i - 1][0]), P[i - 1][1] + t * (P[i][1] - P[i - 1][1])]; } return P[P.length - 1]; };
      const DA = cum(PA), DB = cum(PB);
      function base(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 140, 40, '의식적 반응', {size: 19, anchor: 'middle', weight: 700, fill: '#7E57C2'});
        T(g, 400, 40, '무조건반사', {size: 19, anchor: 'middle', weight: 700, fill: '#E07B39'});
        API.mk('line', {x1: 280, y1: 20, x2: 280, y2: 420, stroke: '#C9D3DE', 'stroke-width': 2, 'stroke-dasharray': '6 6'}, g);
        [[PA, '#7E57C2'], [PB, '#E07B39']].forEach(([P, c]) => API.mk('polyline', {points: P.map(p => p.join(',')).join(' '), fill: 'none', stroke: c, 'stroke-width': 4, opacity: 0.35}, g));
        bx(API, T, g, 20, 85, 100, 50, '감각기관', '#FFF1D6', '#C98E68'); bx(API, T, g, 170, 85, 80, 50, '대뇌', '#F3D1DF', '#B0457A');
        bx(API, T, g, 100, 205, 80, 50, '척수', '#F0C7D9', '#B0457A'); bx(API, T, g, 20, 325, 100, 50, '근육', '#FDE2E2', '#C62828');
        bx(API, T, g, 300, 85, 100, 50, '감각기관', '#FFF1D6', '#C98E68'); bx(API, T, g, 380, 205, 80, 50, '척수', '#F0C7D9', '#B0457A');
        bx(API, T, g, 300, 325, 100, 50, '근육', '#FDE2E2', '#C62828');
        T(g, 470, 110, '대뇌 거치지 않음', {size: 15, anchor: 'middle', fill: '#5B6B7F'});
      }
      let raf = null;
      function run(){
        if (raf) cancelAnimationFrame(raf);
        const v = 0.35, delay = 260; // 대뇌의 판단 시간(설명용)
        const t0 = performance.now(); let doneB = false, doneA = false;
        const step = now => {
          const t = now - t0; dots.innerHTML = '';
          let sA = Math.min(t * v, DA[2]); if (t * v > DA[2]) sA = Math.min(DA[2] + Math.max(0, t * v - DA[2] - delay * v), DA[4]);
          const sB = Math.min(t * v, DB[2]);
          const [ax, ay] = at(PA, DA, sA), [bx2, by] = at(PB, DB, sB);
          API.mk('circle', {cx: ax, cy: ay, r: 11, fill: '#7E57C2'}, dots); API.mk('circle', {cx: bx2, cy: by, r: 11, fill: '#E07B39'}, dots);
          if (sA >= DA[2] && sA < DA[2] + 1 && t * v < DA[2] + delay * v) T(dots, 210, 160, '판단 중…', {size: 16, anchor: 'middle', fill: '#B0457A', weight: 700});
          if (sB >= DB[2] && !doneB) { doneB = true; say('무조건반사 신호가 먼저 근육에 도착했다! 의식적 반응 신호는 아직 가는 중…'); }
          if (doneB) T(dots, 350, 405, '도착!', {size: 18, anchor: 'middle', weight: 700, fill: '#E07B39'});
          if (sA >= DA[4]) { doneA = true; T(dots, 70, 405, '도착', {size: 18, anchor: 'middle', weight: 700, fill: '#7E57C2'}); say('의식적 반응은 대뇌까지 갔다가 판단한 뒤 돌아오므로 경로가 길고 느리다. 무조건반사는 척수에서 바로 명령해 빠르다.'); }
          if (!doneA) raf = requestAnimationFrame(step); else raf = null;
        };
        raf = requestAnimationFrame(step);
      }
      O('go').addEventListener('click', () => { say('출발!'); run(); });
      base(); say('두 반응을 동시에 출발시켜 보자.');
    },

    /* 반응 시간 재기 */
    ms3522react(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let st = 'idle', t0 = 0, tm = null, rec = [];
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const col = st === 'go' ? '#2E9E6A' : st === 'wait' ? '#C62828' : '#9AA5B1';
        API.mk('rect', {x: 60, y: 30, width: 440, height: 170, rx: 18, fill: col}, g);
        T(g, 280, 128, st === 'go' ? '지금!' : st === 'wait' ? '기다려…' : '준비를 누르세요', {size: 30, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        T(g, 60, 240, '회', {size: 17, weight: 700}); T(g, 200, 240, '반응 시간(초)', {size: 17, weight: 700});
        for (let i = 0; i < 3; i++) { T(g, 60, 275 + i * 32, `${i + 1}회`, {size: 17}); T(g, 200, 275 + i * 32, rec[i] != null ? rec[i].toFixed(2) : '—', {size: 17}); }
        if (rec.length) { const m = rec.reduce((a, b) => a + b, 0) / rec.length; T(g, 60, 380, `평균 ${m.toFixed(2)}초`, {size: 19, weight: 700, fill: '#7E57C2'}); T(g, 300, 380, `무릎반사 예시 평균 0.15초`, {size: 16, fill: '#E07B39'}); }
      }
      O('ready').addEventListener('click', () => { if (rec.length >= 3) { say('3회를 모두 쟀다. 기록 지우기를 눌러 다시 해 보자.'); return; } st = 'wait'; draw(); say('초록색으로 바뀌면 바로 누르자.'); clearTimeout(tm); tm = setTimeout(() => { st = 'go'; t0 = performance.now(); draw(); }, 900 + Math.random() * 1600); });
      O('hit').addEventListener('click', () => {
        if (st === 'wait') { clearTimeout(tm); st = 'idle'; draw(); say('너무 빨랐다! 신호를 보기 전에 움직였다(부정 출발). 다시 준비를 누르자.'); return; }
        if (st !== 'go') { say('먼저 준비를 누르자.'); return; }
        const dt = (performance.now() - t0) / 1000; rec.push(dt); st = 'idle'; draw();
        say(`${dt.toFixed(2)}초. 눈 → 감각신경 → 대뇌 판단 → 운동신경 → 손가락 근육을 거친 의식적 반응이다.`);
      });
      O('reset').addEventListener('click', () => { clearTimeout(tm); rec = []; st = 'idle'; draw(); say('기록을 지웠다.'); });
      draw(); say('준비를 눌러 시작하자.');
    },

    /* 반응 분류 */
    ms3522sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const KN = ['대뇌', '중간뇌', '숨골', '척수'];
      const Q = [
        ['축구공을 보고 발로 찬다.', 0], ['밝은 곳에 나가자 동공이 작아졌다.', 1], ['먼지가 들어가 재채기가 났다.', 2],
        ['뜨거운 냄비에 손이 닿자 저절로 손을 뗐다.', 3], ['수업 종소리를 듣고 자리에 앉는다.', 0], ['맛있는 음식을 보자 침이 나왔다.', 2],
        ['무릎뼈 아래를 치자 다리가 저절로 들렸다.', 3], ['친구가 부르는 소리에 뒤를 돌아본다.', 0]
      ];
      let qi = 0, pick = -1, score = 0, done = new Set();
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 40, `상황 ${qi + 1} / ${Q.length} · 점수 ${score}`, {size: 15, anchor: 'middle', fill: '#5B6B7F'});
        API.mk('rect', {x: 30, y: 60, width: 500, height: 100, rx: 14, fill: '#FFF6D6', stroke: '#E0B400', 'stroke-width': 2}, g);
        T(g, 280, 118, Q[qi][0], {size: 20, anchor: 'middle', weight: 700});
        API.mk('rect', {x: 30, y: 200, width: 230, height: 190, rx: 14, fill: '#F1EBFA', stroke: '#7E57C2', 'stroke-width': 2}, g);
        API.mk('rect', {x: 300, y: 200, width: 230, height: 190, rx: 14, fill: '#FDEEE4', stroke: '#E07B39', 'stroke-width': 2}, g);
        T(g, 145, 235, '의식적 반응', {size: 19, anchor: 'middle', weight: 700, fill: '#7E57C2'}); T(g, 145, 262, '중추: 대뇌', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        T(g, 415, 235, '무조건반사', {size: 19, anchor: 'middle', weight: 700, fill: '#E07B39'}); T(g, 415, 262, '중추: 중간뇌·숨골·척수', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        if (pick >= 0) {
          const ok = pick === Q[qi][1], cx = pick === 0 ? 145 : 415;
          API.mk('rect', {x: cx - 90, y: 300, width: 180, height: 56, rx: 12, fill: ok ? '#E3F4EA' : '#FDE2E2', stroke: ok ? '#2E9E6A' : '#C62828', 'stroke-width': 2}, g);
          T(g, cx, 335, `${KN[pick]} ${ok ? '○' : '×'}`, {size: 20, anchor: 'middle', weight: 700, fill: ok ? '#2E9E6A' : '#C62828'});
        }
        root.querySelectorAll('.ms3522-btns .btn').forEach(b => b.classList.toggle('on', b.dataset.o === 'k' + pick));
      }
      KN.forEach((n, i) => O('k' + i).addEventListener('click', () => {
        pick = i; const a = Q[qi][1], ok = i === a;
        if (ok && !done.has(qi)) { score++; done.add(qi); }
        draw(); say(ok ? `정답! ${a === 0 ? '대뇌의 판단을 거치는 의식적 반응이다.' : `중추가 ${KN[a]}인 무조건반사이다.`}` : `다시 생각해 보자. ${a === 0 ? '자신의 의지에 따른 반응이다.' : '의지와 관계없이 일어나는 반응이다.'}`);
      }));
      O('nx').addEventListener('click', () => { qi = (qi + 1) % Q.length; if (qi === 0) { score = 0; done = new Set(); } pick = -1; draw(); say('중추를 골라 보자.'); });
      draw(); say('중추를 골라 보자.');
    }
  };
})();

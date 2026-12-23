/* 5-2-1 뉴런과 신경계 — 실험실 (덱 접두어 ms3521) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {

    /* 신호 전달 모형 */
    ms3521signal(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const N = [['피부', '자극을 받음', 70, 360], ['감각뉴런', '자극 전달', 140, 220], ['연합뉴런', '판단·명령', 280, 90], ['운동뉴런', '명령 전달', 420, 220], ['근육', '반응!', 490, 360]];
      let cut = -1, lit = -1, timer = null;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        for (let i = 0; i < 4; i++) {
          const [, , x1, y1] = N[i], [, , x2, y2] = N[i + 1];
          const broken = (cut === i || cut === i + 1) && (cut === 1 ? i === 0 || i === 1 : i === 2 || i === 3);
          const on = lit > i && !broken;
          API.mk('line', {x1, y1, x2, y2, stroke: on ? '#E07B39' : '#C9D3DE', 'stroke-width': on ? 7 : 5, 'stroke-dasharray': broken ? '8 8' : 'none'}, g);
        }
        N.forEach(([nm, fn, x, y], i) => {
          const on = lit >= i, dead = cut === i;
          API.mk('circle', {cx: x, cy: y, r: 40, fill: dead ? '#EEEEEE' : on ? '#FFE9A8' : '#FFFFFF', stroke: dead ? '#9AA5B1' : on ? '#E0A800' : '#7E57C2', 'stroke-width': 3}, g);
          T(g, x, y + 6, nm, {size: 17, anchor: 'middle', weight: 700, fill: dead ? '#9AA5B1' : '#2E2E2E'});
          const sx = i === 1 ? x - 50 : i === 3 ? x + 50 : x, sy = (i === 1 || i === 3) ? y + 6 : i === 2 ? y - 52 : y + 62, sa = i === 1 ? 'end' : i === 3 ? 'start' : 'middle';
          T(g, sx, sy, dead ? '끊김' : fn, {size: 16, anchor: sa, fill: dead ? '#C62828' : '#5B6B7F'});
        });
        root.querySelectorAll('.ms3521-btns .btn').forEach(b => { const o = b.dataset.o; b.classList.toggle('on', o === 'c' + Math.max(cut, 0)); });
      }
      const names = ['피부', '감각뉴런', '연합뉴런', '운동뉴런', '근육'];
      function step(){
        if (lit >= 4) { clearInterval(timer); timer = null; say('근육이 수축한다. 반응이 일어났다!'); return; }
        if (cut === lit + 1) { clearInterval(timer); timer = null; say(`${names[cut]}이 끊겨 신호가 더 이상 전달되지 않는다. 반응이 일어나지 않는다.`); draw(); return; }
        lit++; draw(); say(`신호가 ${names[lit]}에 도착했다.`);
        if (lit >= 4) step();
      }
      O('go').addEventListener('click', () => { if (timer) clearInterval(timer); lit = 0; draw(); say('피부가 자극을 받아들였다.'); timer = setInterval(step, 450); });
      [0, 1, 3].forEach(k => O('c' + k).addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } cut = k === 0 ? -1 : k; lit = -1; draw(); say(k === 0 ? '모든 뉴런이 연결되었다. 자극을 주어 보자.' : `${names[k]}을 끊었다. 자극을 주어 보자.`); }));
      draw(); say('자극을 주어 보자.');
    },

    /* 뇌의 어느 부분일까 */
    ms3521brain(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const PN = ['대뇌', '소뇌', '사이뇌', '중간뇌', '숨골'];
      const PP = [[200, 130], [380, 280], [270, 215], [285, 262], [290, 305]];
      const Q = [
        ['영어 단어를 외우고 수학 문제를 푼다.', 0, '대뇌는 기억, 추리 등 정신 활동을 담당한다.'],
        ['외나무다리 위에서 균형을 잡고 걷는다.', 1, '소뇌는 근육 운동을 조절하고 몸의 균형을 유지한다.'],
        ['더운 날 체온이 일정하게 유지된다.', 2, '사이뇌는 체온, 혈당량 등 몸속 상태를 일정하게 유지한다.'],
        ['어두운 곳에 들어가자 동공이 커졌다.', 3, '중간뇌는 안구 운동과 동공의 크기를 조절한다.'],
        ['잠을 자는 동안에도 숨을 쉬고 심장이 뛴다.', 4, '숨골은 심장박동, 호흡운동 등 생명 유지 활동을 조절한다.'],
        ['날아오는 공을 눈으로 따라간다.', 3, '중간뇌는 안구 운동을 조절한다.'],
        ['음악을 듣고 어떤 노래인지 알아챈다.', 0, '대뇌가 자극을 해석하고 판단한다.']
      ];
      let qi = 0, pick = -1, score = 0, done = new Set();
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 30, y: 20, width: 500, height: 64, rx: 12, fill: '#FFF6D6', stroke: '#E0B400', 'stroke-width': 2}, g);
        T(g, 280, 47, `상황 ${qi + 1} / ${Q.length} · 점수 ${score}`, {size: 14, anchor: 'middle', fill: '#5B6B7F'});
        T(g, 280, 72, Q[qi][0], {size: 18, anchor: 'middle', weight: 700});
        API.mk('path', {d: 'M90 270 Q60 180 140 130 Q230 80 330 120 Q410 160 400 250 Q395 300 340 310 L230 305 Q160 315 120 310 Q95 300 90 270 Z', fill: '#F3D1DF', stroke: '#B0457A', 'stroke-width': 3}, g);
        API.mk('path', {d: 'M300 290 Q320 260 370 265 Q405 275 395 315 Q380 345 330 335 Q300 325 300 290 Z', fill: '#E7B8CC', stroke: '#B0457A', 'stroke-width': 2}, g);
        API.mk('ellipse', {cx: 235, cy: 250, rx: 38, ry: 24, fill: '#D7A1BD', stroke: '#B0457A', 'stroke-width': 2}, g);
        API.mk('rect', {x: 240, y: 270, width: 34, height: 30, rx: 6, fill: '#C98BAA', stroke: '#B0457A', 'stroke-width': 2}, g);
        API.mk('rect', {x: 250, y: 300, width: 30, height: 48, rx: 8, fill: '#B67596', stroke: '#B0457A', 'stroke-width': 2}, g);
        API.mk('rect', {x: 255, y: 348, width: 22, height: 70, rx: 8, fill: '#F0C7D9', stroke: '#B0457A', 'stroke-width': 2}, g);
        const LP = [[200, 170], [350, 300], [235, 255], [257, 289], [265, 328]];
        if (pick >= 0) {
          const ok = pick === Q[qi][1], [x, y] = LP[pick];
          API.mk('circle', {cx: x, cy: y, r: 16, fill: ok ? '#2E9E6A' : '#C62828', opacity: 0.85}, g);
          T(g, pick === 1 ? 412 : x - 30, y + 6, PN[pick], {size: 18, anchor: pick === 1 ? 'start' : 'end', weight: 700, fill: ok ? '#2E9E6A' : '#C62828'});
        }
        root.querySelectorAll('.ms3521-btns .btn').forEach(b => b.classList.toggle('on', b.dataset.o === 'p' + pick));
      }
      PN.forEach((n, i) => O('p' + i).addEventListener('click', () => {
        pick = i; const ok = i === Q[qi][1];
        if (ok && !done.has(qi)) { score++; done.add(qi); }
        draw(); say(ok ? `정답! ${Q[qi][2]}` : `다시 생각해 보자. ${['대뇌는 기억·추리 등 정신 활동을', '소뇌는 몸의 균형 유지를', '사이뇌는 체온·혈당량 조절을', '중간뇌는 동공·안구 운동 조절을', '숨골은 심장박동·호흡 조절을'][i]} 담당한다.`);
      }));
      O('nx').addEventListener('click', () => { qi = (qi + 1) % Q.length; if (qi === 0) { score = 0; done = new Set(); } pick = -1; draw(); say('어느 부분일까?'); });
      draw(); say('어느 부분일까?');
    }
  };
})();

/* 4-2-2 상태 변화와 열에너지의 이용 — 실험실 (덱 접두어 ms1422) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const rng = seed => { let r = seed; return () => { r = (r * 16807) % 2147483647; return r / 2147483647; }; };

  window.DECK_LABS = {
    /* 사례 분류. 교과서 142–143쪽 사례와 지도서 조사 예시를 모았다. */
    ms1422sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      /* [사례, 짧은 이름, 상태 변화, 1=흡수 0=방출] */
      const Q = [
        ['무더운 날 살수차가 도로에 물을 뿌린다.', '살수차', '기화', 1],
        ['아이스크림 상자에 드라이아이스를 넣는다.', '드라이아이스', '승화(고체 → 기체)', 1],
        ['액체 파라핀에 손을 담갔다가 뺀다.', '파라핀 온열 치료', '응고', 0],
        ['눈이 내리는 날 평소보다 포근하다.', '눈 오는 날', '승화(기체 → 고체)', 0],
        ['꽃이 필 무렵 과일나무에 물을 뿌려 얼린다.', '과일나무 물 뿌리기', '응고', 0],
        ['아이스박스에 얼음과 음료수를 함께 넣는다.', '아이스박스 얼음', '융해', 1],
        ['에어컨 실내기에서 액체 냉매가 기체로 변한다.', '에어컨 실내기', '기화', 1],
        ['스팀 난방기에서 수증기가 물로 변한다.', '스팀 난방기', '액화', 0],
        ['쿨링 포그가 작은 물방울을 안개처럼 뿜는다.', '쿨링 포그', '기화', 1],
        ['캥거루가 팔과 다리에 침을 묻힌다.', '캥거루 침', '기화', 1]
      ];
      let i = 0, sc = 0, done = false, res = [];
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        if (i < Q.length) {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#FFF8EC', stroke: '#E0B070', 'stroke-width': 2}, g);
          T(g, 28, 42, `사례 ${i + 1} / ${Q.length}`, {size: 17, weight: 700, fill: '#8D5A3B'});
          T(g, 28, 78, Q[i][0], {size: 21, weight: 700});
          if (done) T(g, 28, 108, `→ ${Q[i][2]} · 열에너지 ${Q[i][3] ? '흡수 → 주변 온도 낮아짐' : '방출 → 주변 온도 높아짐'}`, {size: 18, weight: 700, fill: Q[i][3] ? '#1F5FB4' : '#C62828'});
        } else {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#E3F4EA', stroke: '#2E9E6A', 'stroke-width': 2}, g);
          T(g, 280, 62, `${sc} / ${Q.length}`, {size: 36, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 100, sc >= 9 ? '생활 속 상태 변화를 잘 구분했다.' : '틀린 사례의 상태 변화 이름을 다시 보자.', {size: 18, anchor: 'middle'});
        }
        [[10, '흡수 — 주변이 시원해진다', '#1F6FD1', '#E8EEFB', 1], [285, '방출 — 주변이 따뜻해진다', '#E35D5B', '#FDECEA', 0]].forEach(([x, n, c, f, k]) => {
          API.mk('rect', {x, y: 134, width: 265, height: 296, rx: 12, fill: f, stroke: c, 'stroke-width': 2}, g);
          T(g, x + 132, 162, n, {size: 17, anchor: 'middle', weight: 700, fill: c});
          let row = 0;
          res.forEach((r, q) => {
            if (Q[q][3] !== k) return;
            T(g, x + 18, 196 + row * 28, `${r ? '✓' : '✗'} ${Q[q][1]} (${Q[q][2].replace(/\(.*\)/, '')})`, {size: 17, fill: r ? '#1B5E20' : '#C62828'});
            row++;
          });
        });
      }
      const pick = k => {
        if (i >= Q.length) return say('모든 사례를 분류했다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 사례로 넘어가자.');
        done = true; const ok = k === Q[i][3]; res[i] = ok; if (ok) sc++; draw();
        say(ok ? `정답! ${Q[i][2]}가 일어나며 열에너지를 ${Q[i][3] ? '흡수' : '방출'}한다.` : `아쉽다. ${Q[i][2]}가 일어나며 열에너지를 ${Q[i][3] ? '흡수' : '방출'}한다.`);
      };
      O('a').addEventListener('click', () => pick(1));
      O('e').addEventListener('click', () => pick(0));
      O('nx').addEventListener('click', () => {
        if (i >= Q.length) return say('모든 사례를 분류했다.');
        if (!done) return say('먼저 흡수인지 방출인지 고르자.');
        i++; done = false; draw(); say(i >= Q.length ? `끝! ${Q.length}가지 중 ${sc}가지를 맞혔다.` : `사례 ${i + 1}이다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('사례를 읽고 흡수인지 방출인지 고르자.'); });
      draw(); say('사례를 읽고 흡수인지 방출인지 고르자.');
    },

    /* 종이 냄비(143쪽 해 보기 가). 온도 값과 발화점 위치는 수업용 어림값이다. */
    ms1422paper(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const N = 24, FIRE = 260;
      const run = w => { const v = [25]; for (let t = 1; t <= N; t++) v.push(w ? Math.min(100, v[t - 1] + 11) : Math.min(FIRE + 30, v[t - 1] + 16)); return v; };
      const GX = t => 260 + t * 11.5, GY = v => 380 - v;
      let w = null, n = 0, timer = null, tick = 0;
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 220, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        const v = w === null ? [25] : run(w), t = Math.min(n, N), cur = v[t];
        const lit = w === 0 && cur >= FIRE;
        /* 가열 장치 불꽃 */
        API.mk('rect', {x: 50, y: 380, width: 140, height: 26, rx: 6, fill: '#5B6B7F'}, g);
        if (timer || n > 0) { API.mk('path', {d: 'M80 378 q10 -40 20 -6 q10 -44 20 0 q10 -40 20 6 q10 -36 20 0 z', fill: '#F39C3D'}, g); }
        /* 종이 냄비 */
        API.mk('path', {d: 'M40 210 L70 330 L170 330 L200 210 Z', fill: lit ? '#5D4037' : '#FFF8EC', stroke: '#C7A36B', 'stroke-width': 3}, g);
        if (w === 1) {
          const lev = 240 + t * 1.6;
          API.mk('path', {d: `M${40 + (lev - 210) / 4} ${lev} L${200 - (lev - 210) / 4} ${lev} L170 330 L70 330 Z`, fill: '#B9DDF3'}, g);
          if (cur >= 100) { const r = rng(5 + tick); for (let k = 0; k < 8; k++) API.mk('circle', {cx: 80 + r() * 80, cy: lev + 10 + r() * (320 - lev), r: 3 + r() * 4, fill: '#FFFFFF', stroke: '#5B9BD5', 'stroke-width': 1.5}, g);
            API.mk('path', {d: 'M100 200 q8 -12 0 -24 q-8 -12 0 -24 M140 200 q8 -12 0 -24 q-8 -12 0 -24', stroke: '#9AA6B2', 'stroke-width': 4, fill: 'none'}, g); }
        }
        if (lit) API.mk('path', {d: 'M60 260 q15 -70 30 -20 q15 -80 30 -10 q15 -70 30 0 q15 -60 30 20 L170 330 L70 330 Z', fill: '#FF7043', opacity: .85}, g);
        T(g, 120, 50, w === null ? '냄비를 고르자' : w ? '물을 넣은 종이 냄비' : '빈 종이 냄비', {size: 18, anchor: 'middle', weight: 700});
        T(g, 120, 84, `종이 바닥 ${Math.round(cur)} ℃`, {size: 20, anchor: 'middle', weight: 700, fill: '#C62828'});
        /* 그래프 */
        API.mk('path', {d: `M250 60 L250 380 L545 380`, stroke: '#3B4A5E', 'stroke-width': 3, fill: 'none'}, g);
        [0, 100, 200, 300].forEach(k => { API.mk('line', {x1: 245, y1: GY(k), x2: 545, y2: GY(k), stroke: '#E1E6EC', 'stroke-width': 1.5}, g); T(g, 242, GY(k) + 6, String(k), {size: 16, anchor: 'end'}); });
        API.mk('line', {x1: 250, y1: GY(FIRE), x2: 545, y2: GY(FIRE), stroke: '#E35D5B', 'stroke-width': 2.5, 'stroke-dasharray': '8 6'}, g);
        T(g, 540, GY(FIRE) - 8, '종이의 발화점(어림)', {size: 16, anchor: 'end', fill: '#C62828', weight: 700});
        API.mk('line', {x1: 250, y1: GY(100), x2: 545, y2: GY(100), stroke: '#1F6FD1', 'stroke-width': 1.5, 'stroke-dasharray': '4 6'}, g);
        T(g, 545, 408, '가열 시간', {size: 16, anchor: 'end'});
        T(g, 256, 50, '온도(℃)', {size: 16});
        if (w !== null) {
          const pts = v.slice(0, t + 1).map((y, k) => `${GX(k)},${GY(y)}`).join(' ');
          API.mk('polyline', {points: pts, stroke: w ? '#1F6FD1' : '#E07A3F', 'stroke-width': 4, fill: 'none'}, g);
          API.mk('circle', {cx: GX(t), cy: GY(cur), r: 6, fill: w ? '#1F6FD1' : '#E07A3F'}, g);
        }
      }
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      ['w0', 'w1'].forEach(k => O(k).addEventListener('click', () => {
        stop(); w = k === 'w1' ? 1 : 0; n = 0; draw(); say(`${w ? '물을 넣은' : '빈'} 종이 냄비를 올렸다. 가열 시작을 누르자.`);
      }));
      O('go').addEventListener('click', () => {
        if (w === null) return say('먼저 종이 냄비를 고르자.');
        if (timer) return say('가열 중이다.');
        n = 0; draw(); say('가열 중…');
        timer = setInterval(() => {
          n++; tick++; draw();
          const v = run(w)[Math.min(n, N)];
          if (w === 0 && v >= FIRE) { stop(); return say('빈 종이 냄비는 온도가 발화점까지 올라 불이 붙었다!'); }
          if (n >= N) { stop(); say('물이 끓는 동안 종이 바닥은 약 100 ℃로 일정했다. 열에너지가 기화에 쓰여 발화점에 이르지 못한다.'); }
        }, 260);
      });
      O('reset').addEventListener('click', () => { stop(); w = null; n = 0; draw(); say('종이 냄비를 고르고 가열 시작을 누르자.'); });
      draw(); say('종이 냄비를 고르고 가열 시작을 누르자.');
    }
  };
})();

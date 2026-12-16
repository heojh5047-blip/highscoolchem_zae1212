/* 1-2-2 용해도 차와 끓는점 차를 이용한 분리 — 실험실 (덱 접두어 ms2122) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 36–37쪽 탐구. 물 10 g에 녹는 최대량(g): 용해도 곡선 값의 1/10. 0 ℃ 질산 칼륨 약 1.4 g·염화 나트륨 약 3.6 g(지도서). */
    ms2122recry(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const LIM = {k: {0: 1.4, 20: 3.2, 40: 6.4, 60: 11.0, 80: 16.9}, n: {0: 3.6, 20: 3.6, 40: 3.7, 60: 3.7, 80: 3.8}}, TOT = {k: 10, n: 2};
      const KC = '#C62828', NC = '#2E9E6A';
      let tc = 20, heated = false, filtered = false;
      const say = s => { O('msg').textContent = s; };
      const dis = s => Math.min(TOT[s], LIM[s][tc]), sol = s => +(TOT[s] - dis(s)).toFixed(1);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        T(g, 30, 40, `물의 온도 ${tc} ℃`, {size: 22, weight: 700, fill: tc >= 60 ? '#C62828' : tc === 0 ? '#1F6FD1' : API.COL.ink});
        /* 비커 */
        if (tc === 0) API.mk('rect', {x: 20, y: 200, width: 240, height: 200, rx: 12, fill: '#E3F1FB'}, g);
        API.mk('path', {d: 'M50 140 L50 380 Q50 392 62 392 L218 392 Q230 392 230 380 L230 140', fill: 'none', stroke: '#5B6B8E', 'stroke-width': 3}, g);
        if (!filtered) {
          API.mk('rect', {x: 52, y: 230, width: 176, height: 160, fill: '#EAF4FD'}, g);
          const nk = Math.round(sol('k') * 3), nn = Math.round(sol('n') * 3);
          for (let i = 0; i < nk; i++) API.mk('rect', {x: 60 + (i % 13) * 12, y: 378 - Math.floor(i / 13) * 10, width: 9, height: 8, fill: KC}, g);
          for (let i = 0; i < nn; i++) API.mk('circle', {cx: 64 + (i % 13) * 12, cy: 370 - Math.floor(nk / 13) * 10 - Math.floor(i / 13) * 10, r: 4, fill: NC}, g);
        } else {
          API.mk('path', {d: 'M60 150 L220 150 L150 240 L130 240 Z', fill: '#FFFFFF', stroke: '#8D9AA8', 'stroke-width': 3}, g);
          for (let i = 0; i < Math.round(sol('k') * 3); i++) API.mk('rect', {x: 92 + (i % 10) * 10, y: 168 + Math.floor(i / 10) * 10, width: 8, height: 7, fill: KC}, g);
          API.mk('rect', {x: 52, y: 330, width: 176, height: 60, fill: '#EAF4FD'}, g);
          T(g, 140, 320, '거른 용액', {size: 16, anchor: 'middle', fill: '#5B6B8E'});
          T(g, 238, 196, '거름종이', {size: 16, fill: '#5B6B8E'});
        }
        /* 막대: 녹은 양(연한 색) + 고체(진한 색) */
        const BY = 390, SC = 22;
        [['k', '질산 칼륨', 310, KC], ['n', '염화 나트륨', 430, NC]].forEach(([s, name, x, c]) => {
          const d = dis(s), so = sol(s);
          API.mk('rect', {x, y: BY - d * SC, width: 70, height: d * SC, fill: c, 'fill-opacity': 0.25, stroke: c}, g);
          if (so > 0) API.mk('rect', {x, y: BY - (d + so) * SC, width: 70, height: so * SC, fill: c}, g);
          T(g, x + 35, BY + 24, name, {size: 16, anchor: 'middle', weight: 700, fill: c});
          T(g, x + 35, BY - (d + so) * SC - 30, `녹음 ${d.toFixed(1)} g`, {size: 16, anchor: 'middle'});
          T(g, x + 35, BY - (d + so) * SC - 10, `고체 ${so.toFixed(1)} g`, {size: 16, anchor: 'middle', weight: 700, fill: so > 0 ? c : '#8D9AA8'});
        });
        API.mk('line', {x1: 296, y1: BY, x2: 520, y2: BY, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        API.mk('rect', {x: 300, y: 30, width: 18, height: 14, fill: KC, 'fill-opacity': 0.25, stroke: KC}, g); T(g, 324, 43, '녹아 있음', {size: 16});
        API.mk('rect', {x: 420, y: 30, width: 18, height: 14, fill: KC}, g); T(g, 444, 43, '고체', {size: 16});
      }
      O('heat').addEventListener('click', () => { tc = 80; heated = true; filtered = false; draw(); say('80 ℃: 질산 칼륨 10 g과 염화 나트륨 2 g이 모두 녹았다. 이제 온도를 낮춰 보자.'); });
      O('cool').addEventListener('click', () => {
        if (!heated) { say('먼저 가열해서 혼합물을 모두 녹이자.'); return; }
        if (tc === 0) { say('얼음물 속이라 더 낮출 수 없다. 거르기를 눌러 보자.'); return; }
        tc -= 20; filtered = false; draw();
        say(sol('k') > 0 ? `${tc} ℃: 질산 칼륨 ${sol('k')} g이 석출! 염화 나트륨은 모두 녹아 있다.` : `${tc} ℃: 아직 모두 녹아 있다. 더 낮춰 보자.`);
      });
      O('filter').addEventListener('click', () => {
        if (!heated) { say('먼저 가열해서 모두 녹인 뒤 냉각하자.'); return; }
        if (sol('k') === 0) { say('걸러질 고체가 없다. 온도를 더 낮추자.'); return; }
        filtered = true; draw();
        say(`거름종이: 질산 칼륨 ${sol('k')} g · 거른 용액: 질산 칼륨 ${dis('k').toFixed(1)} g + 염화 나트륨 2 g — 재결정!`);
      });
      O('reset').addEventListener('click', () => { tc = 20; heated = false; filtered = false; draw(); say('20 ℃ 물 10 g에 혼합물을 넣었다. 가열해 보자.'); });
      draw(); say('20 ℃ 물 10 g에 혼합물을 넣었다. 가열해 보자.');
    },

    /* 38–39쪽 디지털 탐구. 평평한 구간 약 82 ℃·약 100 ℃(지도서). 시간 축과 모이는 양은 모형값. */
    ms2122distill(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const X0 = 70, Y0 = 290, W = 450, H = 230, TM = 28, px = t => X0 + t / TM * W, py = v => Y0 - v / 120 * H;
      const temp = t => t < 5 ? 20 + 12.4 * t : t < 12 ? 82 + (t - 5) * 0.6 : t < 16 ? 86.2 + (t - 12) * 3.45 : 100;
      const seg = t => t < 5 ? 0 : t < 12 ? 1 : t < 16 ? 2 : 3, RATE = [1.2, 4, 3, 4], LAB = ['(가)', '(나)', '(다)', '(라)'];
      let t = 0, pts = [[0, 20]], vol = [0, 0, 0, 0], timer = null;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        [0, 40, 80, 120].forEach(v => { API.mk('line', {x1: X0, y1: py(v), x2: X0 + W, y2: py(v), stroke: '#E3E8EE'}, g); T(g, X0 - 8, py(v) + 6, `${v}`, {size: 16, anchor: 'end'}); });
        for (let k = 0; k <= TM; k += 4) T(g, px(k), Y0 + 22, `${k}`, {size: 16, anchor: 'middle'});
        [[0, 5], [5, 12], [12, 16], [16, 28]].forEach(([a, b], i) => { API.mk('rect', {x: px(a), y: Y0 - H, width: px(b) - px(a), height: H, fill: i % 2 ? '#F3F7FB' : '#FFFFFF', 'fill-opacity': 0.7}, g); T(g, (px(a) + px(b)) / 2, Y0 - H + 18, LAB[i], {size: 16, anchor: 'middle', fill: '#5B6B8E', weight: 700}); });
        API.mk('path', {d: `M${X0} ${Y0 - H} L${X0} ${Y0} L${X0 + W} ${Y0}`, fill: 'none', stroke: '#3B4A5E', 'stroke-width': 2}, g);
        T(g, X0 + W, Y0 - 8, '시간(분)', {size: 16, anchor: 'end', weight: 700}); T(g, X0, 44, '온도(℃)', {size: 16, weight: 700});
        API.mk('polyline', {points: pts.map(([a, b]) => `${px(a)},${py(b)}`).join(' '), fill: 'none', stroke: '#C62828', 'stroke-width': 4}, g);
        const v = temp(t); T(g, X0 + W, 44, `${v.toFixed(0)} ℃ · ${t.toFixed(0)}분`, {size: 18, anchor: 'end', weight: 700, fill: '#C62828'});
        /* 시험관 */
        const cur = timer ? seg(t) : -1;
        vol.forEach((a, i) => { const x = 150 + i * 105;
          API.mk('rect', {x: x - 9, y: 405 - Math.min(a, 70), width: 18, height: Math.min(a, 70), fill: i < 2 ? '#F3E3A0' : '#BFDDF7'}, g);
          API.mk('path', {d: `M${x - 10} 330 L${x - 10} 404 Q${x - 10} 414 ${x} 414 Q${x + 10} 414 ${x + 10} 404 L${x + 10} 330`, fill: 'none', stroke: i === cur ? '#C62828' : '#5B6B8E', 'stroke-width': i === cur ? 4 : 2}, g);
          T(g, x - 18, 380, LAB[i], {size: 16, anchor: 'end', weight: 700}); });
      }
      function step(){
        const s = seg(t); vol[s] += RATE[s] * 0.2 * 2; t = +(t + 0.2).toFixed(1); pts.push([t, temp(t)]);
        if (t >= TM) { clearInterval(timer); timer = null; say('온도가 거의 일정한 구간이 두 번 나타났다: 약 82 ℃와 약 100 ℃. (나)와 (라)를 확인해 보자.'); }
        else if (Math.abs(t - 5) < 0.05) say('약 82 ℃에서 온도가 거의 일정 — 시험관 (나)에 모은다.');
        else if (Math.abs(t - 12) < 0.05) say('온도가 다시 높아진다 — 시험관 (다)로 바꾼다.');
        else if (Math.abs(t - 16) < 0.05) say('약 100 ℃에서 일정 — 시험관 (라)에 모은다.');
        draw();
      }
      O('go').addEventListener('click', () => { if (timer || t > 0) return; timer = setInterval(step, 40); say('가열 시작 — 시험관 (가)에 모은다.'); draw(); });
      O('smell').addEventListener('click', () => say(vol[1] > 0 ? '(나): 에탄올 냄새가 강하게 난다 → 끓는점이 낮은 에탄올이 주로 모였다.' : '아직 (나)에 모인 물질이 없다.'));
      O('cocl').addEventListener('click', () => say(vol[3] > 0 ? '(라): 푸른색 염화 코발트 종이가 붉게 변한다 → 물이다.' : '아직 (라)에 모인 물질이 없다.'));
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } t = 0; pts = [[0, 20]]; vol = [0, 0, 0, 0]; draw(); say('가열 시작을 눌러 보자.'); });
      draw(); say('가열 시작을 눌러 보자.');
    },

    /* 42–43쪽 탐구: 물·올리브유·소독용 에탄올·정제 소금 혼합물 분리 순서 설계(지도서 예시 순서) */
    ms2122plan(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const C = {oil: ['올리브유', '#C9A227'], eth: ['에탄올', '#8E44AD'], water: ['물', '#1F6FD1'], salt: ['소금', '#5B6B8E']};
      let rem, steps;
      const say = s => { O('msg').textContent = s; };
      const has = k => rem.includes(k), take = k => { rem = rem.filter(x => x !== k); };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 20, y: 20, width: 200, height: 400, rx: 12, fill: '#FFFFFF', stroke: '#5B6B8E', 'stroke-width': 2}, g);
        T(g, 120, 52, '남은 혼합물', {size: 20, anchor: 'middle', weight: 700});
        rem.forEach((k, i) => { API.mk('rect', {x: 45, y: 76 + i * 64, width: 150, height: 48, rx: 24, fill: C[k][1], 'fill-opacity': 0.15, stroke: C[k][1], 'stroke-width': 2}, g);
          T(g, 120, 107 + i * 64, C[k][0], {size: 20, anchor: 'middle', weight: 700, fill: C[k][1]}); });
        API.mk('rect', {x: 240, y: 20, width: 300, height: 400, rx: 12, fill: '#FFFFFF', stroke: '#2E9E6A', 'stroke-width': 2}, g);
        T(g, 390, 52, '분리한 물질', {size: 20, anchor: 'middle', weight: 700, fill: '#2E9E6A'});
        steps.forEach(([how, what, k], i) => { T(g, 258, 96 + i * 76, `${i + 1} 단계 · ${how}`, {size: 17, fill: '#5B6B8E'});
          T(g, 258, 126 + i * 76, `→ ${what}`, {size: 21, weight: 700, fill: C[k][1]}); });
      }
      const finish = () => { if (rem.length === 1 && rem[0] === 'salt') { steps.push(['남은 고체', '소금', 'salt']); rem = []; draw(); say('완성! 밀도 차 → 끓는점 차(에탄올) → 끓는점 차(물), 남은 고체는 소금.'); return true; } return false; };
      O('funnel').addEventListener('click', () => {
        if (!has('oil')) { say('서로 섞이지 않는 층이 없다. 다른 방법을 고르자.'); return; }
        take('oil'); steps.push(['분별 깔때기(밀도 차)', '올리브유', 'oil']); draw(); say('올리브유는 물과 섞이지 않고 위층에 뜬다. 아래층에는 물·에탄올·소금이 남았다.');
      });
      O('distill').addEventListener('click', () => {
        if (has('oil')) { say('올리브유가 섞인 채 가열하기보다, 먼저 섞이지 않는 올리브유를 밀도 차로 분리하는 것이 간단하다.'); return; }
        if (has('eth')) { take('eth'); steps.push(['증류, 약 80 ℃(끓는점 차)', '에탄올', 'eth']); draw(); say('끓는점이 낮은 에탄올이 먼저 기화해 모였다.'); return; }
        if (has('water')) { take('water'); steps.push(['계속 가열, 100 ℃(끓는점 차)', '물', 'water']); draw(); if (!finish()) say('물을 모았다.'); return; }
        say('더 증류할 액체가 없다.');
      });
      O('filter').addEventListener('click', () => {
        if (has('salt') && (has('water') || has('eth'))) { say('소금은 물에 녹아 있어서 거름종이를 통과한다. 거르기로는 분리되지 않는다.'); return; }
        say('거를 것이 없다.');
      });
      O('evap').addEventListener('click', () => {
        if (has('oil')) { say('올리브유가 섞여 있다. 먼저 올리브유를 분리하자.'); return; }
        if (has('eth')) { say('가열하면 에탄올도 날아가 버린다. 먼저 증류로 에탄올을 모으자.'); return; }
        if (has('water')) { take('water'); steps.push(['증발 접시 가열(물은 날아감)', '소금만 남김', 'salt']); rem = []; draw(); say('소금은 얻었지만 물은 날아갔다. 물도 모으려면 증류를 이용하자.'); return; }
        say('이미 모두 분리했다.');
      });
      O('reset').addEventListener('click', () => { rem = ['oil', 'eth', 'water', 'salt']; steps = []; draw(); say('어떤 방법부터 쓸까?'); });
      rem = ['oil', 'eth', 'water', 'salt']; steps = []; draw(); say('어떤 방법부터 쓸까?');
    }
  };
})();

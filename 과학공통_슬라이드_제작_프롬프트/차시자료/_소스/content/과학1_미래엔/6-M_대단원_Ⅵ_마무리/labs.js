/* 6-M 대단원 Ⅵ 마무리 — 실험실 (덱 접두어 ms169) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 218–219쪽 에어 로켓. 병 2.0 L·1기압에서 시작, P = 2/V(온도 일정). 비행 거리는 (P − 1)에 비례하게 둔 수업용 값이다. */
    ms169rocket(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const SV = {s1: ['살짝', 1.7], s2: ['보통', 1.4], s3: ['세게', 1.1]};
      const Pof = v => 2 / v, Dof = v => Math.round(40 * (Pof(v) - 1));
      let s = 's2', V = 2.0, fly = null, t = 0, rec = {}, timer = null;
      const g = API.mk('g', {}, svg), say = x => { O('msg').textContent = x; };
      const LX = 200, LY = 330, GY = 400;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#EEF5FC'}, g);
        API.mk('rect', {x: 10, y: GY, width: 540, height: 30, fill: '#9BD08A'}, g);
        for (let m = 0; m <= 35; m += 5) { const x = LX + m * 9; API.mk('line', {x1: x, y1: GY, x2: x, y2: GY + 8, stroke: '#3B4A5E', 'stroke-width': 2}, g); if (m % 10 === 0) T(g, x, GY + 26, `${m} m`, {size: 16, anchor: 'middle'}); }
        /* 페트병 */
        const w = 140 * V / 2;
        API.mk('rect', {x: 100 - w / 2, y: 330, width: w, height: 66, rx: 20, fill: '#CFE6F7', stroke: '#5B9BD5', 'stroke-width': 3}, g);
        if (V < 2) { API.mk('rect', {x: 100 - w / 2 - 30, y: 340, width: 26, height: 46, rx: 10, fill: '#F3C9A8'}, g); API.mk('rect', {x: 100 + w / 2 + 4, y: 340, width: 26, height: 46, rx: 10, fill: '#F3C9A8'}, g); }
        API.mk('path', {d: `M${100 + w / 2} 362 Q${LX} 362 ${LX} ${LY + 10}`, fill: 'none', stroke: '#3B4A5E', 'stroke-width': 6}, g);
        API.mk('rect', {x: LX - 5, y: LY - 40, width: 10, height: 50, fill: '#8D9AA8'}, g);
        /* 로켓 */
        let rx = LX, ry = LY - 40;
        if (fly) { const d = fly * 9, u = Math.min(1, t); rx = LX + d * u; ry = LY - 40 - fly * 4 * 4 * u * (1 - u); if (u >= 1) ry = GY - 20; }
        API.mk('rect', {x: rx - 7, y: ry - 24, width: 14, height: 36, rx: 4, fill: '#FFFFFF', stroke: '#E35D5B', 'stroke-width': 2}, g);
        API.mk('circle', {cx: rx, cy: ry - 26, r: 7, fill: '#E35D5B'}, g);
        T(g, 24, 40, `${SV[s][0]} 누르기 · 병 부피 ${V.toFixed(1)} L · 압력 ${Pof(V).toFixed(2)} 기압`, {size: 18, weight: 700});
        /* 기록 */
        API.mk('rect', {x: 330, y: 56, width: 210, height: 120, rx: 10, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 344, 82, '세기', {size: 16, weight: 700}); T(g, 404, 82, '압력', {size: 16, weight: 700}); T(g, 474, 82, '거리', {size: 16, weight: 700});
        ['s1', 's2', 's3'].forEach((k, i) => { const y = 110 + i * 26; T(g, 344, y, SV[k][0], {size: 16}); T(g, 404, y, rec[k] ? `${Pof(SV[k][1]).toFixed(2)}` : '·', {size: 16}); T(g, 474, y, rec[k] ? `${Dof(SV[k][1])} m` : '·', {size: 16, weight: 700, fill: '#C62828'}); });
      }
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      const pick = k => { stop(); s = k; V = 2.0; fly = null; draw(); say(`${SV[k][0]} 누르기를 골랐다. 발사!를 누르자.`); };
      ['s1', 's2', 's3'].forEach(k => O(k).addEventListener('click', () => pick(k)));
      O('fire').addEventListener('click', () => {
        stop(); fly = null; t = 0; const tv = SV[s][1]; V = 2.0;
        say('페트병을 누른다… 병 속 기체의 부피가 줄고 압력이 커진다.');
        timer = setInterval(() => {
          if (V > tv + .001) { V = Math.max(tv, V - .05); draw(); return; }
          if (!fly) { fly = Dof(tv); t = 0; }
          t += .04; draw();
          if (t >= 1) { stop(); rec[s] = 1; draw(); say(`부피 ${tv.toFixed(1)} L, 압력 ${Pof(tv).toFixed(2)} 기압 → ${Dof(tv)} m 날아갔다. ` + (Object.keys(rec).length >= 3 ? '세게 누를수록 부피가 더 줄어 압력이 커지므로 로켓이 멀리 날아간다.' : '다른 세기로도 발사해 보자.')); }
        }, 30);
      });
      O('reset').addEventListener('click', () => { stop(); s = 's2'; V = 2.0; fly = null; rec = {}; draw(); say('누르는 세기를 고르고 발사하자.'); });
      draw(); say('누르는 세기를 고르고 발사하자.');
    },

    /* 223쪽 과학 글쓰기 12 오줌싸개 인형. 기체·물의 양은 정성적인 그림이다. */
    ms169doll(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      let st = 0, gas = 1, water = 0, timer = null, fx = 0;
      const g = API.mk('g', {}, svg), say = x => { O('msg').textContent = x; };
      const defs = API.mk('defs', {}, svg); const cp = API.mk('clipPath', {id: 'ms169dollclip'}, defs);
      API.mk('ellipse', {cx: 280, cy: 280, rx: 78, ry: 86}, cp); API.mk('circle', {cx: 280, cy: 160, r: 52}, cp);
      const LB = ['처음', '(가) 뜨거운 물에 넣음', '(나) 찬물에 넣음', '(다) 뜨거운 물을 부음'];
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        if (st === 1 || st === 2) {
          API.mk('rect', {x: 150, y: 110, width: 260, height: 310, fill: st === 1 ? '#F9C4B4' : '#CFE6F7'}, g);
          API.mk('path', {d: 'M148 80 L148 422 L412 422 L412 80', fill: 'none', stroke: '#5B6B7E', 'stroke-width': 4}, g);
        }
        /* 인형 몸 */
        API.mk('ellipse', {cx: 280, cy: 280, rx: 82, ry: 90, fill: '#F3E3C9', stroke: '#8D5A3B', 'stroke-width': 4}, g);
        API.mk('circle', {cx: 280, cy: 160, r: 56, fill: '#F3E3C9', stroke: '#8D5A3B', 'stroke-width': 4}, g);
        const inner = API.mk('g', {'clip-path': 'url(#ms169dollclip)'}, g);
        API.mk('rect', {x: 200, y: 100, width: 160, height: 270, fill: '#FFFFFF'}, inner);
        const wh = water * 110;
        API.mk('rect', {x: 200, y: 366 - wh, width: 160, height: wh, fill: '#5B9BD5'}, inner);
        const n = Math.round(gas * 12), col = fx > 0 ? '#C62828' : '#1F6FD1';
        for (let k = 0; k < n; k++) { const x = 230 + (k * 37) % 100, y = 130 + ((k * 53) % 9) * (230 - wh) / 9; API.mk('circle', {cx: x, cy: y, r: 5, fill: col}, inner); }
        API.mk('circle', {cx: 280, cy: 150, r: 4, fill: '#3B4A5E'}, g); API.mk('circle', {cx: 262, cy: 150, r: 4, fill: '#3B4A5E'}, g); API.mk('circle', {cx: 298, cy: 150, r: 4, fill: '#3B4A5E'}, g);
        API.mk('circle', {cx: 280, cy: 368, r: 4, fill: '#1B2430'}, g);
        T(g, 362, 390, '작은 구멍', {size: 16, fill: '#5B6B7E'});
        if (st === 1) [[286, 382], [296, 398], [290, 412]].forEach(([x, y]) => API.mk('circle', {cx: x, cy: y, r: 6, fill: '#FFFFFF', stroke: '#8D9AA8'}, g));
        if (st === 2) { API.mk('path', {d: 'M280 414 L280 384', stroke: '#1F5FB4', 'stroke-width': 4}, g); API.mk('path', {d: 'M272 390 L280 376 L288 390 Z', fill: '#1F5FB4'}, g); T(g, 296, 410, '물이 들어감', {size: 16, weight: 700, fill: '#1F5FB4'}); }
        if (st === 3) {
          for (let k = 0; k < 4; k++) API.mk('path', {d: `M${250 + k * 20} 40 L${250 + k * 20} 100`, stroke: '#E35D5B', 'stroke-width': 4, 'stroke-dasharray': '8 6'}, g);
          API.mk('path', {d: 'M280 372 Q340 380 400 424', fill: 'none', stroke: '#5B9BD5', 'stroke-width': 6}, g);
        }
        T(g, 24, 40, LB[st], {size: 20, weight: 700, fill: st === 2 ? '#1F5FB4' : st ? '#C62828' : '#3B4A5E'});
        API.mk('rect', {x: 424, y: 60, width: 116, height: 96, rx: 10, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 482, 88, '인형 속', {size: 16, anchor: 'middle', weight: 700});
        T(g, 438, 116, `기체 ${n}개`, {size: 16, fill: '#1F5FB4'}); T(g, 438, 142, `물 ${Math.round(water * 100)}%`, {size: 16, fill: '#1F5FB4'});
      }
      const anim = (tg, tw, then) => { if (timer) clearInterval(timer); timer = setInterval(() => { let done = true; if (Math.abs(gas - tg) > .01) { gas += (tg - gas) * .1; done = false; } else gas = tg; if (Math.abs(water - tw) > .01) { water += (tw - water) * .1; done = false; } else water = tw; draw(); if (done) { clearInterval(timer); timer = null; then && then(); } }, 40); };
      O('a').addEventListener('click', () => { st = 1; fx = 1; water = 0; draw(); say('뜨거운 물에 넣었다… 기체의 온도가 높아져 부피가 늘어나고, 일부가 구멍으로 빠져나간다.'); anim(.6, 0, () => say('(가) 인형 속 기체의 부피가 늘어나 일부 기체가 밖으로 빠져나왔다.')); });
      O('b').addEventListener('click', () => { if (st < 1) return say('먼저 (가) 뜨거운 물에 넣자.'); st = 2; fx = 0; draw(); say('찬물에 넣었다… 기체의 온도가 낮아져 부피가 줄어든다.'); anim(.6, .55, () => say('(나) 기체의 부피가 줄어든 만큼 물이 구멍으로 들어왔다.')); });
      O('c').addEventListener('click', () => { if (st < 2) return say('(가), (나)를 먼저 하자.'); st = 3; fx = 1; draw(); say('머리 위에 뜨거운 물을 부었다… 기체의 온도가 높아져 부피가 늘어난다.'); anim(.6, .05, () => say('(다) 부피가 늘어난 기체가 인형 속 물을 밀어내 물줄기가 뿜어져 나왔다! (샤를 법칙)')); });
      O('reset').addEventListener('click', () => { if (timer) clearInterval(timer); timer = null; st = 0; gas = 1; water = 0; fx = 0; draw(); say('(가) → (나) → (다) 순서로 눌러 보자.'); });
      draw(); say('(가) → (나) → (다) 순서로 눌러 보자.');
    },

    ms169ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['같은 힘이 작용할 때 힘을 받는 면적이 넓을수록 압력이 크다.', false, '면적이 좁을수록 압력이 크다.'],
        ['기체의 압력은 모든 방향으로 작용한다.', true, '기체 입자가 모든 방향으로 운동하기 때문이다.'],
        ['기체 입자가 벽에 충돌하는 횟수가 많을수록 압력이 크다.', true, '그래서 입자 수가 많으면 압력이 커진다.'],
        ['온도가 일정할 때 기체의 압력과 부피는 비례한다.', false, '압력과 부피는 반비례한다 (보일 법칙).'],
        ['피스톤을 누르면 기체 입자의 크기가 작아진다.', false, '입자의 크기와 개수는 변하지 않고 거리만 가까워진다.'],
        ['높은 산에서 과자 봉지가 부푸는 것은 대기압이 작아서다.', true, '기체가 받는 압력이 작아져 부피가 늘어난다.'],
        ['압력이 일정할 때 온도가 높아지면 기체의 부피가 늘어난다.', true, '샤를 법칙이다.'],
        ['온도가 높아지면 기체 입자의 개수가 늘어난다.', false, '입자의 개수는 그대로이고 운동이 빨라진다.'],
        ['열기구는 샤를 법칙을 이용해 떠오른다.', true, '가열하면 풍선 속 기체의 부피가 늘어난다.'],
        ['공기 침대에 누우면 침대 속 기체의 부피가 늘어난다.', false, '압력이 커져 기체의 부피가 줄어든다.']
      ];
      let i = 0, sc = 0, done = false, res = [];
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function wrap(s, n){ const out = []; let cur = ''; s.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; }
      function draw(){
        g.innerHTML = '';
        for (let k = 0; k < 10; k++) {
          const f = res[k] === undefined ? '#FFFFFF' : res[k] ? '#2E9E6A' : '#E35D5B';
          API.mk('rect', {x: 10 + k * 54, y: 10, width: 46, height: 30, rx: 6, fill: f, stroke: '#9AA6B2', 'stroke-width': k === i && i < 10 ? 3 : 1.5}, g);
        }
        T(g, 10, 76, `점수 ${sc} / 10`, {size: 20, weight: 700});
        if (i >= 10) {
          T(g, 280, 220, `${sc}점!`, {size: 48, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 270, sc >= 8 ? 'Ⅵ 단원을 잘 정리했다.' : '틀린 내용은 교과서에서 다시 찾아보자.', {size: 20, anchor: 'middle'});
          return;
        }
        API.mk('rect', {x: 10, y: 100, width: 540, height: 210, rx: 14, fill: '#F6F8FB', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 30, 140, `${i + 1}번`, {size: 19, weight: 700, fill: '#5B6B7F'});
        wrap(Q[i][0], 20).forEach((ln, k) => T(g, 30, 190 + k * 38, ln, {size: 24, weight: 700}));
        if (done) {
          const ok = res[i];
          T(g, 280, 372, `정답: ${Q[i][1] ? 'O' : 'X'}`, {size: 30, anchor: 'middle', weight: 700, fill: ok ? '#2E7D32' : '#C62828'});
          T(g, 280, 414, Q[i][2], {size: 18, anchor: 'middle'});
        }
      }
      const ans = v => {
        if (i >= 10) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 답했다. 다음 문제로 넘어가자.');
        done = true; const ok = v === Q[i][1]; res[i] = ok; if (ok) sc++; draw();
        say(ok ? `정답! ${Q[i][2]}` : `아쉽다. ${Q[i][2]}`);
      };
      O('o').addEventListener('click', () => ans(true));
      O('x').addEventListener('click', () => ans(false));
      O('nx').addEventListener('click', () => {
        if (i >= 10) return say('다 풀었다.');
        if (!done) return say('먼저 O 또는 X를 고르자.');
        i++; done = false; draw(); say(i >= 10 ? `끝! 10문제 중 ${sc}문제를 맞혔다.` : `${i + 1}번 문제다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('문장을 읽고 O 또는 X를 고르자.'); });
      draw(); say('문장을 읽고 O 또는 X를 고르자.');
    }
  };
})();

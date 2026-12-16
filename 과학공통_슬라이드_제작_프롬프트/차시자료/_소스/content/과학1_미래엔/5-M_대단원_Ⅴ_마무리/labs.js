/* 5-M 대단원 Ⅴ 마무리 — 실험실 (덱 접두어 ms159) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  const arrow = (API, g, x1, y1, x2, y2, col, w) => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 10 + w * 2;
    API.mk('line', {x1, y1, x2: x2 - Math.cos(a) * L * 0.6, y2: y2 - Math.sin(a) * L * 0.6, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, g);
    API.mk('path', {d: `M${x2} ${y2} L${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)} Z`, fill: col}, g);
  };
  window.DECK_LABS = {
    /* 생각 그물 확인: 힘의 특징 분류 */
    ms159sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const KN = ['중력', '탄성력', '마찰력', '부력'], KC = ['#E35D5B', '#7B4FC4', '#B5531B', '#1F6FD1'], KF = ['#FDECEA', '#F1EAFB', '#FFF1E6', '#E8EEFB'];
      const Q = [
        ['지구가 물체를 지구 중심 방향으로 당긴다.', '지구 중심 방향', 0],
        ['변형된 방향과 반대 방향으로 작용한다.', '변형 반대 방향', 1],
        ['물체의 운동을 방해하는 방향으로 작용한다.', '운동 반대 방향', 2],
        ['액체나 기체가 물체를 위로 밀어 올린다.', '위로 밀어 올림', 3],
        ['크기를 물체의 무게라고 한다.', '크기 = 무게', 0],
        ['변형된 정도가 클수록 크다.', '변형 클수록 큼', 1],
        ['접촉면이 거칠수록 크다.', '거칠수록 큼', 2],
        ['잠긴 부피가 클수록 크다.', '잠긴 부피 클수록 큼', 3],
        ['달에서는 지구에서의 약 1/6이 된다.', '달에서 약 1/6', 0],
        ['용수철저울은 이 힘이 늘어난 길이에 비례함을 이용한다.', '늘어난 길이에 비례', 1],
        ['물체가 무거울수록 크다.', '무거울수록 큼', 2],
        ['헬륨 풍선이 하늘로 올라가게 한다.', '헬륨 풍선', 3]
      ];
      let i = 0, sc = 0, done = false, res = [];
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        if (i < Q.length) {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#FFF8EC', stroke: '#E0B070', 'stroke-width': 2}, g);
          T(g, 28, 42, `설명 ${i + 1} / ${Q.length}`, {size: 17, weight: 700, fill: '#8D5A3B'});
          T(g, 28, 78, Q[i][0], {size: 20, weight: 700});
          if (done) T(g, 28, 108, `→ ${KN[Q[i][2]]}`, {size: 18, weight: 700, fill: KC[Q[i][2]]});
        } else {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#E3F4EA', stroke: '#2E9E6A', 'stroke-width': 2}, g);
          T(g, 280, 62, `${sc} / ${Q.length}`, {size: 36, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 100, sc >= 10 ? '네 가지 힘의 특징을 잘 정리했다.' : '틀린 설명의 힘을 교과서에서 다시 찾아보자.', {size: 18, anchor: 'middle'});
        }
        [0, 1, 2, 3].forEach(k => {
          const x = 10 + (k % 2) * 275, y = 132 + Math.floor(k / 2) * 152;
          API.mk('rect', {x, y, width: 265, height: 144, rx: 12, fill: KF[k], stroke: KC[k], 'stroke-width': 2}, g);
          T(g, x + 16, y + 28, KN[k], {size: 17, weight: 700, fill: KC[k]});
          let row = 0;
          res.forEach((r, q) => { if (Q[q][2] !== k) return; T(g, x + 16, y + 60 + row * 28, `${r ? '✓' : '✗'} ${Q[q][1]}`, {size: 16, fill: r ? '#1B5E20' : '#C62828'}); row++; });
        });
      }
      const pick = k => {
        if (i >= Q.length) return say('모든 설명을 분류했다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 설명으로 넘어가자.');
        done = true; const ok = k === Q[i][2]; res[i] = ok; if (ok) sc++; draw();
        say((ok ? '정답! ' : '아쉽다. ') + `${KN[Q[i][2]]}의 특징이다.`);
      };
      [0, 1, 2, 3].forEach(k => O(`k${k}`).addEventListener('click', () => pick(k)));
      O('nx').addEventListener('click', () => {
        if (i >= Q.length) return say('모든 설명을 분류했다.');
        if (!done) return say('먼저 어떤 힘인지 고르자.');
        i++; done = false; draw(); say(i >= Q.length ? `끝! ${Q.length}개 중 ${sc}개를 맞혔다.` : `설명 ${i + 1}이다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('설명을 읽고 어떤 힘인지 고르자.'); });
      draw(); say('설명을 읽고 어떤 힘인지 고르자.');
    },

    /* 과학 역량 키우기 12. 무게 6 N, 부력 A 1 N·B 3 N은 수업용 값이다. */
    ms159scale(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const W = 6, BA = 1, BB = 3, CX = 280, CY = 110, L = 170;
      let wet = false, ang = 0, timer = null;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 30, y: wet ? 200 : 400, width: 500, height: wet ? 220 : 20, fill: '#9CCBF0', 'fill-opacity': wet ? .85 : .4}, g);
        API.mk('rect', {x: CX - 8, y: CY, width: 16, height: 30, fill: '#5B6B7F'}, g);
        API.mk('path', {d: `M${CX} ${CY} L${CX - 40} 70 L${CX + 40} 70 Z`, fill: '#5B6B7F'}, g);
        const r = ang * Math.PI / 180, lx = CX - L * Math.cos(r), ly = CY - L * Math.sin(r) * -1, rx = CX + L * Math.cos(r), ry = CY + L * Math.sin(r) * -1;
        API.mk('line', {x1: lx, y1: ly, x2: rx, y2: ry, stroke: '#3B4A5E', 'stroke-width': 7, 'stroke-linecap': 'round'}, g);
        API.mk('circle', {cx: CX, cy: CY, r: 8, fill: '#1B2430'}, g);
        const ay = ly + 190, by = ry + 190;
        API.mk('line', {x1: lx, y1: ly, x2: lx, y2: ay - 20, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        API.mk('line', {x1: rx, y1: ry, x2: rx, y2: by - 40, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        API.mk('rect', {x: lx - 20, y: ay - 20, width: 40, height: 40, rx: 4, fill: '#E07A3F'}, g);
        API.mk('rect', {x: rx - 40, y: by - 40, width: 80, height: 80, rx: 6, fill: '#2E9E6A'}, g);
        T(g, lx, ay + 7, 'A', {size: 20, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        T(g, rx, by + 7, 'B', {size: 22, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        if (wet) {
          arrow(API, g, lx - 40, ay + 20, lx - 40, ay + 20 - BA * 18, '#1F6FD1', 5);
          arrow(API, g, rx + 60, by + 40, rx + 60, by + 40 - BB * 18, '#1F6FD1', 5);
          T(g, lx - 52, ay + 4, `부력 ${BA} N`, {size: 16, anchor: 'end', weight: 700, fill: '#1F5FB4'});
          T(g, rx + 60, by + 64, `부력 ${BB} N`, {size: 16, anchor: 'middle', weight: 700, fill: '#1F5FB4'});
        }
        API.mk('rect', {x: 24, y: 24, width: 220, height: 30, rx: 8, fill: '#FFFFFF', stroke: '#C8D0D8'}, g);
        T(g, 34, 45, `무게 A = B = ${W} N`, {size: 16, weight: 700});
        API.mk('rect', {x: 316, y: 24, width: 220, height: 30, rx: 8, fill: '#FFFFFF', stroke: '#C8D0D8'}, g);
        T(g, 326, 45, wet ? `물속 무게 A ${W - BA} N · B ${W - BB} N` : '부피: A 작음 · B 큼', {size: 16, weight: 700});
      }
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      const go = (w, target) => { stop(); wet = w; timer = setInterval(() => { ang += Math.sign(target - ang) * 1; if (Math.abs(target - ang) < 1) { ang = target; stop(); } draw(); }, 30); draw(); };
      O('air').addEventListener('click', () => { go(false, 0); say('공기 중: 두 물체의 무게가 같아 수평을 이룬다.'); });
      O('water').addEventListener('click', () => { go(true, 12); say('물속: 부피가 큰 B에 부력이 더 크게 작용해 B 쪽이 올라가고, A 쪽으로 기운다.'); });
      draw(); say('공기 중과 물속을 비교해 보자.');
    },

    ms159ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['힘의 크기와 방향이 같으면 작용점이 달라도 효과가 항상 같다.', false, '작용점이 달라지면 힘의 효과가 달라질 수 있다.'],
        ['반대 방향으로 작용하는 두 힘의 합력은 큰 힘에서 작은 힘을 뺀 값이다.', true, '방향은 큰 힘의 방향이다.'],
        ['질량은 장소에 따라 달라지지만 무게는 변하지 않는다.', false, '무게가 장소에 따라 달라지고, 질량은 변하지 않는다.'],
        ['중력은 지구 중심 방향으로 작용한다.', true, '그래서 물체는 아래로 떨어진다.'],
        ['탄성력은 물체가 변형된 방향으로 작용한다.', false, '변형된 방향과 반대 방향으로 작용한다.'],
        ['접촉면이 거칠수록 마찰력이 크다.', true, '물체가 무거울수록 마찰력도 크다.'],
        ['부력은 기체 속에서는 작용하지 않는다.', false, '헬륨 풍선처럼 기체 속에서도 부력이 작용한다.'],
        ['물에 잠긴 부피가 클수록 부력이 크다.', true, '탐구에서 완전히 잠길 때 부력이 가장 컸다.'],
        ['운동 방향과 수직으로 힘이 작용하면 속력만 변한다.', false, '수직인 힘은 운동 방향을 변하게 한다.'],
        ['책상 위의 책은 중력과 떠받치는 힘이 평형을 이룬다.', true, '알짜힘이 0이므로 정지해 있다.']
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
          T(g, 280, 270, sc >= 8 ? 'Ⅴ 단원을 잘 정리했다.' : '틀린 내용은 교과서에서 다시 찾아보자.', {size: 20, anchor: 'middle'});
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

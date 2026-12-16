/* 5-2-2 여러 가지 상황에서 작용하는 힘 — 실험실 (덱 접두어 ms1522) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const arrow = (API, g, x1, y1, x2, y2, col, w) => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 10 + w * 2;
    API.mk('line', {x1, y1, x2: x2 - Math.cos(a) * L * 0.6, y2: y2 - Math.sin(a) * L * 0.6, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, g);
    API.mk('path', {d: `M${x2} ${y2} L${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)} Z`, fill: col}, g);
  };
  const eun = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c % 28 ? '은' : '는'); };
  const coil = (API, g, x1, y1, x2, y2, n, w, col) => {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux;
    let d = `M${x1} ${y1} L${x1 + ux * 8} ${y1 + uy * 8}`;
    for (let k = 0; k < n; k++) { const t = 8 + (L - 16) * (k + 0.5) / n, s = k % 2 ? -w : w; d += ` L${x1 + ux * t + px * s} ${y1 + uy * t + py * s}`; }
    d += ` L${x2 - ux * 8} ${y2 - uy * 8} L${x2} ${y2}`;
    API.mk('path', {d, stroke: col || '#3B4A5E', 'stroke-width': 4, fill: 'none', 'stroke-linejoin': 'round'}, g);
  };

  window.DECK_LABS = {
    /* 그림 Ⅴ-19. 화살표 길이는 정성적 표시이다. */
    ms1522dive(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const BY = 150, WY = 390;
      let y = BY, v = 0, air = false, timer = null;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#EEF5FB'}, g);
        API.mk('rect', {x: 10, y: WY, width: 540, height: 40, fill: '#9CCBF0'}, g);
        API.mk('rect', {x: 20, y: BY, width: 40, height: 240, fill: '#9AA6B2'}, g);
        API.mk('rect', {x: 20, y: BY, width: 220, height: 14, rx: 4, fill: '#5B6B7F'}, g);
        const x = air ? 260 : 200;
        /* 선수 */
        API.mk('circle', {cx: x, cy: y - 62, r: 12, fill: '#F3C9A8'}, g);
        API.mk('rect', {x: x - 10, y: y - 50, width: 20, height: 50, rx: 8, fill: '#1F6FD1'}, g);
        arrow(API, g, x + 22, y - 30, x + 22, y + 40, '#E35D5B', 6);
        T(g, x + 34, y + 30, '중력', {size: 17, weight: 700, fill: '#C62828'});
        if (!air) { arrow(API, g, x - 22, y, x - 22, y - 70, '#2E9E6A', 6); T(g, x - 34, y - 56, '떠받치는 힘', {size: 17, anchor: 'end', weight: 700, fill: '#1B5E20'}); }
        /* 정보판 */
        API.mk('rect', {x: 300, y: 24, width: 236, height: 110, rx: 10, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 316, 54, air ? '알짜힘: 중력(아래)' : '알짜힘: 0', {size: 18, weight: 700, fill: air ? '#C62828' : '#2E7D32'});
        T(g, 316, 84, air ? '운동 상태가 변한다' : '힘의 평형 → 정지', {size: 17});
        T(g, 316, 116, '속력', {size: 16}); API.mk('rect', {x: 360, y: 102, width: 160, height: 18, rx: 4, fill: '#E6EBF1'}, g);
        API.mk('rect', {x: 360, y: 102, width: Math.min(160, v * 16), height: 18, rx: 4, fill: '#E07A3F'}, g);
      }
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      O('stand').addEventListener('click', () => { stop(); air = false; y = BY; v = 0; draw(); say('다이빙대 위: 중력과 다이빙대가 떠받치는 힘이 평형을 이루어 정지해 있다.'); });
      O('jump').addEventListener('click', () => {
        if (timer) return say('떨어지는 중이다.');
        air = true; y = BY; v = 0; say('뛰어내렸다! 떠받치는 힘이 사라져 중력만 작용한다.');
        timer = setInterval(() => { v += 0.35; y += v; if (y >= WY - 4) { y = WY - 4; stop(); say('중력만 작용하여 알짜힘이 0이 아니므로 속력이 점점 빨라졌다 — 운동 상태가 변했다.'); } draw(); }, 40);
      });
      draw(); say('서 있기와 뛰어내리기를 비교해 보자.');
    },

    /* 과1-탐11 가상 활동: 장면별로 작용하는 힘을 고른다. */
    ms1522fbd(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const FN = ['중력', '떠받치는 힘', '탄성력', '부력'], FC = ['#E35D5B', '#2E9E6A', '#7B4FC4', '#1F6FD1'];
      const SC = [
        {n: '물에 뜬 오리 장난감', a: [0, 3], up: '물의 부력'},
        {n: '스프링 놀이기구', a: [0, 2], up: '눌린 용수철의 탄성력'},
        {n: '손 위의 사과', a: [0, 1], up: '손이 사과를 떠받치는 힘'},
        {n: '용수철에 매단 추', a: [0, 2], up: '늘어난 용수철의 탄성력'}
      ];
      let s = 0, on = new Set();
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const scBtns = [...O('scene').querySelectorAll('button')];
      function scene(cx, cy){
        if (s === 0) { API.mk('rect', {x: 10, y: cy + 10, width: 540, height: 430 - cy - 10, fill: '#9CCBF0'}, g); API.mk('ellipse', {cx, cy: cy + 4, rx: 60, ry: 26, fill: '#F7C948'}, g); API.mk('circle', {cx: cx + 40, cy: cy - 30, r: 22, fill: '#F7C948'}, g); API.mk('path', {d: `M${cx + 60} ${cy - 30} l18 6 l-18 6 Z`, fill: '#E07A3F'}, g); return [cy - 52, cy + 30]; }
        if (s === 1) { API.mk('rect', {x: cx - 70, y: 400, width: 140, height: 16, rx: 4, fill: '#5B6B7F'}, g); coil(API, g, cx, 400, cx, cy + 30, 9, 18); API.mk('ellipse', {cx, cy, rx: 70, ry: 32, fill: '#F39C3D'}, g); API.mk('circle', {cx: cx + 50, cy: cy - 34, r: 20, fill: '#F39C3D'}, g); return [cy - 32, cy + 32]; }
        if (s === 2) { API.mk('path', {d: `M${cx - 110} ${cy + 40} Q${cx} ${cy + 80} ${cx + 110} ${cy + 40} L${cx + 110} ${cy + 66} Q${cx} ${cy + 108} ${cx - 110} ${cy + 66} Z`, fill: '#F3C9A8'}, g); API.mk('circle', {cx, cy, r: 44, fill: '#E35D5B'}, g); API.mk('path', {d: `M${cx} ${cy - 44} q6 -16 18 -18`, stroke: '#2E7D32', 'stroke-width': 5, fill: 'none'}, g); return [cy - 44, cy + 44]; }
        API.mk('rect', {x: cx - 90, y: 60, width: 180, height: 16, fill: '#5B6B7F'}, g); coil(API, g, cx, 76, cx, cy - 30, 10, 16); API.mk('rect', {x: cx - 34, y: cy - 30, width: 68, height: 60, rx: 6, fill: '#8D9AA8', stroke: '#3B4A5E', 'stroke-width': 2}, g); return [cy - 30, cy + 30];
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 10, y: 10, width: 540, height: 420, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 30, 42, SC[s].n, {size: 19, weight: 700});
        const cx = 280, cy = s === 3 ? 250 : 240;
        const [top, bot] = scene(cx, cy);
        const ups = [...on].filter(k => k).sort();
        if (on.has(0)) { arrow(API, g, cx, bot, cx, bot + 70, FC[0], 6); T(g, cx + 14, bot + 64, '중력', {size: 17, weight: 700, fill: FC[0]}); }
        ups.forEach((k, i) => {
          const x = cx + (i - (ups.length - 1) / 2) * 70;
          const y0 = s === 3 ? top : top;
          arrow(API, g, x, y0, x, y0 - 70, FC[k], 6);
          T(g, x + (ups.length > 1 && i === 0 ? -12 : 12), y0 - 58, FN[k], {size: 17, anchor: ups.length > 1 && i === 0 ? 'end' : 'start', weight: 700, fill: FC[k]});
        });
        T(g, 540, 42, `켠 힘 ${on.size}개`, {size: 16, anchor: 'end', fill: '#5B6B7F'});
      }
      const mark = () => { [0, 1, 2, 3].forEach(k => O(`f${k}`).classList.toggle('on', on.has(k))); scBtns.forEach((b, k) => b.classList.toggle('on', k === s)); };
      scBtns.forEach((b, k) => b.addEventListener('click', () => { s = k; on = new Set(); mark(); draw(); say(`${SC[k].n}: 작용하는 힘을 모두 켜 보자.`); }));
      [0, 1, 2, 3].forEach(k => O(`f${k}`).addEventListener('click', () => { on.has(k) ? on.delete(k) : on.add(k); mark(); draw(); say(`${FN[k]}을 ${on.has(k) ? '켰다' : '껐다'}.`); }));
      O('ck').addEventListener('click', () => {
        const a = SC[s].a, miss = a.filter(k => !on.has(k)), extra = [...on].filter(k => !a.includes(k));
        if (!miss.length && !extra.length) return say(`정답! 아래로 중력, 위로 ${SC[s].up}이 작용한다. 두 힘의 크기가 같고 방향이 반대여서 힘의 평형을 이루어 정지해 있다.`);
        say((miss.length ? `빠진 힘이 있다(${miss.length}개). ` : '') + (extra.length ? `${eun(extra.map(k => FN[k]).join(', '))} 이 장면에서 작용하지 않는다. ` : '') + '물체를 위로 받치는 것이 무엇인지 생각해 보자.');
      });
      mark(); draw(); say('장면을 고르고, 작용하는 힘을 모두 켠 뒤 확인하자.');
    },

    /* 184쪽 탐구 확장: 장치와 이용한 힘 짝짓기. 사례는 수업용으로 골랐다. */
    ms1522match(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const KN = ['중력', '탄성력', '마찰력', '부력'], KC = ['#E35D5B', '#7B4FC4', '#B5531B', '#1F6FD1'], KF = ['#FDECEA', '#F1EAFB', '#FFF1E6', '#E8EEFB'];
      const Q = [
        ['옷이 흘러내리지 않는 미끄럼 방지 옷걸이', '미끄럼 방지 옷걸이', 2],
        ['물건을 꽉 집어 주는 빨래집게', '빨래집게', 1],
        ['수영을 배울 때 몸을 띄워 주는 킥판', '킥판', 3],
        ['벽이 수직인지 확인하는 다림추', '다림추', 0],
        ['높이 뛰어오를 수 있게 해 주는 트램펄린', '트램펄린', 1],
        ['계단 끝에 붙이는 미끄럼 방지 테이프', '미끄럼 방지 테이프', 2],
        ['물에 빠진 사람에게 던지는 구명 튜브', '구명 튜브', 3],
        ['위에서 떨어지는 물로 바퀴를 돌리는 물레방아', '물레방아', 0],
        ['벽에 붙이는 벨크로 우산꽂이', '벨크로 우산꽂이', 2],
        ['헬륨을 채워 띄운 광고 풍선', '광고 풍선', 3],
        ['물건 무게를 재는 용수철저울', '용수철저울', 1],
        ['높은 곳에서 물을 내려보내는 급수탑', '급수탑', 0]
      ];
      let i = 0, sc = 0, done = false, res = [];
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        if (i < Q.length) {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#FFF8EC', stroke: '#E0B070', 'stroke-width': 2}, g);
          T(g, 28, 42, `장치 ${i + 1} / ${Q.length}`, {size: 17, weight: 700, fill: '#8D5A3B'});
          T(g, 28, 78, Q[i][0], {size: 20, weight: 700});
          if (done) T(g, 28, 108, `→ ${KN[Q[i][2]]}`, {size: 18, weight: 700, fill: KC[Q[i][2]]});
        } else {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#E3F4EA', stroke: '#2E9E6A', 'stroke-width': 2}, g);
          T(g, 280, 62, `${sc} / ${Q.length}`, {size: 36, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 100, sc >= 10 ? '힘의 특징을 잘 연결했다.' : '틀린 장치에서 무엇이 어떻게 작용하는지 다시 보자.', {size: 18, anchor: 'middle'});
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
        if (i >= Q.length) return say('모든 장치를 분류했다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 장치로 넘어가자.');
        done = true; const ok = k === Q[i][2]; res[i] = ok; if (ok) sc++; draw();
        say((ok ? '정답! ' : '아쉽다. ') + `${eun(Q[i][1])} 주로 ${KN[Q[i][2]]}을 이용한다.`);
      };
      [0, 1, 2, 3].forEach(k => O(`k${k}`).addEventListener('click', () => pick(k)));
      O('nx').addEventListener('click', () => {
        if (i >= Q.length) return say('모든 장치를 분류했다.');
        if (!done) return say('먼저 이용한 힘을 고르자.');
        i++; done = false; draw(); say(i >= Q.length ? `끝! ${Q.length}가지 중 ${sc}가지를 맞혔다.` : `장치 ${i + 1}이다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('장치를 읽고 주로 이용한 힘을 고르자.'); });
      draw(); say('장치를 읽고 주로 이용한 힘을 고르자.');
    }
  };
})();

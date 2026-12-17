/* 7-2-2 전류가 흐르는 코일이 받는 힘 — 실험실 (덱 접두어 ms2722) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const RED = '#D9363E', BLU = '#2F6FD0', PINK = '#D6336C', GRN = '#2E9E6A', FB = '#4C7BD9';
  function arrow(API, par, x1, y1, x2, y2, col, w){
    const g = API.mk('g', {}, par), a = Math.atan2(y2 - y1, x2 - x1), h = 13;
    API.mk('line', {x1, y1, x2: x2 - h * 0.6 * Math.cos(a), y2: y2 - h * 0.6 * Math.sin(a), stroke: col, 'stroke-width': w}, g);
    API.mk('polygon', {points: `${x2},${y2} ${x2 - h * Math.cos(a) + h * 0.5 * Math.sin(a)},${y2 - h * Math.sin(a) - h * 0.5 * Math.cos(a)} ${x2 - h * Math.cos(a) - h * 0.5 * Math.sin(a)},${y2 - h * Math.sin(a) + h * 0.5 * Math.cos(a)}`, fill: col}, g);
    return g;
  }
  function wire(API, par, x, y, out, r){
    API.mk('circle', {cx: x, cy: y, r, fill: '#FFFFFF', stroke: '#B8682E', 'stroke-width': 4}, par);
    if (out) API.mk('circle', {cx: x, cy: y, r: r * 0.28, fill: '#333'}, par);
    else { const d = r * 0.48; API.mk('line', {x1: x - d, y1: y - d, x2: x + d, y2: y + d, stroke: '#333', 'stroke-width': 2.6}, par); API.mk('line', {x1: x + d, y1: y - d, x2: x - d, y2: y + d, stroke: '#333', 'stroke-width': 2.6}, par); }
  }

  window.DECK_LABS = {
    /* 전기 그네: 전류 방향 · 자석 극 · 전류 세기 */
    ms2722swing(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const PX = 200, PY = 30, L = 250;
      let out = false, topN = true, strong = false, th = 0, busy = false;
      const log = [];
      const say = m => { O('msg').textContent = m; };
      const bg = API.mk('g', {}, svg), mg = API.mk('g', {}, svg), sg = API.mk('g', {}, svg), lg = API.mk('g', {}, svg);
      API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, bg);
      API.mk('rect', {x: 120, y: 20, width: 160, height: 10, rx: 4, fill: '#5B6B7F'}, bg);
      T(bg, 60, 420, '← 바깥쪽', {size: 17, fill: '#5B6B7F'}); T(bg, 470, 420, '안쪽 →', {size: 17, anchor: 'end', fill: '#5B6B7F'});
      function magnet(){
        mg.innerHTML = '';
        const ct = topN ? RED : BLU, cb = topN ? BLU : RED;
        API.mk('rect', {x: 170, y: 200, width: 300, height: 44, fill: ct}, mg);
        API.mk('rect', {x: 170, y: 320, width: 300, height: 44, fill: cb}, mg);
        API.mk('rect', {x: 430, y: 200, width: 40, height: 164, fill: '#9AA6B2'}, mg);
        T(mg, 200, 230, topN ? 'N' : 'S', {size: 22, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        T(mg, 200, 350, topN ? 'S' : 'N', {size: 22, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        [395, 415].forEach(x => topN ? arrow(API, mg, x, 252, x, 312, FB, 2.6) : arrow(API, mg, x, 312, x, 252, FB, 2.6));
        T(mg, 385, 308, '자기장', {size: 16, anchor: 'end', fill: FB});
      }
      function swing(on){
        sg.innerHTML = '';
        const r = th * Math.PI / 180, x = PX + L * Math.sin(r), y = PY + L * Math.cos(r);
        API.mk('line', {x1: PX, y1: PY, x2: x, y2: y, stroke: '#5B6B7F', 'stroke-width': 4, 'stroke-dasharray': '7 5'}, sg);
        API.mk('circle', {cx: PX, cy: PY, r: 6, fill: '#5B6B7F'}, sg);
        wire(API, sg, x, y, out, 15);
        if (on) {
          const inward = out === topN, len = strong ? 80 : 50;
          arrow(API, sg, x, y, x + (inward ? len : -len), y, GRN, 5);
          T(sg, x + (inward ? len / 2 + 10 : -len / 2 - 10), y - 14, '힘', {size: 18, anchor: 'middle', fill: GRN, weight: 700});
        }
        T(sg, 20, 170, `전류: ${out ? '⊙ 나오는 쪽' : '⊗ 들어가는 쪽'} · ${strong ? '셈' : '약함'}`, {size: 16, fill: PINK});
      }
      function drawLog(){
        lg.innerHTML = '';
        T(lg, 300, 60, '관찰 기록', {size: 16, weight: 700});
        log.slice(-4).forEach((s, i) => T(lg, 300, 86 + i * 24, s, {size: 16}));
      }
      const setOn = () => { O('weak').classList.toggle('on', !strong); O('strong').classList.toggle('on', strong); };
      function go(){
        if (busy) return;
        busy = true; O('go').classList.add('on');
        const inward = out === topN, target = (inward ? 1 : -1) * (strong ? 20 : 10), t0 = performance.now();
        const dirTxt = inward ? '안쪽' : '바깥쪽';
        log.push(`전류 ${out ? '나옴' : '들어감'} · 위 ${topN ? 'N' : 'S'} · ${strong ? '셈' : '약함'} → ${dirTxt}${strong ? ' (크게)' : ''}`); drawLog();
        say(`그네가 말굽자석 ${dirTxt}으로 ${strong ? '크게 ' : ''}움직였다. ` + (strong ? '전류가 셀수록 힘이 커진다.' : '조건을 하나씩 바꾸어 비교해 보자.'));
        const step = t => {
          const s = (t - t0) / 1000;
          if (s < 2.4) { th = target * (1 - Math.exp(-2.2 * s) * Math.cos(6 * s)); swing(true); requestAnimationFrame(step); }
          else if (s < 4.2) { const u = s - 2.4; th = target * Math.exp(-2.2 * u) * Math.cos(6 * u); swing(false); requestAnimationFrame(step); }
          else { th = 0; swing(false); busy = false; O('go').classList.remove('on'); }
        };
        requestAnimationFrame(step);
      }
      O('go').addEventListener('click', go);
      O('cur').addEventListener('click', () => { if (busy) return; out = !out; swing(false); say('전류의 방향을 바꾸었다. 스위치를 눌러 그네가 움직이는 방향을 비교하자.'); });
      O('mag').addEventListener('click', () => { if (busy) return; topN = !topN; magnet(); swing(false); say('말굽자석의 두 극을 바꾸어 자기장의 방향이 바뀌었다. 스위치를 눌러 보자.'); });
      O('weak').addEventListener('click', () => { if (busy) return; strong = false; setOn(); swing(false); say('전류를 약하게 맞추었다.'); });
      O('strong').addEventListener('click', () => { if (busy) return; strong = true; setOn(); swing(false); say('전류를 세게 맞추었다.'); });
      magnet(); swing(false); drawLog(); setOn();
      say('스위치를 눌러 그네가 처음 움직이는 방향을 관찰하자.');
    },

    /* 전동기: 축 방향에서 본 코일 회전 */
    ms2722motor(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const CX = 280, CY = 220, R = 115;
      let run = false, dir = 1, strong = false, phi = -Math.PI / 6, w = 0, turns = 0, last = 0, acc = 0;
      const say = m => { O('msg').textContent = m; };
      API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, svg);
      API.mk('rect', {x: 20, y: 110, width: 100, height: 220, rx: 10, fill: RED}, svg);
      API.mk('rect', {x: 440, y: 110, width: 100, height: 220, rx: 10, fill: BLU}, svg);
      T(svg, 70, 232, 'N', {size: 30, anchor: 'middle', fill: '#FFFFFF', weight: 700}); T(svg, 490, 232, 'S', {size: 30, anchor: 'middle', fill: '#FFFFFF', weight: 700});
      [140, 300].forEach(y => arrow(API, svg, 132, y, 428, y, '#B9CBEF', 2.4));
      T(svg, 280, 130, '자기장', {size: 16, anchor: 'middle', fill: FB});
      API.mk('circle', {cx: CX, cy: CY, r: R, fill: 'none', stroke: '#C9D3E0', 'stroke-width': 2, 'stroke-dasharray': '6 6'}, svg);
      const g = API.mk('g', {}, svg), info = API.mk('g', {}, svg);
      function draw(){
        g.innerHTML = ''; info.innerHTML = '';
        const ex = R * Math.cos(phi), ey = R * Math.sin(phi);
        const P = [[CX + ex, CY + ey], [CX - ex, CY - ey]];
        API.mk('line', {x1: P[0][0], y1: P[0][1], x2: P[1][0], y2: P[1][1], stroke: '#B8682E', 'stroke-width': 10, 'stroke-linecap': 'round'}, g);
        API.mk('circle', {cx: CX, cy: CY, r: 7, fill: '#5B6B7F'}, g);
        P.forEach(([x, y]) => {
          const left = x < CX, out = left === (dir > 0);
          wire(API, g, x, y, out, 17);
          if (run) { const up = out, len = strong ? 70 : 45; arrow(API, g, x, y + (up ? -20 : 20), x, y + (up ? -20 - len : 20 + len), GRN, 5); }
        });
        T(info, 20, 32, `회전 수: ${turns}바퀴`, {size: 17, weight: 700});
        T(info, 540, 32, run ? (dir > 0 ? '시계 방향 회전' : '시계 반대 방향 회전') : '멈춤', {size: 17, anchor: 'end', fill: run ? GRN : '#5B6B7F', weight: 700});
        T(info, 280, 420, '⊙ 나오는 전류  ⊗ 들어가는 전류  · 초록 화살표: 힘', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
      }
      function loop(t){
        const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
        const target = run ? dir * (strong ? 4.2 : 2.1) : 0;
        w += (target - w) * Math.min(1, dt * 2.5);
        phi += w * dt; acc += Math.abs(w * dt);
        if (acc >= 2 * Math.PI) { acc -= 2 * Math.PI; turns++; }
        draw();
        if (run || Math.abs(w) > 0.02) requestAnimationFrame(loop); else { w = 0; last = 0; draw(); }
      }
      const kick = () => { if (!last) requestAnimationFrame(loop); };
      const setOn = () => { O('weak').classList.toggle('on', !strong); O('strong').classList.toggle('on', strong); O('run').classList.toggle('on', run); O('run').textContent = run ? '전류 끊기' : '전류 흘리기'; };
      O('run').addEventListener('click', () => { run = !run; setOn(); kick(); say(run ? '왼쪽 부분은 위쪽, 오른쪽 부분은 아래쪽으로 힘을 받는다. 두 힘이 반대 방향이라 코일이 돈다.' : '전류를 끊었다. 힘이 사라져 코일이 서서히 멈춘다.'); if (!run) draw(); });
      O('cur').addEventListener('click', () => { dir = -dir; draw(); kick(); say(run ? '전류의 방향을 바꾸니 양쪽이 받는 힘도 반대가 되어 코일이 반대로 돈다.' : '전류의 방향을 바꾸었다. 전류를 흘려 회전 방향을 비교하자.'); });
      O('weak').addEventListener('click', () => { strong = false; setOn(); draw(); say('전류를 약하게 했다. 힘이 작아져 천천히 돈다.'); });
      O('strong').addEventListener('click', () => { strong = true; setOn(); draw(); say('전류를 세게 했다. 힘이 커져 더 빨리 돈다.'); });
      setOn(); draw();
      say('전류를 흘려 코일이 어떻게 움직이는지 관찰하자.');
    }
  };
})();

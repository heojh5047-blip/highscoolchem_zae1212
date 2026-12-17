/* 7-2-1 전류가 만드는 자기장 — 실험실 (덱 접두어 ms2721) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const RED = '#D9363E', BLU = '#2F6FD0', PINK = '#D6336C';
  /* 위에서 본 코일: 수평면과 만나는 두 점 (0,−a), (0,a)에 반대 방향 전류 (수학 좌표) */
  const field = (x, y, a, s) => {
    let bx = 0, by = 0;
    [[-a, s], [a, -s]].forEach(([y0, I]) => { const dx = x, dy = y - y0, d2 = dx * dx + dy * dy; bx += I * (-dy) / d2; by += I * dx / d2; });
    return [bx, by];
  };
  const ang = (bx, by) => Math.atan2(-by, bx) * 180 / Math.PI;
  function compass(API, par, x, y, r){
    const g = API.mk('g', {transform: `translate(${x},${y})`}, par);
    API.mk('circle', {r, fill: '#FFFFFF', stroke: '#8A96A6', 'stroke-width': 3}, g);
    const n = API.mk('g', {}, g), L = r - 5, w = r * 0.24;
    API.mk('polygon', {points: `${L},0 0,${-w} 0,${w}`, fill: RED}, n);
    API.mk('polygon', {points: `${-L},0 0,${-w} 0,${w}`, fill: BLU}, n);
    API.mk('circle', {r: 2.6, fill: '#333'}, g);
    let cur = -90;
    return {
      set(deg, anim){
        let d = deg - cur; while (d > 180) d -= 360; while (d < -180) d += 360;
        const from = cur, to = cur + d; cur = to;
        if (!anim) { n.setAttribute('transform', `rotate(${to})`); return; }
        const t0 = performance.now();
        const step = t => { const k = Math.min(1, (t - t0) / 600), e = 1 - Math.pow(1 - k, 3); n.setAttribute('transform', `rotate(${from + (to - from) * e})`); if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }
    };
  }
  function arrow(API, par, x1, y1, x2, y2, col, w){
    const g = API.mk('g', {}, par), a = Math.atan2(y2 - y1, x2 - x1), h = 12;
    API.mk('line', {x1, y1, x2: x2 - h * 0.6 * Math.cos(a), y2: y2 - h * 0.6 * Math.sin(a), stroke: col, 'stroke-width': w}, g);
    API.mk('polygon', {points: `${x2},${y2} ${x2 - h * Math.cos(a) + h * 0.5 * Math.sin(a)},${y2 - h * Math.sin(a) - h * 0.5 * Math.cos(a)} ${x2 - h * Math.cos(a) - h * 0.5 * Math.sin(a)},${y2 - h * Math.sin(a) + h * 0.5 * Math.cos(a)}`, fill: col}, g);
    return g;
  }

  window.DECK_LABS = {
    /* 코일 주위 나침반 8개: 스위치 · 전류 방향 · 전류 세기 */
    ms2721coil(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const CX = 280, CY = 225, A = 60;
      let on = false, dir = 1, strong = true;
      const say = m => { O('msg').textContent = m; };
      API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, svg);
      T(svg, 540, 30, '↑ 북쪽', {size: 16, anchor: 'end', fill: '#5B6B7F'});
      API.mk('ellipse', {cx: CX, cy: CY, rx: 10, ry: A, fill: 'none', stroke: '#B8682E', 'stroke-width': 7}, svg);
      API.mk('ellipse', {cx: CX + 4, cy: CY, rx: 10, ry: A, fill: 'none', stroke: '#D98A4A', 'stroke-width': 3}, svg);
      T(svg, CX - 22, CY + 6, '코일', {size: 16, anchor: 'end'});
      const cur = API.mk('g', {}, svg);
      const C = [];
      for (let k = 0; k < 8; k++) {
        const th = k * Math.PI / 4, mx = 175 * Math.cos(th), my = 150 * Math.sin(th);
        C.push({mx, my, c: compass(API, svg, CX + mx, CY - my, 26)});
      }
      function draw(anim){
        cur.innerHTML = '';
        if (on) {
          const up = dir > 0, x = CX + 36;
          arrow(API, cur, x, up ? CY + 40 : CY - 40, x, up ? CY - 40 : CY + 40, PINK, strong ? 5 : 2.5);
          T(cur, x + 12, CY + 6, strong ? '전류 (셈)' : '전류 (약함)', {size: 16, fill: PINK});
        }
        const k = on ? (strong ? 400 : 2.5) : 0, E = 0.01; /* E: 지구 자기장(북쪽 = 화면 위) */
        C.forEach(o => { const [bx, by] = field(o.mx, o.my, A, dir); o.c.set(ang(k * bx, k * by + E), anim); });
        O('sw').textContent = on ? '스위치 열기' : '스위치 닫기';
        O('sw').classList.toggle('on', on);
        O('weak').classList.toggle('on', !strong); O('strong').classList.toggle('on', strong);
      }
      O('sw').addEventListener('click', () => { on = !on; draw(true); say(on ? '스위치를 닫았다. 나침반마다 N극이 가리키는 방향이 다르다. 코일 주위에 자기장이 생겼다.' : '스위치를 열었다. 전류가 흐르지 않으니 모든 바늘이 다시 북쪽을 가리킨다.'); });
      O('rev').addEventListener('click', () => { dir = -dir; draw(true); say(on ? '전류의 방향을 바꾸었더니 모든 바늘의 N극이 반대쪽을 가리킨다. 자기장의 방향이 반대로 바뀌었다.' : '전류의 방향을 바꾸었다. 스위치를 닫아 확인해 보자.'); });
      O('weak').addEventListener('click', () => { strong = false; draw(true); say(on ? '전류를 약하게 했다. 자기장이 약해져 바늘이 북쪽 쪽으로 비스듬히 기운다.' : '전류를 약하게 맞추었다. 스위치를 닫아 보자.'); });
      O('strong').addEventListener('click', () => { strong = true; draw(true); say(on ? '전류를 세게 했다. 자기장이 세져 바늘이 코일이 만든 자기장 방향을 또렷하게 가리킨다.' : '전류를 세게 맞추었다. 스위치를 닫아 보자.'); });
      draw(false);
      say('스위치가 열려 있다. 모든 나침반 바늘이 북쪽(지구 자기장 방향)을 가리킨다.');
    },

    /* 눌러서 나침반 놓기 + 자기력선 */
    ms2721probe(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const CX = 280, CY = 220, A = 70, MAX = 14;
      let dir = 1, showL = false, list = [];
      const say = m => { O('msg').textContent = m; };
      API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, svg);
      const clip = API.mk('clipPath', {id: 'ms2721clip'}, svg); API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14}, clip);
      const gl = API.mk('g', {'clip-path': 'url(#ms2721clip)'}, svg);
      API.mk('line', {x1: CX, y1: CY - A, x2: CX, y2: CY + A, stroke: '#B8682E', 'stroke-width': 8, 'stroke-linecap': 'round'}, svg);
      const gw = API.mk('g', {}, svg);
      const gc = API.mk('g', {}, svg);
      API.mk('rect', {x: 6, y: 408, width: 340, height: 28, rx: 6, fill: '#F6F8FB'}, svg);
      T(svg, 16, 428, '코일을 반으로 자른 단면 (⊗ 들어감, ⊙ 나옴)', {size: 16, fill: '#5B6B7F'});
      function wires(){
        gw.innerHTML = '';
        [[CY - A, dir > 0 ? 'in' : 'out'], [CY + A, dir > 0 ? 'out' : 'in']].forEach(([y, t]) => {
          API.mk('circle', {cx: CX, cy: y, r: 11, fill: '#FFFFFF', stroke: '#333', 'stroke-width': 2.5}, gw);
          if (t === 'out') API.mk('circle', {cx: CX, cy: y, r: 3, fill: '#333'}, gw);
          else { API.mk('line', {x1: CX - 6, y1: y - 6, x2: CX + 6, y2: y + 6, stroke: '#333', 'stroke-width': 2.5}, gw); API.mk('line', {x1: CX + 6, y1: y - 6, x2: CX - 6, y2: y + 6, stroke: '#333', 'stroke-width': 2.5}, gw); }
        });
      }
      function lines(){
        gl.innerHTML = '';
        if (!showL) return;
        const col = '#4C7BD9';
        [1.1, 1.35, 1.75, 2.5, 3.8].forEach(f => {
          const c = A * f, r = Math.sqrt(c * c - A * A);
          [1, -1].forEach(side => {
            const cy = CY - side * c;
            API.mk('circle', {cx: CX, cy, r, fill: 'none', stroke: col, 'stroke-width': 2, opacity: 0.85}, gl);
            [-1, 1].forEach(sx => {
              const x = CX + sx * r; if (x < 8 || x > 552 || cy < 8 || cy > 432) return;
              const up = side * sx * dir < 0;
              arrow(API, gl, x, up ? cy + 9 : cy - 9, x, up ? cy - 9 : cy + 9, col, 2.4);
            });
          });
        });
      }
      function place(x, y){
        const mx = x - CX, my = CY - y;
        const [bx, by] = field(mx, my, A, dir);
        const c = compass(API, gc, x, y, 20); c.set(ang(bx, by), false);
        list.push({x, y, c, g: gc.lastChild});
        if (list.length > MAX) { const o = list.shift(); o.g.remove(); }
      }
      function redraw(){
        const pts = list.map(o => [o.x, o.y]); gc.innerHTML = ''; list = [];
        pts.forEach(([x, y]) => place(x, y));
      }
      svg.addEventListener('click', ev => {
        const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        if (Math.abs(p.x - CX) < 26 && Math.abs(p.y - CY) < A + 26) return say('코일 바로 위에는 놓을 수 없다. 조금 떨어진 곳을 눌러 보자.');
        if (p.x < 22 || p.x > 538 || p.y < 22 || p.y > 410) return;
        place(p.x, p.y);
        const inside = Math.abs(p.y - CY) < A && Math.abs(p.x - CX) < 90;
        say(`나침반 ${list.length}개를 놓았다. ` + (inside ? '코일 안쪽 가까이에서는 바늘이 코일의 축과 나란하다.' : '위치에 따라 N극이 가리키는 방향이 다르다.'));
      });
      O('lines').addEventListener('click', () => { showL = !showL; O('lines').classList.toggle('on', showL); O('lines').textContent = showL ? '자기력선 숨기기' : '자기력선 보기'; lines(); say(showL ? '나침반 바늘이 자기력선의 방향(화살표)을 따라 늘어선다. 코일 안쪽은 한 방향, 바깥쪽은 돌아 나간다.' : '자기력선을 숨겼다.'); });
      O('rev').addEventListener('click', () => { dir = -dir; wires(); lines(); redraw(); say('전류의 방향을 바꾸었다. 모든 나침반과 자기력선의 방향이 반대로 바뀌었다.'); });
      O('clear').addEventListener('click', () => { gc.innerHTML = ''; list = []; say('나침반을 모두 지웠다. 다시 눌러 놓아 보자.'); });
      wires();
      [[120, 220], [440, 220], [280, 70], [280, 370]].forEach(([x, y]) => place(x, y));
      say('코일 주위를 눌러 나침반을 더 놓아 보자.');
    }
  };
})();

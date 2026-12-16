/* 3-1-1 빛의 반사와 굴절 — 실험실 (덱 접두어 ms2311) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const D = Math.PI / 180;
  const arrow = (API, g, x1, y1, x2, y2, col, w) => { API.mk('line', {x1, y1, x2, y2, stroke: col, 'stroke-width': w}, g);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    API.mk('path', {d: `M${mx + ux * 9} ${my + uy * 9} L${mx - ux * 7 - uy * 7} ${my - uy * 7 + ux * 7} L${mx - ux * 7 + uy * 7} ${my - uy * 7 - ux * 7} Z`, fill: col}, g); };
  const arc = (API, g, cx, cy, r, a1, a2, col) => { /* 각도: 위쪽 법선 기준, 왼쪽 음수 */
    const p = a => [cx + r * Math.sin(a * D), cy - r * Math.cos(a * D)], [x1, y1] = p(a1), [x2, y2] = p(a2);
    API.mk('path', {d: `M${x1} ${y1} A${r} ${r} 0 0 ${a2 > a1 ? 1 : 0} ${x2} ${y2}`, fill: 'none', stroke: col, 'stroke-width': 3}, g); };

  window.DECK_LABS = {
    /* 98쪽 해 보기: 빛의 반사 관찰 */
    ms2311reflect(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const CX = 300, CY = 360, R = 230; let th = 30, rec = [];
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#1E2533'}, g);
        API.mk('path', {d: `M${CX - R} ${CY} A${R} ${R} 0 0 1 ${CX + R} ${CY}`, fill: '#2B3447', stroke: '#5B6B8E', 'stroke-width': 2}, g);
        for (let a = -90; a <= 90; a += 10) { const x1 = CX + R * Math.sin(a * D), y1 = CY - R * Math.cos(a * D), x2 = CX + (R - 12) * Math.sin(a * D), y2 = CY - (R - 12) * Math.cos(a * D); API.mk('line', {x1, y1, x2, y2, stroke: '#9AA6B2', 'stroke-width': 1.5}, g); }
        API.mk('rect', {x: CX - 250, y: CY, width: 500, height: 14, fill: '#BFD9EE', stroke: '#E6EEF6'}, g);
        API.mk('line', {x1: CX, y1: CY, x2: CX, y2: CY - R, stroke: '#FFFFFF', 'stroke-width': 2, 'stroke-dasharray': '8 6'}, g);
        const sx = CX - R * Math.sin(th * D), sy = CY - R * Math.cos(th * D), rx = CX + R * Math.sin(th * D), ry = sy;
        API.mk('rect', {x: sx - 16, y: sy - 10, width: 32, height: 20, rx: 4, fill: '#9AA6B2', transform: `rotate(${90 - th} ${sx} ${sy})`}, g);
        arrow(API, g, sx, sy, CX, CY, '#FF5252', 4); arrow(API, g, CX, CY, rx, ry, '#FF8A80', 4);
        arc(API, g, CX, CY, 70, -th, 0, '#FFD54F'); arc(API, g, CX, CY, 84, 0, th, '#80DEEA');
        T(g, 544, 30, `입사각 ${th}°`, {size: 18, anchor: 'end', weight: 700, fill: '#FFD54F'});
        T(g, 544, 56, `반사각 ${th}°`, {size: 18, anchor: 'end', weight: 700, fill: '#80DEEA'});
        T(g, CX + 6, CY - R - 6, '법선', {size: 16, fill: '#FFFFFF'}); T(g, CX + 200, CY + 36, '거울', {size: 16, fill: '#BFD9EE'});
        T(g, 16, 30, '기록', {size: 17, weight: 700, fill: '#FFFFFF'});
        rec.forEach(([a, b], k) => T(g, 16, 56 + k * 24, `${k + 1}) 입사각 ${a}° → 반사각 ${b}°`, {size: 16, fill: '#E6EEF6'}));
      }
      const set = v => { th = Math.max(10, Math.min(80, v)); draw(); say(`레이저를 ${th}°로 비추었다. 각도를 재어 기록해 보자.`); };
      O('dec').addEventListener('click', () => set(th - 10));
      O('inc').addEventListener('click', () => set(th + 10));
      O('meas').addEventListener('click', () => {
        if (rec.some(r => r[0] === th)) { say('이 각도는 이미 기록했다. 각도를 바꿔 보자.'); return; }
        if (rec.length >= 5) rec.shift(); rec.push([th, th]); draw();
        say(rec.length >= 3 ? '입사각과 반사각의 크기가 항상 같다! (빛의 반사 법칙)' : `기록: 입사각 ${th}°, 반사각 ${th}°. 다른 각도도 재어 보자.`);
      });
      O('reset').addEventListener('click', () => { th = 30; rec = []; draw(); say('각도를 바꾸며 입사각과 반사각을 재어 보자.'); });
      draw(); say('각도를 바꾸며 입사각과 반사각을 재어 보자.');
    },

    /* 99쪽 스스로 확인하기 3: 거울 미로 (미로 모양은 제작자 설정) */
    ms2311maze(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const C = 6, Rw = 4, S = 76, X0 = 52, Y0 = 50;
      const WALL = [[1, 2], [4, 1], [5, 1], [2, 1]], TGT = [5, 3];
      const SPOT = {A: [3, 0], B: [3, 3], C: [1, 0]}, ORI = ['', '/', '\\'];
      let m = {A: 0, B: 0, C: 0};
      const say = s => { O('msg').textContent = s; };
      const cx = c => X0 + c * S + S / 2, cy = r => Y0 + r * S + S / 2;
      function trace(){
        let c = -1, r = 0, dc = 1, dr = 0; const pts = [[X0 - 30, cy(0)]]; let end = 'out';
        for (let k = 0; k < 40; k++) {
          c += dc; r += dr;
          if (c < 0 || c >= C || r < 0 || r >= Rw) { pts.push([cx(c - dc) + dc * S / 2, cy(r - dr) + dr * S / 2]); break; }
          if (WALL.some(([a, b]) => a === c && b === r)) { pts.push([cx(c) - dc * S / 2, cy(r) - dr * S / 2]); end = 'wall'; break; }
          if (c === TGT[0] && r === TGT[1]) { pts.push([cx(c), cy(r)]); end = 'hit'; break; }
          const sp = Object.keys(SPOT).find(k2 => SPOT[k2][0] === c && SPOT[k2][1] === r), o = sp ? ORI[m[sp]] : '';
          if (o) { pts.push([cx(c), cy(r)]); if (o === '/') [dc, dr] = [-dr, -dc]; else [dc, dr] = [dr, dc]; }
        }
        return {pts, end};
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        for (let r = 0; r < Rw; r++) for (let c = 0; c < C; c++) API.mk('rect', {x: X0 + c * S, y: Y0 + r * S, width: S, height: S, fill: '#F6F8FB', stroke: '#DDE3EA'}, g);
        WALL.forEach(([c, r]) => API.mk('rect', {x: X0 + c * S + 4, y: Y0 + r * S + 4, width: S - 8, height: S - 8, rx: 6, fill: '#5B6B8E'}, g));
        API.mk('circle', {cx: cx(TGT[0]), cy: cy(TGT[1]), r: 24, fill: '#E9A23B'}, g); T(g, cx(TGT[0]), cy(TGT[1]) + 6, '물체', {size: 16, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        Object.entries(SPOT).forEach(([k, [c, r]]) => { API.mk('rect', {x: X0 + c * S + 6, y: Y0 + r * S + 6, width: S - 12, height: S - 12, rx: 8, fill: 'none', stroke: '#2E9E6A', 'stroke-width': 2, 'stroke-dasharray': '6 4'}, g);
          T(g, X0 + c * S + S / 2, Y0 + r * S + 22, k, {size: 16, anchor: 'middle', weight: 700, fill: '#2E9E6A'});
          const o = ORI[m[k]]; if (o) { const h = S / 2 - 10, d = o === '/' ? `M${cx(c) - h} ${cy(r) + h} L${cx(c) + h} ${cy(r) - h}` : `M${cx(c) - h} ${cy(r) - h} L${cx(c) + h} ${cy(r) + h}`; API.mk('path', {d, stroke: '#1F6FB2', 'stroke-width': 7, 'stroke-linecap': 'round'}, g); } });
        const t = trace();
        API.mk('polyline', {points: t.pts.map(p => p.join(',')).join(' '), fill: 'none', stroke: '#E53935', 'stroke-width': 4}, g);
        T(g, X0 - 40, cy(0) - 20, '빛', {size: 16, weight: 700, fill: '#E53935'});
        T(g, 280, 400, t.end === 'hit' ? '빛이 물체에 도달했다!' : t.end === 'wall' ? '빛이 벽에 막혔다.' : '빛이 미로 밖으로 나갔다.', {size: 20, anchor: 'middle', weight: 700, fill: t.end === 'hit' ? '#2E7D32' : '#C62828'});
        return t.end;
      }
      ['A', 'B', 'C'].forEach(k => O(k).addEventListener('click', () => { m[k] = (m[k] + 1) % 3; const e = draw();
        say(`${k} 자리: ${ORI[m[k]] ? `거울 ${ORI[m[k]]} 놓음` : '거울 없음'}. ${e === 'hit' ? '성공! 반사 법칙으로 빛의 길을 바꾸었다.' : '빛의 경로를 따라가 보자.'}`); }));
      O('reset').addEventListener('click', () => { m = {A: 0, B: 0, C: 0}; draw(); say('A, B, C 자리를 눌러 거울을 놓거나 방향을 바꿔 보자.'); });
      draw(); say('A, B, C 자리를 눌러 거울을 놓거나 방향을 바꿔 보자.');
    },

    /* 100쪽 해 보기: 빛의 굴절 관찰 (굴절 각도는 정량 법칙을 다루지 않고 관찰값처럼 보여 줌) */
    ms2311refract(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const CX = 300, CY = 210, L = 200; let th = 40, rec = [];
      const say = s => { O('msg').textContent = s; };
      const rf = a => Math.round(Math.asin(Math.sin(a * D) / 1.33) / D);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: CY, rx: 14, fill: '#2A2F3A'}, g);
        API.mk('rect', {x: 0, y: CY, width: 560, height: 440 - CY, fill: '#CFE6F7'}, g);
        API.mk('line', {x1: CX, y1: 20, x2: CX, y2: 420, stroke: '#9AA6B2', 'stroke-width': 2, 'stroke-dasharray': '8 6'}, g);
        const r = rf(th), sx = CX - L * Math.sin(th * D), sy = CY - L * Math.cos(th * D), ex = CX + L * Math.sin(r * D), ey = CY + L * Math.cos(r * D);
        arrow(API, g, sx, sy, CX, CY, '#FF5252', 4); arrow(API, g, CX, CY, ex, ey, '#E53935', 4);
        if (th > 0) { arc(API, g, CX, CY, 60, -th, 0, '#FFD54F');
          const p = a => [CX + 70 * Math.sin(a * D), CY + 70 * Math.cos(a * D)], [x1, y1] = p(r), [x2, y2] = [CX, CY + 70];
          API.mk('path', {d: `M${x1} ${y1} A70 70 0 0 1 ${x2} ${y2}`, fill: 'none', stroke: '#1F6FB2', 'stroke-width': 3}, g); }
        T(g, CX - 12, CY - 76, `입사각 ${th}°`, {size: 17, anchor: 'end', weight: 700, fill: '#FFD54F'});
        T(g, CX + 14, CY + 104, `굴절각 약 ${r}°`, {size: 17, weight: 700, fill: '#1F3A5F'});
        T(g, 20, CY - 14, '공기', {size: 17, fill: '#FFFFFF'}); T(g, 20, CY + 30, '물', {size: 17, fill: '#1F3A5F'});
        T(g, 380, 30, '기록', {size: 17, weight: 700, fill: '#FFFFFF'});
        rec.forEach(([a, b], k) => T(g, 380, 56 + k * 24, `${a}° → 약 ${b}°`, {size: 16, fill: '#E6EEF6'}));
      }
      const set = v => { th = Math.max(0, Math.min(80, v)); draw(); say(th === 0 ? '수면에 수직으로 비추면 꺾이지 않고 곧게 들어간다.' : `입사각 ${th}°. 물속에서 빛이 법선 쪽으로 꺾인다.`); };
      O('dec').addEventListener('click', () => set(th - 10));
      O('inc').addEventListener('click', () => set(th + 10));
      O('meas').addEventListener('click', () => {
        if (rec.some(x => x[0] === th)) { say('이 각도는 이미 기록했다.'); return; }
        if (rec.length >= 5) rec.shift(); rec.push([th, rf(th)]); draw();
        say(rec.length >= 3 ? '굴절각은 입사각보다 작고, 입사각이 커지면 굴절각도 커진다.' : '기록했다. 입사각을 바꿔 더 재어 보자.');
      });
      O('reset').addEventListener('click', () => { th = 40; rec = []; draw(); say('입사각을 바꾸며 굴절각을 관찰해 보자.'); });
      draw(); say('입사각을 바꾸며 굴절각을 관찰해 보자.');
    },

    /* 101쪽 그림 Ⅲ-4: 물을 부으면 보이는 동전 */
    ms2311coin(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const COIN = [230, 352], EYE = [470, 90], SURF = 230, WL = 200, WR = 360, TOP = 200, BOT = 365;
      let full = false;
      const say = s => { O('msg').textContent = s; };
      function surfPt(){ let best = null; for (let x = 200; x <= 360; x += 0.2) { const a = Math.atan2(x - COIN[0], COIN[1] - SURF), s = 1.33 * Math.sin(a); if (Math.abs(s) >= 1) continue; const b = Math.asin(s), t = Math.atan2(EYE[0] - x, SURF - EYE[1]), d = Math.abs(b - t); if (!best || d < best[0]) best = [d, x]; } return best[1]; }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        if (full) API.mk('rect', {x: WL, y: SURF, width: WR - WL, height: BOT - SURF, fill: '#CFE6F7'}, g);
        API.mk('path', {d: `M${WL} ${TOP} L${WL} ${BOT} L${WR} ${BOT} L${WR} ${TOP}`, fill: 'none', stroke: '#5B6B8E', 'stroke-width': 6}, g);
        API.mk('ellipse', {cx: COIN[0], cy: COIN[1] + 4, rx: 18, ry: 5, fill: '#E9B949', stroke: '#B8860B'}, g);
        API.mk('ellipse', {cx: EYE[0], cy: EYE[1], rx: 22, ry: 13, fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 3}, g); API.mk('circle', {cx: EYE[0] - 6, cy: EYE[1] + 2, r: 6, fill: '#3B4A5E'}, g);
        T(g, EYE[0], EYE[1] - 24, '눈', {size: 16, anchor: 'middle', weight: 700});
        T(g, COIN[0], BOT + 30, '동전', {size: 16, anchor: 'middle'});
        if (!full) {
          const yw = COIN[1] + (WR - COIN[0]) * (EYE[1] - COIN[1]) / (EYE[0] - COIN[0]);
          API.mk('line', {x1: COIN[0], y1: COIN[1], x2: WR, y2: yw, stroke: '#E53935', 'stroke-width': 4}, g);
          API.mk('line', {x1: WR, y1: yw, x2: EYE[0], y2: EYE[1], stroke: '#E53935', 'stroke-width': 2, 'stroke-dasharray': '6 6', opacity: 0.5}, g);
          T(g, WR + 12, yw + 6, '컵에 막힘', {size: 16, weight: 700, fill: '#C62828'});
        } else {
          const px = surfPt();
          arrow(API, g, COIN[0], COIN[1], px, SURF, '#E53935', 4); arrow(API, g, px, SURF, EYE[0], EYE[1], '#E53935', 4);
          const dx = EYE[0] - px, dy = EYE[1] - SURF, ax = px - dx * 0.66, ay = SURF - dy * 0.66;
          API.mk('line', {x1: px, y1: SURF, x2: ax, y2: ay, stroke: '#1F6FB2', 'stroke-width': 2, 'stroke-dasharray': '6 5'}, g); API.mk('ellipse', {cx: ax, cy: ay + 4, rx: 18, ry: 5, fill: 'none', stroke: '#1F6FB2', 'stroke-width': 2, 'stroke-dasharray': '4 3'}, g);
          T(g, ax - 24, ay - 8, '떠올라 보이는 동전', {size: 16, anchor: 'end', weight: 700, fill: '#1F6FB2'});
          T(g, 40, 150, '물', {size: 16, fill: '#1F6FB2'}); API.mk('line', {x1: 60, y1: 145, x2: WL - 4, y2: SURF + 20, stroke: '#9AA6B2'}, g);
        }
      }
      O('pour').addEventListener('click', () => { if (full) { say('이미 물을 부었다.'); return; } full = true; draw(); say('물을 부으니 동전에서 온 빛이 수면에서 굴절하여 눈에 들어온다. 동전이 보인다!'); });
      O('empty').addEventListener('click', () => { if (!full) { say('컵이 비어 있다.'); return; } full = false; draw(); say('물을 비웠다. 동전에서 온 빛이 컵 벽에 막혀 동전이 보이지 않는다.'); });
      draw(); say('지금은 동전에서 온 빛이 컵 벽에 막혀 동전이 보이지 않는다. 물을 부어 보자.');
    }
  };
})();

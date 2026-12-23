/* 5-1-1 빛을 받아들이는 눈 — 실험실 (덱 접두어 ms3511) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const line = (API, g, x1, y1, x2, y2, col, w, dash) => API.mk('line', Object.assign({x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, dash ? {'stroke-dasharray': dash} : {}), g);
  const RET = '#E59A9A', IR = '#7A5230';
  // 옆에서 본 눈(빛은 왼쪽에서 들어옴)
  function eyeSide(API, g, cx, cy, r, lensRx){
    API.mk('circle', {cx, cy, r, fill: '#F3F8FD', stroke: '#9AA5B1', 'stroke-width': 3}, g);
    const a = d => d * Math.PI / 180, p = (d, rr) => [cx + rr * Math.cos(a(d)), cy + rr * Math.sin(a(d))];
    const [x0, y0] = p(-70, r - 7), [x1, y1] = p(70, r - 7);
    API.mk('path', {d: `M${x0} ${y0} A${r - 7} ${r - 7} 0 0 1 ${x1} ${y1}`, fill: 'none', stroke: RET, 'stroke-width': 7}, g);
    const [bx, by] = p(18, r - 4);
    API.mk('path', {d: `M${bx - 4} ${by - 12} L${bx + 60} ${by - 4} L${bx + 60} ${by + 20} L${bx - 4} ${by + 12} Z`, fill: '#F2D27A', stroke: '#C9A43E', 'stroke-width': 2}, g);
    API.mk('circle', {cx: bx - 5, cy: by, r: 6, fill: '#C9A43E'}, g);
    API.mk('path', {d: `M${cx - r * 0.82} ${cy - r * 0.57} Q${cx - r * 1.22} ${cy} ${cx - r * 0.82} ${cy + r * 0.57}`, fill: '#EAF4FF', stroke: '#7FA7D6', 'stroke-width': 3}, g);
    const ix = cx - r * 0.78;
    API.mk('rect', {x: ix - 4, y: cy - r * 0.55, width: 8, height: r * 0.55 - 20, rx: 3, fill: IR}, g);
    API.mk('rect', {x: ix - 4, y: cy + 20, width: 8, height: r * 0.55 - 20, rx: 3, fill: IR}, g);
    API.mk('ellipse', {cx: cx - r * 0.62, cy, rx: lensRx || 16, ry: r * 0.33, fill: '#CFE6FA', stroke: '#5B8FC8', 'stroke-width': 2}, g);
    return {cornea: [cx - r * 1.05, cy - r * 0.25], iris: [ix, cy - r * 0.42], pupil: [ix, cy], lens: [cx - r * 0.62, cy], vit: [cx, cy - 20], ret: p(-40, r - 7), bs: [bx - 5, by], nerve: [bx + 40, by + 4]};
  }

  window.DECK_LABS = {
    /* 눈의 구조 */
    ms3511parts(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const P = [
        ['cornea', '각막', '눈의 가장 앞쪽을 덮는 투명한 막. 빛이 가장 먼저 지나간다.'],
        ['iris', '홍채', '동공의 크기를 조절하여 눈으로 들어오는 빛의 양을 조절한다.'],
        ['pupil', '동공', '홍채 가운데의 빈 공간. 빛이 이곳을 지나 눈 안으로 들어간다.'],
        ['lens', '수정체', '볼록 렌즈 모양으로 빛을 굴절시켜 망막에 상이 맺히게 한다. 두께가 조절된다.'],
        ['vit', '유리체', '눈 안을 채운 투명한 물질. 눈의 모양을 유지하고 빛이 지나간다.'],
        ['ret', '망막', '상이 맺히는 곳. 빛 자극을 받아들이는 시각세포가 있다.'],
        ['bs', '맹점', '시각신경이 모여 눈 밖으로 나가는 부분. 시각세포가 없어 상이 맺혀도 보이지 않는다.'],
        ['nerve', '시각신경', '시각세포가 받아들인 빛 자극을 뇌로 전달한다.']
      ];
      const say = s => { O('msg').textContent = s; };
      function draw(k){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const pts = eyeSide(API, g, 270, 210, 150, 16);
        if (k === undefined) { T(g, 280, 410, '버튼을 눌러 보자', {size: 18, anchor: 'middle', fill: '#5B6B7F'}); return; }
        const [x, y] = pts[P[k][0]];
        API.mk('circle', {cx: x, cy: y, r: 20, fill: 'none', stroke: '#C62828', 'stroke-width': 4}, g);
        T(g, 280, 410, P[k][1], {size: 26, anchor: 'middle', weight: 700, fill: '#C62828'});
        root.querySelectorAll('.ms3511-btns .btn').forEach((b, j) => b.classList.toggle('on', j === k));
      }
      P.forEach((p, k) => O('p' + k).addEventListener('click', () => { draw(k); say(`${p[1]}: ${p[2]}`); }));
      draw(); say('눈의 각 구조를 눌러 보자.');
    },

    /* 맹점 체험 */
    ms3511blind(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let k = 0;
      const BS = 5;                        // 이 숫자를 볼 때 토끼의 상이 맹점에 맺힘
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        // 검사지
        API.mk('rect', {x: 20, y: 20, width: 520, height: 80, rx: 10, fill: '#FFFFFF', stroke: '#9AA5B1', 'stroke-width': 2}, g);
        const vis = k !== BS;
        const rab = API.mk('g', {opacity: vis ? 1 : 0.08}, g);
        API.mk('ellipse', {cx: 60, cy: 72, rx: 18, ry: 15, fill: '#9E9E9E'}, rab);
        API.mk('ellipse', {cx: 52, cy: 46, rx: 5, ry: 15, fill: '#9E9E9E'}, rab);
        API.mk('ellipse', {cx: 68, cy: 46, rx: 5, ry: 15, fill: '#9E9E9E'}, rab);
        for (let i = 1; i <= 9; i++) {
          const x = 100 + i * 46;
          if (i === k) API.mk('circle', {cx: x, cy: 60, r: 18, fill: 'none', stroke: '#2F6FD0', 'stroke-width': 3}, g);
          T(g, x, 68, String(i), {size: 22, anchor: 'middle', weight: i === k ? 700 : 400});
        }
        if (k === 0) API.mk('circle', {cx: 60, cy: 62, r: 30, fill: 'none', stroke: '#2F6FD0', 'stroke-width': 3}, g);
        T(g, 280, 124, k === 0 ? '왼쪽 눈으로 토끼를 보고 있다' : `왼쪽 눈으로 숫자 ${k}을(를) 보고 있다`, {size: 17, anchor: 'middle', fill: '#2F6FD0', weight: 700});
        // 위에서 본 왼쪽 눈 (앞쪽이 위)
        const cx = 280, cy = 280, r = 110;
        API.mk('circle', {cx, cy, r, fill: '#F3F8FD', stroke: '#9AA5B1', 'stroke-width': 3}, g);
        API.mk('path', {d: `M${cx - r * 0.94} ${cy + r * 0.34} A${r - 6} ${r - 6} 0 0 0 ${cx + r * 0.94} ${cy + r * 0.34}`, fill: 'none', stroke: '#E59A9A', 'stroke-width': 7}, g);
        API.mk('ellipse', {cx, cy: cy - r * 0.62, rx: r * 0.3, ry: 12, fill: '#CFE6FA', stroke: '#5B8FC8', 'stroke-width': 2}, g);
        // 맹점(코 쪽 = 오른쪽): 각도
        const ang = d => (90 - d) * Math.PI / 180;    // d: 중심(아래)에서 오른쪽으로 잰 각
        const bsx = cx + (r - 6) * Math.cos(ang(30)), bsy = cy + (r - 6) * Math.sin(ang(30));
        API.mk('circle', {cx: bsx, cy: bsy, r: 9, fill: '#C9A43E'}, g);
        API.mk('path', {d: `M${bsx} ${bsy} L${bsx + 50} ${bsy + 40}`, stroke: '#C9A43E', 'stroke-width': 12, 'stroke-linecap': 'round'}, g);
        T(g, bsx + 40, bsy + 70, '맹점', {size: 16, anchor: 'middle', fill: '#8A6A1E', weight: 700});
        T(g, cx - r - 10, cy + r * 0.6, '망막', {size: 16, anchor: 'end', fill: '#B04A4A', weight: 700});
        // 토끼의 상 위치
        const d = k * 6, ix = cx + (r - 6) * Math.cos(ang(d)), iy = cy + (r - 6) * Math.sin(ang(d));
        line(API, g, cx - (k * 12), cy - r - 20, ix, iy, '#E0A500', 2, '5 4');
        API.mk('circle', {cx: ix, cy: iy, r: 7, fill: vis ? '#9E9E9E' : '#C62828', stroke: '#2E2E2E', 'stroke-width': 1}, g);
        T(g, ix - 14, iy + 26, '토끼의 상', {size: 15, anchor: 'end', fill: vis ? '#5B6B7F' : '#C62828', weight: 700});
      }
      O('next').addEventListener('click', () => {
        if (k >= 9) { say('끝까지 보았다. 처음으로를 눌러 다시 해 보자.'); return; }
        k++; draw();
        if (k === BS) say(`숫자 ${k}을(를) 볼 때 토끼가 사라졌다! 토끼의 상이 맹점에 맺혔다. 맹점에는 시각세포가 없어 빛 자극이 뇌로 전달되지 않는다.`);
        else if (k > BS) say(`숫자 ${k}: 토끼의 상이 맹점을 벗어나 다시 보인다.`);
        else say(`숫자 ${k}: 토끼의 상이 망막의 시각세포에 맺혀 토끼가 보인다.`);
      });
      O('reset').addEventListener('click', () => { k = 0; draw(); say('토끼를 보고 있다. 다음 숫자 보기를 눌러 보자.'); });
      draw(); say('토끼를 보고 있다. 다음 숫자 보기를 눌러 보자.');
    },

    /* 밝기와 거리 조절 */
    ms3511adj(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let bright = false, near = false;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: bright ? '#FFF8E1' : '#E3E7EE'}, g);
        T(g, 280, 34, bright ? '☀ 주변이 밝다' : '☾ 주변이 어둡다', {size: 19, anchor: 'middle', weight: 700, fill: bright ? '#B07D00' : '#3D4A63'});
        // 정면
        API.mk('ellipse', {cx: 140, cy: 150, rx: 110, ry: 64, fill: '#FFFFFF', stroke: '#9AA5B1', 'stroke-width': 3}, g);
        API.mk('circle', {cx: 140, cy: 150, r: 54, fill: '#8A5A34'}, g);
        API.mk('circle', {cx: 140, cy: 150, r: bright ? 14 : 38, fill: '#1E1E1E'}, g);
        T(g, 140, 240, '정면에서 본 눈', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        T(g, 140, 266, bright ? '동공이 작아짐' : '동공이 커짐', {size: 18, anchor: 'middle', weight: 700, fill: bright ? '#C62828' : '#2F6FD0'});
        // 옆면
        const cx = 420, cy = 170, r = 90;
        API.mk('circle', {cx, cy, r, fill: '#F3F8FD', stroke: '#9AA5B1', 'stroke-width': 3}, g);
        API.mk('path', {d: `M${cx + 55} ${cy - 70} A${r - 6} ${r - 6} 0 0 1 ${cx + 55} ${cy + 70}`, fill: 'none', stroke: '#E59A9A', 'stroke-width': 7}, g);
        API.mk('ellipse', {cx: cx - 55, cy, rx: near ? 22 : 9, ry: near ? 34 : 38, fill: '#CFE6FA', stroke: '#5B8FC8', 'stroke-width': 2}, g);
        T(g, cx, 290, near ? '가까이 있는 물체' : '멀리 있는 물체', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        T(g, cx, 316, near ? '수정체가 두꺼워짐' : '수정체가 얇아짐', {size: 18, anchor: 'middle', weight: 700, fill: near ? '#C62828' : '#2F6FD0'});
        API.mk('rect', {x: 60, y: 350, width: 440, height: 30, rx: 6, fill: '#FFFFFF', stroke: '#C9D3DE', 'stroke-width': 1}, g);
        API.mk('rect', {x: 60, y: 350, width: bright ? 90 : 340, height: 30, rx: 6, fill: '#E0A500'}, g);
        T(g, 280, 404, '눈으로 들어오는 빛의 양(동공 크기 기준)', {size: 15, anchor: 'middle', fill: '#5B6B7F'});
      }
      O('dark').addEventListener('click', () => { bright = false; draw(); say('어두워지면 홍채가 축소하여 동공이 커진다 → 들어오는 빛의 양 증가.'); });
      O('bright').addEventListener('click', () => { bright = true; draw(); say('밝아지면 홍채가 확장하여 동공이 작아진다 → 들어오는 빛의 양 감소.'); });
      O('far').addEventListener('click', () => { near = false; draw(); say('멀리 있는 물체를 볼 때는 수정체가 얇아져 망막에 상이 정확히 맺힌다.'); });
      O('near').addEventListener('click', () => { near = true; draw(); say('가까이 있는 물체를 볼 때는 수정체가 두꺼워져 망막에 상이 정확히 맺힌다.'); });
      draw(); say('밝기와 거리를 바꿔 보자.');
    }
  };
})();

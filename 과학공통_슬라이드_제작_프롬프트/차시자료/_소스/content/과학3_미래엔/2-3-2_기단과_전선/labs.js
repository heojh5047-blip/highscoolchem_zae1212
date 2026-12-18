/* 2-3-2 기단과 전선 — 실험실 (덱 접두어 ms3232) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 계절과 기단 */
    ms3232mass(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const M = [
        {n: '시베리아 기단', p: '한랭 건조', w: '춥고 건조한 날씨', x: 20, y: 20, c: '#3E6FB0'},
        {n: '양쯔강 기단', p: '온난 건조', w: '건조한 날씨', x: 20, y: 300, c: '#C77B3E'},
        {n: '오호츠크해 기단', p: '한랭 다습', w: '동해안의 저온 현상', x: 350, y: 20, c: '#4C8DB8'},
        {n: '북태평양 기단', p: '고온 다습', w: '무덥고 습한 날씨', x: 350, y: 300, c: '#C8553D'}];
      const SN = ['겨울', '봄·가을', '초여름', '여름'];
      let s = -1, pick = -1;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#EEF3F8'}, g);
        API.mk('ellipse', {cx: 280, cy: 220, rx: 40, ry: 72, fill: '#9BC48A', stroke: '#5B6B7F', 'stroke-width': 2}, g);
        T(g, 280, 228, '우리나라', {size: 18, anchor: 'middle'});
        M.forEach((m, i) => {
          const on = (pick === i);
          API.mk('rect', {x: m.x, y: m.y, width: 190, height: 120, rx: 14, fill: m.c, opacity: (pick < 0 || on) ? 1 : 0.35, stroke: on ? '#2E2E2E' : 'none', 'stroke-width': 4}, g);
          T(g, m.x + 95, m.y + 36, m.n, {size: 20, anchor: 'middle', fill: '#FFFFFF', weight: 700});
          T(g, m.x + 95, m.y + 70, m.p, {size: 18, anchor: 'middle', fill: '#FFFFFF'});
          if (on) { const cx = m.x + 95, cy = m.y + 60, tx = 280 + (cx < 280 ? -36 : 36), ty = 220 + (cy < 220 ? -50 : 50);
            API.mk('line', {x1: cx < 280 ? m.x + 190 : m.x, y1: cy < 220 ? m.y + 120 : m.y, x2: tx, y2: ty, stroke: '#2E2E2E', 'stroke-width': 4}, g); }
        });
        T(g, 280, 136, s >= 0 ? `계절: ${SN[s]}` : '계절을 고르자', {size: 20, anchor: 'middle', weight: 700});
        SN.forEach((_, i) => O('s' + i).classList.toggle('on', i === s));
        M.forEach((_, i) => O('m' + i).classList.toggle('on', i === pick));
      }
      const ANS = [0, 1, 2, 3];
      SN.forEach((_, i) => O('s' + i).addEventListener('click', () => { s = i; pick = -1; draw(); say(`${SN[i]}에 영향을 주는 기단을 골라 보자.`); }));
      M.forEach((m, i) => O('m' + i).addEventListener('click', () => {
        pick = i; draw();
        if (s < 0) return say(`${m.n}: ${m.p}. 영향을 받으면 ${m.w}가 나타난다. 계절을 먼저 고르면 짝 짓기를 할 수 있다.`);
        say(ANS[s] === i ? `정답! ${SN[s]}에는 ${m.n}(${m.p})의 영향으로 ${m.w}가 나타난다.` : `${m.n}은 ${m.p}하다. ${SN[s]} 날씨와 맞지 않는다. 다시 골라 보자.`);
      }));
      draw(); say('계절을 고른 뒤 그 계절에 영향을 주는 기단을 눌러 보자.');
    },

    /* 전선이 다가올 때 */
    ms3232front(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const GY = 380, VX = 430;
      let type = 'cold', xf = 0, step = 0;
      const START = {cold: 150, warm: -100}, DX = {cold: 70, warm: 90};
      const say = m => { O('msg').textContent = m; };
      const wy = d => GY - 240 * Math.pow(d / 360, 1.2); // 온난 전선면 높이
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#E8F2FB'}, g);
        if (type === 'cold') {
          API.mk('path', {d: `M${xf} ${GY} Q${xf - 60} ${GY - 80} ${xf - 110} 110 L-10 110 L-10 ${GY} Z`, fill: '#BFD6F2'}, g);
          API.mk('path', {d: `M${xf} ${GY} Q${xf - 60} ${GY - 80} ${xf - 110} 110`, fill: 'none', stroke: '#2F6FD0', 'stroke-width': 3}, g);
          API.mk('path', {d: `M${xf - 30} 300 Q${xf - 50} 250 ${xf - 20} 230 Q${xf - 30} 160 ${xf + 15} 165 Q${xf + 30} 110 ${xf + 60} 160 Q${xf + 90} 200 ${xf + 70} 300 Z`, fill: '#FFFFFF', stroke: '#B5C4D3', 'stroke-width': 2}, g);
          for (let i = 0; i < 5; i++) API.mk('line', {x1: xf - 15 + i * 16, y1: 310, x2: xf - 20 + i * 16, y2: GY - 6, stroke: '#2F6FD0', 'stroke-width': 2, 'stroke-dasharray': '6 5'}, g);
          T(g, Math.max(70, xf - 160), 250, '찬 공기', {size: 18, anchor: 'middle', fill: '#2F6FD0'});
        } else {
          let d = `M${xf} ${GY}`; for (let k = 10; k <= 380; k += 10) d += ` L${xf + k} ${wy(k).toFixed(1)}`;
          API.mk('path', {d: d + ` L${xf + 380} ${GY} Z`, fill: '#BFD6F2'}, g);
          API.mk('path', {d, fill: 'none', stroke: '#C62828', 'stroke-width': 3}, g);
          [40, 110, 190, 280, 360].forEach(k => { const x = xf + k, y = wy(k) - 22; if (x > -60 && x < 620) API.mk('rect', {x: x - 45, y: y - 10, width: 90, height: 20, rx: 10, fill: '#FFFFFF', stroke: '#B5C4D3', 'stroke-width': 2}, g); });
          for (let i = 0; i < 9; i++) { const x = xf + 10 + i * 18; API.mk('line', {x1: x, y1: wy(x - xf) + 4, x2: x - 4, y2: GY - 6, stroke: '#2F6FD0', 'stroke-width': 2, 'stroke-dasharray': '6 5'}, g); }
          T(g, Math.max(70, xf - 90), 200, '따뜻한 공기', {size: 18, anchor: 'middle', fill: '#C62828'});
        }
        API.mk('rect', {x: 0, y: GY, width: 560, height: 60, fill: '#9BC48A'}, g);
        // 마을
        API.mk('path', {d: `M${VX - 18} ${GY} L${VX - 18} ${GY - 22} L${VX} ${GY - 38} L${VX + 18} ${GY - 22} L${VX + 18} ${GY} Z`, fill: '#8A6D3B'}, g);
        T(g, VX, GY + 30, '우리 마을', {size: 18, anchor: 'middle', weight: 700});
        T(g, 280, 36, type === 'cold' ? '한랭 전선 →' : '온난 전선 →', {size: 22, anchor: 'middle', weight: 700, fill: type === 'cold' ? '#2F6FD0' : '#C62828'});
        O('cold').classList.toggle('on', type === 'cold'); O('warm').classList.toggle('on', type === 'warm');
      }
      function sky(){
        const d = VX - xf;
        if (type === 'cold') {
          if (d > 60) return '아직 전선이 멀다. 마을은 따뜻한 공기 속에 있다.';
          if (d >= -40) return '전선이 마을을 지나며 높이 솟은 적운형 구름에서 소나기성 비가 쏟아진다.';
          return '전선이 지나갔다. 마을이 찬 공기 속에 들어가 기온이 낮아지고 비가 그쳤다.';
        }
        if (d > 360) return '아직 전선이 멀다. 하늘이 맑다.';
        if (d > 170) return `높은 곳에 층운형 구름이 보인다. 전선이 다가올수록 구름의 높이가 낮아진다.`;
        if (d >= 0) return '낮고 두꺼운 층운형 구름에서 넓은 범위에 걸쳐 비가 계속 내린다.';
        return '전선이 지나갔다. 마을이 따뜻한 공기 속에 들어가 기온이 높아지고 비가 그쳤다.';
      }
      const reset = () => { xf = START[type]; step = 0; draw(); say(sky() + ' 시간 보내기를 눌러 보자.'); };
      O('cold').addEventListener('click', () => { type = 'cold'; reset(); });
      O('warm').addEventListener('click', () => { type = 'warm'; reset(); });
      O('next').addEventListener('click', () => {
        if (VX - xf < -80) return say('관찰이 끝났다. 처음으로를 누르거나 다른 전선을 골라 보자.');
        xf += DX[type]; step++; draw(); say(sky());
      });
      O('reset').addEventListener('click', reset);
      reset();
    }
  };
})();

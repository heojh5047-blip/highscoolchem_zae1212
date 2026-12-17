/* 3-1-4 빛의 합성 — 실험실 (덱 접두어 ms2314) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const NAME = {'': '검은색', R: '빨간색', G: '초록색', B: '파란색', RG: '노란색', GB: '청록색', RB: '자홍색', RGB: '흰색'};
  const HEX = {'': '#141414', R: '#FF2A2A', G: '#22D04A', B: '#2F6BFF', RG: '#FFE53B', GB: '#2EE6E6', RB: '#FF3BEA', RGB: '#FFFFFF'};
  const key = s => ['R', 'G', 'B'].filter(c => s.includes(c)).join('');

  window.DECK_LABS = {
    /* 112쪽: 물체의 색 */
    ms2314color(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const LIGHT = {W: 'RGB', R: 'R', G: 'G', B: 'B'}, LNAME = {W: '백색광', R: '빨간색 빛', G: '초록색 빛', B: '파란색 빛'};
      const OBJ = [['장미꽃', 'R', 80], ['잎', 'G', 210], ['흰 종이', 'RGB', 340], ['바나나', 'RG', 470]];
      let L = 'W', ray = false;
      const say = s => { O('msg').textContent = s; };
      const seen = o => key([...o].filter(c => LIGHT[L].includes(c)).join(''));
      function shape(n, x, col){
        if (n === '장미꽃') { API.mk('line', {x1: x, y1: 330, x2: x, y2: 280, stroke: seenCol('G'), 'stroke-width': 5}, g); [0, 72, 144, 216, 288].forEach(a => API.mk('circle', {cx: x + 16 * Math.sin(a * Math.PI / 180), cy: 262 - 16 * Math.cos(a * Math.PI / 180), r: 13, fill: col}, g)); }
        else if (n === '잎') API.mk('path', {d: `M${x - 40} 320 Q${x} 220 ${x + 40} 250 Q${x + 10} 330 ${x - 40} 320 Z`, fill: col, stroke: '#555', 'stroke-width': 1}, g);
        else if (n === '흰 종이') API.mk('rect', {x: x - 40, y: 235, width: 80, height: 95, fill: col, stroke: '#777', 'stroke-width': 1}, g);
        else API.mk('path', {d: `M${x - 50} 260 Q${x} 340 ${x + 50} 250 Q${x} 310 ${x - 50} 260 Z`, fill: col, stroke: '#555', 'stroke-width': 1}, g);
      }
      const seenCol = o => HEX[seen(o)];
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#1A1F2B'}, g);
        const lc = HEX[LIGHT[L]];
        API.mk('path', {d: 'M280 50 L40 360 L520 360 Z', fill: lc, opacity: 0.12}, g);
        API.mk('circle', {cx: 280, cy: 46, r: 24, fill: lc}, g);
        T(g, 312, 54, `조명: ${LNAME[L]}`, {size: 18, weight: 700, fill: '#E6EEF6'});
        OBJ.forEach(([n, o, x]) => { const s = seen(o); shape(n, x, HEX[s]);
          T(g, x, 362, n, {size: 16, anchor: 'middle', fill: '#E6EEF6'});
          T(g, x, 400, NAME[s], {size: 18, anchor: 'middle', weight: 700, fill: s ? HEX[s] : '#9AA6B2'});
          if (ray) { if (s) { API.mk('line', {x1: x, y1: 225, x2: x, y2: 120, stroke: HEX[s], 'stroke-width': 5}, g); API.mk('path', {d: `M${x} 108 L${x - 9} 126 L${x + 9} 126 Z`, fill: HEX[s]}, g); }
            else T(g, x, 170, '반사 없음', {size: 16, anchor: 'middle', weight: 700, fill: '#9AA6B2'}); }
        });
        T(g, 280, 428, '아래 글자: 눈에 보이는 색', {size: 16, anchor: 'middle', fill: '#9AA6B2'});
      }
      ['W', 'R', 'G', 'B'].forEach(k => O(k).addEventListener('click', () => { L = k; ['W', 'R', 'G', 'B'].forEach(j => O(j).classList.toggle('on', j === k)); draw();
        say(k === 'W' ? '백색광 아래에서는 각 물체가 반사하는 빛의 색으로 보인다.' :
          `${LNAME[k]} 아래: ${OBJ.map(([n, o]) => `${n} ${NAME[seen(o)]}`).join(', ')}. 반사할 빛이 없으면 검은색으로 보인다.`); }));
      O('ray').addEventListener('click', () => { ray = !ray; O('ray').classList.toggle('on', ray); draw(); say(ray ? '화살표는 물체에서 반사되어 눈으로 가는 빛이다. 그 빛의 색이 물체의 색이다.' : '반사 빛 화살표를 껐다.'); });
      draw(); say('백색광 아래에서 네 물체의 색을 관찰해 보자. 조명을 바꾸면 어떻게 될까?');
    },

    /* 113쪽 해 보기: 빛의 합성 관찰 */
    ms2314mix(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const C = {R: [215, 175], G: [345, 175], B: [280, 285]}, CN = {R: '빨간색', G: '초록색', B: '파란색'};
      let on = {R: false, G: false, B: false}, seenPairs = new Set();
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#000000'}, g);
        const iso = API.mk('g', {style: 'isolation:isolate'}, g);
        ['R', 'G', 'B'].forEach(k => { if (on[k]) API.mk('circle', {cx: C[k][0], cy: C[k][1], r: 120, fill: HEX[k].replace('#FF2A2A', '#FF0000').replace('#22D04A', '#00FF00').replace('#2F6BFF', '#0000FF'), style: 'mix-blend-mode:screen'}, iso); });
        const k = key(['R', 'G', 'B'].filter(c => on[c]).join(''));
        if (on.R && on.G) T(g, 280, 140, '노란색', {size: 18, anchor: 'middle', weight: 700, fill: '#000'});
        if (on.R && on.B) T(g, 205, 268, '자홍색', {size: 18, anchor: 'middle', weight: 700, fill: '#000'});
        if (on.G && on.B) T(g, 355, 268, '청록색', {size: 18, anchor: 'middle', weight: 700, fill: '#000'});
        if (on.R && on.G && on.B) T(g, 280, 222, '흰색', {size: 18, anchor: 'middle', weight: 700, fill: '#000'});
        ['R', 'G', 'B'].forEach(c => { if (on[c]) T(g, C[c][0] + (c === 'R' ? -50 : c === 'G' ? 50 : 0), C[c][1] + (c === 'B' ? 70 : -40), CN[c], {size: 17, anchor: 'middle', weight: 700, fill: '#FFFFFF'}); });
        T(g, 16, 424, k ? `켠 손전등: ${['R', 'G', 'B'].filter(c => on[c]).map(c => CN[c]).join(' + ')}` : '스크린이 어둡다', {size: 17, fill: '#E6EEF6'});
        T(g, 544, 424, `찾은 조합 ${seenPairs.size} / 4`, {size: 17, anchor: 'end', fill: '#E6EEF6'});
      }
      const report = () => { const k = key(['R', 'G', 'B'].filter(c => on[c]).join(''));
        if (k.length >= 2) seenPairs.add(k); draw();
        if (!k) return say('모든 손전등이 꺼져 스크린이 어둡다.');
        if (k.length === 1) return say(`${NAME[k]} 빛만 비추고 있다. 다른 색 손전등도 켜 보자.`);
        say(`${k.split('').map(c => CN[c]).join(' + ')} → 겹친 곳은 ${NAME[k]}으로 보인다.${seenPairs.size === 4 ? ' 네 가지 조합을 모두 찾았다!' : ''}`); };
      ['R', 'G', 'B'].forEach(c => O(c).addEventListener('click', () => { on[c] = !on[c]; O(c).classList.toggle('on', on[c]); report(); }));
      O('all').addEventListener('click', () => { on = {R: true, G: true, B: true}; ['R', 'G', 'B'].forEach(c => O(c).classList.add('on')); report(); });
      O('off').addEventListener('click', () => { on = {R: false, G: false, B: false}; ['R', 'G', 'B'].forEach(c => O(c).classList.remove('on')); report(); });
      draw(); say('손전등을 하나씩 켜서 스크린에 비추어 보자. 두 가지 이상 켜면 겹친 곳의 색은?');
    },

    /* 114–115쪽 탐구: 영상 장치의 색 */
    ms2314pixel(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const LV = [0, 64, 128, 192, 255]; let v = {R: 4, G: 4, B: 0};
      const PRE = {c_yel: [4, 4, 0], c_cya: [0, 4, 4], c_mag: [4, 0, 4], c_wht: [4, 4, 4]};
      const say = s => { O('msg').textContent = s; };
      const rgb = () => `rgb(${LV[v.R]},${LV[v.G]},${LV[v.B]})`;
      const nm = () => { const on = ['R', 'G', 'B'].filter(c => v[c] > 0); if (on.every(c => v[c] === 4)) return NAME[on.join('')]; return on.length ? '새로운 색' : '검은색'; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F7F9FC'}, g);
        T(g, 120, 34, '화면의 모습', {size: 17, anchor: 'middle', weight: 700});
        API.mk('rect', {x: 30, y: 50, width: 180, height: 180, rx: 6, fill: rgb(), stroke: '#3B4A5E', 'stroke-width': 4}, g);
        API.mk('circle', {cx: 120, cy: 140, r: 22, fill: 'none', stroke: '#3B4A5E', 'stroke-width': 3}, g);
        API.mk('line', {x1: 142, y1: 140, x2: 250, y2: 80, stroke: '#3B4A5E', 'stroke-width': 2, 'stroke-dasharray': '6 4'}, g);
        API.mk('line', {x1: 142, y1: 140, x2: 250, y2: 400, stroke: '#3B4A5E', 'stroke-width': 2, 'stroke-dasharray': '6 4'}, g);
        T(g, 395, 34, '확대한 모습(화소)', {size: 17, anchor: 'middle', weight: 700});
        API.mk('rect', {x: 250, y: 50, width: 290, height: 350, fill: '#000000'}, g);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x0 = 262 + c * 92, y0 = 64 + r * 110;
          ['R', 'G', 'B'].forEach((k, j) => { const a = v[k] / 4; API.mk('rect', {x: x0 + j * 28, y: y0, width: 22, height: 96, rx: 4, fill: {R: '#FF0000', G: '#00FF00', B: '#0000FF'}[k], opacity: 0.08 + 0.92 * a}, g); }); }
        ['R', 'G', 'B'].forEach((k, j) => { const y = 270 + j * 40;
          T(g, 30, y + 18, {R: '빨강', G: '초록', B: '파랑'}[k], {size: 17, weight: 700});
          for (let s = 0; s < 4; s++) API.mk('rect', {x: 90 + s * 30, y, width: 24, height: 24, rx: 4, fill: s < v[k] ? {R: '#E53935', G: '#2E9E6A', B: '#1E5FD6'}[k] : '#DDE3EA'}, g); });
        T(g, 120, 418, `보이는 색: ${nm()}`, {size: 18, anchor: 'middle', weight: 700});
      }
      Object.keys(PRE).forEach(k => O(k).addEventListener('click', () => { [v.R, v.G, v.B] = PRE[k]; draw();
        const on = ['R', 'G', 'B'].filter(c => v[c] > 0).map(c => ({R: '빨간색', G: '초록색', B: '파란색'})[c]);
        say(`${nm()} 화면을 확대하면 ${on.join(', ')} 화소${on.length === 3 ? '가 모두' : '만'} 빛난다. 이 빛들이 합성되어 ${nm()}으로 보인다.`); }));
      ['R', 'G', 'B'].forEach(k => O(k).addEventListener('click', () => { v[k] = (v[k] + 1) % 5; draw();
        say(`${({R: '빨간색', G: '초록색', B: '파란색'})[k]} 화소의 밝기를 ${v[k]}단계로 바꾸었다. 보이는 색: ${nm()}${nm() === '새로운 색' ? ' — 밝기를 다르게 하면 더 다양한 색을 만들 수 있다.' : ''}`); }));
      draw(); say('노란색 화면이다. 확대하면 빨간색과 초록색 화소만 빛난다.');
    }
  };
})();

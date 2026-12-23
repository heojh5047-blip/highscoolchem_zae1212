/* 6-1-1 세포분열과 염색체 — 실험실 (덱 접두어 ms3611) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {

    /* 정육면체 나누기 */
    ms3611cube(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let n = 1;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const L = 4 / n, V = 64, A = 6 * L * L * n ** 3, r = A / V;
        // 앞면 격자 + 윗면·옆면
        const x0 = 40, y0 = 110, s = 180, d = 70;
        API.mk('path', {d: `M${x0} ${y0} L${x0 + d} ${y0 - d} L${x0 + s + d} ${y0 - d} L${x0 + s} ${y0} Z`, fill: '#D9F0E0', stroke: '#2E9E6A', 'stroke-width': 2}, g);
        API.mk('path', {d: `M${x0 + s} ${y0} L${x0 + s + d} ${y0 - d} L${x0 + s + d} ${y0 + s - d} L${x0 + s} ${y0 + s} Z`, fill: '#9FD3AE', stroke: '#2E9E6A', 'stroke-width': 2}, g);
        API.mk('rect', {x: x0, y: y0, width: s, height: s, fill: '#BFE3C9', stroke: '#2E9E6A', 'stroke-width': 2}, g);
        for (let i = 1; i < n; i++) {
          const t = i / n;
          API.mk('line', {x1: x0 + s * t, y1: y0, x2: x0 + s * t, y2: y0 + s, stroke: '#2E9E6A', 'stroke-width': 1.5}, g);
          API.mk('line', {x1: x0, y1: y0 + s * t, x2: x0 + s, y2: y0 + s * t, stroke: '#2E9E6A', 'stroke-width': 1.5}, g);
          API.mk('line', {x1: x0 + s * t, y1: y0, x2: x0 + s * t + d, y2: y0 - d, stroke: '#2E9E6A', 'stroke-width': 1.2}, g);
          API.mk('line', {x1: x0 + d * t, y1: y0 - d * t, x2: x0 + s + d * t, y2: y0 - d * t, stroke: '#2E9E6A', 'stroke-width': 1.2}, g);
          API.mk('line', {x1: x0 + s, y1: y0 + s * t, x2: x0 + s + d, y2: y0 + s * t - d, stroke: '#2E9E6A', 'stroke-width': 1.2}, g);
          API.mk('line', {x1: x0 + s + d * t, y1: y0 - d * t, x2: x0 + s + d * t, y2: y0 + s - d * t, stroke: '#2E9E6A', 'stroke-width': 1.2}, g);
        }
        T(g, 160, 330, `세포 ${n ** 3}개 (한 변 ${L} cm)`, {size: 19, anchor: 'middle', weight: 700});
        // 막대그래프
        const bx = 360, base = 330;
        const bar = (x, v, max, col, lab, val) => { const h = v / max * 220; API.mk('rect', {x, y: base - h, width: 46, height: h, fill: col, rx: 4}, g); T(g, x + 23, base + 24, lab, {size: 15, anchor: 'middle'}); T(g, x + 23, base - h - 8, val, {size: 16, anchor: 'middle', weight: 700}); };
        bar(bx + 10, V, 384, '#90A4AE', '전체 부피', `${V}`); bar(bx + 100, A, 384, '#2E9E6A', '전체 표면적', `${A}`);
        API.mk('line', {x1: bx - 10, y1: base, x2: bx + 170, y2: base, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        T(g, 440, 400, `표면적 ÷ 부피 = ${r}`, {size: 20, anchor: 'middle', weight: 700, fill: '#E07B39'});
        T(g, 440, 425, '단위: cm³, cm²', {size: 14, anchor: 'middle', fill: '#5B6B7F'});
        root.querySelectorAll('.ms3611-btns .btn').forEach(b => b.classList.toggle('on', b.dataset.o === 'n' + n));
        say(n === 1 ? `부피 ${V} cm³, 표면적 ${A} cm². 부피에 대한 표면적의 비는 ${r}이다.` : `전체 부피는 ${V} cm³로 그대로인데 전체 표면적은 ${A} cm²로 늘었다. 부피에 대한 표면적의 비가 ${r}${Number.isInteger(r) ? "으로" : "로"} 커져 물질 교환에 유리하다.`);
      }
      [1, 2, 4].forEach(k => O('n' + k).addEventListener('click', () => { n = k; draw(); }));
      draw();
    },

    /* 염색체 구성 */
    ms3611kary(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let sex = 'f', showPair = false, sel = -1;
      const say = s => { O('msg').textContent = s; };
      const PAL = ['#5B8DD6', '#E57373'];
      function chrom(x, y, h, col, i, k){
        const el = API.mk('rect', {x, y: y - h, width: 11, height: h, rx: 5, fill: col, stroke: sel === i ? '#2E2E2E' : 'none', 'stroke-width': 2.5, style: 'cursor:pointer'}, g);
        el.addEventListener('click', () => { sel = i; draw(); say(i < 22 ? `${i + 1}번 상동염색체: 모양과 크기가 같고, 하나는 아버지, 하나는 어머니에게서 물려받았다.` : (sex === 'f' ? '성염색체 XX: 여자의 성염색체이다.' : '성염색체 XY: 남자의 성염색체로, 모양과 크기가 다르다.')); });
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 34, sex === 'f' ? '여자의 체세포 (46개)' : '남자의 체세포 (46개)', {size: 20, anchor: 'middle', weight: 700});
        for (let i = 0; i < 22; i++) {
          const col = i % 8, row = Math.floor(i / 8), x = 30 + col * 66, y = 130 + row * 125, h = Math.max(30, 86 - i * 2.6);
          if (showPair || sel === i) API.mk('rect', {x: x - 5, y: y - h - 6, width: 44, height: h + 12, rx: 6, fill: '#FFF1B8'}, g);
          chrom(x, y, h, PAL[0], i, 0); chrom(x + 18, y, h, PAL[1], i, 1);
          T(g, x + 14, y + 22, String(i + 1), {size: 15, anchor: 'middle'});
        }
        const x = 30 + 6 * 66, y = 380;
        API.mk('rect', {x: x - 14, y: y - 92, width: 100, height: 122, rx: 10, fill: showPair || sel === 22 ? '#FFF1B8' : '#FFFFFF', stroke: '#E07B39', 'stroke-width': 2}, g);
        chrom(x, y, 52, PAL[0], 22, 0);
        if (sex === 'f') chrom(x + 18, y, 52, PAL[1], 22, 1); else chrom(x + 18, y, 24, PAL[1], 22, 1);
        T(g, x + 2, y + 22, sex === 'f' ? 'X' : 'X', {size: 15, anchor: 'middle', weight: 700}); T(g, x + 26, y + 22, sex === 'f' ? 'X' : 'Y', {size: 15, anchor: 'middle', weight: 700});
        T(g, x + 36, y - 66, '성염색체', {size: 15, anchor: 'middle', fill: '#E07B39', weight: 700});
        T(g, 30, 425, '상염색체 22쌍 + 성염색체 1쌍 = 23쌍', {size: 16, fill: '#5B6B7F'});
        root.querySelectorAll('.ms3611-btns .btn').forEach(b => b.classList.toggle('on', b.dataset.o === sex || (b.dataset.o === 'pair' && showPair)));
      }
      O('f').addEventListener('click', () => { sex = 'f'; sel = -1; draw(); say('여자의 체세포: 상염색체 22쌍과 성염색체 XX'); });
      O('m').addEventListener('click', () => { sex = 'm'; sel = -1; draw(); say('남자의 체세포: 상염색체 22쌍과 성염색체 XY'); });
      O('pair').addEventListener('click', () => { showPair = !showPair; draw(); say(showPair ? '쌍을 이루는 상동염색체를 노란색으로 표시했다. 하나는 아버지(파랑), 하나는 어머니(빨강)에게서 왔다.' : '표시를 껐다.'); });
      draw(); say('염색체를 눌러 보자.');
    }
  };
})();

/* 2-1-1 세포 — 실험실 (덱 접두어 ms1211) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 그림 Ⅱ-2(교과서 39쪽)의 구조와 기능을 눌러 확인. 퀴즈 문장은 39쪽 설명 바탕. */
    ms1211cell(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const P = {
        mem: ['세포막', '세포 안을 보호하고, 물질이 드나드는 것을 조절한다.'],
        nuc: ['핵', '유전물질이 들어 있어 세포의 생명활동을 조절한다.'],
        mit: ['마이토콘드리아', '양분을 이용하여 생명활동에 필요한 에너지를 만든다.'],
        chl: ['엽록체', '빛에너지를 흡수해 양분을 만드는 광합성을 한다.'],
        wal: ['세포벽', '두껍고 단단하여 세포의 형태를 유지하고 보호한다.']
      };
      const Q = [['에너지를 만드는 구조', 'mit', 0], ['생명활동을 조절하는 구조', 'nuc', 0], ['물질 출입을 조절하는 구조', 'mem', 1], ['광합성을 하는 구조', 'chl', 1], ['식물세포의 형태를 유지하는 구조', 'wal', 1]];
      let plant = false, sel = null, quiz = -1, score = 0;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function part(k, el){ el.setAttribute('style', 'cursor:pointer'); el.addEventListener('click', ev => { ev.stopPropagation(); pick(k); }); return el; }
      function draw(){
        g.innerHTML = '';
        const hl = k => sel === k ? {stroke: '#C99A06', 'stroke-width': 6} : {};
        if (!plant) {
          part('mem', API.mk('path', Object.assign({d: 'M70 220 Q60 70 250 50 Q470 40 490 200 Q500 380 280 400 Q80 410 70 220 Z', fill: '#FDE7E1', stroke: '#C2416B', 'stroke-width': 8}, hl('mem')), g));
        } else {
          part('wal', API.mk('rect', Object.assign({x: 50, y: 40, width: 460, height: 360, rx: 10, fill: '#C5E1A5', stroke: '#2E7D32', 'stroke-width': 10}, hl('wal')), g));
          part('mem', API.mk('rect', Object.assign({x: 74, y: 64, width: 412, height: 312, rx: 8, fill: '#EEF7E4', stroke: '#558B2F', 'stroke-width': 5}, hl('mem')), g));
          [[390, 120], [420, 300], [150, 320], [300, 330]].forEach(([x, y]) => part('chl', API.mk('ellipse', Object.assign({cx: x, cy: y, rx: 40, ry: 20, fill: '#3FA34D', stroke: '#1B5E20', 'stroke-width': 2}, hl('chl')), g)));
        }
        const nx = plant ? 200 : 260, ny = plant ? 170 : 210;
        part('nuc', API.mk('circle', Object.assign({cx: nx, cy: ny, r: 62, fill: '#D9CCF0', stroke: '#7A5AB8', 'stroke-width': 4}, hl('nuc')), g));
        API.mk('circle', {cx: nx, cy: ny, r: 20, fill: '#7A5AB8', 'pointer-events': 'none'}, g);
        (plant ? [[320, 200]] : [[390, 290], [150, 310], [380, 130]]).forEach(([x, y]) => part('mit', API.mk('ellipse', Object.assign({cx: x, cy: y, rx: 38, ry: 17, fill: '#F4B183', stroke: '#C26A00', 'stroke-width': 3}, hl('mit')), g)));
        T(g, 280, 432, plant ? '식물세포' : '동물세포', {size: 20, anchor: 'middle', weight: 700, fill: plant ? '#2E7D32' : '#C2416B'});
        O('ani').classList.toggle('on', !plant); O('pla').classList.toggle('on', plant); O('quiz').classList.toggle('on', quiz >= 0);
      }
      function ask(){ const q = Q[quiz]; plant = !!q[2]; sel = null; draw(); say(`퀴즈 ${quiz + 1}/5: ${q[0]}를 눌러 보자.${q[2] ? ' (식물세포)' : ''}`); }
      function pick(k){
        sel = k;
        if (quiz >= 0) {
          const q = Q[quiz];
          if (k === q[1]) { score++; quiz++; if (quiz >= Q.length) { quiz = -1; draw(); return say(`퀴즈 끝! ${score}/5 정답. 엽록체와 세포벽은 식물세포에만 있다.`); } draw(); say(`정답! ${P[k][0]}. 다음 문제로 넘어간다.`); setTimeout(ask, 900); }
          else { draw(); say(`${P[k][0]}은(는) 아니다. ${P[k][0]}: ${P[k][1]}`); }
          return;
        }
        draw(); say(`${P[k][0]}: ${P[k][1]}`);
      }
      O('ani').addEventListener('click', () => { plant = false; sel = null; quiz = -1; draw(); say('동물세포: 세포막, 핵, 마이토콘드리아를 눌러 보자.'); });
      O('pla').addEventListener('click', () => { plant = true; sel = null; quiz = -1; draw(); say('식물세포에는 엽록체와 세포벽이 더 있다. 눌러 보자.'); });
      O('quiz').addEventListener('click', () => { quiz = 0; score = 0; ask(); });
      draw(); say('세포 속 구조를 눌러 이름과 기능을 알아보자.');
    },

    /* 탐구(42–43쪽) 가상 현미경. 세포 모양은 관찰 결과(지도서 해설)를 단순화한 그림이며 배율별 크기는 비율만 맞춘 수업용. */
    ms1211scope(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const S = ['입안 상피세포(메틸렌 블루)', '검정말잎(물)', '검정말잎(아세트올세인)'];
      const K = [0.35, 0.8, 1.9], MX = ['4×', '10×', '40×'], CX = 280, CY = 205, R = 185;
      let s = 0, m = 0, f = 0, found = [false, false, false];
      const defs = API.mk('defs', {}, svg);
      const cp = API.mk('clipPath', {id: 'ms1211clip'}, defs); API.mk('circle', {cx: CX, cy: CY, r: R}, cp);
      const fl = API.mk('filter', {id: 'ms1211blur', x: '-10%', y: '-10%', width: '120%', height: '120%'}, defs); const gb = API.mk('feGaussianBlur', {stdDeviation: 0}, fl);
      API.mk('rect', {x: 0, y: 0, width: 560, height: 440, fill: '#1B2430', rx: 12}, svg);
      API.mk('circle', {cx: CX, cy: CY, r: R + 6, fill: '#3B4A5E'}, svg);
      const view = API.mk('g', {'clip-path': 'url(#ms1211clip)'}, svg);
      const info = API.mk('g', {}, svg);
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      function world(kind){
        const w = API.mk('g', {}, null); seed = 7 + kind * 101;
        if (kind === 0) {
          for (let i = 0; i < 70; i++) {
            const x = (rnd() - 0.5) * 1100, y = (rnd() - 0.5) * 1100, r = 34 + rnd() * 14, n = 6, a0 = rnd() * 6;
            let d = ''; for (let j = 0; j < n; j++) { const a = a0 + j / n * 6.283, rr = r * (0.75 + rnd() * 0.4); d += (j ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); }
            API.mk('path', {d: d + 'Z', fill: '#D6E6F7', stroke: '#6E9CCF', 'stroke-width': 2}, w);
            API.mk('circle', {cx: x + (rnd() - 0.5) * 10, cy: y + (rnd() - 0.5) * 10, r: 7, fill: '#1F4E9C'}, w);
          }
        } else {
          for (let row = -12; row <= 12; row++) for (let col = -7; col <= 7; col++) {
            const off = (row % 2) * 40, x = col * 80 + off, y = row * 46;
            if (x * x + y * y > 600 * 600) continue;
            API.mk('rect', {x: x - 40, y: y - 23, width: 80, height: 46, fill: '#E3F2D3', stroke: '#2E7D32', 'stroke-width': 4}, w);
            for (let c = 0; c < 7; c++) API.mk('ellipse', {cx: x - 30 + rnd() * 60, cy: y - 14 + rnd() * 28, rx: 5, ry: 3.5, fill: '#2F8F3A'}, w);
            if (kind === 2) API.mk('circle', {cx: x - 14 + rnd() * 10, cy: y + (rnd() - 0.5) * 8, r: 6, fill: '#B0306A'}, w);
          }
        }
        return w;
      }
      const W = [world(0), world(1), world(2)];
      const best = [3, 2, 4];
      function draw(){
        view.innerHTML = ''; info.innerHTML = '';
        API.mk('circle', {cx: CX, cy: CY, r: R, fill: '#FAFCFF'}, view);
        const holder = API.mk('g', {transform: `translate(${CX} ${CY}) scale(${K[m]})`, filter: 'url(#ms1211blur)'}, view);
        holder.appendChild(W[s].cloneNode(true));
        const blur = Math.abs(f - best[s]) * 2.2; gb.setAttribute('stdDeviation', blur);
        T(info, 20, 424, `${S[s]} · 대물 ${MX[m]} · 초점 ${f}`, {size: 17, fill: '#FFFFFF'});
        ['s0', 's1', 's2'].forEach((k, i) => O(k).classList.toggle('on', i === s));
        ['m0', 'm1', 'm2'].forEach((k, i) => O(k).classList.toggle('on', i === m));
        const sharp = blur === 0;
        let t;
        if (!sharp) t = '상이 흐리다. 초점을 맞추자.';
        else if (m === 0) t = '세포가 아주 작게 많이 보인다. 상을 찾았으면 배율을 높여 보자.';
        else if (s === 0) t = '모양이 불규칙한 세포가 흩어져 있고, 핵이 푸른색으로 보인다. 세포벽과 엽록체는 없다.';
        else if (s === 1) t = '다각형 세포가 규칙적으로 붙어 있고 초록색 엽록체가 많다. 염색하지 않아 핵은 잘 안 보인다.';
        else t = '세포벽, 엽록체와 함께 붉게 염색된 핵이 보인다.';
        if (sharp && m > 0) found[s] = true;
        if (found.every(Boolean)) t += ' — 세 표본을 모두 관찰했다. 공통점: 핵, 세포막 / 식물세포에만: 세포벽, 엽록체';
        O('msg').textContent = t;
      }
      ['s0', 's1', 's2'].forEach((k, i) => O(k).addEventListener('click', () => { s = i; m = 0; f = 0; draw(); }));
      ['m0', 'm1', 'm2'].forEach((k, i) => O(k).addEventListener('click', () => {
        if (i === 2 && m === 0) { O('msg').textContent = '낮은 배율에서 바로 40×로 바꾸면 상을 놓치기 쉽다. 10×를 거쳐 가자.'; return; }
        m = i; draw();
      }));
      O('fd').addEventListener('click', () => { f = Math.max(0, f - 1); draw(); });
      O('fu').addEventListener('click', () => { f = Math.min(6, f + 1); draw(); });
      draw(); O('msg').textContent = '표본을 고르고, 낮은 배율에서 초점을 맞춘 뒤 배율을 높이자.';
    }
  };
})();

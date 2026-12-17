/* 6-2-2 배설계의 구조와 기능 — 실험실 (덱 접두어 ms2622) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };

  window.DECK_LABS = {
    /* 요소의 길: 콩팥동맥 → 콩팥 → 콩팥깔때기 → 오줌관 → 방광 → 요도 */
    ms2622route(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const SEQ = ['콩팥동맥', '콩팥', '콩팥깔때기', '오줌관', '방광', '요도'];
      const NOTE = {콩팥동맥: '요소를 실은 혈액이 콩팥동맥을 따라 콩팥으로 들어간다.', 콩팥: '콩팥의 콩팥단위에서 혈액 속 요소를 걸러 오줌을 만든다.', 콩팥깔때기: '콩팥단위에서 만들어진 오줌이 콩팥깔때기에 모인다.',
        오줌관: '오줌이 오줌관을 따라 내려간다.', 방광: '오줌이 방광에 저장된다.', 요도: '요도를 통해 오줌이 몸 밖으로 나간다. 완성!'};
      const LAB = {콩팥동맥: [92, 68, 'end'], 콩팥정맥: [92, 256, 'end'], 콩팥: [466, 118, 'start'], 콩팥깔때기: [466, 226, 'start'], 오줌관: [92, 298, 'end'], 방광: [206, 346, 'end'], 요도: [292, 424, 'start']};
      let done = [], hint = false;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const on = k => done.includes(k), hl = (k, el, w) => { if (on(k)) { el.setAttribute('stroke', '#E0A100'); el.setAttribute('stroke-width', w); } };
        const click = (el, k) => { el.style.cursor = 'pointer'; el.addEventListener('click', () => pick(k)); return el; };
        API.mk('line', {x1: 262, y1: 36, x2: 262, y2: 300, stroke: '#C8323F', 'stroke-width': 12}, g);
        API.mk('line', {x1: 298, y1: 36, x2: 298, y2: 300, stroke: '#3E6FD0', 'stroke-width': 12}, g);
        /* 콩팥정맥(오답용) */
        [[192, 165], [368, 165]].forEach(([x, y]) => click(API.mk('line', {x1: 298, y1: 172, x2: x, y2: y, stroke: '#3E6FD0', 'stroke-width': 9}, g), '콩팥정맥'));
        [[190, 135], [370, 135]].forEach(([x, y]) => { if (on('콩팥동맥')) API.mk('line', {x1: 262, y1: 125, x2: x, y2: y, stroke: '#F6C343', 'stroke-width': 16}, g); click(API.mk('line', {x1: 262, y1: 125, x2: x, y2: y, stroke: '#C8323F', 'stroke-width': 9}, g), '콩팥동맥'); });
        [150, 410].forEach(cx => { const e = click(API.mk('ellipse', {cx, cy: 150, rx: 52, ry: 78, fill: '#B5524B'}, g), '콩팥'); hl('콩팥', e, 5); });
        [182, 378].forEach(cx => { const e = click(API.mk('ellipse', {cx, cy: 152, rx: 18, ry: 30, fill: '#F6D88A'}, g), '콩팥깔때기'); hl('콩팥깔때기', e, 4); });
        ['M184 180 C 192 250, 240 280, 255 312', 'M376 180 C 368 250, 320 280, 305 312'].forEach(d => {
          if (on('오줌관')) API.mk('path', {d, stroke: '#F6C343', 'stroke-width': 14, fill: 'none'}, g);
          API.mk('path', {d, stroke: '#E0B84A', 'stroke-width': 7, fill: 'none'}, g);
          click(API.mk('path', {d, stroke: '#FFFFFF', 'stroke-opacity': 0.01, 'stroke-width': 24, fill: 'none'}, g), '오줌관');
        });
        const bl = click(API.mk('ellipse', {cx: 280, cy: 340, rx: 62, ry: 42, fill: '#F6D88A', stroke: '#B7791F', 'stroke-width': 3}, g), '방광'); hl('방광', bl, 5);
        if (on('요도')) API.mk('line', {x1: 280, y1: 382, x2: 280, y2: 430, stroke: '#F6C343', 'stroke-width': 16}, g);
        API.mk('line', {x1: 280, y1: 382, x2: 280, y2: 430, stroke: '#E0B84A', 'stroke-width': 8}, g);
        click(API.mk('rect', {x: 266, y: 384, width: 28, height: 46, fill: '#FFFFFF', 'fill-opacity': 0.01}, g), '요도');
        Object.entries(LAB).forEach(([k, [x, y, an]]) => {
          const show = hint || on(k); if (!show) return;
          const t = T(g, x, y, (on(k) ? (done.indexOf(k) + 1) + ' ' : '') + k, {size: 17, anchor: an, weight: on(k) ? 700 : 400, fill: on(k) ? '#B7791F' : API.COL.ink}); t.style.pointerEvents = 'none';
        });
        T(g, 255, 28, '대동맥', {size: 16, anchor: 'end'}); T(g, 305, 28, '대정맥', {size: 16});
      }
      function pick(k){
        if (done.length >= SEQ.length) return say('완성했다. 처음으로를 눌러 다시 해 보자.');
        const want = SEQ[done.length];
        if (k !== want) return say(k === '콩팥정맥' ? '콩팥정맥은 걸러진 뒤 혈액이 나가는 길이다. 요소는 오줌을 따라가야 한다.' : `${jo(k, '은', '는')} 아직 아니다. ${done.length ? done[done.length - 1] + ' 다음은?' : '요소를 실은 혈액은 어디로 들어올까?'}`);
        done.push(k); draw(); say(`${done.length}. ${NOTE[k]}`);
      }
      O('hint').addEventListener('click', () => { hint = !hint; O('hint').classList.toggle('on', hint); draw(); say(hint ? '기관 이름을 보여 준다.' : '이름을 숨겼다.'); });
      O('reset').addEventListener('click', () => { done = []; draw(); say('요소를 실은 혈액은 어디로 들어올까? 그림에서 눌러 보자.'); });
      draw(); say('요소를 실은 혈액은 어디로 들어올까? 그림에서 눌러 보자.');
    },

    /* 콩팥단위에서 물질 따라가기 */
    ms2622neph(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const IN = [[20, 110], [100, 128], [130, 140]];
      const NF = [...IN, [112, 178], [112, 240], [400, 240], [400, 410]];
      const re = x => [...IN, [176, 132], [x, 132], [x, 240], [400, 240], [400, 410]];
      const UR = [...IN, [176, 132], [500, 132], [500, 400]];
      const SEC = [...IN, [112, 178], [112, 240], [360, 240], [360, 132], [500, 132], [500, 400]];
      const SUB = {
        혈구: [[NF, '#C8323F', 13]], 단백질: [[NF, '#7B3FA0', 12]], 포도당: [[re(230), '#E0A100', 9]], 아미노산: [[re(230), '#2E9E6A', 9]],
        물: [[re(290), '#3E9BD6', 9], [UR, '#3E9BD6', 7]], 요소: [[UR, '#55606E', 9], [SEC, '#55606E', 9]]};
      const MSG = {
        혈구: '혈구는 크기가 커서 여과되지 않는다. 혈액에 남아 콩팥정맥 쪽으로 나간다.',
        단백질: '단백질은 크기가 커서 여과되지 않는다. 혈액에 남아 콩팥정맥 쪽으로 나간다.',
        포도당: '포도당은 여과된 뒤 세뇨관에서 모두 재흡수되어 혈액으로 돌아간다. 오줌에는 없다.',
        아미노산: '아미노산은 여과된 뒤 세뇨관에서 모두 재흡수되어 혈액으로 돌아간다. 오줌에는 없다.',
        물: '물은 여과된 뒤 대부분 재흡수되고, 일부만 오줌이 되어 콩팥깔때기로 간다.',
        요소: '요소는 여과되어 오줌으로 나가고, 혈액에 남아 있던 요소도 세뇨관으로 분비되어 오줌으로 나간다.'};
      let toks = [], timer = null, cur = null;
      const say = m => { O('msg').textContent = m; };
      function base(){
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('path', {d: 'M176 132 H500 V392', stroke: '#B7791F', 'stroke-width': 30, fill: 'none', 'stroke-linejoin': 'round'}, g);
        API.mk('path', {d: 'M176 132 H500 V392', stroke: '#F6E3A8', 'stroke-width': 24, fill: 'none', 'stroke-linejoin': 'round'}, g);
        API.mk('path', {d: 'M112 175 V240 H400 V410', stroke: '#F3B3B1', 'stroke-width': 22, fill: 'none', 'stroke-linejoin': 'round'}, g);
        API.mk('path', {d: 'M20 110 L100 128', stroke: '#C8323F', 'stroke-width': 12, fill: 'none'}, g);
        API.mk('path', {d: 'M118 90 A 50 50 0 1 1 118 190', stroke: '#6B8BB0', 'stroke-width': 7, fill: '#EAF2F8'}, g);
        API.mk('circle', {cx: 130, cy: 140, r: 26, fill: '#F3B3B1', stroke: '#E35D5B', 'stroke-width': 3}, g);
        API.mk('rect', {x: 455, y: 395, width: 96, height: 40, rx: 8, fill: '#F6D88A', stroke: '#B7791F', 'stroke-width': 2}, g);
        T(g, 503, 421, '콩팥깔때기', {size: 16, anchor: 'middle'});
        T(g, 20, 96, '콩팥동맥 쪽', {size: 16}); T(g, 392, 432, '콩팥정맥 쪽', {size: 16, anchor: 'end'});
        T(g, 66, 70, '토리·보먼주머니', {size: 16}); T(g, 320, 110, '세뇨관', {size: 17, anchor: 'middle'}); T(g, 250, 276, '모세혈관', {size: 17, anchor: 'middle'});
        T(g, 230, 200, '재흡수', {size: 16, anchor: 'middle', fill: '#3E7CC9'}); T(g, 372, 200, '분비', {size: 16, fill: '#7B3FA0'}); T(g, 190, 175, '여과', {size: 16, fill: '#2E7D32'});
      }
      function draw(){
        g.innerHTML = ''; base();
        toks.forEach(t => API.mk('circle', {cx: t.xy[0], cy: t.xy[1], r: t.r, fill: t.c, stroke: '#FFFFFF', 'stroke-width': 2.5}, g));
        if (cur) T(g, 300, 40, cur, {size: 22, anchor: 'middle', weight: 700});
      }
      function run(name){
        if (timer) { clearInterval(timer); timer = null; }
        cur = name; Object.keys(SUB).forEach(k => O(k).classList.toggle('on', k === name));
        toks = SUB[name].map(([P, c, r]) => {
          const seg = []; for (let k = 0; k < P.length - 1; k++) seg.push(Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]));
          return {P, c, r, seg, tot: seg.reduce((a, b) => a + b, 0), L: 0, xy: P[0]};
        });
        say(`${jo(name, '이', '가')} 콩팥동맥을 따라 토리로 들어간다…`);
        timer = setInterval(() => {
          let fin = true;
          toks.forEach(t => {
            t.L = Math.min(t.tot, t.L + 12); if (t.L < t.tot) fin = false;
            let k = 0, acc = 0; while (k < t.seg.length - 1 && acc + t.seg[k] < t.L) { acc += t.seg[k]; k++; }
            const f = t.seg[k] ? (t.L - acc) / t.seg[k] : 0;
            t.xy = [t.P[k][0] + (t.P[k + 1][0] - t.P[k][0]) * f, t.P[k][1] + (t.P[k + 1][1] - t.P[k][1]) * f];
          });
          draw();
          if (fin) { clearInterval(timer); timer = null; say(MSG[name]); }
        }, 30);
      }
      Object.keys(SUB).forEach(k => O(k).addEventListener('click', () => run(k)));
      draw(); say('물질을 하나 골라 보자.');
    }
  };
})();

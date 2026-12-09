/* 2-1-1 생물과 환경 — 실험실 (덱 접두어 is2211) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const PR = '#2E9E6A', CO = '#E08A2C', DE = '#8E6A3E', AB = '#1F6FD1';
  const JS = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };

  window.DECK_LABS = {
    /* 연못 생태계 구성요소 구분하기(교과서 73쪽 해 보기). 지도서 149쪽 예시 답안대로 판정. */
    is2211pond(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const CAT = {ab: ['비생물요소', AB], pr: ['생산자', PR], co: ['소비자', CO], de: ['분해자', DE]};
      const WHY = {ab: '생물이 살아가는 데 영향을 미치는 환경이다.', pr: '빛에너지를 이용해 광합성으로 양분을 만든다.', co: '다른 생물을 먹어 양분을 얻는다.', de: '생물의 사체나 배설물을 분해해 양분을 얻는다.'};
      const IT = [
        ['공기', 'ab', 110, 44], ['빛', 'ab', 290, 44], ['온도', 'ab', 450, 44], ['토양', 'ab', 480, 168], ['물', 'ab', 300, 232],
        ['수련', 'pr', 200, 262], ['부들', 'pr', 395, 196], ['검정말', 'pr', 250, 352], ['부레옥잠', 'pr', 445, 300],
        ['오리', 'co', 185, 200], ['개구리', 'co', 330, 290], ['다슬기', 'co', 70, 340], ['짚신벌레', 'co', 120, 290], ['붕어', 'co', 400, 360],
        ['버섯', 'de', 60, 196]];
      let cur = null; const done = new Map(); let wrong = 0;
      const bg = API.mk('g', {}, svg), g = API.mk('g', {}, svg);
      API.mk('rect', {x: 0, y: 0, width: 560, height: 140, fill: '#E3F0FB'}, bg);
      API.mk('circle', {cx: 290, cy: 26, r: 0, fill: '#F7D547'}, bg);
      API.mk('rect', {x: 0, y: 140, width: 560, height: 260, fill: '#CFE6B8'}, bg);
      API.mk('path', {d: 'M0 150 Q140 110 280 135 T560 130 L560 150 Z', fill: '#B6D7A8'}, bg);
      API.mk('ellipse', {cx: 285, cy: 300, rx: 250, ry: 96, fill: '#A9D3F0', stroke: '#7DB3E8', 'stroke-width': 3}, bg);
      API.mk('path', {d: 'M520 150 Q545 170 540 230', fill: 'none', stroke: '#8E6A3E', 'stroke-width': 0}, bg);
      function draw(){
        g.innerHTML = '';
        IT.forEach(([n, k, x, y], i) => {
          const w = 18 * n.length + 22, d = done.get(i);
          const gg = API.mk('g', {style: 'cursor:pointer', 'data-i': i}, g);
          API.mk('rect', {x: x - w / 2, y: y - 18, width: w, height: 32, rx: 16, fill: d ? CAT[d][1] : '#FFFFFF', stroke: d ? CAT[d][1] : '#5B6B7F', 'stroke-width': 2}, gg);
          T(gg, x, y + 5, n, {size: 18, anchor: 'middle', weight: 700, fill: d ? '#FFFFFF' : API.COL.ink});
          gg.addEventListener('click', () => pick(i));
        });
        const cnt = k => [...done.values()].filter(v => v === k).length, tot = k => IT.filter(t => t[1] === k).length;
        let x = 14;
        Object.entries(CAT).forEach(([k, [nm, col]]) => { T(g, x, 428, `${nm} ${cnt(k)}/${tot(k)}`, {size: 18, weight: 700, fill: col}); x += 138; });
      }
      function pick(i){
        const [n, k] = IT[i];
        if (!cur) { O('msg').textContent = '먼저 왼쪽에서 무리(비생물요소·생산자·소비자·분해자)를 고르자.'; return; }
        if (done.has(i)) { O('msg').textContent = `${JS(n, '은', '는')} 이미 ${CAT[done.get(i)][0]}로 분류했다.`; return; }
        if (k === cur) {
          done.set(i, k);
          O('msg').textContent = `맞다! ${JS(n, '은', '는')} ${CAT[k][0]} — ${WHY[k]}` + (done.size === IT.length ? ' ✔ 15개를 모두 분류했다. 생태계 = 생물요소 + 비생물요소!' : '');
        } else {
          wrong++;
          O('msg').textContent = `${JS(n, '은', '는')} ${CAT[cur][0]}가 아니다. ` + (k === 'ab' ? '살아 있는 생물인지 먼저 생각해 보자.' : k === 'pr' ? '광합성을 하는 식물이다.' : k === 'de' ? '사체나 배설물을 분해하는 생물이다.' : '다른 생물을 먹고 사는 생물이다.');
        }
        draw();
      }
      Object.entries(CAT).forEach(([k, [nm]]) => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.c = k; b.textContent = nm; O('cat').appendChild(b); });
      O('cat').querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => {
        cur = b.dataset.c; O('cat').querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b));
        O('msg').textContent = `${CAT[cur][0]}에 해당하는 것을 그림에서 모두 눌러 보자.`;
      }));
      O('reset').addEventListener('click', () => { done.clear(); wrong = 0; draw(); O('msg').textContent = '처음부터 다시 분류해 보자.'; });
      draw(); O('msg').textContent = '무리를 고른 뒤, 그림에서 해당하는 것을 눌러 보자.';
    },

    /* 온도가 생물에 미치는 영향(교과서 74쪽, 지도서 151쪽): 추운 지역일수록 몸집은 크고 귀(말단부)는 작다. 크기는 정성적 모식이다. */
    is2211fox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), I = k => $(`[data-i="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const g = API.mk('g', {}, svg);
      function draw(){
        const t = +I('t').value, u = (t + 40) / 80; // 0 = 매우 추움, 1 = 매우 더움
        O('t').textContent = `${t} ℃`;
        g.innerHTML = '';
        const sky = u < .35 ? '#E6EEF6' : u > .65 ? '#FBEBD2' : '#EEF3E6', gr = u < .35 ? '#FFFFFF' : u > .65 ? '#E9C58F' : '#B6D7A8';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 300, fill: sky}, g);
        API.mk('rect', {x: 0, y: 300, width: 560, height: 70, fill: gr, stroke: '#C3CCD6'}, g);
        const B = 1.35 - .6 * u, E = .55 + 1.1 * u, fur = u < .35 ? '#F4F6F8' : u > .65 ? '#E2B27A' : '#D9925A';
        const cx = 260, cy = 250;
        // 꼬리
        API.mk('ellipse', {cx: cx - 95 * B, cy: cy - 10 * B, rx: 50 * B, ry: 18 * B, fill: fur, stroke: '#8C7A66', 'stroke-width': 2, transform: `rotate(-25 ${cx - 95 * B} ${cy - 10 * B})`}, g);
        // 몸통
        API.mk('ellipse', {cx, cy, rx: 80 * B, ry: 45 * B, fill: fur, stroke: '#8C7A66', 'stroke-width': 2}, g);
        [-45, -15, 25, 55].forEach(d => API.mk('rect', {x: cx + d * B - 7, y: cy + 30 * B, width: 14, height: 300 - cy - 30 * B, fill: fur, stroke: '#8C7A66', 'stroke-width': 2}, g));
        // 머리
        const hx = cx + 85 * B, hy = cy - 50 * B, hr = 30 * B;
        const ear = (dx) => { const bx = hx + dx * hr, by = hy - hr * .55; API.mk('path', {d: `M${bx - 14 * E} ${by + 6} L${bx + dx * 4 * E} ${by - 46 * E} L${bx + 14 * E} ${by + 6} Z`, fill: fur, stroke: '#8C7A66', 'stroke-width': 2}, g); API.mk('path', {d: `M${bx - 7 * E} ${by + 2} L${bx + dx * 3 * E} ${by - 30 * E} L${bx + 7 * E} ${by + 2} Z`, fill: '#F3C1C6'}, g); return [bx, by - 46 * E]; };
        const e1 = ear(-.55), e2 = ear(.55);
        API.mk('circle', {cx: hx, cy: hy, r: hr, fill: fur, stroke: '#8C7A66', 'stroke-width': 2}, g);
        API.mk('path', {d: `M${hx + hr * .7} ${hy - 4} l${22 * B} 10 l${-22 * B} 8 Z`, fill: fur, stroke: '#8C7A66', 'stroke-width': 2}, g);
        API.mk('circle', {cx: hx + hr * .35, cy: hy - hr * .2, r: 4, fill: '#1B2430'}, g);
        // 열 손실 물결(귀가 클수록 많이)
        const n = Math.round(1 + 3 * u);
        [e1, e2].forEach(([x, y], j) => { for (let i = 0; i < n; i++) API.mk('path', {d: `M${x + (j ? 10 : -10) + (j ? 1 : -1) * i * 12} ${y + 10} q${j ? 8 : -8} -10 0 -20 q${j ? -8 : 8} -10 0 -20`, fill: 'none', stroke: '#D7263D', 'stroke-width': 2.5, opacity: .8}, g); });
        T(g, 20, 34, u < .35 ? '추운 지역 (예: 북극여우)' : u > .65 ? '더운 지역 (예: 사막여우)' : '온대 지역 (예: 붉은여우)', {size: 22, weight: 700});
        T(g, 20, 62, '빨간 물결 = 귀로 빠져나가는 열', {size: 17, fill: '#D7263D'});
        // 막대
        const bar = (y, lab, v, col) => { T(g, 20, y + 17, lab, {size: 18, weight: 700}); API.mk('rect', {x: 120, y, width: 300, height: 22, rx: 6, fill: '#EEF2F6'}, g); API.mk('rect', {x: 120, y, width: 300 * v, height: 22, rx: 6, fill: col}, g); };
        bar(384, '몸집', (B - .7) / .7, '#8C7A66'); bar(412, '귀 크기', (E - .5) / 1.2, '#E08A2C');
        O('msg').textContent = u < .35 ? `${t} ℃: 몸집은 크고 귀는 작다 → 몸 밖으로 빠져나가는 열을 줄여 체온 유지에 유리하다.` : u > .65 ? `${t} ℃: 몸집은 작고 귀는 크다 → 넓은 귀로 몸의 열을 잘 내보내 더운 환경에 유리하다.` : `${t} ℃: 몸집과 귀 크기가 중간이다. 온도를 더 낮추거나 높여 비교해 보자.`;
      }
      I('t').addEventListener('input', draw);
      draw();
    },

    /* 생물과 환경의 상호 관계(교과서 74–75쪽, 지도서 151쪽): 사례마다 관련 비생물요소와 영향의 방향을 판단한다. */
    is2211dir(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const FAC = ['빛', '온도', '물', '토양', '공기'];
      const C = [
        {n: '국화', t: ['국화는 낮이 짧아지는 시기에', '꽃이 핀다.'], f: '빛', d: 'a'},
        {n: '사막여우', t: ['사막여우는 북극여우에 비해', '몸집이 작고 귀가 크다.'], f: '온도', d: 'a'},
        {n: '선인장', t: ['건조한 곳에 사는 선인장은', '가시로 변한 잎을 가진다.'], f: '물', d: 'a'},
        {n: '함초', t: ['염분이 높은 땅에 사는 함초는', '염분을 저장하는 조직이 발달했다.'], f: '토양', d: 'a'},
        {n: '펭귄', t: ['추운 지역에 사는 펭귄은', '피하 지방층이 발달했다.'], f: '온도', d: 'a'},
        {n: '호흡', o: '동물', t: ['동물은 공기 중의 산소를', '호흡에 이용한다.'], f: '공기', d: 'a'},
        {n: '광합성', o: '식물', t: ['식물은 광합성을 하여', '공기 중의 산소 농도를 높인다.'], f: '공기', d: 'b'},
        {n: '비버', t: ['비버가 댐을 만들면 강의 흐름이', '느려지고 주변이 습지로 바뀐다.'], f: '물', d: 'b'},
        {n: '소', o: '소', t: ['소가 대기 중으로', '메테인을 방출한다.'], f: '공기', d: 'b'},
        {n: '비료', o: '인간', t: ['인간이 드론으로 비료를 뿌려', '땅이 비옥해진다.'], f: '토양', d: 'b'},
        {n: '지렁이', t: ['지렁이가 흙을 파헤치고 다녀', '토양의 통기성이 높아진다.'], f: '토양', d: 'b'}];
      let k = -1, f = null, d = null; const done = new Set(); let wrong = 0;
      const g = API.mk('g', {}, svg);
      function draw(){
        g.innerHTML = '';
        const c = C[k];
        if (c) { T(g, 280, 36, c.t[0], {size: 21, anchor: 'middle', weight: 700}); T(g, 280, 64, c.t[1], {size: 21, anchor: 'middle', weight: 700}); }
        else T(g, 280, 50, '왼쪽에서 사례를 골라 보자', {size: 20, anchor: 'middle', fill: API.COL.muted});
        API.mk('rect', {x: 20, y: 96, width: 170, height: 130, rx: 14, fill: '#F1F9F4', stroke: PR, 'stroke-width': 2.5}, g);
        T(g, 105, 150, '생물요소', {size: 22, anchor: 'middle', weight: 700, fill: PR});
        T(g, 105, 180, c ? (c.o || c.n) : '', {size: 19, anchor: 'middle'});
        API.mk('rect', {x: 370, y: 96, width: 170, height: 130, rx: 14, fill: '#F2F7FD', stroke: AB, 'stroke-width': 2.5}, g);
        T(g, 455, 130, '비생물요소', {size: 22, anchor: 'middle', weight: 700, fill: AB});
        FAC.forEach((x, i) => T(g, 395 + (i % 3) * 52, 166 + Math.floor(i / 3) * 30, x, {size: 18, anchor: 'start', weight: c && done.has(k) && c.f === x ? 700 : 400, fill: c && done.has(k) && c.f === x ? AB : API.COL.muted}));
        const ok = c && done.has(k);
        const ca = ok && c.d === 'a' ? AB : '#C9D1DB', cb = ok && c.d === 'b' ? PR : '#C9D1DB';
        API.arrow(g, 365, 140, 196, 140, ca, ok && c.d === 'a' ? 5 : 3);
        API.arrow(g, 196, 186, 365, 186, cb, ok && c.d === 'b' ? 5 : 3);
        T(g, 280, 128, '환경 → 생물', {size: 17, anchor: 'middle', fill: ca === '#C9D1DB' ? API.COL.muted : AB, weight: 700});
        T(g, 280, 212, '생물 → 환경', {size: 17, anchor: 'middle', fill: cb === '#C9D1DB' ? API.COL.muted : PR, weight: 700});
        // 결과판
        [['a', '비생물요소 → 생물요소', 20, AB, '#F2F7FD'], ['b', '생물요소 → 비생물요소', 290, PR, '#F1F9F4']].forEach(([key, title, x, col, bgc]) => {
          API.mk('rect', {x, y: 246, width: 250, height: 160, rx: 12, fill: bgc, stroke: col, 'stroke-width': 2}, g);
          T(g, x + 125, 272, title, {size: 17, anchor: 'middle', weight: 700, fill: col});
          [...done].filter(i => C[i].d === key).forEach((i, j) => T(g, x + 8 + (j % 2) * 120, 300 + Math.floor(j / 2) * 26, `· ${C[i].n}(${C[i].f})`, {size: 16}));
        });
        T(g, 20, 430, `완성 ${done.size} / ${C.length}` + (wrong ? ` · 다시 생각한 횟수 ${wrong}` : ''), {size: 18, weight: 700, fill: done.size === C.length ? PR : API.COL.ink});
      }
      function sync(){
        O('list').querySelectorAll('[data-k]').forEach(b => { const i = +b.dataset.k; b.classList.toggle('on', i === k); b.classList.toggle('ok', done.has(i) && i !== k); });
        O('fac').querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === f));
        O('dir').querySelectorAll('[data-d]').forEach(b => b.classList.toggle('on', b.dataset.d === d));
      }
      function check(){
        if (k < 0) { O('msg').textContent = '먼저 사례를 고르자.'; return; }
        if (done.has(k)) { O('msg').textContent = '이미 완성한 사례이다. 다른 사례를 골라 보자.'; return; }
        if (!f || !d) { O('msg').textContent = !f ? '관련 깊은 비생물요소를 골라 보자.' : '영향의 방향을 골라 보자.'; return; }
        const c = C[k];
        if (c.f === f && c.d === d) {
          done.add(k);
          O('msg').textContent = `맞다! ${c.d === 'a' ? `비생물요소인 ${JS(c.f, '이', '가')} 생물(${c.o || c.n})에 영향을 주었다 → 생물이 환경에 적응` : `생물(${c.o || c.n})이 비생물요소인 ${c.f}에 영향을 주었다`}.` + (done.size === C.length ? ' ✔ 모두 완성! 생물과 환경은 서로 영향을 주고받는다.' : '');
        } else {
          wrong++;
          O('msg').textContent = c.f !== f ? `관련된 비생물요소를 다시 생각해 보자. ${c.d === 'a' ? '생물에게 어떤 환경 조건이 작용했을까?' : '생물이 무엇을 바꾸었을까?'}` : (c.d === 'a' ? '생물이 환경을 바꾼 것일까, 환경에 맞추어 생물이 적응한 것일까?' : '이 사례에서 바뀐 것은 생물일까, 환경일까?');
        }
        draw(); sync();
      }
      C.forEach((c, i) => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.k = i; b.textContent = c.n; O('list').appendChild(b); });
      FAC.forEach(x => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.f = x; b.textContent = x; O('fac').appendChild(b); });
      [['a', '환경 → 생물'], ['b', '생물 → 환경']].forEach(([v, s]) => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.d = v; b.textContent = s; O('dir').appendChild(b); });
      O('list').querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { k = +b.dataset.k; f = d = null; draw(); sync(); O('msg').textContent = done.has(k) ? '이미 완성한 사례이다.' : '관련 비생물요소와 영향의 방향을 고르고 「확인」을 누르자.'; }));
      O('fac').querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { f = b.dataset.f; sync(); }));
      O('dir').querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { d = b.dataset.d; sync(); }));
      O('ok').addEventListener('click', check);
      draw(); sync(); O('msg').textContent = '사례를 골라 관련 비생물요소와 영향의 방향을 판단해 보자.';
    }
  };
})();

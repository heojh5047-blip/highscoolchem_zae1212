/* 7-2-1 지구의 자전과 공전 — 실험실 (덱 접두어 ms1721) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const RAD = Math.PI / 180;

  window.DECK_LABS = {
    /* 244쪽 해 보기: 네 방향 하늘에서 1시간마다 별의 위치. 북쪽은 북극성 중심 15°/시간 시계 반대 방향. */
    ms1721sky(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const NM = {E: '동쪽', S: '남쪽', W: '서쪽', N: '북쪽'};
      const SIDE = {E: ['북', '남'], S: ['동', '서'], W: ['남', '북'], N: ['서', '동']};
      const ANS = {E: 0, S: 1, W: 2, N: 3}, AR = ['↗ 비스듬히 위로', '→ 왼쪽에서 오른쪽으로', '↘ 비스듬히 아래로', '북극성 중심 시계 반대 방향으로'];
      const PX = 280, PY = 200;
      const BASE = {
        E: [[60, 370], [150, 340], [230, 372], [110, 270], [40, 300]],
        W: [[200, 90], [280, 60], [340, 130], [250, 170], [150, 150]],
        S: [[60, 300], [40, 230], [100, 200], [20, 330], [80, 260]],
        N: [[-150, -30], [-118, -48], [-88, -42], [-62, -20], [-40, -50], [-18, -82], [12, -96], [90, 60], [-60, 100]]
      };
      let dir, h, res;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const pos = (d, p, t) => {
        if (d === 'E') return [p[0] + 26 * t, p[1] - 30 * t];
        if (d === 'W') return [p[0] + 26 * t, p[1] + 30 * t];
        if (d === 'S') { const x = p[0] + 40 * t, dx = x - 280; return [x, p[1] - 160 + dx * dx / 420]; }
        const a = -15 * t * RAD; return [PX + p[0] * Math.cos(a) - p[1] * Math.sin(a), PY + p[0] * Math.sin(a) + p[1] * Math.cos(a)];
      };
      const vis = ([x, y]) => x > 6 && x < 554 && y > 6 && y < 376;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#14213D'}, g);
        API.mk('rect', {x: 0, y: 380, width: 560, height: 60, fill: '#0B1226'}, g);
        T(g, 16, 30, `${NM[dir]} 하늘 · ${h}시간 뒤`, {size: 20, weight: 700, fill: '#FFFFFF'});
        T(g, 16, 412, SIDE[dir][0], {size: 18, weight: 700, fill: '#9FB3D9'}); T(g, 544, 412, SIDE[dir][1], {size: 18, weight: 700, fill: '#9FB3D9', anchor: 'end'});
        T(g, 280, 412, `${NM[dir]}을 바라본 모습`, {size: 17, anchor: 'middle', fill: '#9FB3D9'});
        if (dir === 'N') { API.mk('circle', {cx: PX, cy: PY, r: 6, fill: '#FFF3B0'}, g); T(g, PX + 10, PY + 24, '북극성', {size: 17, fill: '#FFF3B0'}); }
        BASE[dir].forEach((p, j) => {
          for (let t = 0; t < h; t++) { const a = pos(dir, p, t), b = pos(dir, p, t + 1); if (vis(a) || vis(b)) API.mk('line', {x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#5B6B8E', 'stroke-width': 2}, g); if (vis(a)) API.mk('circle', {cx: a[0], cy: a[1], r: 2.5, fill: '#7F90B5'}, g); }
          const c = pos(dir, p, h); if (vis(c)) API.mk('circle', {cx: c[0], cy: c[1], r: dir === 'N' && j < 7 ? 5 : 4, fill: '#FFFFFF'}, g);
        });
        if (dir === 'N') { const pts = BASE.N.slice(0, 7).map(p => pos('N', p, h)); API.mk('polyline', {points: pts.map(q => q.join(',')).join(' '), fill: 'none', stroke: '#9FB3D9', 'stroke-width': 1.5}, g); }
        const done = Object.keys(res).length;
        T(g, 544, 30, `예측 ${Object.values(res).filter(Boolean).length} / ${done}`, {size: 18, anchor: 'end', weight: 700, fill: '#5BE39A'});
      }
      const pick = d => { dir = d; h = 0; draw(); say(`${NM[d]} 하늘이다. 별이 어느 방향으로 움직일지 화살표로 예측하자.`); };
      ['E', 'S', 'W', 'N'].forEach(d => O(d).addEventListener('click', () => pick(d)));
      O('h').addEventListener('click', () => { if (h >= 6) return say('6시간이 지났다. 다른 하늘도 살펴보자.'); h++; draw(); say(`${h}시간 뒤${dir === 'N' ? ` · 북극성을 중심으로 ${15 * h}° 돌았다.` : ''}`); });
      [0, 1, 2, 3].forEach(k => O(`a${k}`).addEventListener('click', () => {
        const ok = k === ANS[dir]; if (!(dir in res)) res[dir] = ok; draw();
        say(ok ? `정답! ${NM[dir]} 하늘의 별은 ${AR[k]} 움직인다.${h ? '' : ' 1시간 뒤를 눌러 확인하자.'}` : `다시 생각해 보자. 1시간 뒤를 눌러 별의 자취를 보자.`);
      }));
      O('reset').addEventListener('click', () => { res = {}; pick('E'); });
      res = {}; pick('E');
    },

    /* 245쪽 스스로 확인하기 2: 3시간 뒤 카시오페이아자리 (북극성 중심 시계 반대 방향 45°). */
    ms1721cas(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const PX = 280, PY = 210, R = 130, W = [[-44, 4], [-22, -18], [0, 0], [22, -18], [44, 4]];
      const CAND = {A: 45, B: -45, C: 90, D: 180}, ANS = 'A';
      let h, guess;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const pts = th => W.map(([lx, ly]) => { const a = th * RAD, x = R + ly, y = lx; return [PX + x * Math.cos(a) - y * Math.sin(a), PY - (x * Math.sin(a) + y * Math.cos(a))]; });
      const shape = (th, col, op, dash) => { const p = pts(th); API.mk('polyline', {points: p.map(q => q.join(',')).join(' '), fill: 'none', stroke: col, 'stroke-width': 2, opacity: op, 'stroke-dasharray': dash || ''}, g); p.forEach(q => API.mk('circle', {cx: q[0], cy: q[1], r: dash ? 3 : 5, fill: col, opacity: op}, g)); };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#14213D'}, g);
        API.mk('rect', {x: 0, y: 392, width: 560, height: 48, fill: '#0B1226'}, g);
        T(g, 16, 424, '서', {size: 18, weight: 700, fill: '#9FB3D9'}); T(g, 544, 424, '동', {size: 18, weight: 700, fill: '#9FB3D9', anchor: 'end'});
        T(g, 280, 424, '북쪽 하늘', {size: 17, anchor: 'middle', fill: '#9FB3D9'});
        API.mk('circle', {cx: PX, cy: PY, r: R, fill: 'none', stroke: '#2A3A5E', 'stroke-width': 1.5}, g);
        Object.entries(CAND).forEach(([k, th]) => { shape(th, '#7F90B5', 0.8, '4 4'); const a = th * RAD; T(g, PX + (R + 52) * Math.cos(a), PY - (R + 52) * Math.sin(a) + 7, k, {size: 20, weight: 700, anchor: 'middle', fill: guess === k ? '#F7C948' : '#9FB3D9'}); });
        for (let t = 0; t < h; t++) shape(15 * t, '#5B6B8E', 0.6);
        shape(15 * h, '#FFFFFF', 1);
        API.mk('circle', {cx: PX, cy: PY, r: 6, fill: '#FFF3B0'}, g); T(g, PX, PY + 28, '북극성', {size: 17, anchor: 'middle', fill: '#FFF3B0'});
        T(g, 16, 30, `${h}시간 뒤 · ${15 * h}° 회전`, {size: 20, weight: 700, fill: '#FFFFFF'});
      }
      ['A', 'B', 'C', 'D'].forEach(k => O(k).addEventListener('click', () => { guess = k; draw(); say(k === ANS ? '정답! 3시간 × 15° = 45°만큼 시계 반대 방향으로 돈 A이다. 1시간 돌리기로 확인하자.' : `${k}는 아니다. 1시간에 몇 °씩, 어느 방향으로 도는지 떠올리자.`); }));
      O('h').addEventListener('click', () => { if (h >= 6) return say('충분히 돌렸다. 처음으로를 눌러 다시 해 보자.'); h++; draw(); say(h === 3 ? '3시간 뒤: 북극성을 중심으로 시계 반대 방향으로 45° 돌아 A 자리에 왔다. 모양도 함께 돌아갔다.' : `${h}시간 뒤: ${15 * h}° 돌았다.`); });
      const reset = () => { h = 0; guess = null; draw(); say('흰 별자리가 지금의 카시오페이아자리이다. 3시간 뒤의 위치를 예측하자.'); };
      O('reset').addEventListener('click', reset); reset();
    },

    /* 246쪽 해 보기: 전등(태양) 주위를 도는 관찰자(지구). */
    ms1721orbit(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const CN = ['궁수자리', '물고기자리', '쌍둥이자리', '처녀자리'], PN = ['(가)', '(나)', '(다)', '(라)'];
      const CX = 280, CY = 165, RB = 130, RO = 70;
      const xy = (i, r) => { const a = (-90 + 90 * i) * RAD; return [CX + r * Math.cos(a), CY - r * Math.sin(a)]; };
      let p, tab;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 320, rx: 12, fill: '#F6F8FB'}, g);
        API.mk('circle', {cx: CX, cy: CY, r: RO, fill: 'none', stroke: '#9FB3D9', 'stroke-width': 2, 'stroke-dasharray': '6 5'}, g);
        if (p != null) {
          const o = xy(p, RO), far = xy((p + 2) % 4, RB - 10), near = xy(p, RB - 10);
          API.mk('line', {x1: o[0], y1: o[1], x2: far[0], y2: far[1], stroke: '#F2A12E', 'stroke-width': 4, opacity: 0.7}, g);
          API.mk('line', {x1: o[0], y1: o[1], x2: near[0], y2: near[1], stroke: '#1F6FD1', 'stroke-width': 4, 'stroke-dasharray': '8 5'}, g);
        }
        API.mk('circle', {cx: CX, cy: CY, r: 18, fill: '#F7C948'}, g); T(g, CX, CY - 28, '전등(태양)', {size: 17, anchor: 'middle'});
        CN.forEach((nm, i) => {
          const [x, y] = xy(i, RB), hl = p != null && (i === p ? '#1F6FD1' : i === (p + 2) % 4 ? '#C98A00' : null);
          const lab = [x, y + (i === 0 ? -14 : i === 2 ? -16 : -50)];
          API.mk('rect', {x: x - (i % 2 ? 7 : 40), y: y - (i % 2 ? 40 : 7), width: i % 2 ? 14 : 80, height: i % 2 ? 80 : 14, fill: hl || '#14213D'}, g);
          T(g, lab[0], lab[1], nm, {size: 17, weight: 700, anchor: 'middle', fill: hl || '#3B4A5E'});
          const [ox, oy] = xy(i, RO);
          API.mk('circle', {cx: ox, cy: oy, r: 10, fill: i === p ? '#C62828' : '#B0BAC8'}, g);
          T(g, ox + (i === 1 ? -16 : i === 3 ? 16 : 22), oy + (i % 2 ? 30 : 6), PN[i], {size: 17, anchor: i === 1 ? 'end' : 'start', fill: '#3B4A5E'});
        });
        const y0 = 332;
        ['위치', ...PN].forEach((t, j) => T(g, j ? 150 + (j - 1) * 105 : 10, y0 + 18, t, {size: 17, weight: 700, anchor: j ? 'middle' : 'start'}));
        T(g, 10, y0 + 54, '태양 쪽', {size: 17, fill: '#C98A00', weight: 700}); T(g, 10, y0 + 90, '밤(반대쪽)', {size: 17, fill: '#1F6FD1', weight: 700});
        [0, 1, 2, 3].forEach(i => { if (!tab[i]) return; T(g, 150 + i * 105, y0 + 54, CN[(i + 2) % 4].replace('자리', ''), {size: 17, anchor: 'middle'}); T(g, 150 + i * 105, y0 + 90, CN[i].replace('자리', ''), {size: 17, anchor: 'middle'}); });
      }
      [0, 1, 2, 3].forEach(i => O(`p${i}`).addEventListener('click', () => { p = i; draw(); say(`${PN[i]} 위치이다. 주황 선은 전등 쪽, 파란 점선은 전등 반대쪽이다. 전등 쪽 별자리를 고르자.`); }));
      [0, 1, 2, 3].forEach(c => O(`c${c}`).addEventListener('click', () => {
        if (p == null) return say('먼저 관찰자 위치를 고르자.');
        if (c === (p + 2) % 4) { tab[p] = 1; draw(); const n = tab.filter(Boolean).length; say(n === 4 ? '표를 모두 채웠다. 위치가 바뀌면 전등 반대쪽(밤하늘)의 별자리가 달라진다.' : `정답! ${PN[p]}에서 전등 쪽은 ${CN[c]}, 반대쪽은 ${CN[p]}이다.`); }
        else say(c === p ? `${CN[c]}는 관찰자 뒤쪽, 즉 전등 반대쪽에 있다. 밤에 보이는 별자리이다.` : '그 별자리는 옆쪽에 있다. 전등을 지나 그 뒤에 있는 별자리를 찾자.');
      }));
      const reset = () => { p = null; tab = [0, 0, 0, 0]; draw(); say('관찰자 위치 (가)~(라) 중 하나를 고르자.'); };
      O('reset').addEventListener('click', reset); reset();
    },

    /* 247쪽 그림 Ⅶ-8 태양의 연주 운동과 별자리 변화 (교과서 그림의 달 표기를 따름). */
    ms1721zod(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Z = ['궁수', '염소', '물병', '물고기', '양', '황소', '쌍둥이', '게', '사자', '처녀', '천칭', '전갈'];
      const CX = 280, CY = 196, RE = 78, RZ = 160;
      const ang = k => (90 + (k - 7) * 30) * RAD, at = (a, r) => [CX + r * Math.cos(a), CY - r * Math.sin(a)];
      let m, quiz;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#14213D'}, g);
        API.mk('circle', {cx: CX, cy: CY, r: RZ - 26, fill: 'none', stroke: '#2A3A5E', 'stroke-width': 1.5, 'stroke-dasharray': '4 4'}, g);
        API.mk('circle', {cx: CX, cy: CY, r: RE, fill: 'none', stroke: '#5B6B8E', 'stroke-width': 2}, g);
        const s = m - 1, e = at(ang(s) + Math.PI, RE), far = at(ang(s), RZ - 26);
        API.mk('line', {x1: e[0], y1: e[1], x2: far[0], y2: far[1], stroke: '#F7C948', 'stroke-width': 2, 'stroke-dasharray': '6 4'}, g);
        const nb = at(ang((s + 6) % 12), RZ - 26);
        API.mk('line', {x1: e[0], y1: e[1], x2: nb[0], y2: nb[1], stroke: '#5BB8FF', 'stroke-width': 2}, g);
        API.mk('circle', {cx: CX, cy: CY, r: 20, fill: '#F7C948'}, g);
        API.mk('circle', {cx: e[0], cy: e[1], r: 10, fill: '#4A90D9'}, g);
        T(g, e[0], e[1] + (e[1] > CY ? 32 : -16), `${m}월 지구`, {size: 17, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        Z.forEach((nm, k) => { const [x, y] = at(ang(k), RZ); const c = k === s ? '#F7C948' : k === (s + 6) % 12 ? '#5BB8FF' : '#9FB3D9'; T(g, x, y + 6, nm, {size: k === s || k === (s + 6) % 12 ? 19 : 17, anchor: 'middle', fill: c, weight: k === s || k === (s + 6) % 12 ? 700 : 400}); });
        T(g, 16, 402, `태양 쪽(보기 어려움): ${Z[s]}자리`, {size: 18, weight: 700, fill: '#F7C948'});
        T(g, 16, 428, `한밤중 남쪽 하늘: ${Z[(s + 6) % 12]}자리`, {size: 18, weight: 700, fill: '#5BB8FF'});
        if (quiz) T(g, 544, 30, '문제 풀이 중', {size: 17, anchor: 'end', fill: '#F2A12E', weight: 700});
      }
      const go = d => { m = (m + d + 11) % 12 + 1; draw(); say(`${m}월: 태양은 ${Z[m - 1]}자리 쪽에 보이고, 한밤중 남쪽 하늘에는 ${Z[(m + 5) % 12]}자리가 잘 보인다.`); };
      O('m').addEventListener('click', () => go(-1)); O('p').addEventListener('click', () => go(1));
      O('q').addEventListener('click', () => { quiz = true; draw(); say('달을 바꿔 물고기자리가 태양 쪽(노란색)이 되는 달을 찾고 “이 달이 정답!”을 누르자.'); });
      O('ok').addEventListener('click', () => {
        if (!quiz) return say('먼저 문제 버튼을 누르자.');
        if (m === 4) { quiz = false; draw(); say('정답! 4월에는 물고기자리가 태양 쪽에 있어 보기 어렵다. 그래서 봄철에는 물고기자리를 보기 어렵다.'); }
        else say(`${m}월에는 ${Z[m - 1]}자리가 태양 쪽이다. 다시 찾아보자.`);
      });
      const reset = () => { m = 8; quiz = false; draw(); say('8월: 게자리는 태양 쪽이라 보기 어렵고, 염소자리는 한밤중 남쪽 하늘에서 잘 보인다.'); };
      O('reset').addEventListener('click', reset); reset();
    }
  };
})();

/* 8-1-1 과학과 직업 — 실험실 (덱 접두어 ms3811) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {

    ms3811sci(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const S = ['물리', '화학', '생명과학', '지구과학'], SC = ['#5B8DD6', '#E07B39', '#2E9E6A', '#8D6E63'];
      const J = [
        {n: '문화재 보존원', f: '기술', a: [0, 1, 3], e: ['빛·온도·습도 조절(물리)', '재료의 성질과 부식(화학)', '돌·흙 같은 재료의 특성(지구과학)']},
        {n: '무대 감독', f: '예술', a: [0, 3], e: ['빛과 소리의 성질, 전기·기계 장치(물리)', '날씨·온도 등 기상 환경(지구과학)']},
        {n: '소방관', f: '사회', a: [0, 1, 2], e: ['구조물의 특성과 열(물리)', '연소의 원리(화학)', '인명 구조와 응급 처치(생명과학)']},
        {n: '불꽃 연출가', f: '예술', a: [0, 1], e: ['불꽃의 높이와 퍼짐(물리)', '금속 원소의 불꽃 색, 화학 반응(화학)']},
        {n: '스포츠 기록 분석 연구원', f: '운동', a: [0, 2], e: ['속력과 힘, 운동 분석(물리)', '근육과 심장 박동 등 신체 상태(생명과학)']}
      ];
      let ji = 0, sel = new Set(), shown = false;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const j = J[ji];
        API.mk('rect', {x: 140, y: 20, width: 280, height: 90, rx: 14, fill: '#FFFFFF', stroke: '#2F6FD0', 'stroke-width': 3}, g);
        T(g, 280, 60, j.n, {size: 24, anchor: 'middle', weight: 700}); T(g, 280, 92, `${j.f} 분야`, {size: 17, anchor: 'middle', fill: '#5B6B7F'});
        S.forEach((s, i) => {
          const x = 30 + i * 128, on = sel.has(i), ans = j.a.includes(i);
          API.mk('line', {x1: 280, y1: 110, x2: x + 55, y2: 150, stroke: on ? SC[i] : '#D5DCE4', 'stroke-width': on ? 4 : 2}, g);
          API.mk('rect', {x, y: 150, width: 110, height: 50, rx: 25, fill: on ? SC[i] : '#FFFFFF', stroke: SC[i], 'stroke-width': 3}, g);
          T(g, x + 55, 182, s, {size: 19, anchor: 'middle', weight: 700, fill: on ? '#FFFFFF' : SC[i]});
          if (shown) T(g, x + 55, 228, ans ? (on ? '✓ 맞음' : '빠짐') : (on ? '덜 관련' : ''), {size: 16, anchor: 'middle', weight: 700, fill: ans ? (on ? '#2E9E6A' : '#C62828') : '#8A94A3'});
        });
        if (shown) j.e.forEach((t, k) => T(g, 40, 285 + k * 34, '· ' + t, {size: 18}));
        T(g, 280, 420, '하나의 직업에도 여러 과학 영역이 함께 쓰인다', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        root.querySelectorAll('.ms3811-btns .btn').forEach(el => { const o = el.dataset.o; el.classList.toggle('on', o === 'j' + ji || (o[0] === 's' && sel.has(+o.slice(1)))); });
      }
      J.forEach((_, i) => O('j' + i).addEventListener('click', () => { ji = i; sel = new Set(); shown = false; draw(); O('msg').textContent = '관련 있는 과학 영역을 모두 눌러 보자.'; }));
      S.forEach((_, i) => O('s' + i).addEventListener('click', () => { sel.has(i) ? sel.delete(i) : sel.add(i); shown = false; draw(); }));
      O('ok').addEventListener('click', () => {
        shown = true; draw(); const j = J[ji], hit = j.a.filter(i => sel.has(i)).length;
        O('msg').textContent = `${j.n}: 대표적인 과학 영역 ${j.a.length}개 중 ${hit}개를 골랐다. ` + (hit === j.a.length ? '잘했다!' : '빠진 영역의 쓰임을 살펴보자.') + ' (정답이 하나로 정해진 것은 아니다)';
      });
      draw(); O('msg').textContent = '관련 있는 과학 영역을 모두 눌러 보자.';
    },

    ms3811ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['과학 관련 직업은 기초 과학 지식을 바탕으로 문제를 탐구하고 해결 방법을 찾는다.', true, '물리학, 화학, 생명과학, 지구과학 등의 지식을 바탕으로 한다.'],
        ['과학은 연구원 같은 과학 분야 직업에서만 필요하다.', false, '기술, 공학, 사회, 예술, 문학, 운동 분야 직업에서도 과학이 쓰인다.'],
        ['무대 감독은 빛과 소리의 성질을 활용해 공연을 연출한다.', true, '조명과 음향, 무대 장치, 기상 환경까지 고려한다.'],
        ['불꽃 연출가는 화학 반응을 활용해 불꽃의 색과 모양을 설계한다.', true, '과학과 예술이 융합한 직업이다.'],
        ['과학 관련 직업은 한번 정해진 방법만 계속 쓰고 변하지 않는다.', false, '변화하는 환경 속에서 끊임없이 발전한다.'],
        ['과학 관련 직업에는 의사소통 능력과 협업 능력도 필요하다.', true, '다른 분야와 함께 문제를 해결하는 일이 많다.'],
        ['과학이 발달할수록 과학 지식과 탐구 방법을 융합해 쓰는 직업이 늘어날 것이다.', true, '과학으로 문제를 해결하는 능력이 직업 선택의 폭을 넓힌다.'],
        ['소방관은 과학과 관련이 없는 직업이다.', false, '화재의 원리와 구조물의 특성을 이해해야 한다.']
      ];
      let i = 0, sc = 0, ans = null;
      const say = m => { O('msg').textContent = m; };
      function wrap(s, n){ const out = []; let line = ''; s.split(' ').forEach(w => { if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w; }); out.push(line.trim()); return out; }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        if (i >= Q.length) { T(g, 280, 190, `${Q.length}문제 중 ${sc}문제 정답!`, {size: 30, anchor: 'middle', weight: 700, fill: '#2E7D32'}); T(g, 280, 240, '처음으로를 눌러 다시 도전해 보자.', {size: 18, anchor: 'middle'}); return; }
        T(g, 280, 40, `문제 ${i + 1} / ${Q.length}   ·   점수 ${sc}`, {size: 17, anchor: 'middle', fill: '#5B6B7F'});
        API.mk('rect', {x: 30, y: 60, width: 500, height: 150, rx: 14, fill: '#FFF6D8', stroke: '#E0B84A', 'stroke-width': 3}, g);
        const ls = wrap(Q[i][0], 22); ls.forEach((l, j) => T(g, 280, 135 - (ls.length - 1) * 16 + j * 32, l, {size: 22, anchor: 'middle', weight: 700}));
        [['○', 150, true], ['×', 410, false]].forEach(([s, x, v]) => {
          const hit = ans !== null && v === Q[i][1];
          API.mk('circle', {cx: x, cy: 310, r: 70, fill: hit ? '#E3F4E8' : '#FFFFFF', stroke: hit ? '#2E9E6A' : '#B8C2CC', 'stroke-width': 4}, g);
          T(g, x, 336, s, {size: 72, anchor: 'middle', weight: 700, fill: v ? '#2F6FD0' : '#C62828'});
        });
      }
      const pick = v => () => {
        if (i >= Q.length) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (ans !== null) return say('다음 문제를 눌러 넘어가자.');
        ans = v; const ok = v === Q[i][1]; if (ok) sc++; draw();
        say((ok ? '정답! ' : `아쉽다. 정답은 ${Q[i][1] ? '○' : '×'}. `) + Q[i][2]);
      };
      O('yes').addEventListener('click', pick(true)); O('no').addEventListener('click', pick(false));
      O('nx').addEventListener('click', () => { if (ans === null && i < Q.length) return say('먼저 ○나 ×를 골라 보자.'); i++; ans = null; draw(); say(i >= Q.length ? `끝! ${sc}문제를 맞혔다.` : '○일까, ×일까?'); });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; ans = null; draw(); say('○일까, ×일까?'); });
      draw(); say('○일까, ×일까?');
    },
  };
})();

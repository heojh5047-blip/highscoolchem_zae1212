/* 1-1-1 물리 변화와 화학 변화 — 실험실 (덱 접두어 ms3111) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 물리 변화·화학 변화 분류 카드 */
    ms3111sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const C = [
        ['종이를 접는다.', 'p', '모양만 변하고 종이의 성질은 그대로이다.'],
        ['양초가 탄다.', 'c', '빛과 열이 나고 새로운 물질(이산화 탄소, 물)이 생긴다.'],
        ['얼음이 녹는다.', 'p', '상태만 변한다. 다시 얼리면 얼음이 된다.'],
        ['철이 녹슨다.', 'c', '색이 변하고 쉽게 부서지는 새로운 물질이 된다.'],
        ['향기가 퍼진다.', 'p', '향수 입자가 퍼져도 같은 향기가 난다.'],
        ['바나나가 익는다.', 'c', '색과 맛이 달라진다.'],
        ['설탕이 물에 녹는다.', 'p', '설탕물도 설탕처럼 단맛이 난다(용해).'],
        ['고기가 익는다.', 'c', '색과 질감이 달라진다.'],
        ['캔이 찌그러진다.', 'p', '모양만 변하고 금속의 성질은 그대로이다.'],
        ['김치가 시어진다.', 'c', '맛과 냄새가 달라진다.'],
        ['빨래가 마른다.', 'p', '물이 증발하는 상태 변화이다.'],
        ['달걀이 프라이팬에서 익는다.', 'c', '달걀의 단백질이 열에 의해 다른 물질로 변한다.'],
        ['따뜻한 우유에 코코아를 녹인다.', 'p', '코코아의 성질은 그대로이고 골고루 퍼진다.'],
        ['나뭇잎에 단풍이 든다.', 'c', '잎의 색이 달라진다.']
      ];
      let i = 0, sc = 0, put = [];
      const say = m => { O('msg').textContent = m; };
      function bin(x, title, col, list){
        API.mk('rect', {x, y: 150, width: 262, height: 282, rx: 12, fill: '#FFFFFF', stroke: col, 'stroke-width': 3}, g);
        API.mk('rect', {x, y: 150, width: 262, height: 40, rx: 12, fill: col}, g);
        T(g, x + 131, 177, title, {size: 19, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        const sh = list.length > 7 ? list.slice(-6) : list;
        if (sh !== list) T(g, x + 12, 214, `(앞의 ${list.length - 6}장 생략)`, {size: 15, fill: '#5B6B7F'});
        sh.forEach((c, k) => T(g, x + 12, 214 + (k + (sh !== list ? 1 : 0)) * 30, (c.ok ? '✓ ' : '✗ ') + c.t, {size: 16, fill: c.ok ? API.COL.ink : '#C62828'}));
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        if (i < C.length) {
          API.mk('rect', {x: 120, y: 18, width: 320, height: 110, rx: 14, fill: '#FFF6D8', stroke: '#E0B84A', 'stroke-width': 3}, g);
          T(g, 280, 52, `카드 ${i + 1} / ${C.length}`, {size: 16, anchor: 'middle', fill: '#5B6B7F'});
          T(g, 280, 96, C[i][0], {size: 24, anchor: 'middle', weight: 700});
        } else {
          T(g, 280, 62, `${C.length}장 중 ${sc}장 정답!`, {size: 30, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 106, '성질이 그대로인가, 새로운 물질이 생겼는가?', {size: 19, anchor: 'middle'});
        }
        bin(10, '물리 변화', '#2F6FD0', put.filter(c => c.a === 'p'));
        bin(288, '화학 변화', '#E2622B', put.filter(c => c.a === 'c'));
      }
      const pick = a => {
        if (i >= C.length) return say('다 분류했다. 처음으로를 눌러 다시 해 보자.');
        const c = C[i], ok = a === c[1]; if (ok) sc++;
        put.push({t: c[0].replace(/\.$/, ''), a, ok}); i++; draw();
        say((ok ? '정답! ' : `아쉽다. ${c[1] === 'p' ? '물리' : '화학'} 변화이다. `) + c[2] + (i >= C.length ? ` — 끝! ${sc}장을 맞혔다.` : ''));
      };
      O('p').addEventListener('click', () => pick('p'));
      O('c').addEventListener('click', () => pick('c'));
      O('reset').addEventListener('click', () => { i = 0; sc = 0; put = []; draw(); say('카드를 읽고 물리 변화와 화학 변화 중 하나를 고르자.'); });
      draw(); say('카드를 읽고 물리 변화와 화학 변화 중 하나를 고르자.');
    },

    /* 마그네슘 리본과 태운 재 */
    ms3111mg(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let burnt = false, flash = false, cell = {}, bub = '';
      const say = m => { O('msg').textContent = m; };
      const RES = {lookA: '은백색 고체, 광택이 있다', acidA: '기체가 발생한다', lookB: '흰색 가루, 광택이 없다', acidB: '기체가 발생하지 않는다'};
      function dish(cx, lab, name){
        API.mk('ellipse', {cx, cy: 150, rx: 115, ry: 40, fill: '#EAF4FF', stroke: '#7FA6C9', 'stroke-width': 3}, g);
        API.mk('ellipse', {cx, cy: 146, rx: 104, ry: 32, fill: '#F7FBFF'}, g);
        T(g, cx, 60, lab, {size: 22, anchor: 'middle', weight: 700});
        T(g, cx, 218, name, {size: 16, anchor: 'middle', fill: '#5B6B7F'});
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        dish(140, '가', '마그네슘 리본 조각'); dish(420, '나', burnt ? '마그네슘 리본을 태운 재' : '(아직 비어 있음)');
        for (let k = 0; k < 4; k++) API.mk('rect', {x: 75 + k * 34, y: 138 + (k % 2) * 8, width: 26, height: 7, rx: 2, fill: '#C9D2DD', stroke: '#8A97A6', 'stroke-width': 1}, g);
        if (burnt) { API.mk('ellipse', {cx: 420, cy: 148, rx: 52, ry: 14, fill: '#FFFFFF', stroke: '#D5DBE2', 'stroke-width': 1.5}, g); [-30, -10, 12, 30].forEach(dx => API.mk('circle', {cx: 420 + dx, cy: 142, r: 4, fill: '#FFFFFF', stroke: '#DDE2E8'}, g)); }
        if (bub === 'A') [[95, 128], [120, 118], [150, 124], [175, 112], [135, 104], [190, 126]].forEach(([x, y]) => API.mk('circle', {cx: x, cy: y, r: 5, fill: 'none', stroke: '#5B8EC2', 'stroke-width': 2}, g));
        if (bub === 'B') API.mk('ellipse', {cx: 420, cy: 146, rx: 30, ry: 8, fill: '#CFE5FA', opacity: .8}, g);
        if (flash) { API.mk('circle', {cx: 280, cy: 140, r: 90, fill: '#FFFFFF', opacity: .9}, g); API.mk('circle', {cx: 280, cy: 140, r: 46, fill: '#FFFBE0'}, g); T(g, 280, 248, '눈부신 흰빛! 불꽃을 직접 보지 않는다', {size: 17, anchor: 'middle', fill: '#C62828', weight: 700}); }
        const x0 = 20, y0 = 268, cw = [150, 185, 185];
        const rows = [['구분', '가 리본 조각', '나 태운 재'], ['겉모습', cell.lookA || '', cell.lookB || ''], ['묽은 염산', cell.acidA || '', cell.acidB || '']];
        rows.forEach((r, ri) => { let x = x0; r.forEach((v, ci) => {
          API.mk('rect', {x, y: y0 + ri * 52, width: cw[ci], height: 52, fill: ri === 0 || ci === 0 ? '#E9EEF4' : '#FFFFFF', stroke: '#B8C2CC'}, g);
          const parts = v.split(', '); parts.forEach((p, k) => T(g, x + cw[ci] / 2, y0 + ri * 52 + 32 + (k - (parts.length - 1) / 2) * 20, p, {size: 16, anchor: 'middle', weight: ri === 0 ? 700 : 400}));
          x += cw[ci]; }); });
      }
      O('burn').addEventListener('click', () => {
        if (burnt) return say('이미 태웠다. 나 접시의 재를 관찰해 보자.');
        flash = true; draw(); say('리본 조각이 강한 빛과 열을 내며 탄다. 보안경을 쓰고 시선을 옆으로!');
        setTimeout(() => { flash = false; burnt = true; draw(); say('다 타고 흰색 재가 남았다. 재를 나 접시에 모았다.'); }, 900);
      });
      const obs = (k, need) => () => {
        if (need && !burnt) return say('먼저 리본 조각을 태워 나 접시에 재를 모으자.');
        cell[k] = RES[k]; bub = k === 'acidA' ? 'A' : k === 'acidB' ? 'B' : bub; draw();
        const n = Object.keys(cell).length;
        say(`${k.endsWith('A') ? '가' : '나'}: ${RES[k]}.` + (n === 4 ? ' 표 완성! 가와 나는 겉모습도, 염산과의 반응도 다르다 — 새로운 물질이 생겼다.' : ''));
      };
      O('lookA').addEventListener('click', obs('lookA', false));
      O('acidA').addEventListener('click', obs('acidA', false));
      O('lookB').addEventListener('click', obs('lookB', true));
      O('acidB').addEventListener('click', obs('acidB', true));
      O('reset').addEventListener('click', () => { burnt = false; flash = false; cell = {}; bub = ''; draw(); say('리본 조각을 태우고 가와 나를 비교해 보자.'); });
      draw(); say('리본 조각을 태우고 가와 나를 비교해 보자.');
    },
  };
})();

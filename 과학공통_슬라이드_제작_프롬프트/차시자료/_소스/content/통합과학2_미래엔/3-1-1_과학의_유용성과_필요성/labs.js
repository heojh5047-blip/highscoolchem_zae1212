/* 3-1-1 과학의 유용성과 필요성 — 실험실 (덱 접두어 is2311) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const AB = '#1F6FD1', SP = '#E8590C', EN = '#2E9E6A', RD = '#D7263D';

  window.DECK_LABS = {
    /* 탐구 통2-탐09 ① 단백질(항체)을 이용한 감염병 진단(교과서 132쪽, 지도서 223쪽 원리).
       양성 표준 시료·사람 1의 시료에만 특정 항체가 있다 → 포획 항체에 결합 → 검출 시약의 효소 결합 → 진단 반응물이 붉은색으로. */
    is2311elisa(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const W = [{n: '음성 표준', p: 0}, {n: '양성 표준', p: 1}, {n: '사람 1', p: 1}, {n: '사람 2', p: 0}];
      const ST = ['아직 아무것도 넣지 않았다', '포획 항체', '진단 시료', '검출 시약', '진단 반응물'];
      let step = 0, sel = 2;
      const g = API.mk('g', {}, svg);
      function Y(par, x, y, c, s = 1){ API.mk('path', {d: `M${x} ${y} L${x} ${y - 18 * s} M${x} ${y - 18 * s} L${x - 11 * s} ${y - 32 * s} M${x} ${y - 18 * s} L${x + 11 * s} ${y - 32 * s}`, stroke: c, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round'}, par); }
      function msg(){
        const w = W[sel];
        const t = [
          '홈 4개를 준비했다. ‘다음 시약 넣기’로 정해진 순서대로 넣어 보자.',
          '포획 항체가 홈의 바닥 표면에 붙는다. 네 홈 모두 같다.',
          w.p ? `${w.n} 시료에는 병원체와 결합하는 특정 항체가 있어 포획 항체에 붙는다.` : `${w.n} 시료에는 특정 항체가 없어 포획 항체에 붙는 것이 없다.`,
          w.p ? '검출 시약의 효소가 특정 항체에 결합한다.' : '특정 항체가 없으니 검출 시약의 효소가 결합할 곳이 없다.',
          w.p ? '효소가 무색의 진단 반응물을 붉은색 물질로 바꾼다 → 붉은색(양성).' : '효소가 없어 진단 반응물이 그대로 무색이다 → 무색(음성).'][step];
        O('msg').textContent = t + (step === 4 ? ' 양성 표준 시료와 같은 색을 띠는 사람이 감염병에 걸린 사람이다.' : '');
      }
      function draw(){
        O('st').textContent = step ? `${step}단계: ${ST[step]}까지 넣음` : ST[0];
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#F7F9FB'}, g);
        T(g, 20, 30, '4홈판 (위에서 본 모습) — 홈을 누르면 확대', {size: 17, weight: 700});
        W.forEach((w, i) => {
          const cx = 80 + i * 133, red = step === 4 && w.p;
          const gg = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('circle', {cx, cy: 92, r: 42, fill: red ? '#E8505B' : step ? '#EEF4FA' : '#FFFFFF', stroke: i === sel ? '#C99A06' : '#8C99A6', 'stroke-width': i === sel ? 5 : 3}, gg);
          T(gg, cx, 99, String(i + 1), {size: 22, anchor: 'middle', weight: 700, fill: red ? '#FFFFFF' : API.COL.ink});
          T(gg, cx, 156, w.n, {size: 17, anchor: 'middle'});
          gg.addEventListener('click', () => { sel = i; msg(); draw(); });
        });
        // 확대 그림
        const w = W[sel], X0 = 20, Y0 = 330;
        API.mk('rect', {x: X0, y: 176, width: 520, height: 176, rx: 10, fill: step === 4 && w.p ? '#FBE3E5' : '#FFFFFF', stroke: '#C9D1DB', 'stroke-width': 2}, g);
        T(g, X0 + 12, 200, `홈 ${sel + 1} 바닥 확대 (${w.n})`, {size: 17, weight: 700});
        API.mk('rect', {x: X0 + 10, y: Y0, width: 500, height: 12, fill: '#8C99A6'}, g);
        [90, 210, 330, 450].forEach(x => {
          if (step >= 1) Y(g, x, Y0, AB);
          if (step >= 2 && w.p) { API.mk('path', {d: `M${x - 11} ${Y0 - 34} L${x} ${Y0 - 52} L${x + 11} ${Y0 - 34} M${x} ${Y0 - 52} L${x} ${Y0 - 70}`, stroke: SP, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round'}, g); }
          if (step >= 3 && w.p) { API.mk('circle', {cx: x, cy: Y0 - 84, r: 14, fill: EN}, g); }
          if (step >= 4 && w.p) [[-40, -100], [30, -112], [-22, -118], [44, -92]].forEach(([dx, dy]) => API.mk('circle', {cx: x + dx, cy: Y0 + dy, r: 6, fill: RD}, g));
        });
        if (step >= 2 && !w.p) T(g, 280, 250, '특정 항체 없음', {size: 18, anchor: 'middle', fill: API.COL.muted, weight: 700});
        // 범례
        const L = [['포획 항체', AB, 1], ['특정 항체(시료)', SP, 2], ['검출 시약의 효소', EN, 3], ['붉은색 생성물', RD, 4]];
        L.forEach(([n, c, s], i) => { const x = 20 + i * 136; API.mk('rect', {x, y: 368, width: 14, height: 14, fill: c, opacity: step >= s ? 1 : .3}, g); T(g, x + 20, 381, n, {size: 16, fill: step >= s ? API.COL.ink : API.COL.muted}); });
        // 결과
        T(g, 20, 418, '색깔', {size: 17, weight: 700});
        W.forEach((v, i) => T(g, 90 + i * 118, 418, `홈${i + 1} ${step === 4 ? (v.p ? '붉은색' : '무색') : '?'}`, {size: 17, weight: 700, fill: step === 4 && v.p ? RD : API.COL.ink}));
        $('[data-o="next"]').disabled = step === 4;
      }
      O('next').addEventListener('click', () => { if (step < 4) step++; msg(); draw(); });
      O('reset').addEventListener('click', () => { step = 0; msg(); draw(); });
      msg(); draw();
    },

    /* 탐구 통2-탐09 ② 핵산을 이용한 감염병 진단(중합효소연쇄반응, 교과서 133쪽).
       병원체의 핵산은 한 번 증폭할 때마다 2배(이론값). 사람 3은 병원체 핵산이 있고, 사람 4는 없다(지도서 223쪽). */
    is2311pcr(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), I = k => $(`[data-i="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const g = API.mk('g', {}, svg);
      function graph(x0, name, has, n){
        const y0 = 400, w = 230, h = 150;
        T(g, x0 + w / 2, 222, name, {size: 19, anchor: 'middle', weight: 700, fill: has ? RD : AB});
        API.mk('line', {x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        API.mk('line', {x1: x0, y1: y0, x2: x0, y2: y0 - h - 10, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        T(g, x0 + w, y0 + 22, '증폭 횟수', {size: 16, anchor: 'end'});
        T(g, x0 + 6, y0 - h - 14, '핵산의 양', {size: 16});
        const pts = [];
        for (let k = 0; k <= n; k++) pts.push(`${x0 + k / 30 * w},${(y0 - (has ? Math.pow(2, k - 30) : 0) * h).toFixed(1)}`);
        API.mk('polyline', {points: pts.join(' '), fill: 'none', stroke: has ? RD : AB, 'stroke-width': 3}, g);
        API.mk('circle', {cx: x0 + n / 30 * w, cy: y0 - (has ? Math.pow(2, n - 30) : 0) * h, r: 6, fill: has ? RD : AB}, g);
      }
      function draw(){
        const n = +I('n').value; O('n').textContent = `${n}회`;
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#F7F9FB'}, g);
        T(g, 20, 32, '병원체의 핵산 한 가닥에서 시작', {size: 18, weight: 700});
        const cnt = Math.pow(2, n), show = Math.min(cnt, 32);
        for (let i = 0; i < show; i++) {
          const x = 24 + (i % 16) * 33, y = 56 + Math.floor(i / 16) * 40;
          API.mk('path', {d: `M${x} ${y} L${x + 24} ${y} M${x} ${y + 10} L${x + 24} ${y + 10}`, stroke: RD, 'stroke-width': 3}, g);
          for (let j = 0; j < 4; j++) API.mk('line', {x1: x + 3 + j * 6, y1: y, x2: x + 3 + j * 6, y2: y + 10, stroke: '#F2A0A8', 'stroke-width': 1.5}, g);
        }
        T(g, 20, 160, `사람 3의 병원체 핵산: ${cnt.toLocaleString('ko-KR')}개${cnt > 32 ? ' (그림은 32개까지만)' : ''}`, {size: 18, weight: 700, fill: RD});
        T(g, 20, 188, '사람 4: 병원체의 핵산이 없어 증폭되지 않음 — 0개', {size: 18, weight: 700, fill: AB});
        graph(30, '사람 3', true, n); graph(300, '사람 4', false, n);
        O('msg').textContent = n === 0 ? '증폭 전: 사람 3의 시료에 병원체의 핵산이 아주 적게 있어 그대로는 확인하기 어렵다.'
          : n < 20 ? `한 번 증폭할 때마다 2배가 된다. ${n}회 뒤 ${cnt.toLocaleString('ko-KR')}개. 아직 그래프에서는 잘 보이지 않는다.`
          : `${n}회 증폭하면 약 ${cnt >= 1e8 ? Math.round(cnt / 1e8) + '억' : Math.round(cnt / 1e4) + '만'} 개로 늘어 확인할 수 있다. 핵산의 양이 늘어난 사람 3이 감염병에 걸린 사람이다.`;
      }
      I('n').addEventListener('input', draw);
      O('play').addEventListener('click', () => { let k = +I('n').value >= 30 ? 0 : +I('n').value; const id = setInterval(() => { I('n').value = k; draw(); if (++k > 30) clearInterval(id); }, 120); });
      draw();
    }
  };
})();

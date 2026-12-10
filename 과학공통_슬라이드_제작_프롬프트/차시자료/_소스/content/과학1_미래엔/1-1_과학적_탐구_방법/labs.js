/* 1-1 과학적 탐구 방법 — 실험실 (덱 접두어 ms111) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 컵 색깔 실험(교과서 15–17쪽)의 변인 통제. 공정한 조건의 값은 교과서 표, 조건을 어긴 경우의 값은 수업용 가상값. */
    ms111cup(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const C = [['검은색', '#1B2430'], ['파란색', '#1F6FD1'], ['흰색', '#FFFFFF']];
      let w = true, s = true, ran = false, timer = null, prog = 0;
      const data = () => {
        const b = !s ? (w ? [20, 23, 25.5] : [20, 22, 23.7]) : (w ? [20, 30, 37.5] : [20, 26.7, 31.7]);
        const wh = w ? [20, 26, 30] : [20, 32, 40];
        return [b, [20, 27.5, 33.5], wh];
      };
      const vol = () => w ? [100, 100, 100] : [150, 100, 50];
      const g = API.mk('g', {}, svg);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#F7F9FB'}, g);
        // 해
        API.mk('circle', {cx: 40, cy: 36, r: 22, fill: '#F2CC4E'}, g);
        const V = vol();
        C.forEach((c, i) => {
          const x = 140 + i * 130, shade = !s && i === 0;
          if (shade) { API.mk('rect', {x: x - 50, y: 14, width: 100, height: 150, rx: 8, fill: '#C8D0DA'}, g); T(g, x, 34, '그늘', {size: 16, anchor: 'middle', fill: '#3B4A5E', weight: 700}); }
          const h = 40 + V[i] * 0.5;
          API.mk('rect', {x: x - 30, y: 150 - 90, width: 60, height: 90, rx: 6, fill: c[1], stroke: '#5B6B7F', 'stroke-width': 2}, g);
          API.mk('rect', {x: x - 24, y: 150 - h * 0.85 + 6, width: 48, height: h * 0.85 - 12, fill: '#9CC9F0', opacity: 0.75}, g);
          T(g, x, 178, `${c[0]} · ${V[i]} mL`, {size: 16, anchor: 'middle', weight: 700});
        });
        // 그래프
        const X0 = 80, Y0 = 410, W = 360, H = 190, ty = t => Y0 - (t - 20) / 20 * H, tx = k => X0 + k * W / 2;
        API.mk('line', {x1: X0, y1: Y0, x2: X0 + W + 20, y2: Y0, stroke: '#0F2340', 'stroke-width': 2}, g);
        API.mk('line', {x1: X0, y1: Y0, x2: X0, y2: Y0 - H - 10, stroke: '#0F2340', 'stroke-width': 2}, g);
        [20, 30, 40].forEach(t => { T(g, X0 - 8, ty(t) + 6, String(t), {size: 16, anchor: 'end'}); API.mk('line', {x1: X0, y1: ty(t), x2: X0 + W, y2: ty(t), stroke: '#DDE3EA'}, g); });
        [0, 1, 2].forEach(k => T(g, tx(k), Y0 + 22, `${k}시간`, {size: 16, anchor: 'middle'}));
        T(g, X0 + 4, Y0 - H - 14, '물의 온도(℃)', {size: 16});
        if (ran) {
          const D = data(), steps = Math.min(prog, 2);
          D.forEach((d, i) => {
            const pts = [];
            for (let k = 0; k <= steps; k += 0.05) { const a = Math.min(Math.floor(k), 1), f = k - a; pts.push(`${tx(k)},${ty(d[a] + (d[a + 1] - d[a]) * f)}`); }
            API.mk('polyline', {points: pts.join(' '), fill: 'none', stroke: i === 2 ? '#8C99A6' : C[i][1], 'stroke-width': 4, 'stroke-dasharray': i === 2 ? '8 5' : 'none'}, g);
            if (steps >= 2) T(g, tx(2) + 10, ty(d[2]) + 6 + (i === 1 ? 0 : 0), `${C[i][0]} ${d[2]} ℃`, {size: 16, weight: 700, fill: i === 2 ? '#5B6B7F' : C[i][1]});
          });
        }
      }
      function msg(){
        if (!ran) return O('msg').textContent = '조건을 고르고 「2시간 실험하기」를 눌러 보자.';
        if (prog < 2) return O('msg').textContent = '측정 중…';
        O('msg').textContent = w && s ? '공정한 실험이다! 다르게 한 조건은 색깔뿐이므로, 검은색 > 파란색 > 흰색 순으로 온도가 높아진 것은 색깔 때문이라고 말할 수 있다.'
          : !w && !s ? '물의 양과 햇빛 두 가지가 다르다. 이 결과로는 무엇 때문에 온도가 달라졌는지 알 수 없다.'
          : !w ? '물의 양이 달라서 흰색 컵(50 mL)이 가장 뜨거워졌다. 색깔 때문인지 물의 양 때문인지 알 수 없다 — 물의 양을 같게 하자.'
          : '검은색 컵만 그늘에 있었다. 색깔 때문인지 햇빛 때문인지 알 수 없다 — 햇빛을 받는 정도를 같게 하자.';
      }
      const reset = () => { clearInterval(timer); ran = false; prog = 0; draw(); msg(); };
      O('w').addEventListener('click', () => { w = !w; O('w').classList.toggle('on', w); O('w').textContent = w ? '물의 양: 모두 100 mL' : '물의 양: 150 · 100 · 50 mL'; reset(); });
      O('s').addEventListener('click', () => { s = !s; O('s').classList.toggle('on', s); O('s').textContent = s ? '세 컵 모두 햇빛 아래' : '검은색 컵만 그늘에'; reset(); });
      O('run').addEventListener('click', () => {
        clearInterval(timer); ran = true; prog = 0;
        if (API.reduced || API.static) { prog = 2; draw(); msg(); return; }
        timer = setInterval(() => { prog = Math.min(2, prog + 0.1); draw(); msg(); if (prog >= 2) clearInterval(timer); }, 60);
      });
      draw(); msg();
    },

    /* 탐구 계획서의 조건 나누기(교과서 18쪽 탐구 보조). 탐구 문제 3개는 수업용 예시. */
    ms111plan(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const B = ['다르게 할 조건', '같게 할 조건', '측정할 것'], BC = ['#C2416B', '#1F6FD1', '#2E9E6A'];
      const TP = [
        {q: ['식물이 받는 빛의 양에 따라', '자라는 정도가 다를까?'], c: [['식물이 받는 빛의 양', 0], ['주는 물의 양', 1], ['화분의 흙', 1], ['식물의 종류', 1], ['2주 뒤 식물의 키', 2]]},
        {q: ['공 속 공기의 양에 따라', '튀어 오르는 높이가 다를까?'], c: [['공 속 공기의 양', 0], ['떨어뜨리는 높이', 1], ['바닥의 종류', 1], ['공의 종류', 1], ['튀어 오른 높이', 2]]},
        {q: ['물의 온도에 따라 설탕이', '녹는 빠르기가 다를까?'], c: [['물의 온도', 0], ['물의 양', 1], ['설탕의 양', 1], ['젓는 횟수', 1], ['다 녹는 데 걸린 시간', 2]]}];
      let tp = 0, sel = -1, put = {};
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        const d = TP[tp];
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#F7F9FB'}, g);
        API.mk('rect', {x: 10, y: 10, width: 540, height: 70, rx: 10, fill: '#FFF4C2', stroke: '#C99A06', 'stroke-width': 2}, g);
        T(g, 280, 38, d.q[0], {size: 19, anchor: 'middle', weight: 700}); T(g, 280, 66, d.q[1], {size: 19, anchor: 'middle', weight: 700});
        // 남은 카드
        let k = 0;
        d.c.forEach((c, i) => {
          if (i in put) return;
          const x = 10 + (k % 3) * 182, y = 92 + Math.floor(k / 3) * 54; k++;
          const gg = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y, width: 174, height: 46, rx: 8, fill: i === sel ? '#FFF4C2' : '#FFFFFF', stroke: i === sel ? '#C99A06' : '#9AA6B2', 'stroke-width': i === sel ? 3 : 2}, gg);
          T(gg, x + 87, y + 29, c[0], {size: 16, anchor: 'middle', weight: 700});
          gg.addEventListener('click', () => { sel = i; say(`「${c[0]}」은(는) 어디에 넣을까?`); draw(); });
        });
        // 상자
        B.forEach((b, j) => {
          const x = 10 + j * 182, y = 210;
          API.mk('rect', {x, y, width: 174, height: 220, rx: 10, fill: '#FFFFFF', stroke: BC[j], 'stroke-width': 3}, g);
          T(g, x + 87, y + 28, b, {size: 17, anchor: 'middle', weight: 700, fill: BC[j]});
          Object.keys(put).filter(i => put[i] === j).forEach((i, n) => T(g, x + 87, y + 64 + n * 40, d.c[i][0], {size: 16, anchor: 'middle', weight: 700}));
        });
      }
      function drop(j){
        if (sel < 0) return say('먼저 그림에서 조건 카드를 하나 고르자.');
        const c = TP[tp].c[sel];
        if (c[1] !== j) return say(j === 0 ? `「${c[0]}」을(를) 바꾸면 무엇 때문에 결과가 달라졌는지 알 수 없다. 다르게 할 조건은 한 가지뿐이다.` : j === 1 ? `「${c[0]}」은(는) 같게 맞출 조건이 아니다. 다시 생각해 보자.` : `「${c[0]}」은(는) 실험 결과로 재는 값이 아니다. 다시 생각해 보자.`);
        put[sel] = j; sel = -1;
        say(Object.keys(put).length === 5 ? '계획 완성! 다르게 할 조건 1개, 같게 할 조건 3개, 측정할 것 1개로 공정한 실험을 설계했다.' : '맞다! 다음 카드를 골라 보자.');
        draw();
      }
      B.forEach((_, j) => O('b' + j).addEventListener('click', () => drop(j)));
      O('topic').querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => {
        tp = i; sel = -1; put = {};
        O('topic').querySelectorAll('button').forEach((x, k) => x.classList.toggle('on', k === i));
        say('조건 카드를 골라 상자에 넣어 보자.'); draw();
      }));
      say('조건 카드를 골라 상자에 넣어 보자.'); draw();
    }
  };
})();

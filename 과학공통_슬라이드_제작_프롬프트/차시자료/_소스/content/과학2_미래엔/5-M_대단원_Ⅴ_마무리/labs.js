/* 5-M 대단원 Ⅴ 마무리 — 실험실 (덱 접두어 ms259) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };

  window.DECK_LABS = {
    ms259farm(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const EV = [
        ['장마철, 며칠째 흐림', '조도 센서: 빛이 약함', 'led', '빛의 세기'],
        ['밀폐된 온실의 오후', 'CO₂ 센서: 이산화 탄소 농도가 낮음', 'co2', '이산화 탄소의 농도'],
        ['한겨울 새벽', '온도 센서: 실내 8 ℃', 'heat', '온도'],
        ['한여름 한낮', '온도 센서: 실내 38 ℃', 'cool', '온도'],
        ['맑은 날이 계속됨', '수분 센서: 흙이 말랐음', 'water', '물'],
        ['짧은 겨울 해, 해 진 뒤', '조도 센서: 빛이 거의 없음', 'led', '빛의 세기']];
      const DEV = {led: '보조 전등', co2: '이산화 탄소 공급', heat: '난방', cool: '냉방·환기', water: '물 분사'};
      let i = 0, sc = 0, done = false, res = [];
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        for (let k = 0; k < EV.length; k++) API.mk('rect', {x: 20 + k * 88, y: 14, width: 80, height: 26, rx: 6, fill: res[k] === undefined ? '#FFFFFF' : res[k] ? '#2E9E6A' : '#E35D5B', stroke: '#9AA6B2', 'stroke-width': k === i ? 3 : 1.5}, g);
        /* 성장 막대 */
        T(g, 20, 420, '식물 성장', {size: 18, weight: 700});
        API.mk('rect', {x: 120, y: 402, width: 420, height: 24, rx: 8, fill: '#E1E6EC'}, g);
        API.mk('rect', {x: 120, y: 402, width: Math.max(6, sc * 70), height: 24, rx: 8, fill: '#2E9E6A'}, g);
        const h = 40 + sc * 22;
        API.mk('line', {x1: 470, y1: 380, x2: 470, y2: 380 - h, stroke: '#2F6B2A', 'stroke-width': 6}, g);
        for (let k = 0; k <= sc; k++) API.mk('ellipse', {cx: 470 + (k % 2 ? 22 : -22), cy: 370 - k * 22, rx: 20, ry: 9, fill: '#5CAA4E', stroke: '#2F6B2A', 'stroke-width': 2}, g);
        if (i >= EV.length) { T(g, 230, 200, `${sc} / ${EV.length}`, {size: 44, anchor: 'middle', weight: 700, fill: '#2E7D32'}); T(g, 230, 250, sc >= 5 ? '훌륭한 스마트팜 관리자!' : '환경 요인을 다시 떠올려 보자.', {size: 20, anchor: 'middle'}); return; }
        const [when, sensor, ans, fac] = EV[i];
        API.mk('rect', {x: 20, y: 70, width: 400, height: 150, rx: 14, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 40, 110, `알림 ${i + 1}: ${when}`, {size: 20, weight: 700});
        API.mk('rect', {x: 40, y: 130, width: 360, height: 44, rx: 10, fill: '#FFF6C7', stroke: '#E0A100', 'stroke-width': 2}, g);
        T(g, 220, 159, sensor, {size: 18, anchor: 'middle', weight: 700});
        if (done) T(g, 40, 205, `알맞은 장치: ${DEV[ans]} (${fac})`, {size: 18, weight: 700, fill: res[i] ? '#2E7D32' : '#C62828'});
      }
      Object.keys(DEV).forEach(k => O(k).addEventListener('click', () => {
        if (i >= EV.length) return say('운영이 끝났다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 장치를 작동했다. 다음 알림을 눌러 보자.');
        const [, , ans, fac] = EV[i], ok = k === ans; done = true; res[i] = ok; if (ok) sc++; draw();
        say(ok ? `정답! ${DEV[k]} 장치로 ${jo(fac, '을', '를')} 알맞게 맞추면 광합성이 활발해진다.` : `아쉽다. 지금 맞춰야 할 것은 ${fac}이다. ${DEV[ans]} 장치가 알맞다.`);
      }));
      O('nx').addEventListener('click', () => {
        if (i >= EV.length) return say('운영이 끝났다.');
        if (!done) return say('먼저 장치를 골라 작동해 보자.');
        i++; done = false; draw(); say(i >= EV.length ? `운영 끝! ${EV.length}번 중 ${sc}번 알맞게 대응했다.` : '새 알림이다. 센서 값을 보자.');
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('센서 알림을 보고 알맞은 장치를 작동시키자.'); });
      draw(); say('센서 알림을 보고 알맞은 장치를 작동시키자.');
    },

    ms259ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['광합성은 식물세포의 엽록체에서 일어난다.', true, '엽록체 속 엽록소가 빛에너지를 흡수한다.'],
        ['광합성에 필요한 물은 잎의 기공으로 들어온다.', false, '물은 뿌리에서 흡수되어 물관으로 이동한다.'],
        ['광합성으로 처음 만들어지는 양분은 녹말이다.', false, '처음 만들어지는 것은 포도당이고, 곧 녹말로 바뀐다.'],
        ['빛의 세기가 셀수록 광합성량은 끝없이 증가한다.', false, '일정 세기 이상이 되면 광합성량이 일정해진다.'],
        ['온도가 너무 높으면 광합성량이 빠르게 줄어든다.', true, '일정 온도 이상에서는 광합성량이 빠르게 감소한다.'],
        ['식물은 낮과 밤에 관계없이 항상 호흡을 한다.', true, '광합성은 주로 낮에, 호흡은 항상 일어난다.'],
        ['밤에 식물은 이산화 탄소를 흡수하고 산소를 방출한다.', false, '밤에는 호흡만 하므로 산소를 흡수하고 이산화 탄소를 방출한다.'],
        ['호흡은 주로 마이토콘드리아에서 일어난다.', true, '호흡은 세포에서 양분을 분해해 에너지를 얻는 과정이다.'],
        ['잎의 녹말은 설탕으로 바뀌어 체관을 따라 이동한다.', true, '주로 밤에 설탕으로 바뀌어 각 기관으로 이동한다.'],
        ['광합성산물은 모든 식물에서 녹말로만 저장된다.', false, '녹말, 설탕, 포도당, 단백질, 지방 등 여러 형태로 저장된다.']
      ];
      let i = 0, sc = 0, done = false, res = [];
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function wrap(s, n){ const out = []; let cur = ''; s.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; }
      function draw(){
        g.innerHTML = '';
        for (let k = 0; k < 10; k++) {
          const f = res[k] === undefined ? '#FFFFFF' : res[k] ? '#2E9E6A' : '#E35D5B';
          API.mk('rect', {x: 10 + k * 54, y: 10, width: 46, height: 30, rx: 6, fill: f, stroke: '#9AA6B2', 'stroke-width': k === i && i < 10 ? 3 : 1.5}, g);
        }
        T(g, 10, 76, `점수 ${sc} / 10`, {size: 20, weight: 700});
        if (i >= 10) {
          T(g, 280, 220, `${sc}점!`, {size: 48, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 270, sc >= 8 ? 'Ⅴ 단원을 잘 정리했다.' : '틀린 내용은 교과서에서 다시 찾아보자.', {size: 20, anchor: 'middle'});
          return;
        }
        API.mk('rect', {x: 10, y: 100, width: 540, height: 210, rx: 14, fill: '#F6F8FB', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        T(g, 30, 140, `${i + 1}번`, {size: 19, weight: 700, fill: '#5B6B7F'});
        wrap(Q[i][0], 20).forEach((ln, k) => T(g, 30, 190 + k * 38, ln, {size: 24, weight: 700}));
        if (done) {
          const ok = res[i];
          T(g, 280, 372, `정답: ${Q[i][1] ? 'O' : 'X'}`, {size: 30, anchor: 'middle', weight: 700, fill: ok ? '#2E7D32' : '#C62828'});
          T(g, 280, 414, Q[i][2], {size: 18, anchor: 'middle'});
        }
      }
      const ans = v => {
        if (i >= 10) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 답했다. 다음 문제로 넘어가자.');
        done = true; const ok = v === Q[i][1]; res[i] = ok; if (ok) sc++; draw();
        say(ok ? `정답! ${Q[i][2]}` : `아쉽다. ${Q[i][2]}`);
      };
      O('o').addEventListener('click', () => ans(true));
      O('x').addEventListener('click', () => ans(false));
      O('nx').addEventListener('click', () => {
        if (i >= 10) return say('다 풀었다.');
        if (!done) return say('먼저 O 또는 X를 고르자.');
        i++; done = false; draw(); say(i >= 10 ? `끝! 10문제 중 ${sc}문제를 맞혔다.` : `${i + 1}번 문제다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('문장을 읽고 O 또는 X를 고르자.'); });
      draw(); say('문장을 읽고 O 또는 X를 고르자.');
    },
  };
})();

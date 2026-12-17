/* 5-2-2 광합성 산물의 저장과 이용 — 실험실 (덱 접두어 ms2522) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };
  /* 공통 식물 그림: 부위별 좌표 */
  const PART = {잎: [150, 120], 줄기: [280, 230], 열매: [400, 190], 씨: [430, 150], 뿌리: [280, 360]};
  function plant(API, g, hi){
    const on = p => hi === p;
    API.mk('rect', {x: 0, y: 300, width: 560, height: 140, fill: '#E9DCC6'}, g);
    API.mk('path', {d: 'M280 300 C 260 340, 230 370, 210 400 M280 300 C 300 340, 330 370, 350 400 M280 300 L 280 410', fill: 'none', stroke: on('뿌리') ? '#E0A100' : '#8C6A3E', 'stroke-width': on('뿌리') ? 9 : 5, 'stroke-linecap': 'round'}, g);
    API.mk('rect', {x: 268, y: 90, width: 24, height: 215, rx: 6, fill: on('줄기') ? '#F6D365' : '#7FB069', stroke: '#2F6B2A', 'stroke-width': 2}, g);
    API.mk('path', {d: 'M272 130 C 210 80, 120 90, 95 135 C 160 170, 230 160, 272 130 Z', fill: '#5CAA4E', stroke: on('잎') ? '#E0A100' : '#2F6B2A', 'stroke-width': on('잎') ? 6 : 3}, g);
    API.mk('line', {x1: 290, y1: 170, x2: 370, y2: 185, stroke: '#2F6B2A', 'stroke-width': 5}, g);
    API.mk('circle', {cx: 400, cy: 190, r: 36, fill: '#E35D5B', stroke: on('열매') || on('씨') ? '#E0A100' : '#9E2E2C', 'stroke-width': on('열매') ? 6 : 3}, g);
    [[390, 180], [410, 196], [396, 204]].forEach(([x, y]) => API.mk('ellipse', {cx: x, cy: y, rx: 5, ry: 8, fill: on('씨') ? '#F6C343' : '#3B2A1E'}, g));
  }

  window.DECK_LABS = {
    /* 식물 카드 → 저장 형태 고르기 */
    ms2522store(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const CARDS = [
        ['고구마', '뿌리', ['녹말']], ['사탕수수', '줄기', ['설탕']], ['포도', '열매', ['포도당']], ['콩', '씨', ['단백질']],
        ['깨', '씨', ['지방']], ['감자', '줄기', ['녹말']], ['수박', '열매', ['포도당']], ['당근', '뿌리', ['녹말']], ['땅콩', '씨', ['지방', '단백질']]];
      const FORMS = ['녹말', '설탕', '포도당', '단백질', '지방'];
      let i = 0, sc = 0, done = false, res = [];
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        if (i >= CARDS.length) {
          plant(API, g, null);
          API.mk('rect', {x: 130, y: 20, width: 300, height: 56, rx: 12, fill: '#FFFFFF', stroke: '#2E9E6A', 'stroke-width': 3}, g);
          T(g, 280, 57, `끝! ${CARDS.length}개 중 ${sc}개`, {size: 24, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          return;
        }
        const [nm, part, ans] = CARDS[i];
        plant(API, g, done ? part : null);
        API.mk('rect', {x: 180, y: 14, width: 200, height: 54, rx: 12, fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 2.5}, g);
        T(g, 280, 50, nm, {size: 26, anchor: 'middle', weight: 700});
        for (let k = 0; k < CARDS.length; k++) API.mk('circle', {cx: 200 + k * 20, cy: 86, r: 6, fill: res[k] === undefined ? '#D5DBE2' : res[k] ? '#2E9E6A' : '#E35D5B'}, g);
        if (done) {
          const [x, y] = {잎: [150, 200], 줄기: [420, 120], 열매: [430, 262], 씨: [430, 262], 뿌리: [430, 340]}[part];
          API.mk('rect', {x: x - 95, y: y - 23, width: 190, height: 34, rx: 8, fill: '#FFF6C7', stroke: '#E0A100', 'stroke-width': 2}, g);
          T(g, x, y, `${part}: ${ans.join('·')}`, {size: 18, anchor: 'middle', weight: 700});
        }
      }
      FORMS.forEach(f => O(f).addEventListener('click', () => {
        if (i >= CARDS.length) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 카드를 눌러 보자.');
        const [nm, part, ans] = CARDS[i], ok = ans.includes(f);
        done = true; res[i] = ok; if (ok) sc++; draw();
        say(`${ok ? '정답!' : '아쉽다.'} ${jo(nm, '은', '는')} ${part}에 ${ans.join('과 ')}의 형태로 광합성산물을 저장한다.${nm === '감자' ? ' (감자는 땅속줄기이다.)' : ''}`);
      }));
      O('nx').addEventListener('click', () => {
        if (i >= CARDS.length) return say('다 풀었다.');
        if (!done) return say('먼저 저장 형태를 골라 보자.');
        i++; done = false; draw(); say(i >= CARDS.length ? `끝! ${CARDS.length}개 중 ${sc}개를 맞혔다.` : '이 식물은 어떤 형태로 저장할까?');
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('이 식물은 어떤 형태로 저장할까?'); });
      draw(); say('이 식물은 어떤 형태로 저장할까?');
    },

    /* 광합성산물의 생성 → 이동 → 이용 → 저장 → 동물 */
    ms2522trip(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let st = 0, t = 0, timer = null;
      const say = m => { O('msg').textContent = m; };
      const dot = (x, y, col, r = 7) => API.mk('circle', {cx: x, cy: y, r, fill: col, stroke: '#3B4A5E', 'stroke-width': 1.5}, g);
      const chain = (x, y, n) => { for (let k = 0; k < n; k++) dot(x + k * 13, y, '#F6C343', 6); API.mk('line', {x1: x, y1: y, x2: x + (n - 1) * 13, y2: y, stroke: '#B7791F', 'stroke-width': 2}, g); };
      function draw(){
        g.innerHTML = '';
        const night = st === 2;
        API.mk('rect', {x: 0, y: 0, width: 560, height: 300, rx: 14, fill: night ? '#2E3A55' : '#EAF4FB'}, g);
        if (night) API.mk('circle', {cx: 500, cy: 50, r: 20, fill: '#F2F2E0'}, g); else API.mk('circle', {cx: 500, cy: 50, r: 24, fill: '#F6C343'}, g);
        plant(API, g, null);
        /* 체관 표시 */
        API.mk('line', {x1: 285, y1: 100, x2: 285, y2: 300, stroke: '#E0904A', 'stroke-width': 4, 'stroke-dasharray': '6 4'}, g);
        T(g, 300, 290, '체관', {size: 16, fill: night ? '#FFFFFF' : '#8A4A12', weight: 700});
        const lab = ['', '① 생성: 잎에서 포도당 → 녹말', '② 이동: 녹말 → 설탕, 체관을 따라', '③ 이용: 호흡으로 에너지, 성장', '④ 저장: 부위마다 다른 형태', '⑤ 동물의 먹이 → 에너지원'][st];
        T(g, 20, 34, lab || '단계를 눌러 보자', {size: 20, weight: 700, fill: night ? '#FFFFFF' : API.COL.ink});
        if (st === 1) { dot(140, 120, '#F6C343'); dot(165, 110, '#F6C343'); chain(150, 135, 4); T(g, 60, 190, '노란 알갱이: 포도당', {size: 16}); }
        if (st === 2) {
          dot(160, 120, '#F0A35E');
          const y = 130 + t * 150;
          dot(285, y, '#F0A35E'); dot(285, Math.max(120, y - 40), '#F0A35E');
          if (t > 0.3) dot(285 + (t - 0.3) * 120, 170 + (t - 0.3) * 20, '#F0A35E');
          T(g, 60, 190, '주황 알갱이: 설탕', {size: 16, fill: '#FFFFFF'});
        }
        if (st === 3) {
          [[400, 190], [280, 380]].forEach(([x, y]) => { API.mk('path', {d: `M${x} ${y - 46} l 8 14 l -6 0 l 8 16 l -16 -18 l 7 0 Z`, fill: '#F6C343', stroke: '#B7791F', 'stroke-width': 1.5}, g); });
          API.mk('path', {d: 'M280 92 C 300 60, 340 60, 350 80 C 330 96, 300 96, 280 92 Z', fill: '#9FD58F', stroke: '#2F6B2A', 'stroke-width': 2}, g);
          T(g, 360, 80, '새잎(성장)', {size: 16, weight: 700});
          T(g, 440, 250, '호흡 → 에너지', {size: 16, weight: 700});
        }
        if (st >= 4) {
          [[388, 182], [408, 196], [398, 176]].forEach(([x, y]) => dot(x, y, '#F6C343', 5));
          chain(250, 380, 5);
          T(g, 450, 250, '열매: 포도당', {size: 16, weight: 700});
          T(g, 360, 425, '뿌리: 녹말', {size: 16, weight: 700});
        }
        if (st === 5) {
          API.mk('ellipse', {cx: 110, cy: 380, rx: 46, ry: 28, fill: '#D9D2C5', stroke: '#7A6E5C', 'stroke-width': 3}, g);
          API.mk('circle', {cx: 150, cy: 360, r: 20, fill: '#D9D2C5', stroke: '#7A6E5C', 'stroke-width': 3}, g);
          API.mk('ellipse', {cx: 146, cy: 326, rx: 7, ry: 20, fill: '#D9D2C5', stroke: '#7A6E5C', 'stroke-width': 3}, g);
          API.mk('line', {x1: 175, y1: 370, x2: 235, y2: 380, stroke: '#C62828', 'stroke-width': 4}, g);
          T(g, 40, 430, '동물이 먹이로 이용', {size: 16, weight: 700});
        }
      }
      const MSG = ['',
        '낮에 잎의 엽록체에서 광합성으로 포도당이 만들어지고, 곧 물에 녹지 않는 녹말로 바뀌어 엽록체에 저장된다.',
        '밤이 되면 녹말이 물에 잘 녹는 설탕으로 바뀌어 체관을 따라 열매, 뿌리, 줄기 등으로 이동한다.',
        '이동한 양분은 호흡으로 분해되어 살아가는 데 필요한 에너지를 내고, 몸을 이루는 성분이 되어 새잎이 자라거나 꽃을 피운다.',
        '쓰고 남은 양분은 저장된다. 예) 열매에는 포도당, 뿌리에는 녹말. 식물마다 저장 부위와 형태가 다르다.',
        '식물에 저장된 양분은 동물의 먹이가 된다. 광합성산물은 많은 생물의 에너지원이다.'];
      [1, 2, 3, 4, 5].forEach(n => O('s' + n).addEventListener('click', () => {
        if (n > st + 1) return say(`순서대로 눌러 보자. 지금은 ${['①', '②', '③', '④', '⑤'][st]} 차례이다.`);
        if (timer) { clearInterval(timer); timer = null; }
        st = n; t = 0; draw(); say(MSG[n]);
        if (n === 2) timer = setInterval(() => { t = Math.min(1, t + 0.05); draw(); if (t >= 1) { clearInterval(timer); timer = null; } }, 80);
      }));
      draw(); say('① 생성(낮)부터 차례로 눌러 보자.');
    }
  };
})();

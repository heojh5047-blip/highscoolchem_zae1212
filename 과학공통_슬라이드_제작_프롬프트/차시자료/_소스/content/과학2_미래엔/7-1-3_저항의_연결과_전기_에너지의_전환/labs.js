/* 7-1-3 저항의 연결과 전기 에너지의 전환 — 실험실 (덱 접두어 ms2713) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 전구의 직렬연결과 병렬연결 */
    ms2713bulb(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let mode = 'one', cut = false;
      const say = m => { O('msg').textContent = m; };
      const W = (x1, y1, x2, y2) => API.mk('line', {x1, y1, x2, y2, stroke: '#5B6B7F', 'stroke-width': 6, 'stroke-linecap': 'round'}, g);
      function bulb(x, y, b, name, gone){
        API.mk('rect', {x: x - 34, y: y - 34, width: 68, height: 68, fill: '#F6F8FB'}, g);
        if (gone) { API.mk('circle', {cx: x, cy: y, r: 26, fill: 'none', stroke: '#9AA6B2', 'stroke-width': 3, 'stroke-dasharray': '6 5'}, g); T(g, x, y + 6, '없음', {size: 16, anchor: 'middle', fill: '#8A94A3'}); }
        else {
          if (b > 0.5) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; API.mk('line', {x1: x + 34 * Math.cos(a), y1: y + 34 * Math.sin(a), x2: x + 48 * Math.cos(a), y2: y + 48 * Math.sin(a), stroke: '#E0A100', 'stroke-width': 4}, g); }
          const c = b <= 0 ? '#E3E6EA' : b < 0.5 ? '#FFF3C4' : '#FFD84A';
          API.mk('circle', {cx: x, cy: y, r: 26, fill: c, stroke: b > 0 ? '#E0A100' : '#9AA6B2', 'stroke-width': 4}, g);
        }
        if (y < 150) T(g, x, y - 42, name, {size: 18, anchor: 'middle', weight: 700}); else T(g, x - 56, y + 7, name, {size: 18, anchor: 'end', weight: 700});
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        /* 공통 고리 */
        W(70, 90, 480, 90); W(480, 90, 480, 320); W(480, 320, 70, 320); W(70, 320, 70, 90);
        API.mk('rect', {x: 40, y: 168, width: 60, height: 76, fill: '#F6F8FB'}, g);
        API.mk('line', {x1: 36, y1: 180, x2: 104, y2: 180, stroke: '#333', 'stroke-width': 5}, g);
        API.mk('line', {x1: 52, y1: 230, x2: 88, y2: 230, stroke: '#333', 'stroke-width': 11}, g);
        T(g, 112, 214, '전지', {size: 17});
        let bA = 0, bB = 0, cur = 0;
        if (mode === 'one') { bulb(480, 205, 1, 'A'); bA = 1; cur = 1; }
        if (mode === 'ser') {
          bA = bB = cut ? 0 : 0.35; cur = cut ? 0 : 0.5;
          bulb(220, 90, bA, 'A'); bulb(360, 90, bB, 'B', cut);
        }
        if (mode === 'par') {
          W(300, 90, 300, 320);
          bA = 1; bB = cut ? 0 : 1; cur = cut ? 1 : 2;
          bulb(300, 205, bA, 'A'); bulb(480, 205, bB, 'B', cut);
        }
        /* 회로 전체 전류 막대 (상대적) */
        T(g, 30, 378, '회로 전체 전류', {size: 17});
        API.mk('rect', {x: 160, y: 362, width: 360, height: 22, rx: 6, fill: '#E3E8EE'}, g);
        if (cur > 0) API.mk('rect', {x: 160, y: 362, width: cur * 150, height: 22, rx: 6, fill: '#3E6FD0'}, g);
        API.mk('line', {x1: 310, y1: 356, x2: 310, y2: 390, stroke: '#C8323F', 'stroke-width': 2, 'stroke-dasharray': '4 3'}, g);
        T(g, 310, 412, '전구 1개일 때', {size: 16, anchor: 'middle', fill: '#C62828'});
        T(g, 280, 42, {one: '전구 1개', ser: '전구 2개 직렬연결', par: '전구 2개 병렬연결'}[mode] + (cut ? ' (B를 뺌)' : ''), {size: 19, anchor: 'middle', weight: 700});
      }
      const MSG = {
        one: '전구 1개를 연결했다. 이 밝기와 전류를 기준으로 비교해 보자.',
        ser: '직렬연결: 전류가 흐르는 길이 하나다. 전체 저항이 커져 전류가 작아지고, 각 전구는 1개일 때보다 어둡다.',
        par: '병렬연결: 각 전구에 1개일 때와 같은 전압이 걸려 밝기가 같다. 전체 저항이 작아져 회로 전체 전류는 커진다.'
      };
      const setMode = m => { mode = m; cut = false; ['one', 'ser', 'par'].forEach(k => O(k).classList.toggle('on', k === m)); O('cut').textContent = '전구 B 빼기'; draw(); say(MSG[m]); };
      ['one', 'ser', 'par'].forEach(k => O(k).addEventListener('click', () => setMode(k)));
      O('cut').addEventListener('click', () => {
        if (mode === 'one') return say('전구가 2개인 회로(직렬 또는 병렬)를 먼저 골라 보자.');
        cut = !cut; O('cut').textContent = cut ? '전구 B 끼우기' : '전구 B 빼기'; draw();
        say(!cut ? '전구 B를 다시 끼웠다.' : mode === 'ser' ? '직렬연결에서 B를 빼니 전류가 흐르는 길이 끊겨 A도 꺼졌다.' : '병렬연결에서 B를 빼도 A는 그대로 켜져 있다. 다른 길로 전류가 계속 흐른다.');
      });
      setMode('one');
    },

    /* 전기 기구의 에너지 전환과 소비 전력 */
    ms2713power(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const DEV = [
        ['휴대 전화 충전', 6, '화학 에너지', '#7B5BB5'], ['선풍기', 35, '운동 에너지', '#2E9E6B'], ['텔레비전', 200, '빛, 소리 에너지', '#E0A100'],
        ['세탁기', 550, '운동 에너지', '#2E9E6B'], ['전기다리미', 1500, '열에너지', '#C8323F'], ['드라이어', 1700, '운동, 열에너지', '#C8323F']
      ];
      let shown = [];
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        DEV.forEach(([nm], i) => {
          const x = 12 + (i % 3) * 182, y = 12 + Math.floor(i / 3) * 66, on = shown.includes(i);
          const r = API.mk('rect', {x, y, width: 172, height: 56, rx: 12, fill: on ? '#EAF6EF' : '#FFFFFF', stroke: on ? '#2E9E6A' : '#9AA6B2', 'stroke-width': on ? 3 : 2}, g);
          T(g, x + 86, y + 35, nm, {size: 18, anchor: 'middle', weight: 700});
          const hit = API.mk('rect', {x, y, width: 172, height: 56, rx: 12, fill: '#FFFFFF', 'fill-opacity': 0.01}, g);
          hit.style.cursor = 'pointer'; hit.addEventListener('click', () => pick(i));
        });
        T(g, 12, 170, '소비 전력 비교 (W)', {size: 17, weight: 700});
        const list = shown.slice().sort((a, b) => DEV[a][1] - DEV[b][1]);
        list.forEach((i, k) => {
          const [nm, w, en, col] = DEV[i], y = 190 + k * 40;
          T(g, 132, y + 22, nm, {size: 16, anchor: 'end'});
          API.mk('rect', {x: 140, y: y + 4, width: Math.max(3, w / 1700 * 200), height: 24, rx: 5, fill: col}, g);
          T(g, 146 + Math.max(3, w / 1700 * 200), y + 22, `${w} W · ${en}`, {size: 16});
        });
        if (!list.length) T(g, 280, 300, '카드를 누르면 여기에 막대가 생긴다.', {size: 17, anchor: 'middle', fill: '#8A94A3'});
      }
      function pick(i){
        if (!shown.includes(i)) shown.push(i);
        draw();
        const [nm, w, en] = DEV[i];
        say(`${nm}: 전기 에너지 → ${en}, 소비 전력 ${w} W` + (shown.length === DEV.length ? ' — 모두 모았다! 열에너지로 바꾸는 기구의 소비 전력이 큰 편이다.' : ''));
      }
      O('all').addEventListener('click', () => { shown = DEV.map((_, i) => i); draw(); say('모두 모았다! 전기다리미, 드라이어처럼 열에너지로 바꾸는 기구의 소비 전력이 큰 편이다.'); });
      O('reset').addEventListener('click', () => { shown = []; draw(); say('전기 기구 카드를 눌러 보자.'); });
      draw(); say('전기 기구 카드를 눌러 보자.');
    }
  };
})();

/* 7-M 대단원 Ⅶ 마무리 — 실험실 (덱 접두어 ms379) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const mkRnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  window.DECK_LABS = {

    ms379match(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const PAIR = [['지진', '탁자 아래|머리 보호'], ['태풍', '창문 고정|외출 자제'], ['화학 물질 유출', '높은 곳으로|바람 고려'], ['감염병 확산', '손 씻기|마스크·환기'], ['화산 분출', '마스크 쓰고|실내 대피'], ['집중 호우', '배수구 청소|저지대 피하기']];
      let seed = 11, cards = [], open = [], got = 0, tries = 0, lock = false;
      function deal(){
        const r = mkRnd(seed++); cards = [];
        PAIR.forEach((p, i) => { cards.push({k: i, t: 'd', s: p[0], up: false, done: false}); cards.push({k: i, t: 'a', s: p[1], up: false, done: false}); });
        for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
        open = []; got = 0; tries = 0; lock = false;
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        cards.forEach((c, i) => {
          const x = 14 + (i % 4) * 134, y = 14 + Math.floor(i / 4) * 124, col = c.t === 'd' ? '#C62828' : '#2F6FD0', show = c.up || c.done;
          const r = API.mk('rect', {x, y, width: 124, height: 112, rx: 12, fill: show ? '#FFFFFF' : col, stroke: col, 'stroke-width': 3, opacity: c.done ? 0.55 : 1, style: 'cursor:pointer'}, g);
          r.addEventListener('click', () => flip(i));
          if (show) { const ls = c.s.split('|'); ls.forEach((l, k) => T(g, x + 62, y + 60 + (k - (ls.length - 1) / 2) * 26, l, {size: 18, anchor: 'middle', weight: 700, fill: col})); }
          else T(g, x + 62, y + 64, c.t === 'd' ? '재해·재난' : '행동', {size: 18, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        });
        T(g, 280, 425, `맞춘 짝 ${got} / 6 · 시도 ${tries}`, {size: 17, anchor: 'middle', weight: 700});
      }
      function flip(i){
        const c = cards[i]; if (lock || c.up || c.done) return;
        if (open.length === 1 && cards[open[0]].t === c.t) { O('msg').textContent = c.t === 'd' ? '재해·재난 카드는 한 장만! 이번엔 행동 카드를 뒤집자.' : '행동 카드는 한 장만! 이번엔 재해·재난 카드를 뒤집자.'; return; }
        c.up = true; open.push(i); draw();
        if (open.length === 2) {
          tries++; const [a, b] = open.map(k => cards[k]);
          if (a.k === b.k) { a.done = b.done = true; a.up = b.up = false; got++; open = []; O('msg').textContent = got === 6 ? `모든 짝을 찾았다! 시도 ${tries}번` : `짝이 맞았다: ${PAIR[a.k][0]} → ${PAIR[a.k][1].replace('|', ', ')}`; draw(); }
          else { lock = true; O('msg').textContent = '짝이 아니다. 기억해 두자!'; setTimeout(() => { a.up = b.up = false; open = []; lock = false; draw(); }, 900); }
        } else O('msg').textContent = '짝이 되는 카드를 하나 더 뒤집어 보자.';
      }
      O('reset').addEventListener('click', () => { deal(); draw(); O('msg').textContent = '카드를 한 장 뒤집어 보자.'; });
      deal(); draw(); O('msg').textContent = '카드를 한 장 뒤집어 보자.';
    },

    ms379ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['재해·재난은 감염병 확산, 화학 물질 유출, 운송 수단 사고, 지진, 화산, 기상 재해 등으로 나눌 수 있다.', true, '자연 현상뿐 아니라 사람의 활동으로 생기는 재난도 있다.'],
        ['빅데이터를 이용하면 재해·재난의 발생 경향과 피해 규모를 분석할 수 있다.', true, '서로 다른 자료를 3개 이상 확인하고 출처를 기록한다.'],
        ['화학 물질이 유출되면 지하로 대피한다.', false, '유해 물질은 대부분 공기보다 무거워 낮은 곳에 고이므로 높은 곳으로 대피한다.'],
        ['태풍은 진행 방향의 왼쪽 지역에서 바람이 더 강하다.', false, '회전 바람과 이동 방향이 같은 오른쪽이 더 위험하다.'],
        ['지진으로 흔들리는 동안에는 튼튼한 탁자 아래에서 몸을 보호한다.', true, '흔들림이 멈춘 뒤 전기·가스를 차단하고 계단으로 나간다.'],
        ['화산재가 날리면 마스크를 쓰고 실내로 대피해 창문을 닫는다.', true, '화산재는 호흡기와 눈에 해롭다.'],
        ['감염병을 막으려면 실내 온도와 습도를 높이고 문을 닫아 둔다.', false, '병원체는 덥고 습하며 환기가 안 되는 곳에서 잘 증식하므로 주기적으로 환기한다.'],
        ['재해·재난 대비에서는 사후 대처만 중요하다.', false, '사전 예방과 대비가 피해를 줄이는 데 매우 중요하다.']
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

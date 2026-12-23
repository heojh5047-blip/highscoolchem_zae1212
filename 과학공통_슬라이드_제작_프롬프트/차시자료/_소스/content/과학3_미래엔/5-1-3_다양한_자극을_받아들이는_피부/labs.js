/* 5-1-3 다양한 자극을 받아들이는 피부 — 실험실 (덱 접두어 ms3513) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {

    /* 부위별 감각점 */
    ms3513vib(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const B = [['손가락 끝', 48], ['손바닥', 28], ['손등', 14], ['팔', 7]];
      let bi = 0, strong = false;
      const say = s => { O('msg').textContent = s; };
      const rnd = (i, j) => { const x = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return x - Math.floor(x); };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const [nm, n] = B[bi];
        T(g, 160, 40, `${nm} (1 cm² 확대)`, {size: 19, anchor: 'middle', weight: 700});
        API.mk('rect', {x: 30, y: 60, width: 260, height: 260, rx: 8, fill: '#F8E1CF', stroke: '#C98E68', 'stroke-width': 2}, g);
        for (let i = 0; i < n; i++) API.mk('circle', {cx: 42 + rnd(i, bi) * 236, cy: 72 + rnd(i + 99, bi) * 236, r: 6, fill: '#E0663D', opacity: 0.85}, g);
        T(g, 160, 350, `감각점 약 ${n}개 (설명용 값)`, {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        // 느끼는 정도
        const feel = Math.min(1, n / 48 * (strong ? 1.8 : 1));
        T(g, 420, 60, strong ? '강한 진동' : '약한 진동', {size: 18, anchor: 'middle', weight: 700, fill: strong ? '#C62828' : '#2F6FD0'});
        API.mk('rect', {x: 380, y: 80, width: 80, height: 240, rx: 8, fill: '#FFFFFF', stroke: '#C9D3DE', 'stroke-width': 2}, g);
        API.mk('rect', {x: 380, y: 80 + 240 * (1 - feel), width: 80, height: 240 * feel, rx: 8, fill: '#7E57C2'}, g);
        T(g, 420, 350, '느끼는 정도', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        T(g, 420, 380, feel > 0.7 ? '뚜렷하다' : feel > 0.35 ? '느껴진다' : '희미하다', {size: 20, anchor: 'middle', weight: 700, fill: '#7E57C2'});
        root.querySelectorAll('.ms3513-btns .btn').forEach(b => { const o = b.dataset.o; b.classList.toggle('on', o === 'b' + bi || (o === 'strong' && strong) || (o === 'weak' && !strong)); });
      }
      const upd = () => { draw(); const [nm, n] = B[bi]; say(`${nm}: 감각점이 ${n >= 28 ? '많아' : '적어'} 진동을 ${n >= 28 ? '민감하게' : '덜 민감하게'} 느낀다.${strong ? ' 진동을 세게 하면 덜 민감한 곳에서도 더 잘 느낀다.' : ''}`); };
      B.forEach((b, i) => O('b' + i).addEventListener('click', () => { bi = i; upd(); }));
      O('weak').addEventListener('click', () => { strong = false; upd(); });
      O('strong').addEventListener('click', () => { strong = true; upd(); });
      upd();
    },

    /* 온도 변화 */
    ms3513temp(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let st = 0;
      const say = s => { O('msg').textContent = s; };
      function bowl(x, t, col){
        API.mk('path', {d: `M${x - 70} 250 L${x - 55} 340 L${x + 55} 340 L${x + 70} 250 Z`, fill: col, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        T(g, x, 372, t, {size: 20, anchor: 'middle', weight: 700});
      }
      function hand(x, y, lab){
        API.mk('rect', {x: x - 18, y, width: 36, height: 80, rx: 16, fill: '#F8E1CF', stroke: '#C98E68', 'stroke-width': 2}, g);
        T(g, x, y - 10, lab, {size: 16, anchor: 'middle'});
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        bowl(100, '10 °C', '#BFE0FF'); bowl(280, '20 °C', '#E3EEF7'); bowl(460, '30 °C', '#FFD3C2');
        if (st === 0) { hand(220, 90, '왼손'); hand(340, 90, '오른손'); }
        if (st === 1) { hand(100, 200, '왼손'); hand(460, 200, '오른손'); T(g, 280, 120, '시간이 지나 손이 물 온도에 익숙해진다', {size: 17, anchor: 'middle', fill: '#5B6B7F'}); }
        if (st === 2) {
          hand(255, 200, '왼손'); hand(305, 200, '오른손');
          API.mk('rect', {x: 40, y: 60, width: 200, height: 70, rx: 12, fill: '#FFE9DE', stroke: '#E53935', 'stroke-width': 2}, g);
          T(g, 140, 92, '왼손: 따뜻하다', {size: 19, anchor: 'middle', weight: 700, fill: '#E53935'}); T(g, 140, 118, '10 → 20 °C (온도 상승)', {size: 15, anchor: 'middle'});
          API.mk('rect', {x: 320, y: 60, width: 200, height: 70, rx: 12, fill: '#E3F0FF', stroke: '#1E88E5', 'stroke-width': 2}, g);
          T(g, 420, 92, '오른손: 차갑다', {size: 19, anchor: 'middle', weight: 700, fill: '#1E88E5'}); T(g, 420, 118, '30 → 20 °C (온도 하강)', {size: 15, anchor: 'middle'});
        }
      }
      O('s1').addEventListener('click', () => { st = 1; draw(); say('왼손은 10 °C, 오른손은 30 °C 물에 담갔다.'); });
      O('s2').addEventListener('click', () => { if (st < 1) { say('먼저 ❶을 눌러 보자.'); return; } st = 2; draw(); say('같은 20 °C인데 왼손은 따뜻하게(온점), 오른손은 차갑게(냉점) 느낀다. 피부는 온도 변화를 느낀다.'); });
      O('reset').addEventListener('click', () => { st = 0; draw(); say('❶부터 해 보자.'); });
      draw(); say('❶부터 해 보자.');
    },
    /* ○× 퀴즈 */
    ms3513ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['망막의 시각세포에서 빛 자극을 받아들인다.', true, '망막에 있는 시각세포가 상으로 맺힌 빛 자극을 받아들인다.'],
        ['맹점에 상이 맺히면 물체가 가장 선명하게 보인다.', false, '맹점에는 시각세포가 없어 상이 맺혀도 보이지 않는다.'],
        ['어두운 곳에서는 홍채가 축소하여 동공이 커진다.', true, '들어오는 빛의 양을 늘린다.'],
        ['가까이 있는 물체를 볼 때 수정체가 얇아진다.', false, '가까이 볼 때는 수정체가 두꺼워진다.'],
        ['귓속뼈는 고막의 진동을 증폭한다.', true, '증폭된 진동이 달팽이관으로 전달된다.'],
        ['반고리관은 몸의 기울어짐을 받아들인다.', false, '반고리관은 회전, 전정기관은 기울어짐을 받아들인다.'],
        ['후각세포는 기체 상태의 화학 물질을 받아들인다.', true, '후각상피에 후각세포가 분포한다.'],
        ['코를 막아도 음식의 맛은 똑같이 느껴진다.', false, '맛은 미각과 후각을 종합해 느끼므로 코를 막으면 구분이 어렵다.'],
        ['피부의 감각점 중 일반적으로 통점이 가장 많다.', true, '아픔을 받아들이는 통점이 가장 많이 분포한다.'],
        ['감각점은 몸 전체에 고르게 분포한다.', false, '부위에 따라 다르며 손가락 끝, 입술 등에 많다.']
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

/* 7-M 대단원 Ⅶ 마무리 — 실험실 (덱 접두어 ms179) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const RAD = Math.PI / 180;

  window.DECK_LABS = {
    /* 256–257쪽 창의 활동: 별의 일주 운동 장노출 촬영 (1시간 = 15°). */
    ms179trail(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const ST = [[40, 30], [70, 200], [100, 120], [130, 300], [160, 60], [190, 250], [220, 160], [250, 340], [280, 20], [310, 210], [340, 100]];
      let dir, hr, shot;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const on = () => { ['N', 'S'].forEach(k => O(k).classList.toggle('on', k === dir)); ['t1', 't2', 't4'].forEach(k => O(k).classList.toggle('on', k === 't' + hr)); };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#0B1226'}, g);
        API.mk('path', {d: 'M0 380 Q140 350 280 368 T560 360 L560 440 L0 440 Z', fill: '#05080F'}, g);
        T(g, 16, 30, shot ? `${dir === 'N' ? '북쪽' : '남쪽'} 하늘 · 셔터 ${hr}시간` : '촬영 전', {size: 20, weight: 700, fill: '#FFFFFF'});
        if (!shot) { T(g, 280, 220, '방향과 시간을 고르고 촬영!', {size: 20, anchor: 'middle', fill: '#9FB3D9'}); return; }
        const ang = 15 * hr;
        if (dir === 'N') {
          const cx = 280, cy = 200;
          ST.forEach(([a0, r0]) => { const r = 24 + (r0 % 170), s = a0 * RAD, e = (a0 + ang) * RAD;
            const x1 = cx + r * Math.cos(s), y1 = cy - r * Math.sin(s), x2 = cx + r * Math.cos(e), y2 = cy - r * Math.sin(e);
            API.mk('path', {d: `M${x1} ${y1} A${r} ${r} 0 0 0 ${x2} ${y2}`, fill: 'none', stroke: '#C8D6F0', 'stroke-width': 2, opacity: 0.9}, g); });
          API.mk('circle', {cx, cy, r: 4, fill: '#FFF3B0'}, g); T(g, cx, cy - 10, '북극성', {size: 17, fill: '#FFF3B0', anchor: 'middle'});
          T(g, 16, 412, '서', {size: 18, weight: 700, fill: '#9FB3D9'}); T(g, 544, 412, '동', {size: 18, weight: 700, fill: '#9FB3D9', anchor: 'end'});
        } else {
          const cx = 280, cy = 760, P = [[90, 110], [170, 70], [260, 150], [350, 90], [450, 130], [120, 230], [220, 280], [320, 220], [420, 260], [480, 320], [150, 330]];
          P.forEach(([x, y]) => { const r = Math.hypot(x - cx, cy - y), m = Math.atan2(cy - y, x - cx), h = ang * 0.45 * RAD / 2;
            const x1 = cx + r * Math.cos(m + h), y1 = cy - r * Math.sin(m + h), x2 = cx + r * Math.cos(m - h), y2 = cy - r * Math.sin(m - h);
            API.mk('path', {d: `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`, fill: 'none', stroke: '#C8D6F0', 'stroke-width': 2, opacity: 0.9}, g); });
          T(g, 16, 412, '동', {size: 18, weight: 700, fill: '#9FB3D9'}); T(g, 544, 412, '서', {size: 18, weight: 700, fill: '#9FB3D9', anchor: 'end'});
        }
        T(g, 544, 30, `자취 각도 ${ang}°`, {size: 18, anchor: 'end', weight: 700, fill: '#5BE39A'});
      }
      ['N', 'S'].forEach(k => O(k).addEventListener('click', () => { dir = k; on(); say(`${k === 'N' ? '북쪽' : '남쪽'} 하늘에 카메라를 맞췄다. 셔터 시간을 고르자.`); }));
      [1, 2, 4].forEach(h => O('t' + h).addEventListener('click', () => { hr = h; on(); say(`셔터를 ${h}시간 열어 둔다. 촬영 버튼을 누르자.`); }));
      O('shot').addEventListener('click', () => {
        if (!dir || !hr) return say('먼저 방향과 셔터 시간을 고르자.');
        shot = true; draw();
        say(dir === 'N' ? `북극성을 중심으로 시계 반대 방향 ${15 * hr}°의 원호가 찍혔다. 시간이 길수록 원호가 길어진다.` : `별이 동쪽에서 서쪽으로 ${15 * hr}°만큼 움직인 자취가 찍혔다.`);
      });
      const reset = () => { dir = null; hr = 0; shot = false; on(); draw(); say('카메라 방향(북쪽/남쪽)과 셔터 시간을 고르자.'); };
      O('reset').addEventListener('click', reset); reset();
    },

    ms179ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['태양계에서 스스로 빛을 내는 천체는 태양뿐이다.', true, '행성과 위성은 태양 빛을 반사한다.'],
        ['목성형 행성은 지구형 행성보다 질량과 반지름이 작다.', false, '목성형 행성이 더 크고 무겁다.'],
        ['흑점은 주변보다 온도가 낮아 어둡게 보인다.', true, '흑점 약 4000 ℃, 광구 약 6000 ℃이다.'],
        ['코로나는 광구 바로 위의 붉은색 얇은 대기층이다.', false, '그것은 채층이다. 코로나는 백색이다.'],
        ['태양 활동이 활발하면 오로라가 더 자주 나타난다.', true, '태양풍이 강해지기 때문이다.'],
        ['별의 일주 운동은 별이 실제로 움직여서 생긴다.', false, '지구의 자전 때문에 생기는 겉보기 운동이다.'],
        ['북쪽 하늘의 별은 북극성 중심으로 시계 반대 방향으로 돈다.', true, '1시간에 약 15°씩 돈다.'],
        ['계절에 따라 별자리가 달라지는 것은 지구의 자전 때문이다.', false, '지구의 공전 때문이다.'],
        ['보름달일 때 달은 태양의 반대 방향에 있다.', true, '이때의 위상을 망이라고 한다.'],
        ['월식은 태양–달–지구 순서로 놓일 때 일어난다.', false, '월식은 태양–지구–달, 일식이 태양–달–지구이다.']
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
          T(g, 280, 270, sc >= 8 ? 'Ⅶ 단원을 잘 정리했다.' : '틀린 내용은 교과서에서 다시 찾아보자.', {size: 20, anchor: 'middle'});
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
    }
  };
})();

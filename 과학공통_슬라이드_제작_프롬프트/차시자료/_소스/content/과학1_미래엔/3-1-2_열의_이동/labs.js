/* 3-1-2 열의 이동 — 실험실 (덱 접두어 ms1312) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  /* 열화상 색: 20 ℃ 파랑 → 100 ℃ 빨강 */
  const thermal = T => { const f = Math.max(0, Math.min(1, (T - 20) / 70)); const stops = [[30, 60, 200], [40, 200, 220], [240, 220, 40], [230, 60, 40]]; const s = f * 3, i = Math.min(2, Math.floor(s)), r = s - i; return `rgb(${stops[i].map((v, k) => Math.round(v + (stops[i + 1][k] - v) * r)).join(',')})`; };

  window.DECK_LABS = {
    /* 과1-탐04(89쪽) 가상 실험. 열이 퍼지는 빠르기 비율(구리 1 : 철 0.25 : 유리 0.03)은 수업용으로 단순화한 값이다. */
    ms1312rod(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const R = [['구리', 1, '#C77B48'], ['철', 0.25, '#8A949E'], ['유리', 0.03, '#CFE6F2']];
      const N = 16; let U, step = 0, timer = null, pred = -1, cam = true;
      const init = () => { U = R.map(() => Array(N).fill(20)); step = 0; };
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      const mean = u => u.reduce((a, b) => a + b, 0) / N;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: cam ? '#101826' : '#F6F8FB'}, g);
        T(g, 20, 32, cam ? '열화상 카메라 화면' : '눈으로 본 모습', {size: 19, weight: 700, fill: cam ? '#FFFFFF' : '#1B2430'});
        T(g, 540, 32, `가열 ${Math.round(step / 6)}초`, {size: 18, anchor: 'end', fill: cam ? '#FFFFFF' : '#1B2430'});
        R.forEach((r, k) => {
          const y = 80 + k * 110;
          T(g, 20, y + 30, r[0], {size: 20, weight: 700, fill: cam ? '#FFFFFF' : '#1B2430'});
          for (let i = 0; i < N; i++) API.mk('rect', {x: 100 + i * 24, y, width: 24, height: 44, fill: cam ? thermal(U[k][i]) : r[2], stroke: cam ? 'none' : '#9AA6B2', 'stroke-width': cam ? 0 : 1}, g);
          if (step > 0) { API.mk('path', {d: `M92 ${y + 60} Q100 ${y + 44} 108 ${y + 60} Q100 ${y + 70} 92 ${y + 60} Z`, fill: '#F2A93B'}, g); }
          T(g, 100 + N * 24 + 8, y + 30, `${Math.round(U[k][N - 1])} ℃`, {size: 16, fill: cam ? '#FFFFFF' : '#5B6B7F'});
        });
        if (cam) { for (let i = 0; i < 20; i++) API.mk('rect', {x: 100 + i * 18, y: 410, width: 18, height: 14, fill: thermal(20 + i * 3.7)}, g); T(g, 96, 404, '낮음', {size: 16, fill: '#FFFFFF'}); T(g, 460, 404, '높음', {size: 16, anchor: 'end', fill: '#FFFFFF'}); }
        ['p0', 'p1', 'p2'].forEach((p, i) => O(p).classList.toggle('on', pred === i));
        O('cam').classList.toggle('on', cam);
      }
      const tick = () => {
        for (let s = 0; s < 6; s++) {
          R.forEach((r, k) => { const u = U[k], v = u.slice(); v[0] = 100;
            for (let i = 1; i < N; i++) { const right = i === N - 1 ? u[i] : u[i + 1]; v[i] = u[i] + r[1] * 0.45 * (u[i - 1] - 2 * u[i] + right) - 0.002 * (u[i] - 20); }
            U[k] = v; });
          step++;
        }
        draw();
        if (step >= 360) {
          clearInterval(timer); timer = null;
          const ord = [0, 1, 2].sort((a, b) => mean(U[b]) - mean(U[a])).map(i => R[i][0]);
          say(`색 변화가 빠른 순서: ${ord.join(' → ')}. 열은 구리에서 가장 빠르게, 유리에서 가장 느리게 전도된다.${pred < 0 ? '' : pred === 0 ? ' 예상이 맞았다!' : ` 예상(${R[pred][0]})과 달랐다.`}`);
        }
      };
      ['p0', 'p1', 'p2'].forEach((p, i) => O(p).addEventListener('click', () => { if (timer) return; pred = i; draw(); say(`${R[i][0]} 막대가 가장 빨리 뜨거워질 것이라고 예상했다. 가열 시작을 누르자.`); }));
      O('run').addEventListener('click', () => { if (timer) return; init(); U.forEach(u => { u[0] = 100; }); say('세 막대의 왼쪽 끝을 가열하는 중…'); timer = setInterval(tick, 50); });
      O('cam').addEventListener('click', () => { cam = !cam; draw(); say(cam ? '열화상 카메라 화면: 온도가 높을수록 빨갛다.' : '눈으로는 막대의 온도 변화를 알기 어렵다.'); });
      O('reset').addEventListener('click', () => { clearInterval(timer); timer = null; pred = -1; cam = true; init(); draw(); say('가장 빨리 뜨거워질 막대를 예상해 보자.'); });
      init(); draw(); say('가장 빨리 뜨거워질 막대를 예상해 보자.');
    },

    /* 90쪽 질문(냉난방기 설치 위치). 층별 온도는 설명용으로 정한 값이다. */
    ms1312room(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const S = {
        hu: {t: [30, 21, 16], loop: false, hot: true, up: true, m: '따뜻한 공기는 위로 올라가므로 위쪽에 머문다. 대류가 잘 일어나지 않아 바닥은 계속 춥다.'},
        hd: {t: [24, 23, 22], loop: true, hot: true, up: false, m: '아래의 따뜻한 공기가 위로 올라가고 위의 찬 공기가 내려오며 대류가 일어나 방 전체가 골고루 따뜻해진다. 난방기는 아래쪽이 좋다.'},
        cu: {t: [22, 22, 23], loop: true, hot: false, up: true, m: '위의 차가운 공기가 아래로 내려가고 아래의 따뜻한 공기가 올라오며 대류가 일어나 방 전체가 골고루 시원해진다. 냉방기는 위쪽이 좋다.'},
        cd: {t: [30, 28, 20], loop: false, hot: false, up: false, m: '차가운 공기는 아래로 내려가므로 바닥에만 머문다. 대류가 잘 일어나지 않아 위쪽은 계속 덥다.'}
      };
      let cur = null;
      const g = API.mk('g', {}, svg), say = s => { O('msg').textContent = s; };
      const col = t => t >= 27 ? '#F7B9A8' : t >= 21 ? '#F3F0E6' : '#BFD8F0';
      function draw(){
        g.innerHTML = '';
        const st = cur ? S[cur] : {t: [26, 26, 26]};
        st.t.forEach((t, i) => {
          API.mk('rect', {x: 40, y: 40 + i * 120, width: 400, height: 120, fill: cur ? col(t) : '#F6F8FB', stroke: '#C8D0D8', 'stroke-width': 1}, g);
          T(g, 520, 108 + i * 120, cur ? `${t} ℃` : '—', {size: 22, anchor: 'end', weight: 700});
          T(g, 520, 80 + i * 120, ['위', '가운데', '아래'][i], {size: 16, anchor: 'end', fill: '#5B6B7F'});
        });
        API.mk('rect', {x: 40, y: 40, width: 400, height: 360, fill: 'none', stroke: '#3B4A5E', 'stroke-width': 5}, g);
        if (cur) {
          const y = st.up ? 60 : 320, c = st.hot ? '#D9534F' : '#1F6FD1';
          API.mk('rect', {x: 50, y, width: 60, height: 60, rx: 8, fill: c}, g);
          T(g, 80, y + 38, st.hot ? '난방' : '냉방', {size: 17, anchor: 'middle', fill: '#FFFFFF', weight: 700});
          if (st.loop) {
            const up = st.hot ? 'M140 330 L140 90' : 'M400 330 L400 90', dn = st.hot ? 'M400 90 L400 330' : 'M140 90 L140 330';
            API.mk('path', {d: `${up} M140 80 Q270 50 400 80 M400 340 Q270 380 140 340`, stroke: '#5B6B7F', 'stroke-width': 3, fill: 'none', 'stroke-dasharray': '8 6'}, g);
            API.mk('g', {'data-x': 1}, g);
            const arr = (d, cc) => API.mk('path', {d, stroke: cc, 'stroke-width': 6, fill: 'none'}, g);
            arr(st.hot ? 'M140 330 L140 100 M128 116 L140 98 L152 116' : 'M140 100 L140 330 M128 314 L140 332 L152 314', st.hot ? '#D9534F' : '#1F6FD1');
            arr(st.hot ? 'M400 100 L400 330 M388 314 L400 332 L412 314' : 'M400 330 L400 100 M388 116 L400 98 L412 116', st.hot ? '#1F6FD1' : '#D9534F');
          } else {
            const yy = st.up ? 100 : 340, cc = st.hot ? '#D9534F' : '#1F6FD1';
            API.mk('path', {d: `M120 ${yy} Q200 ${yy - 30} 280 ${yy} Q200 ${yy + 30} 120 ${yy}`, stroke: cc, 'stroke-width': 5, fill: 'none'}, g);
          }
          T(g, 240, 428, st.loop ? '대류가 방 전체에서 일어난다' : '공기가 한쪽에만 머문다', {size: 18, anchor: 'middle', weight: 700, fill: st.loop ? '#2E7D32' : '#C62828'});
        }
        ['hu', 'hd', 'cu', 'cd'].forEach(k => O(k).classList.toggle('on', cur === k));
      }
      ['hu', 'hd', 'cu', 'cd'].forEach(k => O(k).addEventListener('click', () => { cur = k; draw(); say(S[k].m); }));
      O('reset').addEventListener('click', () => { cur = null; draw(); say('기기와 설치 위치를 골라 켜 보자.'); });
      draw(); say('기기와 설치 위치를 골라 켜 보자.');
    },

    /* 열의 이동 방식 분류 — 교과서·지도서 예를 바탕으로 만든 카드 */
    ms1312sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const K = ['전도', '대류', '복사'], KC = ['#C26A00', '#1F6FD1', '#C2416B'];
      const C = [['국에 담근 숟가락 손잡이', 0], ['에어컨으로 방 전체가 시원', 1], ['햇볕을 쬐면 따뜻함', 2], ['프라이팬 위 달걀이 익음', 0],
                 ['냄비 속 물 전체가 데워짐', 1], ['모닥불 옆에서 따뜻함', 2], ['손난로를 쥔 손이 따뜻함', 0], ['바닥 난방기로 방이 데워짐', 1],
                 ['열화상 카메라로 체온 측정', 2], ['겨울에 철봉을 잡으면 차가움', 0]];
      const HINT = ['맞닿은 물체를 통해 입자 운동이 차례로 전달되나?', '액체나 기체가 직접 움직이며 열을 옮기나?', '물질을 거치지 않고 떨어져 있어도 열이 오나?'];
      const done = new Set(); let sel = -1, wrong = 0;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        C.forEach((c, i) => {
          const x = 8 + (i % 2) * 276, y = 8 + Math.floor(i / 2) * 80, ok = done.has(i);
          const gg = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y, width: 268, height: 72, rx: 10, fill: ok ? '#F4F8FC' : i === sel ? '#FFF4C2' : '#FFFFFF', stroke: ok ? KC[c[1]] : i === sel ? '#C99A06' : '#9AA6B2', 'stroke-width': ok || i === sel ? 3 : 2}, gg);
          T(gg, x + 12, y + 32, c[0], {size: 18, weight: 700});
          if (ok) T(gg, x + 256, y + 60, K[c[1]], {size: 18, anchor: 'end', weight: 700, fill: KC[c[1]]});
          gg.addEventListener('click', () => { if (done.has(i)) return; sel = i; say(`「${c[0]}」 — 어떤 방식일까?`); draw(); });
        });
        T(g, 10, 428, `맞힌 카드 ${done.size}/10`, {size: 19, weight: 700, fill: '#2E9E6A'});
        T(g, 220, 428, `틀린 횟수 ${wrong}`, {size: 19, weight: 700, fill: '#5B6B7F'});
      }
      K.forEach((_, k) => O('k' + k).addEventListener('click', () => {
        if (sel < 0) return say('먼저 그림에서 카드를 하나 고르자.');
        const c = C[sel];
        if (c[1] === k) { done.add(sel); say(`정답! ${c[0]} → ${K[k]}${done.size === 10 ? ' — 모두 분류했다!' : ''}`); sel = -1; }
        else { wrong++; say(`${K[k]} 방식이 아니다. 힌트: ${HINT[c[1]]}`); }
        draw();
      }));
      O('reset').addEventListener('click', () => { done.clear(); sel = -1; wrong = 0; say('카드를 고른 뒤 열의 이동 방식을 누르자.'); draw(); });
      say('카드를 고른 뒤 열의 이동 방식을 누르자.'); draw();
    }
  };
})();

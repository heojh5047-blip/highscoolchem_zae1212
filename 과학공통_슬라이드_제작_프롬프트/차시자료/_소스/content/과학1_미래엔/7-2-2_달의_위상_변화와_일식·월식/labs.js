/* 7-2-2 달의 위상 변화와 일식·월식 — 실험실 (덱 접두어 ms1722) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const RAD = Math.PI / 180;
  /* 태양 쪽에서 시계 반대 방향으로 th도 떨어진 달을 지구에서 본 모양 */
  const phase = (API, par, cx, cy, R, th, lit, dark) => {
    th = ((th % 360) + 360) % 360;
    API.mk('circle', {cx, cy, r: R, fill: dark}, par);
    if (th === 0) return;
    if (th === 180) { API.mk('circle', {cx, cy, r: R, fill: lit}, par); return; }
    const rx = Math.abs(Math.cos(th * RAD)) * R;
    const d = th < 180
      ? `M${cx} ${cy - R} A${R} ${R} 0 0 1 ${cx} ${cy + R} A${rx} ${R} 0 0 ${th < 90 ? 0 : 1} ${cx} ${cy - R} Z`
      : `M${cx} ${cy - R} A${R} ${R} 0 0 0 ${cx} ${cy + R} A${rx} ${R} 0 0 ${th > 270 ? 1 : 0} ${cx} ${cy - R} Z`;
    API.mk('path', {d, fill: lit}, par);
  };

  window.DECK_LABS = {
    /* 248–249쪽 과1-탐15: 위치 1~8의 달 모양. 위치 1 = 태양 쪽(삭), 시계 반대 방향 45°씩. */
    ms1722phase(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const NM = ['안 보임(삭)', '초승달', '상현달', '보름달', '하현달', '그믐달'];
      const ANS = [null, 0, 1, 2, -1, 3, -2, 4, 5];
      const EX = 170, EY = 200, RO = 120;
      let p, done;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const pos = k => { const a = (k - 1) * 45 * RAD; return [EX + RO * Math.cos(a), EY - RO * Math.sin(a)]; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#0B1226'}, g);
        [60, 130, 270, 340].forEach(y => API.mk('line', {x1: 350, y1: y, x2: 318, y2: y, stroke: '#F7C948', 'stroke-width': 3}, g));
        T(g, 344, 420, '태양 빛', {size: 17, anchor: 'end', fill: '#F7C948'});
        API.mk('circle', {cx: EX, cy: EY, r: RO, fill: 'none', stroke: '#5B6B8E', 'stroke-width': 2, 'stroke-dasharray': '6 5'}, g);
        API.mk('circle', {cx: EX, cy: EY, r: 24, fill: '#4A90D9'}, g); T(g, EX, EY + 6, '지구', {size: 17, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        for (let k = 1; k <= 8; k++) {
          const [x, y] = pos(k);
          if (k === p) API.mk('circle', {cx: x, cy: y, r: 22, fill: 'none', stroke: '#F2A12E', 'stroke-width': 3}, g);
          API.mk('circle', {cx: x, cy: y, r: 14, fill: '#3B4A5E'}, g);
          API.mk('path', {d: `M${x} ${y - 14} A14 14 0 0 1 ${x} ${y + 14} Z`, fill: '#F7C948'}, g);
          const a = (k - 1) * 45 * RAD; T(g, EX + (RO + 36) * Math.cos(a), EY - (RO + 36) * Math.sin(a) + 7, String(k), {size: 18, anchor: 'middle', fill: done[k] ? '#5BE39A' : '#9FB3D9', weight: 700});
        }
        API.mk('rect', {x: 372, y: 14, width: 176, height: 230, rx: 12, fill: '#14213D', stroke: '#5B6B8E'}, g);
        T(g, 460, 40, '지구에서 본 달', {size: 17, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        if (p) {
          const [x, y] = pos(p);
          API.mk('line', {x1: EX, y1: EY, x2: x, y2: y, stroke: '#F2A12E', 'stroke-width': 2, 'stroke-dasharray': '5 4'}, g);
          phase(API, g, 460, 132, 60, (p - 1) * 45, '#F7C948', '#2A3A5E');
          T(g, 460, 228, `위치 ${p}`, {size: 18, anchor: 'middle', fill: '#9FB3D9', weight: 700});
        } else T(g, 460, 140, '위치를 고르자', {size: 17, anchor: 'middle', fill: '#9FB3D9'});
        let row = 0;
        for (let k = 1; k <= 8; k++) if (done[k]) { T(g, 380, 272 + row * 21, `${k}: ${ANS[k] >= 0 ? NM[ANS[k]].replace('(삭)', '') : ANS[k] === -1 ? '상현~보름' : '보름~하현'}`, {size: 17, fill: '#5BE39A'}); row++; }
      }
      for (let k = 1; k <= 8; k++) O(`p${k}`).addEventListener('click', () => {
        p = k; draw();
        if (ANS[k] < 0) { done[k] = 1; draw(); return say(ANS[k] === -1 ? '위치 4: 상현달과 보름달 사이로, 오른쪽이 반 넘게 밝다.' : '위치 6: 보름달과 하현달 사이로, 왼쪽이 반 넘게 밝다.'); }
        say(`위치 ${k}이다. 지구에서 본 모양의 이름을 고르자.`);
      });
      NM.forEach((_, n) => O(`n${n}`).addEventListener('click', () => {
        if (!p) return say('먼저 위치를 고르자.');
        if (ANS[p] < 0) return say('이 위치는 이름이 붙은 위상 사이에 있다. 다른 위치를 골라 보자.');
        if (n === ANS[p]) { done[p] = 1; draw(); const c = done.filter(Boolean).length; say(c >= 8 ? '모든 위치를 확인했다. 달이 공전하면서 지구에서 보이는 밝은 부분이 달라진다.' : `정답! 위치 ${p}에서는 ${NM[n]}로 보인다.`); }
        else say(`다시 보자. 오른쪽 그림에서 밝은 부분이 어느 쪽에, 얼마나 보이는지 살피자.`);
      }));
      const reset = () => { p = 0; done = Array(9).fill(0); draw(); say('공의 노란 쪽은 늘 태양(오른쪽)을 향한다. 위치 1~8을 골라 보자.'); };
      O('reset').addEventListener('click', reset); reset();
    },

    /* 252쪽 해 보기: 달을 공전시켜 일식(태양–달–지구)·월식(태양–지구–달) 찾기. */
    ms1722ecl(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const EX = 300, EY = 140, RM = 110;
      let th, seen;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const nrm = a => ((a % 360) + 540) % 360 - 180;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 280, rx: 12, fill: '#0B1226'}, g);
        API.mk('circle', {cx: -50, cy: EY, r: 100, fill: '#F7B43B'}, g); T(g, 12, 268, '태양', {size: 17, fill: '#FFFFFF'});
        API.mk('polygon', {points: `${EX},${EY - 40} 556,${EY - 22} 556,${EY + 22} ${EX},${EY + 40}`, fill: '#000000', opacity: 0.55}, g);
        API.mk('circle', {cx: EX, cy: EY, r: RM, fill: 'none', stroke: '#5B6B8E', 'stroke-width': 2, 'stroke-dasharray': '6 5'}, g);
        API.mk('circle', {cx: EX, cy: EY, r: 40, fill: '#4A90D9'}, g); T(g, EX, EY + 6, '지구', {size: 17, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        const mx = EX - RM * Math.cos(th * RAD), my = EY + RM * Math.sin(th * RAD);
        if (Math.cos(th * RAD) > 0) API.mk('polygon', {points: `${mx},${my - 12} ${mx + 150},${my - 4} ${mx + 150},${my + 4} ${mx},${my + 12}`, fill: '#000000', opacity: 0.7}, g);
        const n = nrm(th);
        if (n === 0) API.mk('circle', {cx: EX - 38, cy: EY, r: 6, fill: '#111111'}, g);
        API.mk('circle', {cx: mx, cy: my, r: 12, fill: n === 180 || n === -180 ? '#8E3B2A' : '#C8C2B0'}, g);
        T(g, mx, my - 18, '달', {size: 17, anchor: 'middle', fill: '#FFFFFF'});
        API.mk('rect', {x: 0, y: 292, width: 272, height: 148, rx: 12, fill: '#14213D'}, g);
        API.mk('rect', {x: 288, y: 292, width: 272, height: 148, rx: 12, fill: '#14213D'}, g);
        T(g, 14, 316, '지구에서 본 태양', {size: 17, fill: '#FFFFFF', weight: 700}); T(g, 302, 316, '지구에서 본 달', {size: 17, fill: '#FFFFFF', weight: 700});
        if (n === 0) API.mk('circle', {cx: 136, cy: 370, r: 54, fill: '#DCE3F0', opacity: 0.45}, g);
        API.mk('circle', {cx: 136, cy: 370, r: 40, fill: '#F7B43B'}, g);
        if (Math.abs(n) <= 30) API.mk('circle', {cx: 136 + n * 2.7, cy: 370, r: 40, fill: '#14213D'}, g);
        const m = nrm(th - 180);
        if (Math.abs(m) <= 30) {
          API.mk('circle', {cx: 424, cy: 370, r: 40, fill: m === 0 ? '#8E3B2A' : '#F3E9B5'}, g);
          if (m !== 0) API.mk('circle', {cx: 424 + m * 3, cy: 370, r: 58, fill: '#0B1226', opacity: 0.85}, g);
        } else phase(API, g, 424, 370, 40, th, '#F3E9B5', '#2A3A5E');
      }
      const tell = () => {
        const n = nrm(th), m = nrm(th - 180);
        if (n === 0) { seen.s = 1; return say('태양–달–지구가 일직선! 달 그림자가 지구에 생겨 태양이 가려진다 → 일식. 달의 위상은 삭이다.'); }
        if (m === 0) { seen.l = 1; return say(`태양–지구–달이 일직선! 달이 지구 그림자 속에 들어가 붉게 보인다 → 월식. 달의 위상은 망이다.${seen.s ? ' 일식과 월식을 모두 찾았다.' : ''}`); }
        if (Math.abs(n) <= 30) return say('달이 태양 쪽에 가까워졌다. 일직선이 되도록 더 돌려 보자.');
        if (Math.abs(m) <= 30) return say('달이 지구 그림자 쪽에 가까워졌다. 일직선이 되도록 더 돌려 보자.');
        say('아직 그림자가 생기지 않는다. 달을 계속 돌려 보자.');
      };
      O('m').addEventListener('click', () => { th = (th + 345) % 360; draw(); tell(); });
      O('p').addEventListener('click', () => { th = (th + 15) % 360; draw(); tell(); });
      O('p3').addEventListener('click', () => { th = (th + 45) % 360; draw(); tell(); });
      const reset = () => { th = 90; seen = {}; draw(); say('달을 돌려 지구 또는 달에 그림자가 생기는 위치를 찾자.'); };
      O('reset').addEventListener('click', reset); reset();
    },

    /* 253쪽: 일식/월식 분류. */
    ms1722sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const KN = ['일식', '월식'], KC = ['#C98A00', '#8E3B2A'], KF = ['#FFF6DD', '#FBECE8'];
      const Q = [
        ['태양–달–지구 순서로 일직선에 놓인다', '태양–달–지구', 0],
        ['달이 지구의 그림자 속으로 들어간다', '지구 그림자 속 달', 1],
        ['달의 위상이 삭일 때 일어난다', '삭', 0],
        ['개기 현상 때 붉은 달을 볼 수 있다', '붉은 달', 1],
        ['개기 현상 때 맨눈으로 코로나를 볼 수 있다', '코로나', 0],
        ['태양–지구–달 순서로 일직선에 놓인다', '태양–지구–달', 1],
        ['달의 그림자가 지구에 생긴다', '달 그림자', 0],
        ['달의 위상이 망일 때 일어난다', '망', 1],
        ['밤이 된 모든 지역에서 볼 수 있다', '밤인 모든 지역', 1],
        ['개기 현상을 볼 수 있는 지역이 좁다', '좁은 지역', 0]
      ];
      let i = 0, sc = 0, done = false, res = [];
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        if (i < Q.length) {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#FFF8EC', stroke: '#E0B070', 'stroke-width': 2}, g);
          T(g, 28, 42, `설명 ${i + 1} / ${Q.length}`, {size: 17, weight: 700, fill: '#8D5A3B'});
          T(g, 28, 78, Q[i][0], {size: 20, weight: 700});
          if (done) T(g, 28, 108, `→ ${KN[Q[i][2]]}`, {size: 18, weight: 700, fill: KC[Q[i][2]]});
        } else {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#E3F4EA', stroke: '#2E9E6A', 'stroke-width': 2}, g);
          T(g, 280, 62, `${sc} / ${Q.length}`, {size: 36, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 100, sc >= 8 ? '일식과 월식을 잘 구별했다.' : '배열 순서와 무엇이 가려지는지 다시 보자.', {size: 18, anchor: 'middle'});
        }
        [0, 1].forEach(k => {
          const x = 10 + k * 275;
          API.mk('rect', {x, y: 134, width: 265, height: 296, rx: 12, fill: KF[k], stroke: KC[k], 'stroke-width': 2}, g);
          T(g, x + 132, 162, KN[k], {size: 18, anchor: 'middle', weight: 700, fill: KC[k]});
          let row = 0;
          res.forEach((rr, q) => { if (Q[q][2] !== k) return; T(g, x + 18, 198 + row * 34, `${rr ? '✓' : '✗'} ${Q[q][1]}`, {size: 17, fill: rr ? '#1B5E20' : '#C62828'}); row++; });
        });
      }
      const pick = k => {
        if (i >= Q.length) return say('모두 분류했다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 설명으로 넘어가자.');
        done = true; const ok = k === Q[i][2]; res[i] = ok; if (ok) sc++; draw();
        say((ok ? '정답! ' : '아쉽다. ') + (Q[i][2] ? '월식: 태양–지구–달, 달이 지구 그림자에 가려진다.' : '일식: 태양–달–지구, 태양이 달에 가려진다.'));
      };
      O('k0').addEventListener('click', () => pick(0));
      O('k1').addEventListener('click', () => pick(1));
      O('nx').addEventListener('click', () => {
        if (i >= Q.length) return say('모두 분류했다.');
        if (!done) return say('먼저 일식인지 월식인지 고르자.');
        i++; done = false; draw(); say(i >= Q.length ? `끝! ${Q.length}개 중 ${sc}개를 맞혔다.` : `설명 ${i + 1}이다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('설명을 읽고 일식인지 월식인지 고르자.'); });
      draw(); say('설명을 읽고 일식인지 월식인지 고르자.');
    }
  };
})();

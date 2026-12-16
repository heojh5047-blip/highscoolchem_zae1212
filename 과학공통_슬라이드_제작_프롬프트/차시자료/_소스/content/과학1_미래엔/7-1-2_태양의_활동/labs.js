/* 7-1-2 태양의 활동 — 실험실 (덱 접두어 ms1712) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 236쪽 해 보기: 태양 투영판. 중심 맞추기 → 초점 → 4일 간격 흑점 기록(동→서 이동). */
    ms1712proj(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const CX = 280, CY = 180, R = 80, SP = [[-60, -20, 9], [-30, 15, 6], [5, -35, 5]];
      let dx, dy, f, day, rec;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const cen = () => Math.abs(dx) <= 10 && Math.abs(dy) <= 10;
      const spots = d => SP.map(([lon, lat, r]) => { const L = (lon + d * 13.3) * Math.PI / 180; return Math.cos(L) > 0.15 ? [R * Math.sin(L), lat, r * Math.max(0.4, Math.cos(L))] : null; });
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 120, y: 20, width: 320, height: 320, fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 2}, g);
        API.mk('circle', {cx: CX, cy: CY, r: R, fill: 'none', stroke: '#B0BAC8', 'stroke-width': 1.5, 'stroke-dasharray': '6 5'}, g);
        API.mk('line', {x1: CX - 8, y1: CY, x2: CX + 8, y2: CY, stroke: '#B0BAC8'}, g); API.mk('line', {x1: CX, y1: CY - 8, x2: CX, y2: CY + 8, stroke: '#B0BAC8'}, g);
        T(g, 132, 46, '동', {size: 18, weight: 700}); T(g, 428, 46, '서', {size: 18, weight: 700, anchor: 'end'});
        const sx = CX + dx, sy = CY + dy, a = Math.abs(f);
        if (a) API.mk('circle', {cx: sx, cy: sy, r: R + a * 9, fill: '#F7C948', opacity: 0.35}, g);
        API.mk('circle', {cx: sx, cy: sy, r: R + a * 4, fill: '#F7C948', opacity: a ? 0.7 : 1}, g);
        if (a <= 1) spots(day).forEach(s => { if (s) API.mk('ellipse', {cx: sx + s[0], cy: sy + s[1], rx: s[2] * (a ? 1.6 : 1), ry: s[2] * (a ? 1.6 : 1), fill: '#5A3A1A', opacity: a ? 0.35 : 1}, g); });
        rec.forEach((d, k) => spots(d).forEach(s => { if (s && d !== day) { API.mk('circle', {cx: CX + s[0], cy: CY + s[1], r: 4, fill: 'none', stroke: ['#1F6FD1', '#7E57C2', '#2E9E6A'][k], 'stroke-width': 2}, g); } }));
        rec.forEach((d, k) => T(g, 450, 80 + k * 28, `● ${d}일`, {size: 17, fill: ['#1F6FD1', '#7E57C2', '#2E9E6A'][k], weight: 700}));
        T(g, 20, 380, `중심 ${cen() ? '✓' : '✗'}   초점 ${f === 0 ? '✓' : '✗'}   관측 ${day}일째   기록 ${rec.length}/3`, {size: 18, weight: 700, fill: cen() && f === 0 ? '#2E7D32' : '#3B4A5E'});
        T(g, 20, 416, rec.length >= 2 ? '흑점은 동 → 서로 이동한다 → 태양이 자전한다.' : '중심과 초점을 맞춘 뒤 흑점을 기록하자.', {size: 18});
      }
      const mv = (x, y) => { dx = Math.max(-150, Math.min(150, dx + x)); dy = Math.max(-120, Math.min(120, dy + y)); draw(); say(cen() ? '태양이 투영판 가운데에 왔다.' : '경통을 움직여 태양을 가운데로 옮기자.'); };
      O('l').addEventListener('click', () => mv(-10, 0)); O('r').addEventListener('click', () => mv(10, 0));
      O('u').addEventListener('click', () => mv(0, -10)); O('d').addEventListener('click', () => mv(0, 10));
      const fc = s => { f = Math.max(-3, Math.min(3, f + s)); draw(); say(f === 0 ? '초점이 맞았다. 흑점이 선명하게 보인다.' : `상이 흐리다. 초점을 ${f > 0 ? '−' : '+'} 쪽으로 조절하자.`); };
      O('fm').addEventListener('click', () => fc(-1)); O('fp').addEventListener('click', () => fc(1));
      O('day').addEventListener('click', () => {
        if (!cen() || f !== 0) return say('먼저 태양을 가운데에 놓고 초점을 맞추자.');
        if (!rec.includes(day)) rec.push(day);
        if (rec.length >= 3) { draw(); return say('0일, 4일, 8일의 기록을 비교하자. 흑점이 동쪽에서 서쪽으로 이동했다.'); }
        day += 4; draw(); say(`기록했다. 이제 ${day}일째의 태양이다. 다시 기록하려면 한 번 더 누르자.`);
      });
      const reset = () => { dx = -60; dy = 40; f = 2; day = 0; rec = []; draw(); say('경통을 움직여 태양을 투영판 가운데로 옮기자.'); };
      O('reset').addEventListener('click', reset); reset();
    },

    /* 237쪽 태양의 표면과 대기: 설명 → 이름 고르기. */
    ms1712part(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const KN = ['광구', '쌀알 무늬', '흑점', '채층', '코로나', '홍염', '플레어'];
      const Q = [
        ['광구 아래의 대류 때문에 생기는 무늬', '대류', 1],
        ['광구 바로 위 붉은색의 얇은 대기층', '붉은 층', 3],
        ['주변보다 온도가 낮아 어둡게 보인다', '온도가 낮음', 2],
        ['흑점 부근에서 일어나는 강력한 폭발', '폭발', 6],
        ['우리 눈에 보이는 태양의 둥근 표면', '둥근 표면', 0],
        ['채층 위로 멀리 뻗은 백색의 대기층', '백색 층', 4],
        ['물질이 불꽃처럼 코로나까지 뻗어 나간다', '불꽃처럼', 5],
        ['수가 약 11년을 주기로 변한다', '11년 주기', 2],
        ['쌀알을 뿌려 놓은 것처럼 보인다', '쌀알 모양', 1],
        ['태양 활동이 활발하면 크기가 커진다', '크기 변화', 4],
        ['고리 모양으로 나타나기도 한다', '고리 모양', 5],
        ['많은 물질과 에너지가 우주로 방출된다', '에너지 방출', 6],
        ['흑점과 쌀알 무늬가 나타나는 곳', '흑점이 있는 곳', 0],
        ['개기 일식 때 붉은 고리로 보인다', '붉은 고리', 3]
      ];
      let i = 0, sc = 0, done = false, res = [];
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      const box = k => k < 3 ? [10 + k * 182, 160, 174] : [10 + (k - 3) * 136, 310, 130];
      function draw(){
        g.innerHTML = '';
        if (i < Q.length) {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#FFF8EC', stroke: '#E0B070', 'stroke-width': 2}, g);
          T(g, 28, 42, `설명 ${i + 1} / ${Q.length}`, {size: 17, weight: 700, fill: '#8D5A3B'});
          T(g, 28, 78, Q[i][0], {size: 20, weight: 700});
          if (done) T(g, 28, 108, `→ ${KN[Q[i][2]]} (${Q[i][2] < 3 ? '표면' : '대기'})`, {size: 18, weight: 700, fill: '#C0532B'});
        } else {
          API.mk('rect', {x: 10, y: 10, width: 540, height: 110, rx: 12, fill: '#E3F4EA', stroke: '#2E9E6A', 'stroke-width': 2}, g);
          T(g, 280, 62, `${sc} / ${Q.length}`, {size: 36, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 280, 100, sc >= 12 ? '태양의 표면과 대기를 잘 구별한다.' : '틀린 이름의 설명을 다시 살펴보자.', {size: 18, anchor: 'middle'});
        }
        T(g, 14, 150, '표면', {size: 17, weight: 700, fill: '#C98A00'}); T(g, 14, 300, '대기', {size: 17, weight: 700, fill: '#C62828'});
        KN.forEach((nm, k) => {
          const [x, y, w] = box(k), c = k < 3 ? '#C98A00' : '#C62828';
          API.mk('rect', {x, y: y + 4, width: w, height: 116, rx: 12, fill: '#FFFFFF', stroke: c, 'stroke-width': 2}, g);
          T(g, x + w / 2, y + 30, nm, {size: 18, anchor: 'middle', weight: 700, fill: c});
          let row = 0;
          res.forEach((r, q) => { if (Q[q][2] !== k) return; T(g, x + 8, y + 64 + row * 30, `${r ? '✓' : '✗'} ${Q[q][1]}`, {size: 17, fill: r ? '#1B5E20' : '#C62828'}); row++; });
        });
      }
      const pick = k => {
        if (i >= Q.length) return say('모두 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 설명으로 넘어가자.');
        done = true; const ok = k === Q[i][2]; res[i] = ok; if (ok) sc++; draw();
        say(ok ? `정답! ${KN[k]}의 설명이다.` : `아쉽다. 이것은 ${KN[Q[i][2]]}의 설명이다.`);
      };
      KN.forEach((_, k) => O(`k${k}`).addEventListener('click', () => pick(k)));
      O('nx').addEventListener('click', () => {
        if (i >= Q.length) return say('모두 풀었다.');
        if (!done) return say('먼저 이름을 고르자.');
        i++; done = false; draw(); say(i >= Q.length ? `끝! ${Q.length}개 중 ${sc}개를 맞혔다.` : `설명 ${i + 1}이다.`);
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; draw(); say('설명을 읽고 알맞은 이름을 고르자.'); });
      draw(); say('설명을 읽고 알맞은 이름을 고르자.');
    },

    /* 238쪽 태양 활동이 활발한 시기. 연평균 흑점 수(근삿값)와 태양의 모습. */
    ms1712cycle(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Y0 = 2008, V = [4, 5, 25, 81, 85, 94, 113, 70, 40, 22, 7, 4, 9, 30, 83, 126, 155];
      const X = k => 70 + k * 28, Yv = v => 200 - v;
      let k, per, ok, tried;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('path', {d: 'M60 30 L60 200 L540 200', fill: 'none', stroke: '#3B4A5E', 'stroke-width': 2}, g);
        [0, 50, 100, 150].forEach(v => { API.mk('line', {x1: 56, y1: Yv(v), x2: 540, y2: Yv(v), stroke: '#E1E6EE'}, g); T(g, 52, Yv(v) + 6, String(v), {size: 17, anchor: 'end'}); });
        T(g, 66, 24, '연평균 흑점 수', {size: 17, weight: 700});
        V.forEach((v, j) => API.mk('rect', {x: X(j) - 10, y: Yv(v), width: 20, height: v, fill: j === k ? '#C0532B' : '#F2B36B'}, g));
        [0, 4, 8, 12, 16].forEach(j => T(g, X(j), 222, String(Y0 + j), {size: 17, anchor: 'middle'}));
        if (per) {
          [0, 11].forEach(j => API.mk('line', {x1: X(j), y1: 40, x2: X(j), y2: 196, stroke: '#1F6FD1', 'stroke-width': 2, 'stroke-dasharray': '5 4'}, g));
          API.mk('line', {x1: X(0), y1: 46, x2: X(11), y2: 46, stroke: '#1F6FD1', 'stroke-width': 2}, g);
          T(g, (X(0) + X(11)) / 2, 40, '약 11년', {size: 18, anchor: 'middle', weight: 700, fill: '#1F6FD1'});
        }
        const v = V[k], cx = 140, cy = 335, r = 62;
        API.mk('rect', {x: 20, y: 240, width: 240, height: 190, rx: 12, fill: '#0B1226'}, g);
        API.mk('circle', {cx, cy, r: r + 12 + v / 5, fill: '#DCE3F0', opacity: 0.25}, g);
        const np = Math.round(v / 50);
        for (let j = 0; j < np; j++) { const a = -0.6 + j * 2.2; API.mk('path', {d: `M${cx + r * Math.cos(a - 0.15)} ${cy + r * Math.sin(a - 0.15)} Q${cx + (r + 26) * Math.cos(a)} ${cy + (r + 26) * Math.sin(a)} ${cx + r * Math.cos(a + 0.15)} ${cy + r * Math.sin(a + 0.15)}`, fill: 'none', stroke: '#E8593A', 'stroke-width': 6}, g); }
        API.mk('circle', {cx, cy, r, fill: '#F7B43B'}, g);
        const ns = Math.round(v / 12);
        for (let j = 0; j < ns; j++) { const a = j * 2.4, rr = 12 + (j * 17) % 40; API.mk('circle', {cx: cx + rr * Math.cos(a), cy: cy + rr * Math.sin(a) * 0.6, r: 3 + (j % 3), fill: '#5A3A1A'}, g); }
        T(g, 284, 272, `${Y0 + k}년`, {size: 28, weight: 700});
        T(g, 284, 306, `흑점 수 약 ${v}`, {size: 20, weight: 700, fill: '#C0532B'});
        T(g, 284, 340, `코로나 크기: ${v >= 60 ? '크다' : v <= 20 ? '작다' : '중간'}`, {size: 18});
        T(g, 284, 370, `홍염·플레어: ${v >= 60 ? '자주' : v <= 20 ? '드물게' : '가끔'}`, {size: 18});
        T(g, 284, 410, `판단 ${ok} / ${tried}`, {size: 18, weight: 700, fill: '#2E7D32'});
      }
      const go = d => { k = Math.max(0, Math.min(V.length - 1, k + d)); draw(); say(`${Y0 + k}년: 흑점 수 약 ${V[k]}. 활발한 해일까, 조용한 해일까?`); };
      O('m').addEventListener('click', () => go(-1)); O('p').addEventListener('click', () => go(1));
      O('max').addEventListener('click', () => { per = true; draw(); say('흑점 수가 가장 적은 해(2008년 → 2019년)의 간격이 약 11년이다. 흑점 수는 약 11년을 주기로 변한다.'); });
      const judge = hi => {
        const v = V[k];
        if (v > 20 && v < 60) return say(`흑점 수 ${v}는 중간 정도이다. 앞뒤 해와 비교하며 늘고 있는지 줄고 있는지 살펴보자.`);
        tried++; const right = hi === (v >= 60); if (right) ok++; draw();
        say(right ? `정답! 흑점 수가 ${hi ? '많아 태양 활동이 활발한' : '적어 태양 활동이 조용한'} 해이다.` : `다시 보자. 흑점 수가 ${v >= 60 ? '많으므로 활발한' : '적으므로 조용한'} 해이다.`);
      };
      O('hi').addEventListener('click', () => judge(true)); O('lo').addEventListener('click', () => judge(false));
      const reset = () => { k = 0; per = false; ok = 0; tried = 0; draw(); say('연도를 바꾸며 흑점 수와 태양의 모습을 비교하자.'); };
      O('reset').addEventListener('click', reset); reset();
    },

    /* 238–239쪽 태양 활동이 지구에 미치는 영향 (지도서 참고 자료: 도착 순서). */
    ms1712storm(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const ST = [
        ['약 8분 뒤', '빛(전자기파) 도착', '무선 통신 장애, 비행기 무선 오류', '#F7C948'],
        ['몇 시간 뒤', '고에너지 입자 도착', '인공위성 고장, 우주인·승무원 방사선 노출', '#E8593A'],
        ['2~3일 뒤', '코로나 물질 도착', '오로라 확대, 대규모 정전, GPS 수신 장애', '#9C6ADE']
      ];
      let fl, st;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 230, rx: 12, fill: '#0B1226'}, g);
        API.mk('circle', {cx: -10, cy: 115, r: 90, fill: '#F7A23B'}, g);
        if (fl) { API.mk('circle', {cx: 70, cy: 90, r: 22, fill: '#FFFFFF', opacity: 0.6}, g); API.mk('circle', {cx: 70, cy: 90, r: 10, fill: '#FFFFFF'}, g); }
        API.mk('circle', {cx: 480, cy: 115, r: 40, fill: '#4A90D9'}, g);
        API.mk('path', {d: 'M460 104 q14 -14 30 0 q-10 18 -30 0 Z', fill: '#2E9E6A'}, g);
        T(g, 480, 186, '지구', {size: 17, anchor: 'middle', fill: '#FFFFFF'});
        T(g, 20, 222, '태양', {size: 17, fill: '#FFFFFF'});
        if (st >= 1) for (let x = 100; x < 430; x += 22) API.mk('path', {d: `M${x} 60 q5 -8 11 0 q5 8 11 0`, fill: 'none', stroke: ST[0][3], 'stroke-width': 3}, g);
        if (st >= 2) [[300, 110], [340, 128], [380, 104], [410, 122], [436, 84], [436, 146]].forEach(([x, y]) => API.mk('circle', {cx: x, cy: y, r: 5, fill: ST[1][3]}, g));
        if (st >= 3) { API.mk('ellipse', {cx: 400, cy: 172, rx: 50, ry: 28, fill: ST[2][3], opacity: 0.6}, g); API.mk('path', {d: 'M456 82 q24 -16 48 0', fill: 'none', stroke: '#5BE39A', 'stroke-width': 6}, g); API.mk('path', {d: 'M456 148 q24 16 48 0', fill: 'none', stroke: '#5BE39A', 'stroke-width': 6}, g); }
        ST.forEach((s, j) => {
          const y = 250 + j * 62, on = st > j;
          API.mk('rect', {x: 0, y, width: 560, height: 54, rx: 10, fill: on ? '#FFFFFF' : '#F1F3F6', stroke: on ? s[3] : '#D5DBE3', 'stroke-width': 2}, g);
          T(g, 14, y + 24, s[0], {size: 18, weight: 700, fill: on ? '#3B4A5E' : '#9AA5B4'});
          T(g, 130, y + 24, on ? s[1] : '?', {size: 18, weight: 700, fill: on ? '#C0532B' : '#9AA5B4'});
          if (on) T(g, 130, y + 46, s[2], {size: 17});
        });
      }
      O('go').addEventListener('click', () => { fl = true; st = 0; draw(); say('흑점 부근에서 플레어가 일어났다. 시간을 보내 보자.'); });
      ['t1', 't2', 't3'].forEach((t, j) => O(t).addEventListener('click', () => {
        if (!fl) return say('먼저 플레어를 일으키자.');
        if (st < j) return say('시간 순서대로 하나씩 살펴보자.');
        st = Math.max(st, j + 1); draw();
        say(j === 2 ? '모두 도착했다. 영향이 닿기까지 시간이 걸리므로 태양을 관측하면 미리 예보하고 대비할 수 있다.' : `${ST[j][0]}: ${ST[j][1]} → ${ST[j][2]}`);
      }));
      const reset = () => { fl = false; st = 0; draw(); say('플레어 발생! 버튼을 눌러 시작하자.'); };
      O('reset').addEventListener('click', reset); reset();
    }
  };
})();

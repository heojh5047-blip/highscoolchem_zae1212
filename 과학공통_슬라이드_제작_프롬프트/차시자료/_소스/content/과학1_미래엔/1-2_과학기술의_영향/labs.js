/* 1-2 과학기술의 영향 — 실험실 (덱 접두어 ms112) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 그림 Ⅰ-1(교과서 21쪽)의 네 분야. 카드 일부(비행기, 인공위성, 백신, 사진 기술)는 본문 문장에서 가져온 수업용 확장. */
    ms112field(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const F = ['교통', '정보 통신', '예술', '의학'], FC = ['#1F6FD1', '#7A5AB8', '#C26A00', '#2E9E6A'], FB = ['#E3EEFB', '#EEE8F7', '#FCEFD9', '#E3F4EA'];
      const C = [['증기 기관차', 0, '물건을 먼 곳까지 옮긴다.'], ['인터넷', 1, '정보를 쉽고 빠르게 얻는다.'], ['페니실린', 3, '세균 감염 질병을 치료한다.'], ['미디어 파사드', 2, '건물에 빛으로 작품을 만든다.'],
                 ['비행기', 0, '먼 나라까지 빨리 간다.'], ['백신', 3, '질병을 예방해 수명이 는다.'], ['사진·영상 기술', 2, '사진·영상 예술이 생겼다.'], ['인공위성', 1, '영상을 실시간으로 본다.']];
      const done = new Set(); let sel = -1, wrong = 0;
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        C.forEach((c, i) => {
          const x = 8 + (i % 2) * 276, y = 8 + Math.floor(i / 2) * 96, ok = done.has(i);
          const gg = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y, width: 268, height: 88, rx: 10, fill: ok ? FB[c[1]] : i === sel ? '#FFF4C2' : '#FFFFFF', stroke: ok ? FC[c[1]] : i === sel ? '#C99A06' : '#9AA6B2', 'stroke-width': ok || i === sel ? 3 : 2}, gg);
          T(gg, x + 14, y + 32, c[0], {size: 20, weight: 700});
          if (ok) { T(gg, x + 256, y + 32, F[c[1]], {size: 16, anchor: 'end', weight: 700, fill: FC[c[1]]}); T(gg, x + 14, y + 66, c[2], {size: 16}); }
          gg.addEventListener('click', () => { if (done.has(i)) return; sel = i; say(`「${c[0]}」은(는) 어느 분야를 바꾸었을까?`); draw(); });
        });
        T(g, 10, 424, `맞힌 카드 ${done.size}/8`, {size: 19, weight: 700, fill: '#2E9E6A'});
        T(g, 220, 424, `틀린 횟수 ${wrong}`, {size: 19, weight: 700, fill: '#5B6B7F'});
      }
      F.forEach((_, k) => O('f' + k).addEventListener('click', () => {
        if (sel < 0) return say('먼저 그림에서 카드를 하나 고르자.');
        const c = C[sel];
        if (c[1] === k) { done.add(sel); say(`정답! ${c[0]}: ${c[2]}${done.size === 8 ? ' — 과학은 교통, 정보 통신, 예술, 의학 등 다양한 분야를 바꾸었다.' : ''}`); sel = -1; }
        else { wrong++; say(`「${F[k]}」은(는) 아니다. ${c[0]}이(가) 우리 생활의 무엇을 바꾸었는지 떠올려 보자.`); }
        draw();
      }));
      O('reset').addEventListener('click', () => { done.clear(); sel = -1; wrong = 0; say('카드를 고른 뒤 분야를 누르자.'); draw(); });
      say('카드를 고른 뒤 분야를 누르자.'); draw();
    },

    /* 첨단 과학기술 4가지(교과서 22–25쪽)를 도시에 넣어 보며 좋아지는 점과 생각할 문제를 함께 본다. 문장은 본문·25쪽 읽기 자료 바탕. */
    ms112city(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const N = ['인공지능', '증강 현실', '사물 인터넷', '첨단 바이오'];
      const GOOD = ['자율주행 버스가 길을 찾는다', '안경에 길 안내가 겹쳐 보인다', '밖에서 가전제품을 켜고 끈다', '질병을 미리 예측한다'];
      const BAD = ['일자리가 대체될 수 있다', '주변을 못 볼 수 있다', '해킹되면 사생활이 샌다', '유전정보가 새어 나갈 수 있다'];
      const on = [false, false, false, false];
      const g = API.mk('g', {}, svg);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 250, rx: 12, fill: '#DCEBF7'}, g);
        API.mk('rect', {x: 0, y: 200, width: 560, height: 50, fill: '#8C99A6'}, g);
        API.mk('path', {d: 'M0 225 L560 225', stroke: '#FFFFFF', 'stroke-width': 3, 'stroke-dasharray': '18 12'}, g);
        // 건물
        [[20, 90, 70, 110], [100, 60, 60, 140], [330, 80, 80, 120], [420, 50, 60, 150], [490, 100, 60, 100]].forEach(([x, y, w, h]) => {
          API.mk('rect', {x, y, width: w, height: h, fill: '#B8C4D1', stroke: '#5B6B7F'}, g);
          for (let yy = y + 12; yy < y + h - 14; yy += 22) for (let xx = x + 10; xx < x + w - 12; xx += 20) API.mk('rect', {x: xx, y: yy, width: 10, height: 12, fill: on[2] ? '#F7D547' : '#E6EBF0'}, g);
        });
        // 집 (사물 인터넷)
        API.mk('path', {d: 'M180 200 L180 140 L230 105 L280 140 L280 200 Z', fill: '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 2}, g);
        if (on[2]) { API.mk('path', {d: 'M215 92 Q230 78 245 92 M207 84 Q230 62 253 84', stroke: '#7A5AB8', 'stroke-width': 4, fill: 'none'}, g); }
        // 병원 (바이오)
        if (on[3]) { API.mk('rect', {x: 336, y: 150, width: 68, height: 50, fill: '#FFFFFF', stroke: '#2E9E6A', 'stroke-width': 2}, g); API.mk('path', {d: 'M370 158 L370 190 M354 174 L386 174', stroke: '#2E9E6A', 'stroke-width': 7}, g); }
        // 자율주행 버스 (인공지능)
        if (on[0]) { API.mk('rect', {x: 60, y: 196, width: 120, height: 36, rx: 8, fill: '#1F6FD1'}, g); API.mk('circle', {cx: 85, cy: 234, r: 9, fill: '#1B2430'}, g); API.mk('circle', {cx: 155, cy: 234, r: 9, fill: '#1B2430'}, g); T(g, 120, 220, 'AI', {size: 16, anchor: 'middle', weight: 700, fill: '#FFFFFF'}); }
        // 증강 현실 안경
        if (on[1]) { API.mk('circle', {cx: 470, cy: 205, r: 12, fill: '#F2C9A0'}, g); API.mk('rect', {x: 458, y: 199, width: 24, height: 7, rx: 3, fill: '#C26A00'}, g); API.mk('path', {d: 'M500 175 L530 175 L522 167 M530 175 L522 183', stroke: '#C26A00', 'stroke-width': 4, fill: 'none'}, g); }
        // 목록
        const act = N.map((n, i) => i).filter(i => on[i]);
        T(g, 10, 280, '좋아지는 점', {size: 18, weight: 700, fill: '#2E9E6A'});
        T(g, 290, 280, '생각할 문제', {size: 18, weight: 700, fill: '#C2416B'});
        act.forEach((i, n) => {
          T(g, 10, 308 + n * 32, GOOD[i], {size: 16});
          T(g, 290, 308 + n * 32, BAD[i], {size: 16});
        });
        if (!act.length) T(g, 10, 310, '아직 넣은 기술이 없다.', {size: 16, fill: '#5B6B7F'});
        N.forEach((_, i) => O('t' + i).classList.toggle('on', on[i]));
        O('msg').textContent = !act.length ? '기술 단추를 눌러 도시에 넣어 보자.'
          : act.length < 4 ? `${N[act[act.length - 1]]}: ${GOOD[act[act.length - 1]]}. 하지만 ${BAD[act[act.length - 1]]}.`
          : '네 가지 기술을 모두 넣었다. 미래 사회는 편리해지지만 새로운 문제도 생긴다. 윤리 의식과 디지털 역량을 갖추어야 한다.';
      }
      N.forEach((_, i) => O('t' + i).addEventListener('click', () => { on[i] = !on[i]; draw(); }));
      draw();
    }
  };
})();

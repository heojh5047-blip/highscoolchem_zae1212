/* 2-M 대단원 Ⅱ 마무리 — 실험실 (덱 접두어 ms129) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 창의 활동(72–73쪽) 실천 달력. 멸종 위기 생물 4종(모둠별 1종 표시)은 수업용 예시이다. */
    ms129cal(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const ACT = ['장바구니', '걸어가기', '물건 나눔', '생태 탐방', '캠페인', '분리배출'];
      const COLS = ['#2E9E6A', '#1F6FD1', '#E07A3F', '#8E44AD', '#C2416B', '#5B6B7F'];
      const SP = ['수달', '반달가슴곰', '저어새', '금개구리'];
      const GC = ['#E3F4EA', '#E8EEFB', '#FCE9D9', '#F3E8FA'];
      let sel = null, cal = Array(12).fill(null);
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        for (let m = 0; m < 12; m++) {
          const grp = Math.floor(m / 3), c = m % 4, r = Math.floor(m / 4), x = 8 + c * 138, y = 8 + r * 142;
          const cell = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y, width: 130, height: 132, rx: 10, fill: GC[grp], stroke: '#9AA6B2', 'stroke-width': 2}, cell);
          T(cell, x + 10, y + 28, `${m + 1}월`, {size: 19, weight: 700});
          T(cell, x + 120, y + 28, `${grp + 1}모둠`, {size: 16, anchor: 'end', fill: '#5B6B7F'});
          T(cell, x + 65, y + 62, SP[grp], {size: 17, anchor: 'middle', fill: '#3B4A5E'});
          if (cal[m] !== null) {
            API.mk('rect', {x: x + 8, y: y + 80, width: 114, height: 40, rx: 20, fill: COLS[cal[m]]}, cell);
            T(cell, x + 65, y + 107, ACT[cal[m]], {size: 17, anchor: 'middle', fill: '#FFFFFF', weight: 700});
          } else {
            API.mk('rect', {x: x + 8, y: y + 80, width: 114, height: 40, rx: 20, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2, 'stroke-dasharray': '6 4'}, cell);
          }
          cell.addEventListener('click', () => {
            if (sel === null) return say('먼저 왼쪽에서 실천 활동을 고르자.');
            cal[m] = cal[m] === sel ? null : sel; draw();
            const n = cal.filter(v => v !== null).length;
            say(cal[m] === null ? `${m + 1}월의 활동을 지웠다.` : `${m + 1}월(${SP[Math.floor(m / 3)]} 지키기): ‘${ACT[sel]}’ 실천! (채운 달 ${n}/12)`);
          });
        }
        ACT.forEach((_, i) => O('a' + i).classList.toggle('on', sel === i));
      }
      ACT.forEach((a, i) => O('a' + i).addEventListener('click', () => { sel = i; draw(); say(`선택: ‘${a}’. 달력의 달을 눌러 넣자.`); }));
      O('chk').addEventListener('click', () => {
        const n = cal.filter(v => v !== null).length, kinds = new Set(cal.filter(v => v !== null)).size;
        const emptyG = [0, 1, 2, 3].filter(k => cal.slice(k * 3, k * 3 + 3).every(v => v === null)).map(k => k + 1);
        if (n < 12) return say(`아직 ${12 - n}달이 비었다.${emptyG.length ? ` ${emptyG.join(', ')}모둠 칸이 모두 비어 있다.` : ''}`);
        if (kinds < 3) return say(`12달을 모두 채웠지만 활동이 ${kinds}가지뿐이다. 3가지 이상 골고루 넣어 보자.`);
        say(`완성! 12달, 활동 ${kinds}가지. 달력을 교실에 걸고 실천한 날에 표시해 보자.`);
      });
      O('reset').addEventListener('click', () => { sel = null; cal = Array(12).fill(null); draw(); say('실천 활동을 고르고 달을 눌러 1년 달력을 채우자.'); });
      draw(); say('실천 활동을 고르고 달을 눌러 1년 달력을 채우자.');
    },

    /* Ⅱ 단원 OX 퀴즈 — 교과서 본문 내용으로 만든 수업용 문항 */
    ms129ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['식물세포에는 세포벽과 엽록체가 있다.', true, '세포벽과 엽록체는 식물세포에만 있다.'],
        ['동물세포에도 세포벽이 있다.', false, '동물세포에는 세포벽이 없다.'],
        ['마이토콘드리아는 생명활동에 필요한 에너지를 만든다.', true, '산소를 이용해 양분에서 에너지를 얻는다.'],
        ['식물의 구성 단계에는 기관계가 있다.', false, '식물에는 기관계 대신 조직계가 있다.'],
        ['같은 종류의 생물 사이의 서로 다른 특징을 변이라고 한다.', true, '고양이의 털색 차이가 그 예이다.'],
        ['생물분류의 기본 단위는 계이다.', false, '기본 단위는 종이다.'],
        ['노새는 번식 능력이 없어 말과 당나귀는 다른 종이다.', true, '종은 번식 능력이 있는 자손을 낳는 무리이다.'],
        ['버섯과 곰팡이는 식물계에 속한다.', false, '광합성을 못 하는 버섯·곰팡이는 균계이다.'],
        ['생물다양성이 높을수록 생태계가 안정적이다.', true, '먹이 하나가 사라져도 대신할 먹이가 있다.'],
        ['생태통로는 생물다양성 감소의 원인이다.', false, '생태통로는 끊어진 서식지를 잇는 유지 방안이다.']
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
          T(g, 280, 270, sc >= 8 ? 'Ⅱ 단원을 잘 정리했다.' : '틀린 내용은 교과서에서 다시 찾아보자.', {size: 20, anchor: 'middle'});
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

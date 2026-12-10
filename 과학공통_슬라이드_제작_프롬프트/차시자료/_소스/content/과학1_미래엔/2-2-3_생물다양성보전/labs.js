/* 2-2-3 생물다양성보전 — 실험실 (덱 접두어 ms1223) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 그림 Ⅱ-10(교과서 64쪽)의 생물을 바탕으로 한 먹이 관계. 아래쪽 화살표 연결은 수업용으로 정한 것이다. */
    ms1223web(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const N = {
        l벼: [70, 80, '벼'], l메뚜기: [200, 80, '메뚜기'], l개구리: [330, 80, '개구리'], l매: [460, 80, '매'],
        매: [290, 200, '매'], 뱀: [130, 250, '뱀'], 개구리: [250, 300, '개구리'], 참새: [430, 270, '참새'],
        메뚜기: [140, 355, '메뚜기'], 배추흰나비: [400, 345, '배추흰나비'], 옥수수: [70, 418, '옥수수'], 벼: [250, 418, '벼'], 배추: [450, 418, '배추']
      };
      const E = [['l벼', 'l메뚜기'], ['l메뚜기', 'l개구리'], ['l개구리', 'l매'],
        ['벼', '메뚜기'], ['옥수수', '메뚜기'], ['배추', '배추흰나비'], ['벼', '참새'], ['메뚜기', '개구리'], ['배추흰나비', '개구리'], ['배추흰나비', '참새'], ['메뚜기', '참새'], ['개구리', '뱀'], ['개구리', '매'], ['참새', '매'], ['뱀', '매']];
      const off = new Set(); const g = API.mk('g', {}, svg);
      function starving(){
        const st = new Set(); let ch = true;
        while (ch) { ch = false;
          Object.keys(N).forEach(k => {
            if (off.has(k) || st.has(k)) return;
            const prey = E.filter(e => e[1] === k).map(e => e[0]);
            if (prey.length && prey.every(p => off.has(p) || st.has(p))) { st.add(k); ch = true; }
          });
        }
        return st;
      }
      function draw(){
        g.innerHTML = '';
        const st = starving();
        API.mk('rect', {x: 0, y: 0, width: 560, height: 130, rx: 12, fill: '#F4F6F8'}, g);
        API.mk('rect', {x: 0, y: 140, width: 560, height: 300, rx: 12, fill: '#EAF4EA'}, g);
        T(g, 12, 28, '생물다양성이 낮은 생태계', {size: 18, weight: 700, fill: '#5B6B7F'});
        T(g, 12, 168, '생물다양성이 높은 생태계', {size: 18, weight: 700, fill: '#2E7D32'});
        E.forEach(([a, b]) => {
          const [x1, y1] = N[a], [x2, y2] = N[b], dead = off.has(a) || off.has(b);
          const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
          const sx = x1 + ux * 28, sy = y1 + uy * 18, ex = x2 - ux * 30, ey = y2 - uy * 20;
          API.mk('line', {x1: sx, y1: sy, x2: ex, y2: ey, stroke: dead ? '#C8D0D8' : '#5B6B7F', 'stroke-width': 2.5, 'stroke-dasharray': dead ? '5 4' : ''}, g);
          API.mk('polygon', {points: `${ex},${ey} ${ex - ux * 10 - uy * 5},${ey - uy * 10 + ux * 5} ${ex - ux * 10 + uy * 5},${ey - uy * 10 - ux * 5}`, fill: dead ? '#C8D0D8' : '#5B6B7F'}, g);
        });
        Object.entries(N).forEach(([k, [x, y, nm]]) => {
          const gg = API.mk('g', {style: 'cursor:pointer'}, g), w = nm.length * 18 + 20, o = off.has(k), s = st.has(k);
          API.mk('rect', {x: x - w / 2, y: y - 16, width: w, height: 32, rx: 8, fill: o ? '#E6EBF0' : s ? '#F8D7DA' : '#FFFFFF', stroke: o ? '#9AA6B2' : s ? '#C2416B' : '#2E7D32', 'stroke-width': 2, 'stroke-dasharray': o ? '5 4' : ''}, gg);
          T(gg, x, y + 6, nm, {size: 17, anchor: 'middle', fill: o ? '#9AA6B2' : s ? '#C2416B' : API.COL.ink, weight: s ? 700 : 400});
          gg.addEventListener('click', () => { off.has(k) ? off.delete(k) : off.add(k); draw(); });
        });
        const sl = [...st].filter(k => k.startsWith('l')).map(k => N[k][2]), sh = [...st].filter(k => !k.startsWith('l')).map(k => N[k][2]);
        O('frog').classList.toggle('on', off.has('l개구리') && off.has('개구리'));
        O('msg').textContent = !off.size ? '화살표는 먹이에서 먹는 생물 쪽을 향한다. 생물을 눌러 없애 보자.'
          : `낮은 생태계: ${sl.length ? sl.join(', ') + ' 멸종 위험!' : '먹이가 사라진 생물 없음'} / 높은 생태계: ${sh.length ? sh.join(', ') + ' 멸종 위험!' : '다른 먹이가 있어 버틴다'}`;
      }
      O('frog').addEventListener('click', () => { off.clear(); off.add('l개구리'); off.add('개구리'); draw(); });
      O('reset').addEventListener('click', () => { off.clear(); draw(); });
      draw();
    },

    /* 탐구(68–69쪽) 놀이 규칙을 화면으로 옮긴 것. 교과서 부록 말판의 문제는 볼 수 없어 이 덱 내용으로 수업용 문제 8개를 만들었다. */
    ms1223game(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API);
      const Q = [
        ['어떤 지역에 사는 생물의 다양한 정도는?', ['변이', '생물다양성', '종'], 1],
        ['같은 종류의 생물 사이에 나타나는 서로 다른 특징은?', ['변이', '서식지', '멸종'], 0],
        ['생물다양성이 높은 생태계의 특징은?', ['먹이 하나만 사라져도 무너진다', '대신할 먹이가 있어 안정적이다', '생물 종류가 적다'], 1],
        ['푸른곰팡이에서 얻을 수 있는 것은?', ['목재', '섬유', '의약품'], 2],
        ['생물다양성 감소 원인이 아닌 것은?', ['서식지파괴', '생태통로 설치', '외래생물 증가'], 1],
        ['도로로 끊어진 서식지를 이어 주는 시설은?', ['생태통로', '종자은행', '댐'], 0],
        ['개인 차원의 실천은?', ['국제 협약 맺기', '생태통로 설치하기', '가까운 거리 걸어가기'], 2],
        ['큰입배스처럼 다른 생물을 많이 잡아먹어 위협하는 생물은?', ['외래생물', '원핵생물', '균류'], 0]
      ];
      let pos = 0, who = null, sc = [0, 0];
      const g = API.mk('g', {}, svg), say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        for (let i = 0; i <= 8; i++) {
          const x = 8 + i * 61, done = i < pos;
          API.mk('rect', {x, y: 10, width: 55, height: 50, rx: 8, fill: i === 8 ? '#FFF4C2' : done ? '#E3F4EA' : '#FFFFFF', stroke: i === pos ? '#C99A06' : '#9AA6B2', 'stroke-width': i === pos ? 3 : 2}, g);
          T(g, x + 27, 42, i === 8 ? '도착' : String(i + 1), {size: 18, anchor: 'middle', weight: 700});
        }
        API.mk('circle', {cx: 8 + Math.min(pos, 8) * 61 + 27, cy: 76, r: 10, fill: '#1B2430'}, g);
        T(g, 10, 124, '가', {size: 20, weight: 700, fill: '#1F6FD1'}); T(g, 40, 124, `${sc[0]}점`, {size: 20, weight: 700});
        T(g, 300, 124, '나', {size: 20, weight: 700, fill: '#C2416B'}); T(g, 330, 124, `${sc[1]}점`, {size: 20, weight: 700});
        if (pos < 8) {
          const q = Q[pos];
          API.mk('rect', {x: 8, y: 144, width: 544, height: 286, rx: 12, fill: '#F6F8FB', stroke: '#C8D0D8', 'stroke-width': 2}, g);
          T(g, 24, 180, `${pos + 1}번 칸${who === null ? ' — 먼저 가위바위보!' : ` — ${who ? '나' : '가'}의 차례`}`, {size: 18, weight: 700, fill: '#5B6B7F'});
          const words = q[0]; T(g, 24, 216, words, {size: 19, weight: 700});
          q[1].forEach((c, j) => {
            API.mk('rect', {x: 24, y: 240 + j * 60, width: 512, height: 48, rx: 10, fill: '#FFFFFF', stroke: '#9AA6B2', 'stroke-width': 2}, g);
            T(g, 40, 271 + j * 60, `${'①②③'[j]} ${c}`, {size: 19});
          });
        } else {
          T(g, 280, 260, sc[0] === sc[1] ? '비겼다!' : `${sc[0] > sc[1] ? '가' : '나'} 승리!`, {size: 40, weight: 700, anchor: 'middle', fill: '#2E7D32'});
        }
        O('pa').classList.toggle('on', who === 0); O('pb').classList.toggle('on', who === 1);
      }
      const pick = p => { if (pos >= 8) return; who = p; draw(); say(`${p ? '나' : '가'}가 이겼다. 문제를 풀자!`); };
      O('pa').addEventListener('click', () => pick(0));
      O('pb').addEventListener('click', () => pick(1));
      [0, 1, 2].forEach(j => O('c' + j).addEventListener('click', () => {
        if (pos >= 8) return;
        if (who === null) return say('먼저 가위바위보에서 이긴 사람을 고르자.');
        const q = Q[pos];
        if (j === q[2]) { sc[who]++; pos++; who = null; draw(); say(pos >= 8 ? `도착! 가 ${sc[0]}점, 나 ${sc[1]}점. 생물다양성을 보전해야 하는 까닭을 함께 정리해 보자.` : `정답! ${q[1][j]}. 바둑알이 한 칸 나아간다. 다시 가위바위보!`); }
        else { const p = who; who = null; draw(); say(`${p ? '나' : '가'}의 답은 틀렸다. 점수 없이 다시 가위바위보!`); }
      }));
      O('reset').addEventListener('click', () => { pos = 0; who = null; sc = [0, 0]; draw(); say('가위바위보에서 이긴 사람을 고르고 문제를 풀자.'); });
      draw(); say('가위바위보에서 이긴 사람을 고르고 문제를 풀자.');
    }
  };
})();

/* 8-M 대단원 Ⅷ 마무리 — 실험실 (덱 접두어 ms389) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const wrap = (s, n) => { const out = []; let cur = ''; s.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }); if (cur.trim()) out.push(cur.trim()); return out; };

  window.DECK_LABS = {

    ms389ask(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const C = [
        ['이 직업을 가지려면 어떤 과학 지식이 필요한가요?', 1, '직업과 과학의 관련성을 바로 알 수 있는 좋은 질문이다.'],
        ['월급은 얼마나 받으세요?', 0, '개인적인 질문은 실례가 될 수 있다. → "이 직업의 전망은 어떤가요?"로 바꿔 보자.'],
        ['최근 과학기술이 발전하면서 이 직업에 어떤 변화가 생겼나요?', 1, '과학기술의 발달과 직업 변화를 알아볼 수 있다.'],
        ['일이 재미있나요?', 0, '"예/아니요"로 끝나기 쉽다. → "어떤 과학 원리가 쓰일 때 가장 보람을 느끼나요?"'],
        ['현장에서 가장 많이 쓰이는 과학 분야는 무엇인가요?', 1, '실제 현장의 과학을 구체적으로 알 수 있다.'],
        ['이 직업을 꿈꾸는 중학생은 어떤 과학 공부를 하면 좋을까요?', 1, '나의 과학 학습 계획에 바로 활용할 수 있다.']
      ];
      let i = 0, pick = null, score = 0, done = new Set();
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 36, `질문 카드 ${i + 1} / ${C.length} · 맞힌 수 ${score}`, {size: 17, anchor: 'middle', fill: '#5B6B7F'});
        API.mk('rect', {x: 50, y: 60, width: 460, height: 150, rx: 18, fill: '#FFFFFF', stroke: '#2F6FD0', 'stroke-width': 3}, g);
        T(g, 80, 96, 'Q.', {size: 24, weight: 700, fill: '#2F6FD0'});
        wrap(C[i][0], 20).forEach((l, k, a) => T(g, 280, 150 - (a.length - 1) * 16 + k * 32, l, {size: 22, anchor: 'middle', weight: 700}));
        if (pick !== null) {
          const ok = pick === C[i][1];
          API.mk('rect', {x: 50, y: 240, width: 460, height: 160, rx: 14, fill: ok ? '#E8F5EC' : '#FDECEA', stroke: ok ? '#2E9E6A' : '#C62828', 'stroke-width': 2}, g);
          T(g, 280, 278, C[i][1] ? '좋은 질문' : '고쳐 보자', {size: 21, anchor: 'middle', weight: 700, fill: C[i][1] ? '#2E9E6A' : '#C62828'});
          wrap(C[i][2], 24).forEach((l, k) => T(g, 280, 316 + k * 30, l, {size: 18, anchor: 'middle'}));
        }
      }
      function choose(v){ pick = v; const ok = v === C[i][1]; if (!done.has(i)) { done.add(i); if (ok) score++; } draw(); O('msg').textContent = (ok ? '맞았다! ' : '다시 생각해 보자. ') + C[i][2]; }
      O('good').addEventListener('click', () => choose(1));
      O('bad').addEventListener('click', () => choose(0));
      O('nx').addEventListener('click', () => { i = (i + 1) % C.length; pick = null; draw(); O('msg').textContent = i === 0 ? `한 바퀴 끝! ${C.length}장 중 ${score}장을 맞혔다.` : '이 질문은 어떨까?'; });
      O('reset').addEventListener('click', () => { i = 0; pick = null; score = 0; done = new Set(); draw(); O('msg').textContent = '이 질문은 어떨까?'; });
      draw(); O('msg').textContent = '이 질문은 어떨까?';
    },

    ms389ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['과학과 관련된 직업군에는 자연 과학, 환경·에너지·안전, 보건·의료 등의 분야가 있다.', true, '전기·전자, 재료, 화학·바이오 분야도 있다.'],
        ['첨단 과학기술이 발달하면 기존 직업은 모두 새로운 직업으로 대체된다.', false, '일부 직업은 사라지거나 바뀌지만 모두 대체되는 것은 아니다.'],
        ['화가도 빛과 색, 인체 구조에 대한 과학 지식을 활용할 수 있다.', true, '그림을 더 사실적이고 생생하게 표현할 수 있다.'],
        ['인공지능과 로봇이 널리 쓰일수록 윤리적인 문제에 대한 논의가 필요해진다.', true, '인공지능·로봇 윤리학자 같은 직업이 생길 것이다.'],
        ['식물 공장을 운영하는 데에는 생명과학 지식만 필요하다.', false, '환경 공학, 기계·전기 공학, 정보과학 지식도 필요하다.'],
        ['진로에 필요한 과학 학습 계획은 시기별·단계별로 구체적으로 세운다.', true, '실천하며 스스로 점검하고 보완한다.'],
        ['과학과 다른 분야가 융합한 직업은 앞으로 줄어들 것이다.', false, '과학 지식과 탐구 방법을 융합해 쓰는 직업이 더 많아질 것이다.'],
        ['기후 문제를 해결하기 위한 직업의 중요성은 앞으로 커질 것이다.', true, '기후 복원 엔지니어, 탄소 관리 전문가 등이 그 예이다.']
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

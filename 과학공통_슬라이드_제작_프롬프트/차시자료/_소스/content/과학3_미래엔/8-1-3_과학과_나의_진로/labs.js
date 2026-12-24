/* 8-1-3 과학과 나의 진로 — 실험실 (덱 접두어 ms3813) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {

    ms3813plan(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const SC = {'물리': '#5B8DD6', '화학': '#E07B39', '생명과학': '#2E9E6A', '지구과학': '#8D6E63', '정보': '#7E57C2'};
      const J = [
        {n: '스마트팜 구축가', s: ['생명과학', '물리', '정보'], p: [['식물의 광합성·생장 단원 깊이 공부', '집에서 작은 화분의 빛·물 조건 바꿔 기록'], ['생명과학, 물리 과목 기초 학습', '센서로 온도·습도 재는 탐구 활동'], ['농업 공학·식물학 전공', '스마트팜 자료 분석 경험 쌓기']]},
        {n: '신재생 에너지 전문가', s: ['물리', '지구과학', '화학'], p: [['에너지 전환 단원 정리하기', '태양광·풍력 원리 조사 보고서 쓰기'], ['물리, 지구과학 과목 기초 학습', '날씨와 발전량의 관계 탐구'], ['에너지 공학 전공', '발전 설비 설계 경험 쌓기']]},
        {n: '특수 효과 기술자', s: ['물리', '화학', '정보'], p: [['빛과 소리, 화학 반응 단원 복습', '영상 속 효과의 원리 찾아 기록'], ['물리, 화학 과목 기초 학습', '컴퓨터 그래픽 동아리 활동'], ['영상·컴퓨터 공학 전공', '안전한 무대 효과 연출 실습']]},
        {n: '우주 여행 가이드', s: ['지구과학', '물리', '생명과학'], p: [['우주·별 단원 깊이 공부', '천체 관측 기록 남기기'], ['물리, 지구과학, 생명과학 기초 학습', '무중력과 몸의 변화 조사'], ['항공 우주 공학·우주 과학 전공', '안전 관리·응급 처치 훈련']]}
      ];
      const TL = ['지금 (중3)', '고등학교', '대학교 이후'];
      let ji = 0, ch = [null, null, null], ti = 0;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const j = J[ji];
        T(g, 280, 40, `꿈: ${j.n}`, {size: 24, anchor: 'middle', weight: 700});
        j.s.forEach((s, k) => { const x = 100 + k * 130; API.mk('rect', {x, y: 58, width: 110, height: 36, rx: 18, fill: SC[s]}, g); T(g, x + 55, 82, s, {size: 17, anchor: 'middle', weight: 700, fill: '#FFFFFF'}); });
        API.mk('line', {x1: 60, y1: 130, x2: 60, y2: 400, stroke: '#B5C4D3', 'stroke-width': 4}, g);
        TL.forEach((t, k) => {
          const y = 150 + k * 90, on = ti === k;
          API.mk('circle', {cx: 60, cy: y, r: 14, fill: ch[k] !== null ? '#2E9E6A' : '#FFFFFF', stroke: on ? '#2F6FD0' : '#8A94A3', 'stroke-width': on ? 4 : 2}, g);
          T(g, 90, y + 6, t, {size: 19, weight: 700, fill: on ? '#2F6FD0' : API.COL.ink});
          API.mk('rect', {x: 90, y: y + 16, width: 440, height: 46, rx: 10, fill: '#FFFFFF', stroke: on ? '#2F6FD0' : '#D5DCE4', 'stroke-width': 2}, g);
          T(g, 104, y + 46, ch[k] !== null ? j.p[k][ch[k]] : '(시기를 누르고 할 일을 골라 보자)', {size: 18, fill: ch[k] !== null ? API.COL.ink : '#8A94A3'});
        });
        root.querySelectorAll('.ms3813-btns .btn').forEach(el => el.classList.toggle('on', el.dataset.o === 'j' + ji || el.dataset.o === 't' + ti));
      }
      function status(){ const n = ch.filter(v => v !== null).length; O('msg').textContent = n === 3 ? `계획표 완성! ${J[ji].n}의 꿈을 위한 다짐 한마디도 써 보자.` : `${TL[ti]}에 할 일: '할 일 바꾸기'를 눌러 골라 보자. (${n}/3 채움)`; }
      J.forEach((_, i) => O('j' + i).addEventListener('click', () => { ji = i; ch = [null, null, null]; ti = 0; draw(); status(); }));
      TL.forEach((_, i) => O('t' + i).addEventListener('click', () => { ti = i; draw(); status(); }));
      O('nx').addEventListener('click', () => { ch[ti] = ch[ti] === null ? 0 : (ch[ti] + 1) % 2; if (ti < 2 && ch[ti + 1] === null && ch[ti] === 0) {} draw(); status(); });
      O('reset').addEventListener('click', () => { ch = [null, null, null]; ti = 0; draw(); status(); });
      draw(); status();
    },

    ms3813ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['진로에 맞는 과학 학습 계획은 시기별·단계별로 구체적으로 세우는 것이 좋다.', true, '구체적일수록 실천하고 점검하기 쉽다.'],
        ['예술 분야 진로를 원하는 학생에게는 과학 학습이 필요 없다.', false, '특수 효과 기술자, 미디어 아티스트처럼 예술 분야에도 과학이 쓰인다.'],
        ['비슷한 진로를 고른 친구와 함께 조사하면 학습 계획을 보완할 수 있다.', true, '서로의 생각을 나누며 계획을 다듬는다.'],
        ['한 번 세운 학습 계획은 절대 바꾸면 안 된다.', false, '실천하며 스스로 성찰하고 필요하면 고쳐 나간다.'],
        ['스마트팜 구축가와 식용 꽃 재배 요리사는 모두 생명과학과 깊이 관련된다.', true, '두 직업 모두 식물을 다룬다.'],
        ['미래 사회에 잘 적응하려면 다양한 분야의 지식과 역량을 쌓는 것이 중요하다.', true, '과학기술의 발달로 사회가 빠르게 변하기 때문이다.']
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

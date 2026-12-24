/* 8-1-2 과학기술의 발달과 미래 사회의 직업 — 실험실 (덱 접두어 ms3812) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const wrap = (s, n) => { const out = []; let cur = ''; s.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > n) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }); if (cur.trim()) out.push(cur.trim()); return out; };

  window.DECK_LABS = {

    ms3812sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const C = [
        ['톨게이트에서 직접 통행료를 받는 일', 0, '자동 결제 시스템이 차량을 인식해 요금을 결제한다.'],
        ['자동 결제 시스템을 개발하고 관리하는 일', 1, '새 기술이 쓰이면 그 기술을 개발·관리하는 일이 늘어난다.'],
        ['음식점에서 주문을 받아 적는 일', 0, '키오스크로 손님이 직접 주문할 수 있다.'],
        ['서빙 로봇을 정비하는 일', 1, '로봇이 많이 쓰일수록 정비하는 사람이 필요하다.'],
        ['자율주행 차량의 안전 규정을 만드는 일', 1, '새 기술이 안전하게 쓰이도록 하는 일이 필요해진다.'],
        ['정해진 경로를 반복해서 운전하는 일', 0, '자율주행 기술이 보편화되면 줄어들 수 있다.'],
        ['폭염·가뭄에도 잘 자라는 작물 재배 기술을 개발하는 일', 1, '기후 적응 농업 기술자 같은 직업이 생길 것이다.'],
        ['인공지능이 공정하게 판단하는지 점검하는 일', 1, '인공지능·로봇 윤리학자 같은 직업이 생길 것이다.']
      ];
      let i = 0, pick = null, score = 0, done = new Set();
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 36, `카드 ${i + 1} / ${C.length} · 맞힌 수 ${score}`, {size: 17, anchor: 'middle', fill: '#5B6B7F'});
        API.mk('rect', {x: 60, y: 60, width: 440, height: 150, rx: 16, fill: '#FFFFFF', stroke: '#2F6FD0', 'stroke-width': 3}, g);
        wrap(C[i][0], 18).forEach((l, k, a) => T(g, 280, 140 - (a.length - 1) * 16 + k * 32, l, {size: 22, anchor: 'middle', weight: 700}));
        [['줄어들 일', '#C62828', 0], ['새로 생기거나 늘 일', '#2E9E6A', 1]].forEach(([t, col, v], k) => {
          const x = 40 + k * 250, on = pick === v;
          API.mk('rect', {x, y: 240, width: 230, height: 60, rx: 12, fill: on ? col : '#FFFFFF', stroke: col, 'stroke-width': 3}, g);
          T(g, x + 115, 278, t, {size: 19, anchor: 'middle', weight: 700, fill: on ? '#FFFFFF' : col});
        });
        if (pick !== null) wrap(C[i][2], 26).forEach((l, k) => T(g, 280, 340 + k * 30, l, {size: 18, anchor: 'middle'}));
      }
      function choose(v){
        pick = v; const ok = v === C[i][1];
        if (!done.has(i)) { done.add(i); if (ok) score++; }
        draw(); O('msg').textContent = (ok ? '예상과 같다! ' : '다르게 볼 수도 있다. ') + C[i][2];
      }
      O('down').addEventListener('click', () => choose(0));
      O('up').addEventListener('click', () => choose(1));
      O('nx').addEventListener('click', () => { i = (i + 1) % C.length; pick = null; draw(); O('msg').textContent = i === 0 ? `한 바퀴 끝! ${C.length}장 중 ${score}장이 예시와 같았다.` : '이 일은 어떻게 될까?'; });
      O('reset').addEventListener('click', () => { i = 0; pick = null; score = 0; done = new Set(); draw(); O('msg').textContent = '이 일은 어떻게 될까?'; });
      draw(); O('msg').textContent = '이 일은 어떻게 될까?';
    },

    ms3812card(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const K = [
        ['기후 위기', '이상 기후가 잦아지고 식량·물 부족이 생긴다.', '친환경 기술로 지구 환경을 개선한다.', ['기후 복원 엔지니어', '탄소 관리 전문가'], '#E07B39'],
        ['환경 오염 심화', '대기·수질 오염이 심해지고 자연환경이 훼손된다.', '오염 물질을 줄이고 정화하는 기술을 개발한다.', ['미세 플라스틱 정화 기술자', '수질 복원 연구원'], '#8D6E63'],
        ['신종 감염병 확산', '방역이 중요해지고 비대면 생활이 일상화된다.', '감염병을 빨리 찾고 막는 기술을 개발한다.', ['방역 데이터 분석가', '원격 진료 지원 전문가'], '#C62828'],
        ['평균 수명 연장', '고령 인구가 늘어 건강 관리가 더 필요해진다.', '질병을 미리 예측·예방하는 의료 기술을 개발한다.', ['노인 돌봄 로봇 개발자', '건강 데이터 관리사'], '#2E9E6A'],
        ['인공지능 고도화', '많은 직업의 업무 방식과 필요한 역량이 바뀐다.', '인공지능이 사회에 이롭고 공정하게 쓰이게 한다.', ['인공지능·로봇 윤리학자', '인공지능 학습 디자이너'], '#5B8DD6'],
        ['우주 여행 대중화', '일반인도 우주 여행을 하고 우주 산업이 커진다.', '안전한 우주 이동과 우주 자원 활용 기술을 개발한다.', ['우주 여행 안전 관리사', '우주 자원 탐사 연구원'], '#7E57C2']
      ];
      let ci = 0, back = false;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const [n, s, r, jobs, col] = K[ci];
        API.mk('rect', {x: 50, y: 20, width: 460, height: 400, rx: 20, fill: back ? '#FFFFFF' : col, stroke: col, 'stroke-width': 4}, g);
        if (!back) {
          T(g, 280, 70, '미래 예시 상황 · 앞면', {size: 17, anchor: 'middle', fill: '#FFFFFF'});
          T(g, 280, 160, n, {size: 34, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
          wrap(s, 20).forEach((l, k) => T(g, 280, 230 + k * 34, l, {size: 21, anchor: 'middle', fill: '#FFFFFF'}));
          T(g, 280, 390, '토의한 뒤 카드를 뒤집어 보자', {size: 17, anchor: 'middle', fill: '#FFFFFF'});
        } else {
          T(g, 280, 64, `${n} · 뒷면 (예시 답)`, {size: 18, anchor: 'middle', weight: 700, fill: col});
          T(g, 80, 115, '과학의 역할', {size: 19, weight: 700});
          wrap(r, 22).forEach((l, k) => T(g, 80, 150 + k * 30, l, {size: 19}));
          T(g, 80, 245, '새로운 과학 관련 직업', {size: 19, weight: 700});
          jobs.forEach((j, k) => { API.mk('rect', {x: 80, y: 262 + k * 52, width: 400, height: 42, rx: 21, fill: '#F1F4F8', stroke: col, 'stroke-width': 2}, g); T(g, 280, 290 + k * 52, j, {size: 19, anchor: 'middle', weight: 700, fill: col}); });
          T(g, 280, 400, '우리 모둠의 생각과 비교해 보자', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        }
        root.querySelectorAll('.ms3812-btns .btn').forEach(el => el.classList.toggle('on', el.dataset.o === 'c' + ci));
      }
      K.forEach((_, i) => O('c' + i).addEventListener('click', () => { ci = i; back = false; draw(); O('msg').textContent = `'${K[i][0]}' 상황에서 과학은 어떤 역할을 해야 할까?`; }));
      O('flip').addEventListener('click', () => { back = !back; draw(); O('msg').textContent = back ? '예시 답이다. 정답이 하나로 정해진 것은 아니다.' : '앞면으로 돌아왔다.'; });
      draw(); O('msg').textContent = "'기후 위기' 상황에서 과학은 어떤 역할을 해야 할까?";
    },

    ms3812ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['과학기술의 발달은 생활 방식뿐 아니라 직업 세계에도 변화를 가져온다.', true, '키오스크, 서빙 로봇, 자동 통행료 결제가 그 예이다.'],
        ['과학기술이 발달해도 직업의 종류는 지금과 똑같이 유지된다.', false, '기존 직업이 바뀌거나 새 일자리가 생겨 더 다양해진다.'],
        ['인공지능·로봇 윤리학자는 기술이 사회의 규범과 가치에 맞게 발전하도록 연구한다.', true, '미래에 등장할 것으로 예상되는 직업이다.'],
        ['기후 위기를 해결하려면 지속할 수 있는 친환경 기술 개발이 필요하다.', true, '기후 복원 엔지니어, 탄소 관리 전문가 같은 직업이 생길 수 있다.'],
        ['자율주행 자동차가 보편화되면 자율주행 기술을 정비하는 직업은 줄어든다.', false, '운전 관련 직업은 줄 수 있지만, 기술을 개발·관리·정비하는 직업은 늘어난다.'],
        ['미래 사회에서는 과학기술이 어떤 방향으로 쓰일지 윤리적으로 고민해야 한다.', true, '기술 격차, 책임 소재, 가짜 뉴스 문제 등을 해결할 기준이 필요하다.'],
        ['인공지능이 발달하면 사람은 의사 결정이나 감성적 소통 같은 역할에 더 집중하게 된다.', true, '단순 반복 업무는 인공지능이 맡을 것으로 예상된다.']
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

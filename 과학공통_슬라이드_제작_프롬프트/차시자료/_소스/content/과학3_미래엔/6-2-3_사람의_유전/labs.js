/* 6-2-3 사람의 유전 — 실험실 (덱 접두어 ms3623) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {

    /* 가계도 유전자형 */
    ms3623ped(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      // [이름, x, y, 성별, 미맹?, 정답, 근거]
      const P = [
        ['1', 150, 70, 'm', false, 'Aa', '미맹이 아니면서 미맹(aa) 자녀 4가 있으므로 a를 하나 가진다.'],
        ['2', 290, 70, 'f', true, 'aa', '미맹(열성)이므로 a를 2개 가진다.'],
        ['3', 150, 200, 'f', false, 'Aa', '미맹이 아니고, 어머니 2(aa)에게서 a를 받았다.'],
        ['4', 290, 200, 'm', true, 'aa', '미맹(열성)이므로 aa이다.'],
        ['5', 30, 200, 'm', false, 'Aa', '미맹이 아니면서 미맹(aa) 자녀 6이 있으므로 a를 하나 가진다.'],
        ['6', 50, 330, 'm', true, 'aa', '미맹(열성)이므로 aa이다.'],
        ['7', 130, 330, 'f', false, 'unk', '부모가 Aa × Aa이므로 AA일 수도, Aa일 수도 있다.']
      ];
      let sel = -1; const ans = {};
      function shape(p, i){
        const [n, x, y, s, fl] = p, f = fl ? '#5B6B7F' : '#FFFFFF', st = i === sel ? '#E07B39' : '#1F2A37', sw = i === sel ? 5 : 2.5;
        const el = s === 'm' ? API.mk('rect', {x: x - 22, y: y - 22, width: 44, height: 44, fill: f, stroke: st, 'stroke-width': sw, style: 'cursor:pointer'}, g) : API.mk('circle', {cx: x, cy: y, r: 22, fill: f, stroke: st, 'stroke-width': sw, style: 'cursor:pointer'}, g);
        el.addEventListener('click', () => { sel = i; draw(); O('msg').textContent = `구성원 ${n}의 유전자형은?`; });
        T(g, x, y + 7, n, {size: 18, anchor: 'middle', weight: 700, fill: fl ? '#FFFFFF' : '#1F2A37'});
        if (ans[i]) T(g, x, y + 48, ans[i] === 'unk' ? 'AA 또는 Aa' : ans[i], {size: 17, anchor: 'middle', weight: 700, fill: '#2E9E6A'});
      }
      const line = (x1, y1, x2, y2) => API.mk('line', {x1, y1, x2, y2, stroke: '#1F2A37', 'stroke-width': 2.5}, g);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        line(172, 70, 268, 70); line(220, 70, 220, 135); line(150, 135, 290, 135); line(150, 135, 150, 178); line(290, 135, 290, 178);
        line(52, 200, 128, 200); line(90, 200, 90, 265); line(50, 265, 130, 265); line(50, 265, 50, 308); line(130, 265, 130, 308);
        P.forEach(shape);
        API.mk('rect', {x: 370, y: 60, width: 26, height: 26, fill: '#FFFFFF', stroke: '#1F2A37', 'stroke-width': 2}, g); T(g, 405, 80, '미맹 아님', {size: 17});
        API.mk('rect', {x: 370, y: 100, width: 26, height: 26, fill: '#5B6B7F'}, g); T(g, 405, 120, '미맹', {size: 17});
        T(g, 370, 170, 'A: 쓴맛 느낌(우성)', {size: 16, fill: '#5B6B7F'}); T(g, 370, 195, 'a: 미맹(열성)', {size: 16, fill: '#5B6B7F'});
        const done = Object.keys(ans).length; T(g, 370, 400, `맞힌 구성원 ${done} / 7`, {size: 18, weight: 700});
      }
      ['AA', 'Aa', 'aa', 'unk'].forEach(k => O(k).addEventListener('click', () => {
        if (sel < 0) return O('msg').textContent = '먼저 가계도에서 구성원을 눌러 보자.';
        const p = P[sel];
        if (k === p[5]) { ans[sel] = k; draw(); O('msg').textContent = `정답! ${p[6]}` + (Object.keys(ans).length === 7 ? ' 모두 찾았다!' : ''); }
        else O('msg').textContent = k === 'unk' ? '이 구성원은 확실히 알 수 있다. 자녀나 부모를 살펴보자.' : p[5] === 'unk' ? `${k}일 수도 있지만 확실하지 않다. 다시 생각해 보자.` : '다시 생각해 보자. 부모와 자녀의 표현형을 함께 보자.';
      }));
      draw(); O('msg').textContent = '구성원을 눌러 보자.';
    },

    /* ABO 자녀 예측 */
    ms3623abo(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const GT = ['AA', 'AO', 'BB', 'BO', 'AB', 'OO']; let f = 1, m = 3;
      const ph = gt => gt.includes('A') && gt.includes('B') ? 'AB형' : gt.includes('A') ? 'A형' : gt.includes('B') ? 'B형' : 'O형';
      const norm = (a, b) => { const o = {A: 0, B: 1, O: 2}; return [a, b].sort((p, q) => o[p] - o[q]).join(''); };
      const COL = {'A형': '#F8C9C9', 'B형': '#C9DBF8', 'AB형': '#E2D3F5', 'O형': '#E6EAEE'};
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 34, `아버지 ${GT[f]}(${ph(GT[f])}) × 어머니 ${GT[m]}(${ph(GT[m])})`, {size: 20, anchor: 'middle', weight: 700});
        const a = GT[f].split(''), b = GT[m].split(''), x0 = 170, y0 = 70, w = 120, h = 90, cnt = {};
        b.forEach((q, j) => { API.mk('circle', {cx: x0 + j * w + w / 2, cy: y0 + 10, r: 18, fill: '#FFF8E1', stroke: '#E0B400', 'stroke-width': 2}, g); T(g, x0 + j * w + w / 2, y0 + 17, q, {size: 18, anchor: 'middle', weight: 700}); });
        a.forEach((p, i) => {
          API.mk('circle', {cx: x0 - 30, cy: y0 + 40 + i * h + h / 2, r: 18, fill: '#FFF8E1', stroke: '#E0B400', 'stroke-width': 2}, g); T(g, x0 - 30, y0 + 47 + i * h + h / 2, p, {size: 18, anchor: 'middle', weight: 700});
          b.forEach((q, j) => {
            const gt = norm(p, q), P = ph(gt); cnt[P] = (cnt[P] || 0) + 1;
            const x = x0 + j * w, y = y0 + 40 + i * h;
            API.mk('rect', {x: x + 4, y: y + 4, width: w - 8, height: h - 8, rx: 8, fill: COL[P], stroke: '#B8C2CC'}, g);
            T(g, x + w / 2, y + 40, gt, {size: 20, anchor: 'middle', weight: 700}); T(g, x + w / 2, y + 68, P, {size: 16, anchor: 'middle'});
          });
        });
        const ks = ['A형', 'B형', 'AB형', 'O형'].filter(k => cnt[k]);
        const gcd = (p, q) => q ? gcd(q, p % q) : p, d = ks.reduce((s, k) => gcd(s, cnt[k]), 0);
        T(g, 280, 395, ks.join(' : ') + ' = ' + ks.map(k => cnt[k] / d).join(' : '), {size: 20, anchor: 'middle', weight: 700, fill: '#C62828'});
        root.querySelectorAll('.ms3623-btns .btn').forEach(el => el.classList.toggle('on', el.dataset.o === 'f' + f || el.dataset.o === 'm' + m));
        const absent = ['A형', 'B형', 'AB형', 'O형'].filter(k => !cnt[k]);
        O('msg').textContent = absent.length ? `자녀는 ${ks.join(', ')}이 나올 수 있고, ${absent.join(', ')}은 나올 수 없다.` : '자녀는 네 가지 혈액형이 모두 나올 수 있다.';
      }
      GT.forEach((_, k) => { O('f' + k).addEventListener('click', () => { f = k; draw(); }); O('m' + k).addEventListener('click', () => { m = k; draw(); }); });
      draw();
    },

    ms3623ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['사람은 한 세대가 길고 자손의 수가 적어 유전 연구가 어렵다.', true, '또 연구 목적에 따라 자유롭게 교배할 수도 없다.'],
        ['일란성쌍둥이는 유전자 구성이 서로 같다.', true, '하나의 수정란이 분리되어 각각 발생했기 때문이다.'],
        ['눈 색과 피부색은 한 쌍의 대립유전자로만 결정된다.', false, '여러 쌍의 대립유전자가 작용해 표현형이 매우 다양하다.'],
        ['미맹인 부모 사이에서는 미맹이 아닌 자녀가 태어날 수 있다.', false, '미맹은 열성이므로 부모(aa) 사이에서는 aa 자녀만 태어난다.'],
        ['ABO식 혈액형에서 한 사람은 대립유전자를 3개 갖는다.', false, '대립유전자는 세 종류지만 한 사람은 한 쌍(2개)만 갖는다.'],
        ['AB형인 사람과 O형인 사람 사이에서 O형 자녀가 태어날 수 있다.', false, '자녀는 AO 또는 BO이므로 A형이나 B형만 태어난다.'],
        ['A형인 부모 사이에서 O형 자녀가 태어날 수 있다.', true, '부모가 모두 AO이면 OO 자녀가 태어날 수 있다.'],
        ['가계도에서 여자는 원, 남자는 사각형으로 나타낸다.', true, '자손은 왼쪽부터 태어난 순서대로 배열한다.']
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

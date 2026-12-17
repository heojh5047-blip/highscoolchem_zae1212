/* 4-2-2 이온의 이동 — 실험실 (덱 접두어 ms2422) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const SUP = {'2': '²', '3': '³', '+': '⁺', '-': '⁻'}, SUB = {'2': '₂', '3': '₃', '4': '₄'};
  const uni = f => { const [a, b] = f.split('^'); return a.replace(/\d/g, d => SUB[d]) + (b ? [...b].map(c => SUP[c]).join('') : ''); };
  function formula(API, par, x, y, f, size, fill){
    const t = API.mk('text', {x, y, 'font-size': size, 'text-anchor': 'middle', fill: fill || API.COL.ink, 'font-weight': 700}, par);
    const [a, b] = f.split('^'), small = Math.round(size * 0.62), off = Math.round(size * 0.24);
    a.match(/[A-Z][a-z]?|\d+/g).forEach(p => {
      if (/\d/.test(p)) { const s = API.mk('tspan', {'font-size': small, dy: off}, t); s.textContent = p; const r = API.mk('tspan', {dy: -off}, t); r.textContent = '\u200b'; }
      else { const s = API.mk('tspan', {}, t); s.textContent = p; }
    });
    if (b) { const s = API.mk('tspan', {'font-size': small, dy: -off * 1.6}, t); s.textContent = b.replace('-', '−'); }
    return t;
  }

  window.DECK_LABS = {
    ms2422move(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const SOL = {
        cu: {nm: '황산 구리(Ⅱ)', col: '#5DA9E9', colNm: '파란색', ion: ['Cu^2+', '구리 이온', 1], hid: ['SO4^2-', '황산 이온', -1]},
        mn: {nm: '과망가니즈산 칼륨', col: '#9B59B6', colNm: '보라색', ion: ['MnO4^-', '과망가니즈산 이온', -1], hid: ['K^+', '칼륨 이온', 1]}};
      let sol = null, on = false, sw = false, hid = false, off = 0, timer = null;
      const say = m => { O('msg').textContent = m; };
      const leftPlus = () => !sw;
      const dirOf = q => (q > 0 ? 1 : -1) * (leftPlus() ? 1 : -1); /* 양이온: (−)극 쪽 */
      const sideNm = d => d > 0 ? '오른쪽' : '왼쪽';
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 50, y: 110, width: 460, height: 200, rx: 8, fill: '#EEF5E8', stroke: '#8FB57A', 'stroke-width': 2}, g);
        const lp = leftPlus();
        API.mk('rect', {x: 30, y: 120, width: 30, height: 180, rx: 6, fill: lp ? '#E35D5B' : '#4C7BD9'}, g);
        API.mk('rect', {x: 500, y: 120, width: 30, height: 180, rx: 6, fill: lp ? '#4C7BD9' : '#E35D5B'}, g);
        T(g, 45, 100, lp ? '(+)극' : '(−)극', {size: 19, weight: 700, anchor: 'middle', fill: lp ? '#C62828' : '#1F6FB2'});
        T(g, 515, 100, lp ? '(−)극' : '(+)극', {size: 19, weight: 700, anchor: 'middle', fill: lp ? '#1F6FB2' : '#C62828'});
        T(g, 280, 40, sol ? `${SOL[sol].nm} 수용액` : '수용액을 골라 떨어뜨리자', {size: 21, weight: 700, anchor: 'middle'});
        T(g, 280, 72, on ? '전원: 켜짐 (12 V)' : '전원: 꺼짐', {size: 18, anchor: 'middle', weight: 700, fill: on ? '#2E7D32' : '#5B6B7F'});
        if (sol) {
          const s = SOL[sol], x = 280 + off;
          API.mk('rect', {x: Math.min(280, x) - 20, y: 196, width: Math.abs(off) + 40, height: 28, rx: 14, fill: s.col, opacity: 0.25}, g);
          API.mk('ellipse', {cx: x, cy: 210, rx: 34, ry: 24, fill: s.col, opacity: 0.9}, g);
          formula(API, g, x, 218, s.ion[0], 22, '#FFFFFF');
          if (hid) {
            const hx = 280 - off;
            API.mk('circle', {cx: hx, cy: 268, r: 24, fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 2, 'stroke-dasharray': '5 4'}, g);
            formula(API, g, hx, 275, s.hid[0], 18);
          }
        }
        T(g, 280, 350, '색깔 띠는 이온: 진한 타원 · 무색 이온: 점선 원', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        if (sol && Math.abs(off) > 20) {
          const s = SOL[sol];
          T(g, 280, 392, `${s.ion[1]}(${s.ion[2] > 0 ? '양이온' : '음이온'}) → ${s.ion[2] > 0 ? '(−)극' : '(+)극'} 쪽`, {size: 19, anchor: 'middle', weight: 700});
          if (hid) T(g, 280, 424, `${s.hid[1]}(${s.hid[2] > 0 ? '양이온' : '음이온'}) → ${s.hid[2] > 0 ? '(−)극' : '(+)극'} 쪽`, {size: 17, anchor: 'middle'});
        }
      }
      function run(){
        if (timer) clearInterval(timer); timer = null;
        if (!on || !sol) return;
        timer = setInterval(() => {
          const d = dirOf(SOL[sol].ion[2]); off = Math.max(-170, Math.min(170, off + d * 4)); draw();
          if (Math.abs(off) >= 170) { clearInterval(timer); timer = null; }
        }, 60);
      }
      const drop = k => () => {
        sol = k; off = 0; draw(); run();
        say(`거름종이 중앙에 ${SOL[k].nm} 수용액을 떨어뜨렸다. ${on ? '' : '전원을 켜 보자.'}`.trim());
      };
      O('cu').addEventListener('click', drop('cu'));
      O('mn').addEventListener('click', drop('mn'));
      O('pw').addEventListener('click', () => {
        on = !on; draw(); run();
        if (!on) return say('전원을 껐다. 이온이 더 이상 한쪽 극으로 이동하지 않는다.');
        if (!sol) return say('전원을 켰다. 수용액을 떨어뜨려 보자.');
        const s = SOL[sol], d = dirOf(s.ion[2]);
        say(`전원을 켰다. ${s.colNm}이 ${sideNm(d)}의 ${s.ion[2] > 0 ? '(−)극' : '(+)극'} 쪽으로 이동한다.`);
      });
      O('sw').addEventListener('click', () => {
        sw = !sw; draw(); run();
        if (!sol) return say(`전극을 바꾸었다. 이제 왼쪽이 ${leftPlus() ? '(+)극' : '(−)극'}이다.`);
        const s = SOL[sol], d = dirOf(s.ion[2]);
        say(`전극을 바꾸었다. ${s.colNm}${on ? `은 방향을 바꾸어 ${sideNm(d)}으로 이동한다.` : `은 전원을 켜면 ${sideNm(d)}으로 이동할 것이다.`} 여전히 ${s.ion[2] > 0 ? '(−)극' : '(+)극'} 쪽이다.`);
      });
      O('hid').addEventListener('click', () => {
        hid = !hid; draw();
        if (!hid) return say('무색 이온을 숨겼다.');
        say(sol ? `색이 없어 보이지 않던 ${SOL[sol].hid[1]}도 반대쪽 극으로 이동한다.` : '수용액을 떨어뜨리면 무색 이온도 함께 보인다.');
      });
      draw(); say('수용액을 골라 거름종이 중앙에 떨어뜨리자.');
    },

    ms2422pole(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const IONS = [['Na^+', '나트륨 이온'], ['Cl^-', '염화 이온'], ['Cu^2+', '구리 이온'], ['MnO4^-', '과망가니즈산 이온'], ['Mg^2+', '마그네슘 이온'],
        ['SO4^2-', '황산 이온'], ['K^+', '칼륨 이온'], ['NO3^-', '질산 이온']];
      let i = 0, sc = 0, done = false, res = [], pick = null;
      const say = m => { O('msg').textContent = m; };
      const pos = f => f.endsWith('+');
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        for (let k = 0; k < IONS.length; k++) API.mk('rect', {x: 30 + k * 64, y: 14, width: 54, height: 24, rx: 6, fill: res[k] === undefined ? '#FFFFFF' : res[k] ? '#2E9E6A' : '#E35D5B', stroke: '#9AA6B2', 'stroke-width': k === i ? 3 : 1.5}, g);
        API.mk('rect', {x: 30, y: 80, width: 34, height: 240, rx: 6, fill: '#E35D5B'}, g);
        API.mk('rect', {x: 496, y: 80, width: 34, height: 240, rx: 6, fill: '#4C7BD9'}, g);
        T(g, 47, 70, '(+)극', {size: 19, weight: 700, anchor: 'middle', fill: '#C62828'});
        T(g, 513, 70, '(−)극', {size: 19, weight: 700, anchor: 'middle', fill: '#1F6FB2'});
        if (i >= IONS.length) { T(g, 280, 200, `${sc} / ${IONS.length}`, {size: 48, anchor: 'middle', weight: 700, fill: '#2E7D32'}); T(g, 280, 250, '양이온 → (−)극, 음이온 → (+)극', {size: 20, anchor: 'middle'}); return; }
        const [f, nm] = IONS[i], p = pos(f);
        const x = done ? (p ? 420 : 140) : 280;
        API.mk('circle', {cx: x, cy: 200, r: 52, fill: p ? '#FDECEA' : '#E8F0FB', stroke: '#3B4A5E', 'stroke-width': 2}, g);
        formula(API, g, x, 212, f, 34);
        if (done) {
          T(g, 280, 300, nm, {size: 22, anchor: 'middle', weight: 700});
          T(g, 280, 336, `${p ? '양이온' : '음이온'} → ${p ? '(−)극' : '(+)극'}으로 이동`, {size: 20, anchor: 'middle', fill: res[i] ? '#2E7D32' : '#C62828', weight: 700});
        } else T(g, 280, 300, '이 이온은 어느 극으로 갈까?', {size: 20, anchor: 'middle', fill: '#5B6B7F'});
        T(g, 280, 400, `맞힌 수 ${sc}`, {size: 18, anchor: 'middle', weight: 700});
      }
      const choose = toPlus => {
        if (i >= IONS.length) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 이온으로 넘어가자.');
        const [f, nm] = IONS[i], p = pos(f), ok = toPlus === !p; done = true; pick = toPlus; res[i] = ok; if (ok) sc++; draw();
        say(`${ok ? '정답!' : '아쉽다.'} ${nm}(${uni(f)})은 ${p ? '(+)전하를 띤 양이온이라 (−)극' : '(−)전하를 띤 음이온이라 (+)극'}으로 이동한다.`);
      };
      O('plus').addEventListener('click', () => choose(true));
      O('minus').addEventListener('click', () => choose(false));
      O('nx').addEventListener('click', () => {
        if (i >= IONS.length) return say('다 풀었다.');
        if (!done) return say('먼저 극을 골라 보자.');
        i++; done = false; pick = null; draw(); say(i >= IONS.length ? `끝! ${IONS.length}개 중 ${sc}개를 맞혔다.` : '이온식의 전하 부호를 보자.');
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; pick = null; draw(); say('이온식의 전하 부호를 보자.'); });
      draw(); say('이온식의 전하 부호를 보자.');
    }
  };
})();

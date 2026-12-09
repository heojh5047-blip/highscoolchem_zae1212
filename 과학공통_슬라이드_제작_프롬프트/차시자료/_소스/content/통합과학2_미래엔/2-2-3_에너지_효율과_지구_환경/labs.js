/* 2-2-3 에너지 효율과 지구 환경 — 실험실 (덱 접두어 is2223) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const UC = '#2E9E6A', WC = '#D7263D', IC = '#1F6FD1';

  window.DECK_LABS = {
    /* 에너지 보존과 효율(교과서 111–113쪽).
       가솔린 자동차·전기 자동차 값은 교과서 113쪽 해 보기와 지도서 197쪽 예시 답안의 원그래프 값이다.
       전기 자동차: 공급 100 + 회생 제동 회수 22 = 바퀴 87 + 손실(충전 10, 구동 18, 냉각 3, 보조 부품 4) 35. */
    is2223eff(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), I = k => $(`[data-i="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const CARS = {
        gas: {n: '가솔린 자동차', inp: [['가솔린의 화학 에너지', 100, IC]], out: [['바퀴의 동력', 25, UC], ['엔진의 열에너지', 68, WC], ['엔진 냉각', 4, '#E8590C'], ['마찰로 손실', 3, '#F2A65A']], use: 25},
        ev: {n: '전기 자동차', inp: [['전기 에너지', 100, IC], ['회생 제동으로 회수', 22, '#8DB8EC']], out: [['바퀴의 동력', 87, UC], ['구동 과정 손실', 18, WC], ['충전 과정 손실', 10, '#E8590C'], ['보조 부품', 4, '#F2A65A'], ['냉각 손실', 3, '#F6C49A']], use: 87}};
      let mode = 'gas';
      const g = API.mk('g', {}, svg);
      function bar(y, segs, k, label){
        T(g, 30, y - 10, label, {size: 18, weight: 700});
        let x = 30;
        segs.forEach(s => {
          const w = s[1] * k;
          API.mk('rect', {x, y, width: Math.max(w, 0), height: 44, fill: s[2], stroke: '#FFFFFF', 'stroke-width': 2}, g);
          if (w > 48) T(g, x + w / 2, y + 29, String(s[1]), {size: 18, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
          x += w;
        });
        return x;
      }
      function draw(){
        O('ms').querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
        $('[data-o="cust"]').style.display = mode === 'cus' ? '' : 'none';
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#F7F9FB'}, g);
        let inp, out, use, tot, k, name;
        if (mode === 'cus') {
          const E = +I('e').value; if (+I('u').value > E) I('u').value = E;
          const U = +I('u').value;
          O('e').textContent = `${E} J`; O('u').textContent = `${U} J`;
          inp = [['공급한 에너지', E, IC]]; out = [['유용하게 사용한 에너지', U, UC], ['버려진 에너지(주로 열)', E - U, WC]]; use = U; tot = E; k = 480 / 200; name = '직접 정하기';
        } else { const c = CARS[mode]; inp = c.inp; out = c.out; use = c.use; tot = 100; k = 4; name = c.n; }
        const inSum = inp.reduce((a, s) => a + s[1], 0), outSum = out.reduce((a, s) => a + s[1], 0);
        T(g, 30, 32, name, {size: 21, weight: 700});
        const x1 = bar(78, inp, k, mode === 'cus' ? '전환 전' : '전환 전 (공급 100 %)');
        if (mode === 'ev') T(g, x1, 68, '+ 회생 제동으로 회수', {size: 16, anchor: 'end', weight: 700, fill: IC});
        API.arrow(g, 30 + inSum * k / 2, 132, 30 + inSum * k / 2, 170, '#5B6B7F', 3);
        T(g, 30 + inSum * k / 2 + 12, 158, '에너지 전환', {size: 16, fill: API.COL.muted});
        bar(206, out, k, '전환 후');
        API.mk('line', {x1, y1: 70, x2: x1, y2: 262, stroke: '#1B2430', 'stroke-width': 2, 'stroke-dasharray': '5 4'}, g);
        // 범례
        out.forEach((s, i) => {
          const y = 288 + (i % 3) * 26, x = 30 + Math.floor(i / 3) * 260;
          API.mk('rect', {x, y: y - 14, width: 16, height: 16, fill: s[2]}, g);
          T(g, x + 24, y, `${s[0]} ${s[1]}${mode === 'cus' ? ' J' : ' %'}`, {size: 17});
        });
        T(g, 30, 384, `전환 전 합 ${inSum}${mode === 'cus' ? ' J' : ''} = 전환 후 합 ${outSum}${mode === 'cus' ? ' J' : ''}  (에너지 보존)`, {size: 17, weight: 700, fill: IC});
        const eff = tot ? Math.round(use / tot * 1000) / 10 : 0;
        T(g, 30, 420, `에너지 효율 = ${use} ÷ ${tot} × 100 = ${eff} %`, {size: 20, weight: 700, fill: UC});
        O('msg').textContent = mode === 'gas'
          ? '가솔린의 화학 에너지 중 바퀴를 움직이는 데 쓰이는 것은 25 %뿐이다. 대부분(68 %)은 엔진에서 열에너지로 버려진다.'
          : mode === 'ev' ? '전기 자동차는 모터를 써서 열로 버려지는 에너지가 적고, 감속할 때 운동 에너지를 전기 에너지로 되돌리는 회생 제동으로 22 %를 다시 쓴다. 그래서 공급한 에너지의 87 %에 해당하는 에너지를 바퀴 동력으로 쓴다.'
          : use === tot && tot > 0 ? '버려지는 에너지가 없다면 효율이 100 %이다. 하지만 실제 기구에서는 언제나 일부가 열에너지 등으로 버려지므로 효율 100 %는 불가능하다.'
          : `유용한 ${use} J + 버려진 ${tot - use} J = 공급한 ${tot} J. 에너지의 총량은 보존되지만, 유용하게 쓴 비율(효율)은 ${eff} %이다.`;
      }
      [['gas', '가솔린 자동차'], ['ev', '전기 자동차'], ['cus', '직접 정하기']].forEach(([m, n]) => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.m = m; b.textContent = n; b.addEventListener('click', () => { mode = m; draw(); }); O('ms').appendChild(b); });
      I('e').addEventListener('input', draw); I('u').addEventListener('input', draw);
      draw();
    },

    /* 신재생 에너지 분류(교과서 115쪽 '신재생 에너지의 종류'). 해양(조력)은 교과서 '등'에 해당하는 보충 카드이다. */
    is2223sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const NC = '#7A5AB8', RC = '#2E9E6A', XC = '#5B6B7F';
      const C = [
        ['수소 에너지', '수소를 만들어 연료로', 'n', '물이나 유기 물질에서 수소를 생산해 활용한다. 신에너지이다.'],
        ['태양광', '태양 전지로 발전', 'r', '햇빛의 빛에너지를 전기 에너지로 전환한다. 재생 에너지이다.'],
        ['석탄', '태워서 화력 발전', 'x', '화석 연료는 매장량이 한정되어 있고 온실 기체를 낸다. 신재생 에너지가 아니다.'],
        ['풍력', '바람으로 날개 회전', 'r', '바람의 운동 에너지로 전기 에너지를 만든다. 재생 에너지이다.'],
        ['연료 전지', '수소와 산소로 전기', 'n', '수소와 산소의 화학 반응으로 전기 에너지를 만든다. 신에너지이다.'],
        ['우라늄', '핵분열로 핵발전', 'x', '핵연료는 다시 만들어지지 않는다. 신재생 에너지가 아니다.'],
        ['수력', '흐르는 물로 발전', 'r', '물의 순환으로 계속 공급되는 물의 에너지를 쓴다. 재생 에너지이다.'],
        ['석유', '태워서 동력·발전', 'x', '화석 연료이다. 신재생 에너지가 아니다.'],
        ['지열', '땅속의 열 이용', 'r', '땅속의 열에너지를 냉난방과 발전에 쓴다. 재생 에너지이다.'],
        ['천연가스', '태워서 화력 발전', 'x', '화석 연료이다. 신재생 에너지가 아니다.'],
        ['태양열', '태양의 열을 모음', 'r', '태양의 열에너지를 모아 물을 데우거나 발전한다. 재생 에너지이다.'],
        ['해양(조력)', '밀물과 썰물 이용', 'r', '밀물과 썰물 때 바닷물의 흐름을 이용한다. 재생 에너지이다.']];
      const NM = {n: '신에너지', r: '재생 에너지', x: '신재생 에너지 아님'}, CL = {n: NC, r: RC, x: XC}, BG = {n: '#EDE6F7', r: '#DDF1E6', x: '#E3E8EE'};
      const done = new Set(); let sel = -1, wrong = 0;
      const g = API.mk('g', {}, svg);
      const say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        C.forEach((c, i) => {
          const x = 10 + (i % 3) * 182, y = 10 + Math.floor(i / 3) * 96, ok = done.has(i);
          const gg = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y, width: 172, height: 86, rx: 10, fill: ok ? BG[c[2]] : i === sel ? '#FFF4C2' : '#FFFFFF', stroke: ok ? CL[c[2]] : i === sel ? '#C99A06' : '#9AA6B2', 'stroke-width': ok || i === sel ? 3 : 2}, gg);
          T(gg, x + 86, y + 30, c[0], {size: 19, anchor: 'middle', weight: 700});
          T(gg, x + 86, y + 54, c[1], {size: 16, anchor: 'middle', fill: API.COL.muted});
          if (ok) T(gg, x + 164, y + 79, NM[c[2]], {size: 16, anchor: 'end', weight: 700, fill: CL[c[2]]});
          gg.addEventListener('click', () => { if (done.has(i)) return; sel = i; say(`「${c[0]}」은(는) 어디에 속할까?`); draw(); });
        });
        const cnt = k => [...done].filter(i => C[i][2] === k).length;
        T(g, 10, 412, `신 ${cnt('n')}/2`, {size: 19, weight: 700, fill: NC});
        T(g, 100, 412, `재생 ${cnt('r')}/6`, {size: 19, weight: 700, fill: RC});
        T(g, 210, 412, `아님 ${cnt('x')}/4`, {size: 19, weight: 700, fill: XC});
        T(g, 320, 412, `틀린 횟수 ${wrong}`, {size: 19, weight: 700, fill: API.COL.muted});
      }
      function judge(k){
        if (sel < 0) { say('먼저 오른쪽 그림에서 카드를 하나 고르자.'); return; }
        const c = C[sel];
        if (c[2] === k) { done.add(sel); say(`정답! ${c[3]}${done.size === C.length ? ' — 모두 분류했다.' : ''}`); sel = -1; }
        else { wrong++; say(c[2] === 'x' ? '아니다. 매장량이 한정된 연료는 신재생 에너지가 아니다.' : c[2] === 'n' ? '아니다. 자연에서 계속 공급되는 에너지가 아니라, 수소처럼 새로운 방식으로 만들어 쓰는 에너지이다.' : '아니다. 햇빛, 바람, 물처럼 자연에서 계속 공급되는(재생되는) 에너지이다.'); }
        draw();
      }
      ['n', 'r', 'x'].forEach(k => O(k).addEventListener('click', () => judge(k)));
      O('reset').addEventListener('click', () => { done.clear(); sel = -1; wrong = 0; say('카드를 고른 뒤 분류 단추를 누르자.'); draw(); });
      say('카드를 고른 뒤 분류 단추를 누르자.');
      draw();
    }
  };
})();

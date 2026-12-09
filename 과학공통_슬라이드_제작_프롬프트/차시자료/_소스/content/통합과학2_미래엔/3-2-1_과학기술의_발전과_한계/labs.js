/* 3-2-1 과학기술의 발전과 한계 — 실험실 (덱 접두어 is2321) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const BL = '#1F6FD1', RD = '#D7263D', GR = '#2E9E6A', MU = '#5B6B7F', PK = '#C2416B', OR = '#C26A00';

  window.DECK_LABS = {
    /* 사물 인터넷 스마트팜(교과서 145쪽 사고력, 지도서 239쪽 예시 답안: 센서 네트워크·자동 관개).
       센서 값 → 인터넷 전송(스마트폰) → 자동 제어. 적정 범위는 수업용 예시값. */
    is2321farm(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), I = k => $(`[data-i="${k}"]`), svg = $('svg');
      const T = mkT(API);
      let auto = true;
      const g = API.mk('g', {}, svg);
      function dev(x, y, name, on, col){
        API.mk('rect', {x, y, width: 112, height: 44, rx: 8, fill: on ? col : '#FFFFFF', stroke: on ? col : '#9AA6B2', 'stroke-width': 2}, g);
        T(g, x + 56, y + 20, name, {size: 16, anchor: 'middle', weight: 700, fill: on ? '#FFFFFF' : MU});
        T(g, x + 56, y + 38, on ? '켜짐' : '꺼짐', {size: 16, anchor: 'middle', fill: on ? '#FFFFFF' : MU});
      }
      function draw(){
        const t = +I('t').value, h = +I('h').value, s = +I('s').value;
        O('t').textContent = `${t} ℃`; O('h').textContent = `${h} %`; O('s').textContent = `${s} %`;
        const need = {heat: t < 18, vent: t > 28 || h > 85, mist: h < 50, water: s < 40};
        const on = k => auto && need[k];
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#F7F9FB'}, g);
        // 온실
        API.mk('path', {d: 'M20 150 L170 70 L320 150 L320 410 L20 410 Z', fill: '#EAF6EE', stroke: GR, 'stroke-width': 3}, g);
        T(g, 170, 128, '온실', {size: 18, anchor: 'middle', weight: 700, fill: GR});
        const ill = t < 10 || t > 35 || s < 15;
        [70, 130, 190, 250].forEach(x => {
          API.mk('path', {d: `M${x} 400 L${x} 350`, stroke: ill ? '#A88B4A' : GR, 'stroke-width': 4}, g);
          API.mk('ellipse', {cx: x - 12, cy: 360, rx: 14, ry: 7, fill: ill ? '#C9B26B' : '#5BBE7C', transform: `rotate(-25 ${x - 12} 360)`}, g);
          API.mk('ellipse', {cx: x + 12, cy: 350, rx: 14, ry: 7, fill: ill ? '#C9B26B' : '#5BBE7C', transform: `rotate(25 ${x + 12} 350)`}, g);
        });
        API.mk('rect', {x: 30, y: 400, width: 280, height: 10, fill: s < 40 ? '#C9A878' : '#7A5A3A'}, g);
        dev(40, 160, '난방기', on('heat'), RD);
        dev(170, 160, '창문·환풍기', on('vent'), BL);
        dev(40, 220, '분무기', on('mist'), '#5AA9D6');
        dev(170, 220, '급수 장치', on('water'), GR);
        if (on('water')) [80, 140, 200, 260].forEach(x => API.mk('path', {d: `M${x} 290 L${x - 4} 330 M${x + 10} 290 L${x + 6} 330`, stroke: '#5AA9D6', 'stroke-width': 2.5}, g));
        // 통신
        API.mk('path', {d: 'M325 200 Q340 185 355 200', fill: 'none', stroke: OR, 'stroke-width': 3}, g);
        API.mk('path', {d: 'M318 190 Q340 165 362 190', fill: 'none', stroke: OR, 'stroke-width': 3}, g);
        // 스마트폰
        API.mk('rect', {x: 370, y: 40, width: 172, height: 380, rx: 22, fill: '#0F2340'}, g);
        API.mk('rect', {x: 380, y: 64, width: 152, height: 334, rx: 10, fill: '#FFFFFF'}, g);
        T(g, 456, 90, '우리 온실', {size: 17, anchor: 'middle', weight: 700});
        const row = (y, k, v, bad) => { T(g, 390, y, k, {size: 16, fill: MU}); T(g, 524, y, v, {size: 17, anchor: 'end', weight: 700, fill: bad ? RD : GR}); };
        row(122, '온도', `${t} ℃`, t < 18 || t > 28);
        row(150, '습도', `${h} %`, h < 50 || h > 85);
        row(178, '토양 수분', `${s} %`, s < 40);
        API.mk('line', {x1: 388, y1: 192, x2: 524, y2: 192, stroke: '#D5DCE4'}, g);
        const alerts = [];
        if (need.heat) alerts.push('온도 낮음 → 난방');
        if (t > 28) alerts.push('온도 높음 → 환기');
        if (h > 85) alerts.push('습도 높음 → 환기');
        if (need.mist) alerts.push('습도 낮음 → 분무');
        if (need.water) alerts.push('흙이 마름 → 급수');
        T(g, 390, 216, auto ? '자동 제어 중' : '알림만 받는 중', {size: 16, weight: 700, fill: auto ? GR : OR});
        (alerts.length ? alerts : ['모두 적정 범위']).forEach((a, i) => T(g, 390, 244 + i * 26, (alerts.length ? '⚠ ' : '✓ ') + a, {size: 16, fill: alerts.length ? (auto ? API.COL.ink : RD) : GR}));
        T(g, 170, 432, '센서 → 인터넷 → 스마트폰·장치', {size: 16, anchor: 'middle', fill: MU});
        O('msg').textContent = !alerts.length ? '모든 센서 값이 적정 범위에 있다. 장치가 쉬며 에너지와 물을 아낀다.'
          : auto ? `센서가 잰 값이 인터넷으로 전송되고, ${alerts.length}가지 조건에 맞춰 장치가 자동으로 켜졌다. 사람이 온실에 없어도 관리할 수 있다.`
          : `자동 제어를 끄니 스마트폰에 알림(${alerts.length}개)만 온다. 사람이 직접 가서 조절해야 하고, 늦으면 작물이 상할 수 있다.`;
      }
      ['t', 'h', 's'].forEach(k => I(k).addEventListener('input', draw));
      O('auto').addEventListener('click', () => { auto = !auto; O('auto').textContent = auto ? '자동 제어 켜짐' : '자동 제어 꺼짐'; O('auto').classList.toggle('on', auto); draw(); });
      draw();
    },

    /* 탐구 통2-탐11 로봇의 개선 방안 고안(교과서 146–147쪽, 지도서 241쪽 개선 방안 예시). */
    is2321serve(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const P = ['음식을 식탁 위에 못 올린다', '복잡한 곳에서 자주 멈춘다', '음식이 식거나 미지근해진다', '손님 취향을 모른다'];
      const IM = [
        {n: '관절이 있는 팔', p: 0, w: '관절(축)을 여러 개 단 팔이 지레처럼 움직여 쟁반을 식탁 위에 내려놓는다. 문제점 ①이 해결된다.'},
        {n: '라이다 + 인공지능 길 찾기', p: 1, w: '레이저로 거리를 재는 라이다 센서로 장애물을 인식하고, 인공지능이 피해 가는 경로를 정한다. 문제점 ②가 해결된다.'},
        {n: '온도 유지 트레이', p: 2, w: '단열 덮개가 열의 이동을 줄이고 가열·냉각 장치가 온도를 유지한다. 문제점 ③이 해결된다.'},
        {n: '주문 기록 학습', p: 3, w: '인공지능이 손님의 선호와 주문 기록을 학습해 자주 찾는 메뉴를 추천한다. 문제점 ④가 해결된다. 개인 정보 보호에 주의해야 한다.'},
        {n: '몸체를 더 크게', p: -1, w: '몸체를 키워도 4가지 문제점은 해결되지 않고, 좁은 통로를 지나기 더 어려워진다. 개선 방안은 문제점과 과학 원리에 맞춰 고안해야 한다.'}];
      const sel = new Set(); let last = -1;
      const g = API.mk('g', {}, svg);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#F7F9FB'}, g);
        const big = sel.has(4), k = big ? 1.12 : 1;
        const bx = 60, bw = 130 * k;
        // 로봇 몸체
        API.mk('rect', {x: bx, y: 120, width: bw, height: 250, rx: 18, fill: '#FFFFFF', stroke: '#0F2340', 'stroke-width': 4}, g);
        [170, 240, 310].forEach(y => API.mk('rect', {x: bx - 10, y, width: bw + 20, height: 12, rx: 4, fill: sel.has(2) ? OR : '#9AA6B2'}, g));
        if (sel.has(2)) API.mk('path', {d: `M${bx - 10} 170 L${bx - 10} 322 M${bx + bw + 10} 170 L${bx + bw + 10} 322`, stroke: OR, 'stroke-width': 4}, g);
        [195, 265].forEach(y => { API.mk('ellipse', {cx: bx + bw / 2, cy: y - 6, rx: 24, ry: 9, fill: '#F6C6CF'}, g); });
        API.mk('rect', {x: bx + 14, y: 128, width: bw - 28, height: 34, rx: 8, fill: sel.has(3) ? '#0F2340' : '#D5DCE4'}, g);
        if (sel.has(3)) T(g, bx + bw / 2, 151, '추천 메뉴', {size: 16, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        [bx + 22, bx + bw - 22].forEach(x => API.mk('circle', {cx: x, cy: 382, r: 14, fill: '#3A4656'}, g));
        if (sel.has(1)) {
          API.mk('rect', {x: bx + bw / 2 - 22, y: 96, width: 44, height: 24, rx: 10, fill: BL}, g);
          API.mk('path', {d: `M${bx + bw / 2 + 24} 106 L${bx + bw + 70} 80 M${bx + bw / 2 + 24} 108 L${bx + bw + 74} 120`, stroke: BL, 'stroke-width': 2, 'stroke-dasharray': '6 5'}, g);
          T(g, bx + bw / 2, 88, '라이다', {size: 16, anchor: 'middle', weight: 700, fill: BL});
        }
        if (sel.has(0)) {
          API.mk('path', {d: `M${bx + bw} 200 L${bx + bw + 50} 170 L${bx + bw + 90} 210`, stroke: GR, 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, g);
          [[bx + bw, 200], [bx + bw + 50, 170]].forEach(([x, y]) => API.mk('circle', {cx: x, cy: y, r: 7, fill: '#FFFFFF', stroke: GR, 'stroke-width': 3}, g));
          API.mk('rect', {x: bx + bw + 70, y: 210, width: 44, height: 8, rx: 3, fill: GR}, g);
        }
        T(g, bx + bw / 2, 425, big ? '서빙 로봇(몸체 확대)' : '서빙 로봇', {size: 17, anchor: 'middle', weight: 700});
        // 문제점 목록
        const solved = p => [...sel].some(i => IM[i].p === p);
        T(g, 320, 40, '문제점', {size: 18, weight: 700});
        P.forEach((t, i) => {
          const y = 62 + i * 78, ok = solved(i);
          API.mk('rect', {x: 316, y, width: 230, height: 66, rx: 10, fill: ok ? '#DDF1E6' : '#FFF6F7', stroke: ok ? GR : '#E5A0A8', 'stroke-width': 2}, g);
          T(g, 330, y + 28, `${'①②③④'[i]} ${ok ? '해결' : '남아 있음'}`, {size: 17, weight: 700, fill: ok ? GR : PK});
          T(g, 330, y + 52, t, {size: 16});
        });
        const n = P.filter((_, i) => solved(i)).length;
        T(g, 316, 400, `해결한 문제점 ${n}/4`, {size: 19, weight: 700, fill: n === 4 ? GR : API.COL.ink});
        $('[data-o="imp"]').querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', sel.has(i)));
        O('st').textContent = sel.size ? `붙인 장치: ${[...sel].map(i => IM[i].n).join(', ')}` : '아직 붙인 장치가 없다';
        O('msg').textContent = last < 0 ? '서빙 로봇의 장점: 여러 자리로 한 번에 음식을 나른다. 하지만 오른쪽 같은 문제점이 있다. 어떤 장치가 어떤 문제를 해결할까?'
          : sel.has(last) ? IM[last].w : `‘${IM[last].n}’을 떼었다.`;
      }
      $('[data-o="imp"]').querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { sel.has(i) ? sel.delete(i) : sel.add(i); last = i; draw(); }));
      draw();
    },

    /* 과학기술의 양면성 분류(교과서 149쪽 그림 Ⅲ-5, 지도서 243쪽). */
    is2321two(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const C = [
        ['생산성 향상', '인공지능', 'u', '자동화로 산업 현장의 생산성이 높아진다.'],
        ['사라지는 직업', '인공지능', 'l', '자동화 기술로 일부 직업이 사라질 수 있다.'],
        ['시공간 제약 없는 소통', '정보 통신', 'u', '언제 어디서나 정보를 주고받는다.'],
        ['사이버 언어폭력', '정보 통신', 'l', '익명성을 악용한 언어폭력의 위험이 높아진다.'],
        ['문화 예술 접근성', '매체', 'u', '영화, 음악 등을 쉽게 즐길 수 있다.'],
        ['세대 간 정보 격차', '매체', 'l', '새 문화가 빨리 생기고 사라져 세대 간 소통이 어려워진다.'],
        ['맞춤형 의료 서비스', '인공지능', 'u', '개인에게 맞는 진단과 치료를 받을 수 있다.'],
        ['개인 사생활 침해', '데이터 수집', 'l', '수집된 개인 정보가 유출되거나 악용될 수 있다.'],
        ['인공지능 교통 관제', '인공지능', 'u', '교통 흐름을 분석해 혼잡과 사고를 줄인다.'],
        ['허위 사실 유포', '정보 통신', 'l', '거짓 정보가 빠르게 퍼질 수 있다.'],
        ['지속가능 에너지 관리', '사물 인터넷', 'u', '에너지를 효율적으로 관리해 자원을 아낀다.'],
        ['해킹 등 보안 위협', '정보 통신', 'l', '연결된 기기와 정보가 공격받을 수 있다.']];
      const NM = {u: '유용성', l: '한계'}, CL = {u: BL, l: PK}, BG = {u: '#E3EEFB', l: '#FBE6EE'};
      const done = new Set(); let sel = -1, wrong = 0;
      const g = API.mk('g', {}, svg);
      const say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        C.forEach((c, i) => {
          const x = 10 + (i % 3) * 182, y = 10 + Math.floor(i / 3) * 96, ok = done.has(i);
          const gg = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y, width: 172, height: 86, rx: 10, fill: ok ? BG[c[2]] : i === sel ? '#FFF4C2' : '#FFFFFF', stroke: ok ? CL[c[2]] : i === sel ? '#C99A06' : '#9AA6B2', 'stroke-width': ok || i === sel ? 3 : 2}, gg);
          T(gg, x + 86, y + 34, c[0], {size: 18, anchor: 'middle', weight: 700});
          T(gg, x + 86, y + 58, c[1], {size: 16, anchor: 'middle', fill: API.COL.muted});
          if (ok) T(gg, x + 164, y + 79, NM[c[2]], {size: 16, anchor: 'end', weight: 700, fill: CL[c[2]]});
          gg.addEventListener('click', () => { if (done.has(i)) return; sel = i; say(`「${c[0]}」은(는) 유용성일까, 한계일까?`); draw(); });
        });
        const cnt = k => [...done].filter(i => C[i][2] === k).length;
        T(g, 10, 412, `유용성 ${cnt('u')}/6`, {size: 19, weight: 700, fill: BL});
        T(g, 140, 412, `한계 ${cnt('l')}/6`, {size: 19, weight: 700, fill: PK});
        T(g, 260, 412, `틀린 횟수 ${wrong}`, {size: 19, weight: 700, fill: API.COL.muted});
      }
      function judge(k){
        if (sel < 0) { say('먼저 오른쪽 그림에서 카드를 하나 고르자.'); return; }
        const c = C[sel];
        if (c[2] === k) { done.add(sel); say(`정답! ${c[3]}${done.size === C.length ? ' — 모두 분류했다. 같은 기술에서 유용성과 한계가 함께 나타난다(양면성).' : ''}`); sel = -1; }
        else { wrong++; say(c[2] === 'u' ? '아니다. 우리 삶을 편리하고 풍요롭게 하는 쪽이다.' : '아니다. 기술의 발전으로 생길 수 있는 문제점이다.'); }
        draw();
      }
      ['u', 'l'].forEach(k => O(k).addEventListener('click', () => judge(k)));
      O('reset').addEventListener('click', () => { done.clear(); sel = -1; wrong = 0; say('카드를 고른 뒤 분류 단추를 누르자.'); draw(); });
      say('카드를 고른 뒤 분류 단추를 누르자.');
      draw();
    }
  };
})();

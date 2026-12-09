/* 2-1-3 지구 환경의 변화 (2) — 실험실 (덱 접두어 is2213) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const MC = '#1F6FD1', AC = '#E08A2C';

  window.DECK_LABS = {
    /* 기후 변화 완화와 적응(교과서 88쪽 그림 Ⅱ-15, 지도서 169쪽). 카드를 골라 완화/적응으로 분류한다. */
    is2213mit(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const C = [
        ['태양광·풍력 발전', '확대', 'm', '화석 연료를 대체해 온실 기체 배출을 줄인다.'],
        ['이산화 탄소 포집해', '땅·바다 밑에 묻기', 'm', '대기로 나가는 이산화 탄소를 차단한다.'],
        ['도시 농업', '활성화', 'a', '작물 재배지가 바뀌는 데 대비한 식량 대책이다.'],
        ['대규모', '삼림 조성', 'm', '광합성으로 대기 중 이산화 탄소를 흡수한다.'],
        ['그늘막', '설치', 'a', '폭염으로부터 사람을 보호한다.'],
        ['기후 변화에 강한', '농작물 개발', 'a', '바뀐 기후에서도 식량을 안정적으로 생산한다.'],
        ['이산화 탄소를 유용한', '물질로 전환', 'm', '배출된 이산화 탄소를 자원으로 바꿔 줄인다.'],
        ['도심 속', '습지 공원 확대', 'a', '열섬과 폭염, 홍수 피해를 줄인다.'],
        ['화석 연료', '사용 줄이기', 'm', '온실 기체 배출의 가장 큰 원인을 줄인다.'],
        ['해안에', '제방 건설', 'a', '해수면 상승으로 인한 범람 피해에 대비한다.'],
        ['폭염·전염병 등', '질병 대비', 'a', '기온 상승으로 늘어나는 질병에 대비한다.'],
        ['대중교통', '이용하기', 'm', '자동차의 화석 연료 사용과 배출을 줄인다.']];
      const done = new Set(); let sel = -1, wrong = 0;
      const g = API.mk('g', {}, svg);
      function say(t){ O('msg').textContent = t; }
      function draw(){
        g.innerHTML = '';
        C.forEach((c, i) => {
          const x = 10 + (i % 3) * 182, y = 10 + Math.floor(i / 3) * 96, ok = done.has(i);
          const fill = ok ? (c[2] === 'm' ? '#DCEAFB' : '#FDEBD6') : i === sel ? '#FFF4C2' : '#FFFFFF';
          const st = ok ? (c[2] === 'm' ? MC : AC) : i === sel ? '#C99A06' : '#9AA6B2';
          const gg = API.mk('g', {style: 'cursor:pointer'}, g);
          API.mk('rect', {x, y, width: 172, height: 86, rx: 10, fill, stroke: st, 'stroke-width': i === sel || ok ? 3 : 2}, gg);
          T(gg, x + 86, y + 36, c[0], {size: 17, anchor: 'middle', weight: 700});
          T(gg, x + 86, y + 60, c[1], {size: 17, anchor: 'middle', weight: 700});
          if (ok) T(gg, x + 164, y + 80, c[2] === 'm' ? '완화' : '적응', {size: 16, anchor: 'end', weight: 700, fill: c[2] === 'm' ? MC : AC});
          gg.addEventListener('click', () => { if (done.has(i)) return; sel = i; say(`「${c[0]} ${c[1]}」은(는) 완화일까, 적응일까?`); draw(); });
        });
        const nm = [...done].filter(i => C[i][2] === 'm').length, na = done.size - nm;
        T(g, 10, 412, `완화 ${nm}/6`, {size: 19, weight: 700, fill: MC});
        T(g, 130, 412, `적응 ${na}/6`, {size: 19, weight: 700, fill: AC});
        T(g, 250, 412, `틀린 횟수 ${wrong}`, {size: 19, weight: 700, fill: API.COL.muted});
      }
      function judge(k){
        if (sel < 0) { say('먼저 오른쪽 그림에서 카드를 하나 고르자.'); return; }
        const c = C[sel];
        if (c[2] === k) { done.add(sel); say(`정답! ${k === 'm' ? '완화' : '적응'}: ${c[3]}${done.size === C.length ? ' — 모두 분류했다. 완화와 적응은 함께 필요하다.' : ''}`); sel = -1; }
        else { wrong++; say(k === 'm' ? '아니다. 이것은 원인(온실 기체)을 줄이는 것이 아니라, 이미 일어나는 변화에 맞춰 피해를 줄이는 노력이다.' : '아니다. 이것은 피해에 대비하는 것이 아니라, 온실 기체를 줄여 기후 변화 자체를 늦추는 노력이다.'); }
        draw();
      }
      O('m').addEventListener('click', () => judge('m'));
      O('a').addEventListener('click', () => judge('a'));
      O('reset').addEventListener('click', () => { done.clear(); sel = -1; wrong = 0; say('카드를 고른 뒤 완화 또는 적응을 누르자.'); draw(); });
      say('카드를 고른 뒤 완화 또는 적응을 누르자.');
      draw();
    },

    /* 탐구 통2-탐07(교과서 90쪽). 상황 A(감축 노력 없음), B(감축 성공)의 이산화 탄소 배출량과 지표 기온 변화량.
       교과서 그래프를 눈으로 읽은 근삿값이다(지도서: A ≈ 매우 높은 배출 시나리오, B ≈ SSP1-2.6). */
    is2213scn(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), I = k => $(`[data-i="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const D = {
        eA: [[2015, 40], [2020, 42], [2030, 50], [2040, 62], [2050, 78], [2060, 95], [2070, 112], [2080, 125], [2090, 128], [2100, 126]],
        eB: [[2015, 40], [2020, 40], [2030, 37], [2040, 30], [2050, 22], [2060, 14], [2070, 7], [2080, 2], [2090, -6], [2100, -7]],
        tA: [[2015, 1.1], [2020, 1.25], [2030, 1.6], [2040, 2.0], [2050, 2.4], [2060, 2.85], [2070, 3.25], [2080, 3.7], [2090, 4.15], [2100, 4.6]],
        tB: [[2015, 1.1], [2020, 1.25], [2030, 1.45], [2040, 1.55], [2050, 1.58], [2060, 1.56], [2070, 1.5], [2080, 1.45], [2090, 1.4], [2100, 1.35]]};
      const at = (k, y) => { const a = D[k]; for (let i = 1; i < a.length; i++) if (y <= a[i][0]) { const [x0, y0] = a[i - 1], [x1, y1] = a[i]; return y0 + (y1 - y0) * (y - x0) / (x1 - x0); } return a[a.length - 1][1]; };
      const X = y => 80 + (y - 2015) * 5.4;
      const P = [{k: 'e', y0: 20, h: 160, lo: -20, hi: 140, ticks: [0, 40, 80, 120], name: '(가) 이산화 탄소 배출량 (10억 톤/년)'},
                 {k: 't', y0: 232, h: 160, lo: 0.8, hi: 5, ticks: [1, 2, 3, 4], name: '(나) 지표 기온 변화량 (℃)'}];
      const g = API.mk('g', {}, svg);
      function say(yr){
        const eA = at('eA', yr), eB = at('eB', yr), tA = at('tA', yr), tB = at('tB', yr);
        O('msg').textContent = yr <= 2020 ? '2020년 무렵: 두 상황의 출발점은 같다. 슬라이더를 옮겨 보자.'
          : yr < 2100 ? `${yr}년: 배출량 A 약 ${Math.round(eA)}, B 약 ${Math.round(eB)} · 기온 변화량 A 약 ${tA.toFixed(1)} ℃, B 약 ${tB.toFixed(1)} ℃`
          : `2100년: A는 배출량이 약 3배로 늘고 기온 변화량이 약 ${tA.toFixed(1)} ℃에 이른다. B는 배출량이 0보다 작아지고 기온 변화량이 약 ${tB.toFixed(1)} ℃로 다시 낮아진다.`;
      }
      function draw(){
        const yr = +I('y').value; O('y').textContent = `${yr}년`;
        say(yr);
        g.innerHTML = '';
        P.forEach(p => {
          const Y = v => p.y0 + p.h - (v - p.lo) / (p.hi - p.lo) * p.h;
          API.mk('line', {x1: 80, y1: p.y0, x2: 80, y2: p.y0 + p.h, stroke: '#5B6B7F', 'stroke-width': 2}, g);
          API.mk('line', {x1: 80, y1: p.y0 + p.h, x2: 540, y2: p.y0 + p.h, stroke: '#5B6B7F', 'stroke-width': 2}, g);
          p.ticks.forEach(v => { T(g, 72, Y(v) + 6, v, {size: 16, anchor: 'end'}); API.mk('line', {x1: 80, y1: Y(v), x2: 540, y2: Y(v), stroke: '#E3E8EE', 'stroke-width': 1}, g); });
          T(g, 90, p.y0 + 4, p.name, {size: 16, weight: 700, fill: API.COL.muted});
          [['A', '#D7263D'], ['B', '#2E9E6A']].forEach(([s, col]) => {
            const pts = []; for (let y = 2015; y <= yr; y += 1) pts.push(`${X(y)},${Y(at(p.k + s, y)).toFixed(1)}`);
            if (pts.length > 1) API.mk('polyline', {points: pts.join(' '), fill: 'none', stroke: col, 'stroke-width': 3.5}, g);
            const v = at(p.k + s, yr);
            API.mk('circle', {cx: X(yr), cy: Y(v), r: 6, fill: col}, g);
            T(g, X(yr) + 10, Y(v) + (s === 'A' ? -6 : 18), s, {size: 18, weight: 700, fill: col});
          });
        });
        [2020, 2040, 2060, 2080, 2100].forEach(y => T(g, X(y), 414, y, {size: 16, anchor: 'middle'}));
        T(g, 310, 436, '연도(년)', {size: 16, anchor: 'middle'});
        API.mk('line', {x1: X(yr), y1: 20, x2: X(yr), y2: 392, stroke: '#8C99A6', 'stroke-width': 1.5, 'stroke-dasharray': '5 4'}, g);
      }
      I('y').addEventListener('input', draw);
      draw();
    }
  };
})();

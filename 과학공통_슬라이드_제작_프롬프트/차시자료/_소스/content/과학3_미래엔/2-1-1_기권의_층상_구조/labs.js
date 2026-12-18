/* 2-1-1 기권의 층상 구조 — 실험실 (덱 접두어 ms3211) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const H = [0, 4, 8, 12, 20, 30, 40, 50, 60, 70, 80, 110];
  const TT = [15.0, -11.0, -36.9, -56.5, -56.5, -46.6, -22.8, -2.5, -26.1, -53.6, -74.5, -33.5];
  const LAY = [
    {n: '대류권', a: 0, b: 11, col: '#E3F0FB', tr: '높이 올라갈수록 기온이 낮아진다.', f: '대류가 활발하고 수증기가 있어 구름, 비, 눈 같은 기상 현상이 나타난다.'},
    {n: '성층권', a: 11, b: 50, col: '#EAF5E6', tr: '높이 올라갈수록 기온이 높아진다.', f: '대류가 일어나지 않는다. 오존층(약 20–30 km)이 자외선을 흡수한다.'},
    {n: '중간권', a: 50, b: 80, col: '#FFF3DE', tr: '높이 올라갈수록 기온이 낮아진다.', f: '대류는 일어나지만 수증기가 거의 없어 기상 현상이 없다. 유성이 관측된다.'},
    {n: '열권', a: 80, b: 110, col: '#F3E8FA', tr: '높이 올라갈수록 기온이 높아진다.', f: '공기가 매우 희박해 낮과 밤의 기온 차가 크다. 고위도에서 오로라가 나타난다.'}
  ];
  const tAt = h => { for (let i = 1; i < H.length; i++) if (h <= H[i]) { const r = (h - H[i - 1]) / (H[i] - H[i - 1]); return TT[i - 1] + r * (TT[i] - TT[i - 1]); } return TT[TT.length - 1]; };
  function frame(g, API, T, gx, gy, gw, gh, bands){
    const Y = k => gy + gh - gh * k / 110, X = t => gx + gw * (t + 90) / 120;
    API.mk('rect', {x: gx, y: gy, width: gw, height: gh, fill: '#FFFFFF'}, g);
    if (bands) LAY.forEach(l => { API.mk('rect', {x: gx, y: Y(l.b), width: gw, height: Y(l.a) - Y(l.b), fill: l.col}, g); T(g, gx + gw - 8, (Y(l.a) + Y(l.b)) / 2 + 7, l.n, {size: 19, anchor: 'end', weight: 700}); });
    [0, 20, 40, 60, 80, 100].forEach(k => { API.mk('line', {x1: gx, y1: Y(k), x2: gx + gw, y2: Y(k), stroke: '#E1E6EC'}, g); T(g, gx - 8, Y(k) + 6, String(k), {size: 16, anchor: 'end'}); });
    [-80, -60, -40, -20, 0, 20].forEach(t => { API.mk('line', {x1: X(t), y1: gy, x2: X(t), y2: gy + gh, stroke: '#E1E6EC'}, g); T(g, X(t), gy + gh + 22, String(t), {size: 16, anchor: 'middle'}); });
    API.mk('line', {x1: gx, y1: gy + gh, x2: gx + gw, y2: gy + gh, stroke: '#2E2E2E', 'stroke-width': 2}, g);
    API.mk('line', {x1: gx, y1: gy, x2: gx, y2: gy + gh, stroke: '#2E2E2E', 'stroke-width': 2}, g);
    T(g, gx + gw / 2, gy + gh + 46, '기온(℃)', {size: 17, anchor: 'middle'}); T(g, gx - 6, gy - 10, '높이(km)', {size: 17, anchor: 'middle'});
    return {X, Y};
  }

  window.DECK_LABS = {
    /* 기온 분포 그래프 그리기 */
    ms3211plot(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let n = 0, bands = false;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const {X, Y} = frame(g, API, T, 80, 34, 450, 334, bands);
        if (n > 1) API.mk('polyline', {points: H.slice(0, n).map((k, i) => `${X(TT[i])},${Y(k)}`).join(' '), fill: 'none', stroke: '#C62828', 'stroke-width': 3}, g);
        for (let i = 0; i < n; i++) API.mk('circle', {cx: X(TT[i]), cy: Y(H[i]), r: 6, fill: '#C62828', stroke: '#FFFFFF', 'stroke-width': 2}, g);
      }
      O('pt').addEventListener('click', () => {
        if (n >= H.length) return say('표의 점을 모두 찍었다. 권역 나누기를 눌러 보자.');
        n++; draw(); say(`높이 ${H[n - 1]} km에서 기온 ${TT[n - 1].toFixed(1)} ℃ (${n}/${H.length})`);
      });
      O('all').addEventListener('click', () => { n = H.length; draw(); say('점을 모두 찍었다. 기온이 낮아지는 구간과 높아지는 구간이 번갈아 나타난다.'); });
      O('band').addEventListener('click', () => {
        if (n < H.length) return say('먼저 점을 모두 찍어 보자.');
        bands = !bands; O('band').classList.toggle('on', bands); draw();
        say(bands ? '기온이 낮아짐(0–11 km) → 높아짐(11–50 km) → 낮아짐(50–80 km) → 높아짐(80 km–): 4개 권역으로 나눌 수 있다.' : '권역 색을 감췄다.');
      });
      O('reset').addEventListener('click', () => { n = 0; bands = false; O('band').classList.remove('on'); draw(); say('점 찍기를 눌러 표의 값을 하나씩 그래프에 나타내 보자.'); });
      draw(); say('점 찍기를 눌러 표의 값을 하나씩 그래프에 나타내 보자.');
    },

    /* 높이별 권역 탐사 */
    ms3211alt(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let h = 0;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const {X, Y} = frame(g, API, T, 80, 34, 300, 334, true);
        API.mk('polyline', {points: H.map((k, i) => `${X(TT[i])},${Y(k)}`).join(' '), fill: 'none', stroke: '#C62828', 'stroke-width': 3}, g);
        const t = tAt(h);
        API.mk('line', {x1: 80, y1: Y(h), x2: 380, y2: Y(h), stroke: '#1F4E79', 'stroke-width': 2, 'stroke-dasharray': '6 4'}, g);
        API.mk('circle', {cx: X(t), cy: Y(h), r: 9, fill: '#1F4E79', stroke: '#FFFFFF', 'stroke-width': 3}, g);
        const l = LAY.find(q => h >= q.a && h < q.b) || LAY[3];
        API.mk('rect', {x: 400, y: 34, width: 146, height: 150, rx: 10, fill: '#20303F'}, g);
        T(g, 473, 66, `높이 ${h} km`, {size: 19, anchor: 'middle', fill: '#FFFFFF', weight: 700});
        T(g, 473, 110, `${t.toFixed(1)} ℃`, {size: 26, anchor: 'middle', fill: '#7CF29A', weight: 700});
        T(g, 473, 158, l.n, {size: 24, anchor: 'middle', fill: '#FFD86B', weight: 700});
        return l;
      }
      const go = d => () => { h = Math.max(0, Math.min(110, h + d)); const l = draw(); say(`${l.n}: ${l.tr} ${l.f}`); };
      O('up').addEventListener('click', go(5)); O('up2').addEventListener('click', go(20)); O('dn').addEventListener('click', go(-5));
      O('reset').addEventListener('click', () => { h = 0; draw(); say('지표(0 km)에서 출발한다. 위로 올라가며 기온 변화와 권역의 특징을 확인하자.'); });
      draw(); say('지표(0 km)에서 출발한다. 위로 올라가며 기온 변화와 권역의 특징을 확인하자.');
    }
  };
})();

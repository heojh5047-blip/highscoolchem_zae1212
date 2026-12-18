/* 2-2-2 구름의 생성 — 실험실 (덱 접두어 ms3222) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const AN = [[-10, 1.8], [0, 3.8], [10, 7.0], [20, 14.0], [30, 26.5], [35, 36.0]];
  const sat = t => { for (let i = 0; i < AN.length - 1; i++) { const [a, va] = AN[i], [b, vb] = AN[i + 1]; if (t >= a && t <= b) return va * Math.pow(vb / va, (t - a) / (b - a)); } return t < -10 ? 1.8 : 36; };

  window.DECK_LABS = {
    /* 페트병 구름 만들기 */
    ms3222bottle(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let n = 0, smoke = false, open = false, hist = [[0, 20, 1013]], tm = 0, fog = 0, timer = null;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        // 페트병
        API.mk('path', {d: 'M40 400 L40 160 Q40 130 70 118 L70 80 L120 80 L120 118 Q150 130 150 160 L150 400 Z', fill: '#EAF4FB', stroke: '#5B6B7F', 'stroke-width': 3}, g);
        if (fog > 0) API.mk('path', {d: 'M42 398 L42 162 Q42 132 72 120 L118 120 Q148 132 148 162 L148 398 Z', fill: '#C9D3DD', opacity: fog}, g);
        if (smoke && !open && fog === 0) for (let i = 0; i < 10; i++) API.mk('circle', {cx: 60 + (i * 37) % 80, cy: 180 + (i * 53) % 190, r: 3, fill: '#8A97A6'}, g);
        API.mk('rect', {x: 42, y: 380, width: 106, height: 18, fill: '#7FC4E8'}, g);
        if (!open) API.mk('rect', {x: 74, y: 52, width: 42, height: 32, rx: 6, fill: '#5B6B7F'}, g);
        T(g, 95, 428, open ? '마개 열림' : `누른 횟수 ${n}`, {size: 16, anchor: 'middle'});
        // 그래프 두 개
        const G = (y0, lab, lo, hi, idx, col) => {
          const gx = 230, gw = 300, gh = 130, X = s => gx + gw * s / 40, Y = v => y0 + gh - gh * (v - lo) / (hi - lo);
          API.mk('rect', {x: gx, y: y0, width: gw, height: gh, fill: '#FFFFFF'}, g);
          API.mk('line', {x1: gx, y1: y0 + gh, x2: gx + gw, y2: y0 + gh, stroke: '#2E2E2E', 'stroke-width': 2}, g);
          API.mk('line', {x1: gx, y1: y0, x2: gx, y2: y0 + gh, stroke: '#2E2E2E', 'stroke-width': 2}, g);
          T(g, gx + 4, y0 - 8, lab, {size: 16});
          [lo, hi].forEach(v => T(g, gx - 6, Y(v) + 6, String(v), {size: 16, anchor: 'end'}));
          API.mk('polyline', {points: hist.map(h => `${X(h[0])},${Y(h[idx])}`).join(' '), fill: 'none', stroke: col, 'stroke-width': 3}, g);
          const last = hist[hist.length - 1];
          T(g, gx + gw - 4, y0 + 20, (idx === 1 ? last[1].toFixed(1) + ' ℃' : last[2].toFixed(0) + ' hPa'), {size: 18, anchor: 'end', weight: 700, fill: col});
        };
        G(40, '온도(℃)', 16, 26, 1, '#C62828');
        G(240, '압력(hPa)', 1000, 1250, 2, '#2F6FD0');
        T(g, 380, 420, '시간(초)', {size: 16, anchor: 'middle'});
      }
      const push = (t, p) => { tm = Math.min(40, tm + 1); hist.push([tm, t, p]); };
      O('pump').addEventListener('click', () => {
        if (open) return say('마개가 열려 있다. 처음으로를 눌러 다시 시작하자.');
        if (n >= 20) return say('20번 눌렀다. 이제 마개를 열어 보자.');
        n++; const l = hist[hist.length - 1]; push(l[1] + 0.15, l[2] + 10); draw();
        say(`공기를 압축하는 중: 압력과 온도가 높아진다. (${n}/20)`);
      });
      O('open').addEventListener('click', () => {
        if (open) return; if (n < 5) return say('먼저 공기 주입 마개를 여러 번 눌러 공기를 압축하자.');
        open = true; const l = hist[hist.length - 1]; push(l[1] - (l[1] - 20) - 1.8, 1013); push(18.3, 1013);
        let f = 0; const fm = smoke ? 0.85 : 0.4; clearInterval(timer);
        timer = setInterval(() => { f += 0.08; fog = Math.min(fm, f); draw(); if (f >= fm) clearInterval(timer); }, 40);
        say(smoke ? '마개를 열자 압력과 온도가 뚝 떨어지고, 병 안이 아주 뿌옇게 흐려졌다. 향 연기가 응결을 도와준다(응결핵).' : '마개를 열자 압력과 온도가 낮아지고 병 안이 뿌옇게 흐려졌다. 공기가 팽창해 온도가 낮아지면서 수증기가 응결했다.');
      });
      O('smoke').addEventListener('click', () => { if (n > 0 || open) return say('향 연기는 처음 상태에서 넣자. 처음으로를 누른 뒤 넣어 보자.'); smoke = !smoke; O('smoke').classList.toggle('on', smoke); draw(); say(smoke ? '향 연기를 조금 넣었다. 공기 주입 마개를 눌러 보자.' : '향 연기를 뺐다.'); });
      O('reset').addEventListener('click', () => { clearInterval(timer); n = 0; open = false; fog = 0; tm = 0; hist = [[0, 20, 1013]]; draw(); say('공기 주입 마개를 눌러 공기를 압축한 뒤 마개를 열어 보자. 측정값은 예시이다.'); });
      draw(); say('공기 주입 마개를 눌러 공기를 압축한 뒤 마개를 열어 보자. 측정값은 예시이다.');
    },

    /* 공기 덩어리 상승 */
    ms3222rise(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const V = 14.0, T0 = 25; let h = 0;
      const say = m => { O('msg').textContent = m; };
      const temp = z => z <= 500 ? T0 - z / 100 : 20 - (z - 500) / 200;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#DDEEFB'}, g);
        API.mk('rect', {x: 0, y: 400, width: 560, height: 40, fill: '#7CC36E'}, g);
        const Y = z => 400 - z * 0.12, t = temp(h), rh = Math.min(100, V / sat(t) * 100);
        [0, 1000, 2000, 3000].forEach(z => { API.mk('line', {x1: 96, y1: Y(z), x2: 330, y2: Y(z), stroke: '#B5C4D3', 'stroke-dasharray': '4 4'}, g); T(g, 90, Y(z) + 6, z + ' m', {size: 16, anchor: 'end'}); });
        if (h >= 500) {
          API.mk('rect', {x: 120, y: Y(Math.min(h, 3000)), width: 120, height: Y(500) - Y(Math.min(h, 3000)), rx: 30, fill: '#FFFFFF', opacity: 0.9}, g);
          T(g, 250, Y(500) + 22, '응결 시작(구름 밑면)', {size: 16});
        }
        const r = 22 + h / 150;
        API.mk('circle', {cx: 180, cy: Y(h) - (h >= 500 ? 0 : r), r, fill: h >= 500 ? '#F2F4F7' : '#FFF3DE', stroke: '#E2622B', 'stroke-width': 2, 'stroke-dasharray': '5 4'}, g);
        API.mk('rect', {x: 360, y: 30, width: 180, height: 200, rx: 10, fill: '#20303F'}, g);
        [['높이', h + ' m'], ['기온', t.toFixed(1) + ' ℃'], ['이슬점', '20 ℃'], ['상대 습도', rh.toFixed(0) + ' %']].forEach(([a, b], i) => { T(g, 372, 68 + i * 44, a, {size: 16, fill: '#BFD8F0'}); T(g, 528, 68 + i * 44, b, {size: 19, anchor: 'end', fill: '#7CF29A', weight: 700}); });
        API.mk('rect', {x: 360, y: 250, width: 180, height: 26, rx: 6, fill: '#FFFFFF', stroke: '#8A97A6'}, g);
        API.mk('rect', {x: 360, y: 250, width: 180 * rh / 100, height: 26, rx: 6, fill: rh >= 100 ? '#2F6FD0' : '#7FB3E6'}, g);
        T(g, 450, 298, '상대 습도', {size: 16, anchor: 'middle'});
        return {t, rh};
      }
      const go = d => () => { h = Math.max(0, Math.min(3000, h + d)); const r = draw();
        say(h === 0 ? '지표의 공기 덩어리(기온 25 ℃, 이슬점 20 ℃)이다.' : h < 500 ? `상승하며 단열 팽창 → 기온 ${r.t.toFixed(1)} ℃로 하강, 상대 습도 ${r.rh.toFixed(0)} %로 증가` : `기온이 이슬점에 도달해 수증기가 응결 → 구름이 생성된다. (상대 습도 100 %)`); };
      O('up').addEventListener('click', go(250)); O('dn').addEventListener('click', go(-250)); O('reset').addEventListener('click', () => { h = 0; go(0)(); });
      go(0)();
    }
  };
})();

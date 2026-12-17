/* 5-1-2 광합성에 영향을 미치는 환경 요인 — 실험실 (덱 접두어 ms2512) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 전등 개수(빛의 세기)에 따른 5분 동안의 농도 변화 */
    ms2512lamp(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const DCO = [25, -60, -105, -135, -140], DOX = [-0.02, 0.05, 0.09, 0.12, 0.12];
      const POS = [[60, 110], [500, 110], [60, 210], [500, 210]];
      let n = 1, rec = {};
      const say = m => { O('msg').textContent = m; };
      const sgn = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 34, `켜진 전등: ${n}개 (거리 20 cm)`, {size: 20, anchor: 'middle', weight: 700});
        API.mk('rect', {x: 200, y: 70, width: 160, height: 170, rx: 10, fill: '#FFFFFF', stroke: '#7FA7C9', 'stroke-width': 3}, g);
        API.mk('line', {x1: 280, y1: 235, x2: 280, y2: 170, stroke: '#2F6B2A', 'stroke-width': 5}, g);
        [[255, 175], [305, 160], [265, 145]].forEach(([x, y]) => API.mk('ellipse', {cx: x, cy: y, rx: 24, ry: 11, fill: '#5CAA4E', stroke: '#2F6B2A', 'stroke-width': 2}, g));
        POS.forEach(([x, y], k) => {
          const on = k < n;
          if (on) API.mk('line', {x1: x + (x < 280 ? 22 : -22), y1: y, x2: x < 280 ? 196 : 364, y2: y, stroke: '#F6C343', 'stroke-width': 4, 'stroke-dasharray': '6 5'}, g);
          API.mk('circle', {cx: x, cy: y, r: 20, fill: on ? '#F6C343' : '#D5DBE2', stroke: on ? '#B7791F' : '#9AA6B2', 'stroke-width': 2}, g);
        });
        /* 기록 막대: 5분 동안 이산화 탄소 감소량 */
        T(g, 30, 274, '5분 동안 이산화 탄소 농도 변화(ppm)', {size: 17, weight: 700});
        API.mk('line', {x1: 40, y1: 320, x2: 530, y2: 320, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        for (let k = 0; k <= 4; k++) {
          const x = 70 + k * 100;
          if (rec[k] !== undefined) {
            const v = rec[k].co, h = Math.abs(v) * 0.5;
            API.mk('rect', {x: x - 25, y: v < 0 ? 320 : 320 - h, width: 50, height: h, fill: v < 0 ? '#2E9E6A' : '#E35D5B'}, g);
            T(g, x, v < 0 ? 312 : 320 - h - 6, sgn(v), {size: 16, anchor: 'middle', weight: 700});
          }
          T(g, x, 425, `${k}개`, {size: 16, anchor: 'middle', fill: k === n ? API.COL.ink : '#5B6B7F', weight: k === n ? 700 : 400});
        }
      }
      const setN = d => () => { n = Math.max(0, Math.min(4, n + d)); draw(); say(`전등 ${n}개를 켰다. 5분 측정을 눌러 보자.`); };
      O('minus').addEventListener('click', setN(-1));
      O('plus').addEventListener('click', setN(1));
      O('run').addEventListener('click', () => {
        rec[n] = {co: DCO[n], ox: DOX[n]}; draw();
        const done = Object.keys(rec).map(Number).sort();
        let m = `전등 ${n}개: 이산화 탄소 ${sgn(DCO[n])} ppm, 산소 ${DOX[n] > 0 ? '+' : '−'}${Math.abs(DOX[n]).toFixed(2)} %. `;
        if (n === 0) m += '빛이 없으면 광합성이 일어나지 않아 이산화 탄소가 줄지 않는다.';
        else if (n === 4 && rec[3]) m += '전등 3개와 거의 같다. 일정 세기 이상에서는 광합성량이 더 늘지 않는다.';
        else if (done.filter(k => k > 0).length >= 2) m += '전등이 많을수록(빛이 셀수록) 이산화 탄소가 더 빠르게 줄었다.';
        else m += '전등 개수를 바꾸어 다시 측정해 비교해 보자.';
        say(m);
      });
      O('reset').addEventListener('click', () => { n = 1; rec = {}; draw(); say('전등 개수를 정하고 5분 측정을 눌러 보자.'); });
      draw(); say('전등 개수를 정하고 5분 측정을 눌러 보자.');
    },

    /* 빛·이산화 탄소·온도를 조절하는 온실 모형 */
    ms2512farm(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const FL = [0, 0.45, 0.7, 0.86, 0.96, 1], FC = [0.2, 0.5, 0.75, 0.9, 0.97, 1];
      const TEMP = [10, 15, 20, 25, 30, 35, 40], FT = [0.25, 0.45, 0.7, 0.9, 1, 0.55, 0.1];
      const LV = ['없음', '약함', '조금 약함', '보통', '강함', '매우 강함'], CV = ['매우 낮음', '낮음', '조금 낮음', '보통', '높음', '매우 높음'];
      let s = {L: 3, C: 2, T: 2}, prev = 0;
      const say = m => { O('msg').textContent = m; };
      const rate = () => Math.round(100 * FL[s.L] * FC[s.C] * FT[s.T]);
      function gauge(y, nm, val, max, txt, col){
        T(g, 30, y, nm, {size: 18, weight: 700});
        for (let k = 0; k <= max; k++) API.mk('rect', {x: 190 + k * (300 / (max + 1)), y: y - 18, width: 300 / (max + 1) - 4, height: 22, rx: 4, fill: k <= val ? col : '#E1E6EC'}, g);
        T(g, 530, y + 26, txt, {size: 16, anchor: 'end', fill: '#5B6B7F'});
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        gauge(50, '빛의 세기', s.L, 5, LV[s.L], '#F6C343');
        gauge(120, '이산화 탄소', s.C, 5, CV[s.C], '#8B9BB0');
        gauge(190, '온도', s.T, 6, `${TEMP[s.T]} ℃`, '#E35D5B');
        const r = rate();
        T(g, 30, 278, '광합성량', {size: 20, weight: 700});
        API.mk('rect', {x: 30, y: 296, width: 500, height: 44, rx: 10, fill: '#E1E6EC'}, g);
        API.mk('rect', {x: 30, y: 296, width: Math.max(4, r * 5), height: 44, rx: 10, fill: '#2E9E6A'}, g);
        T(g, 280, 400, `광합성량 ${r} (최대 100)`, {size: 22, anchor: 'middle', weight: 700, fill: '#2E7D32'});
      }
      const MSG = {
        L: (up) => s.L === 0 ? '빛이 없으면 광합성이 일어나지 않는다.' : up ? (s.L >= 4 ? '빛이 세졌지만 광합성량은 조금밖에 늘지 않는다. 일정 세기 이상에서는 거의 일정해진다.' : '빛이 세지자 광합성량이 늘었다.') : '빛이 약해지자 광합성량이 줄었다.',
        C: (up) => up ? (s.C >= 4 ? '이산화 탄소가 많아졌지만 광합성량은 거의 늘지 않는다. 일정 농도 이상에서는 일정해진다.' : '이산화 탄소 농도가 높아지자 광합성량이 늘었다.') : '이산화 탄소 농도가 낮아지자 광합성량이 줄었다.',
        T: (up) => up ? (TEMP[s.T] > 30 ? `${TEMP[s.T]} ℃: 너무 뜨거워 광합성량이 빠르게 줄었다!` : `${TEMP[s.T]} ℃: 온도가 높아지자 광합성량이 늘었다.`) : (TEMP[s.T] >= 30 ? `${TEMP[s.T]} ℃: 알맞은 온도로 돌아와 광합성량이 다시 늘었다.` : `${TEMP[s.T]} ℃: 온도가 낮아지자 광합성량이 줄었다.`)};
      const MAX = {L: 5, C: 5, T: 6};
      ['L', 'C', 'T'].forEach(k => ['-', '+'].forEach(d => O(k + d).addEventListener('click', () => {
        const nv = s[k] + (d === '+' ? 1 : -1);
        if (nv < 0 || nv > MAX[k]) return say('더 이상 바꿀 수 없다.');
        prev = rate(); s[k] = nv; draw();
        const r = rate();
        say(`${MSG[k](d === '+')} (${prev} → ${r})${r >= 90 ? ' 세 요인이 모두 알맞아 광합성이 아주 활발하다!' : ''}`);
      })));
      draw(); say('세 요인을 조절하여 광합성량을 최대한 높여 보자.');
    }
  };
})();

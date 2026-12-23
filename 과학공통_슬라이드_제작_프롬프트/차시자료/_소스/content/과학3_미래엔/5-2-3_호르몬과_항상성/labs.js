/* 5-2-3 호르몬과 항상성 — 실험실 (덱 접두어 ms3523) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {

    /* 체온 조절 */
    ms3523temp(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let env = null, bt = 37.0;
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: env === 'hot' ? '#FFF1E8' : env === 'cold' ? '#EAF3FD' : '#F6F8FB'}, g);
        // 체온계
        API.mk('rect', {x: 50, y: 60, width: 30, height: 270, rx: 15, fill: '#FFFFFF', stroke: '#5B6B7F', 'stroke-width': 2}, g);
        const h = Math.max(10, Math.min(260, (bt - 35) / 4 * 260));
        API.mk('rect', {x: 56, y: 325 - h, width: 18, height: h, rx: 9, fill: '#E53935'}, g);
        API.mk('circle', {cx: 65, cy: 345, r: 22, fill: '#E53935'}, g);
        const y37 = 325 - 2 / 4 * 260; API.mk('line', {x1: 86, y1: y37, x2: 110, y2: y37, stroke: '#2E9E6A', 'stroke-width': 3}, g);
        T(g, 114, y37 + 6, '정상 37 °C', {size: 15, fill: '#2E9E6A'});
        T(g, 65, 400, `${bt.toFixed(1)} °C`, {size: 22, anchor: 'middle', weight: 700});
        // 사이뇌·피부
        API.mk('rect', {x: 220, y: 30, width: 150, height: 50, rx: 12, fill: '#F3D1DF', stroke: '#B0457A', 'stroke-width': 2}, g);
        T(g, 295, 62, '사이뇌', {size: 19, anchor: 'middle', weight: 700});
        const dev = bt - 37, hot = dev > 0.05, cold = dev < -0.05;
        T(g, 295, 103, hot ? '체온이 높다! 감지' : cold ? '체온이 낮다! 감지' : '정상 체온', {size: 16, anchor: 'middle', fill: hot ? '#C62828' : cold ? '#1E88E5' : '#2E9E6A', weight: 700});
        API.mk('rect', {x: 200, y: 130, width: 330, height: 60, fill: '#F8E1CF', stroke: '#C98E68', 'stroke-width': 2}, g);
        API.mk('rect', {x: 200, y: 190, width: 330, height: 140, fill: '#FBEEE4'}, g);
        T(g, 210, 152, '피부', {size: 15, fill: '#9C6B4A'});
        const vw = hot ? 22 : cold ? 6 : 12;
        API.mk('line', {x1: 210, y1: 225, x2: 520, y2: 225, stroke: '#E53935', 'stroke-width': vw, 'stroke-linecap': 'round', opacity: 0.8}, g);
        T(g, 365, 262, `피부 근처 혈관 ${hot ? '확장' : cold ? '수축' : '보통'}`, {size: 17, anchor: 'middle', weight: 700});
        if (hot) for (let i = 0; i < 5; i++) { const x = 230 + i * 65; API.mk('path', {d: `M${x} 113 Q${x - 7} 124 ${x} 129 Q${x + 7} 124 ${x} 113 Z`, fill: '#64B5F6'}, g); }
        if (hot) T(g, 365, 305, '땀 분비량 증가 → 열 방출량 증가', {size: 16, anchor: 'middle', fill: '#C62828'});
        if (cold) { for (let i = 0; i < 6; i++) API.mk('path', {d: `M${250 + i * 45} 360 l8 -10 l8 10 l8 -10`, fill: 'none', stroke: '#7E57C2', 'stroke-width': 3}, g); T(g, 365, 305, '열 방출량 감소', {size: 16, anchor: 'middle', fill: '#1E88E5'}); T(g, 365, 395, '근육 떨림 → 열 발생량 증가', {size: 16, anchor: 'middle', fill: '#7E57C2'}); }
        root.querySelectorAll('.ms3523-btns .btn').forEach(b => b.classList.toggle('on', b.dataset.o === env));
      }
      O('hot').addEventListener('click', () => { env = 'hot'; bt = 38.2; draw(); say('더운 곳에서 체온이 올라갔다. 사이뇌가 감지한다. 시간 흐르기를 눌러 보자.'); });
      O('cold').addEventListener('click', () => { env = 'cold'; bt = 35.8; draw(); say('추운 곳에서 체온이 내려갔다. 사이뇌가 감지한다. 시간 흐르기를 눌러 보자.'); });
      O('tick').addEventListener('click', () => {
        if (!env) { say('먼저 환경을 골라 보자.'); return; }
        bt += (37 - bt) * 0.5; if (Math.abs(bt - 37) < 0.1) bt = 37; draw();
        say(bt === 37 ? '체온이 정상으로 돌아왔다. 이렇게 체온을 일정하게 유지하는 것이 항상성이다.' : env === 'hot' ? '혈관 확장과 땀으로 열이 빠져나가 체온이 내려가는 중이다.' : '혈관 수축으로 열을 지키고, 근육 떨림으로 열을 만들어 체온이 올라가는 중이다.');
      });
      draw(); say('더운 곳이나 추운 곳을 골라 보자.');
    },

    /* 혈당량 그래프 */
    ms3523sugar(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const N = 60; let pts = [], ins = [], glu = [], lv = 100, lowIns = false;
      const say = s => { O('msg').textContent = s; };
      const X = i => 92 + i * 7.2, Y = v => 270 - (v - 40) * 1.4;
      function push(n, inp){
        for (let k = 0; k < n; k++) {
          lv += inp(k);
          const iS = lv > 105 ? Math.min(1, (lv - 105) / 50) * (lowIns ? 0.15 : 1) : 0;
          const gS = lv < 95 ? Math.min(1, (95 - lv) / 30) : 0;
          lv += -iS * 6 + gS * 4;
          pts.push(lv); ins.push(iS); glu.push(gS);
          if (pts.length > N) { pts.shift(); ins.shift(); glu.shift(); }
        }
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 70, y: Y(110), width: 456, height: Y(90) - Y(110), fill: '#E3F4EA'}, g);
        T(g, 520, Y(110) - 6, '정상 범위', {size: 15, anchor: 'end', fill: '#2E9E6A'});
        API.mk('line', {x1: 70, y1: 30, x2: 70, y2: 275, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        API.mk('line', {x1: 70, y1: 275, x2: 530, y2: 275, stroke: '#5B6B7F', 'stroke-width': 2}, g);
        T(g, 60, 40, '혈당량', {size: 16, anchor: 'end', fill: '#5B6B7F'}); T(g, 530, 298, '시간 →', {size: 16, anchor: 'end', fill: '#5B6B7F'});
        if (pts.length > 1) API.mk('polyline', {points: pts.map((v, i) => `${X(i)},${Y(Math.max(40, Math.min(210, v)))}`).join(' '), fill: 'none', stroke: '#C62828', 'stroke-width': 4}, g);
        T(g, 12, 330, '이자의 분비량', {size: 16, weight: 700});
        const bar = (y, arr, col, name) => { T(g, 12, y + 18, name, {size: 15, fill: col, weight: 700}); arr.forEach((a, i) => { if (a > 0.02) API.mk('rect', {x: X(i), y: y + 20 - a * 24, width: 6, height: a * 24, fill: col}, g); }); };
        bar(342, ins, '#1E88E5', '인슐린'); bar(382, glu, '#E07B39', '글루카곤');
        if (lowIns) T(g, 520, 330, '인슐린 부족', {size: 16, anchor: 'end', weight: 700, fill: '#C62828'});
        root.querySelectorAll('.ms3523-btns .btn').forEach(b => b.classList.toggle('on', b.dataset.o === 'low' && lowIns));
      }
      const report = () => { draw(); };
      O('eat').addEventListener('click', () => { push(30, k => k < 6 ? 12 : 0); report(); say(lowIns ? '인슐린이 부족해 혈당량이 높은 상태가 계속된다 → 당뇨병의 원인이 될 수 있다.' : '식사 후 혈당량이 올라가자 인슐린 분비가 늘어 간이 포도당을 글라이코젠으로 저장한다 → 혈당량 감소.'); });
      O('run').addEventListener('click', () => { push(30, k => k < 6 ? -9 : 0); report(); say('운동으로 혈당량이 내려가자 글루카곤 분비가 늘어 간이 글라이코젠을 포도당으로 분해한다 → 혈당량 증가.'); });
      O('low').addEventListener('click', () => { lowIns = !lowIns; draw(); say(lowIns ? '인슐린이 적게 분비되는 상태이다. 식사를 해 보자.' : '인슐린이 정상적으로 분비된다.'); });
      O('reset').addEventListener('click', () => { pts = []; ins = []; glu = []; lv = 100; lowIns = false; push(8, () => 0); draw(); say('식사하기나 운동하기를 눌러 보자.'); });
      push(8, () => 0); draw(); say('식사하기나 운동하기를 눌러 보자.');
    },

    /* 카드 순서 */
    ms3523card(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const C = ['인슐린 분비 증가', '글루카곤 분비 증가', '포도당 → 글라이코젠', '글라이코젠 → 포도당', '혈당량 감소', '혈당량 증가'];
      const S = [['잡곡밥을 먹었다.', '혈당량 증가', [0, 2, 4]], ['100 m 달리기를 했다.', '혈당량 감소', [1, 3, 5]], ['빵을 먹었다.', '혈당량 증가', [0, 2, 4]], ['식사 후 오랜 시간이 지났다.', '혈당량 감소', [1, 3, 5]]];
      let si = 0, laid = [];
      const say = s => { O('msg').textContent = s; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 30, y: 20, width: 500, height: 80, rx: 14, fill: '#FFF6D6', stroke: '#E0B400', 'stroke-width': 2}, g);
        T(g, 280, 52, `상황 카드 ${si + 1} / ${S.length}`, {size: 15, anchor: 'middle', fill: '#5B6B7F'});
        T(g, 280, 82, `${S[si][0]} → ${S[si][1]}`, {size: 20, anchor: 'middle', weight: 700});
        for (let k = 0; k < 3; k++) {
          const y = 130 + k * 95, c = laid[k];
          API.mk('rect', {x: 120, y, width: 320, height: 70, rx: 12, fill: c != null ? '#E3F0FF' : '#FFFFFF', stroke: c != null ? '#1E88E5' : '#C9D3DE', 'stroke-width': 2, 'stroke-dasharray': c != null ? 'none' : '8 6'}, g);
          T(g, 280, y + 43, c != null ? C[c] : `${k + 1}번 카드 놓는 곳`, {size: 19, anchor: 'middle', weight: c != null ? 700 : 400, fill: c != null ? '#2E2E2E' : '#9AA5B1'});
          if (k < 2) T(g, 280, y + 88, '↓', {size: 20, anchor: 'middle', fill: '#5B6B7F'});
        }
      }
      C.forEach((n, i) => O('c' + i).addEventListener('click', () => {
        if (laid.length >= 3) { say('완성했다! 다음 상황을 눌러 보자.'); return; }
        const need = S[si][2][laid.length];
        if (i !== need) { say(`'${n}' 카드는 지금 낼 수 없다. 다음 사람에게 기회가 넘어간다!`); return; }
        laid.push(i); draw();
        say(laid.length === 3 ? `완성! ${S[si][1] === '혈당량 증가' ? '혈당량이 높아지면 인슐린이 간에 작용해 혈당량을 낮춘다.' : '혈당량이 낮아지면 글루카곤이 간에 작용해 혈당량을 높인다.'}` : '좋다! 다음 카드는?');
      }));
      O('nx').addEventListener('click', () => { si = (si + 1) % S.length; laid = []; draw(); say('첫 번째 카드를 골라 보자.'); });
      draw(); say('첫 번째 카드를 골라 보자.');
    }
  };
})();

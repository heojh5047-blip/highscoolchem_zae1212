/* 6-1-3 순환계의 구조와 기능 — 실험실 (덱 접두어 ms2613) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };
  const RED = '#C8323F', BLUE = '#3E6FD0';
  /* 공통 모식도 좌표 */
  const CH = {우심방: [180, 150, 95, 70, '#C9D8F5'], 좌심방: [285, 150, 95, 70, '#F8C9CF'], 우심실: [180, 226, 95, 90, '#C9D8F5'], 좌심실: [285, 226, 95, 90, '#F8C9CF']};
  const VS = {대정맥: ['M160 392 H80 V120 H227 V150', BLUE, [62, 262, 'end']], 폐동맥: ['M180 280 H125 V48 H160', BLUE, [132, 104, 'start']],
    폐정맥: ['M400 48 H435 V185 H380', RED, [443, 124, 'start']], 대동맥: ['M380 280 H480 V392 H400', RED, [488, 300, 'start']]};
  const CAP = {'허파의 모세혈관': [160, 20, '#FDECEE', '#B85450'], '온몸의 모세혈관': [160, 364, '#FFF1DC', '#B7791F']};
  const arrow = (API, g, x1, y1, x2, y2, col, w = 6) => {
    API.mk('line', {x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, g);
    const a = Math.atan2(y2 - y1, x2 - x1), L = 16;
    API.mk('path', {d: `M${x2 + 4 * Math.cos(a)} ${y2 + 4 * Math.sin(a)} L${x2 - L * Math.cos(a - 0.5)} ${y2 - L * Math.sin(a - 0.5)} L${x2 - L * Math.cos(a + 0.5)} ${y2 - L * Math.sin(a + 0.5)} Z`, fill: col}, g);
  };

  window.DECK_LABS = {
    /* 심장 박동 단계와 판막 */
    ms2613heart(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let st = 0, valve = true, timer = null;
      const say = m => { O('msg').textContent = m; };
      const TXT = [
        '① 이완: 심장이 이완하면 대정맥과 폐정맥의 혈액이 심방으로 들어온다. 심실과 동맥 사이 판막은 닫혀 있다.',
        '② 심방 수축: 심방이 수축하여 혈액을 심실로 보낸다. 심방과 심실 사이 판막이 열린다.',
        '③ 심실 수축: 심실이 강하게 수축하여 혈액을 동맥으로 내보낸다. 심방과 심실 사이 판막은 닫혀 거꾸로 흐르지 않는다.'];
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        Object.entries(VS).forEach(([k, [d, c, [lx, ly, an]]]) => { API.mk('path', {d, stroke: c, 'stroke-width': 10, fill: 'none', 'stroke-linejoin': 'round', opacity: 0.55}, g); T(g, lx, ly, k, {size: 17, anchor: an}); });
        Object.entries(CAP).forEach(([k, [x, y, f, s]]) => { API.mk('rect', {x, y, width: 240, height: 56, rx: 12, fill: f, stroke: s, 'stroke-width': 2}, g); T(g, 280, y + 34, k, {size: 18, anchor: 'middle'}); });
        Object.entries(CH).forEach(([k, [x, y, w, h, f]]) => {
          const atr = k.endsWith('방'), sq = (st === 1 && atr) || (st === 2 && !atr), d = sq ? 8 : 0;
          API.mk('rect', {x: x + d, y: y + d, width: w - 2 * d, height: h - 2 * d, rx: 10, fill: f, stroke: sq ? '#B0202F' : '#5A2A2A', 'stroke-width': sq ? 6 : atr ? 3 : 5}, g);
          T(g, x + w / 2, y + h / 2 + 6, k, {size: 17, anchor: 'middle', weight: sq ? 700 : 400});
        });
        if (valve) {
          const avOpen = st !== 2, exOpen = st === 2;
          [[227, 223], [332, 223]].forEach(([x, y]) => avOpen
            ? (API.mk('rect', {x: x - 22, y: y - 5, width: 9, height: 12, rx: 2, fill: '#F6C343', stroke: '#8A6A00'}, g), API.mk('rect', {x: x + 13, y: y - 5, width: 9, height: 12, rx: 2, fill: '#F6C343', stroke: '#8A6A00'}, g))
            : API.mk('rect', {x: x - 14, y: y - 5, width: 28, height: 10, rx: 3, fill: '#F6C343', stroke: '#8A6A00', 'stroke-width': 1.5}, g));
          [[181, 280], [380, 280]].forEach(([x, y]) => exOpen
            ? (API.mk('rect', {x: x - 5, y: y - 22, width: 10, height: 9, rx: 2, fill: '#F6C343', stroke: '#8A6A00'}, g), API.mk('rect', {x: x - 5, y: y + 13, width: 10, height: 9, rx: 2, fill: '#F6C343', stroke: '#8A6A00'}, g))
            : API.mk('rect', {x: x - 5, y: y - 13, width: 10, height: 26, rx: 3, fill: '#F6C343', stroke: '#8A6A00', 'stroke-width': 1.5}, g));
        }
        const K = '#1F2937';
        if (st === 0) { arrow(API, g, 227, 112, 227, 168, K); arrow(API, g, 440, 185, 392, 185, K); }
        if (st === 1) { arrow(API, g, 227, 180, 227, 262, K); arrow(API, g, 332, 180, 332, 262, K); }
        if (st === 2) {
          arrow(API, g, 215, 290, 140, 290, K); arrow(API, g, 345, 290, 425, 290, K);
          if (!valve) { arrow(API, g, 250, 260, 250, 190, '#E0A100', 5); arrow(API, g, 310, 260, 310, 190, '#E0A100', 5); }
        }
        T(g, 280, 345, ['① 이완', '② 심방 수축', '③ 심실 수축'][st] + (valve ? '' : ' (판막 없음)'), {size: 19, anchor: 'middle', weight: 700, fill: valve ? '#2E7D32' : '#B0202F'});
      }
      const show = k => { st = k; [0, 1, 2].forEach(j => O('s' + j).classList.toggle('on', j === k)); draw();
        say(st === 2 && !valve ? '③ 심실 수축: 판막이 없으니 혈액 일부가 심방으로 거꾸로 흘러간다! 판막은 혈액이 한 방향으로만 흐르게 한다.' : TXT[st]); };
      [0, 1, 2].forEach(k => O('s' + k).addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; O('play').classList.remove('on'); } show(k); }));
      O('play').addEventListener('click', () => {
        if (timer) { clearInterval(timer); timer = null; O('play').classList.remove('on'); return say('재생을 멈췄다.'); }
        O('play').classList.add('on'); show(0); timer = setInterval(() => show((st + 1) % 3), 1100);
      });
      O('valve').addEventListener('click', () => { valve = !valve; O('valve').textContent = valve ? '판막 없애기' : '판막 되돌리기'; O('valve').classList.toggle('on', !valve); show(st); });
      show(0);
    },

    /* 혈액 성분 맞히기 */
    ms2613cell(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['헤모글로빈이 있어 산소를 운반한다.', '적혈구'], ['상처가 났을 때 혈액을 굳게 하여 출혈을 멈춘다.', '혈소판'],
        ['대부분 물이며, 영양소와 이산화 탄소를 운반한다.', '혈장'], ['몸속에 침입한 세균 등을 제거한다.', '백혈구'],
        ['핵이 없고 가운데가 오목한 원반 모양이다.', '적혈구'], ['혈구 중 크기가 가장 크고 핵이 있다.', '백혈구'],
        ['혈구 중 크기가 가장 작고 모양이 일정하지 않다.', '혈소판'], ['혈구 중 그 수가 가장 많다.', '적혈구']];
      const K = ['혈장', '적혈구', '백혈구', '혈소판'];
      let i = 0, sc = 0, res = [], pick = null;
      const say = m => { O('msg').textContent = m; };
      function icon(k, cx, cy){
        if (k === '혈장') { API.mk('path', {d: `M${cx} ${cy - 40} C ${cx + 30} ${cy - 5}, ${cx + 30} ${cy + 30}, ${cx} ${cy + 30} C ${cx - 30} ${cy + 30}, ${cx - 30} ${cy - 5}, ${cx} ${cy - 40} Z`, fill: '#F6E27A', stroke: '#B7791F', 'stroke-width': 2}, g); }
        if (k === '적혈구') { API.mk('ellipse', {cx, cy, rx: 38, ry: 26, fill: '#E0304A'}, g); API.mk('ellipse', {cx, cy, rx: 16, ry: 10, fill: '#B0202F'}, g); }
        if (k === '백혈구') { API.mk('circle', {cx, cy, r: 42, fill: '#EDE7F6', stroke: '#7B3FA0', 'stroke-width': 2.5}, g); API.mk('path', {d: `M${cx - 22} ${cy - 4} q 10 -22 24 -4 q 14 -14 20 8 q -8 20 -20 10 q -18 10 -24 -14 z`, fill: '#7B3FA0'}, g); }
        if (k === '혈소판') { [[-12, -6, 8], [6, 8, 6], [16, -10, 7]].forEach(([dx, dy, r]) => API.mk('circle', {cx: cx + dx, cy: cy + dy, r, fill: '#E0A100'}, g)); }
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        for (let k = 0; k < Q.length; k++) API.mk('circle', {cx: 196 + k * 24, cy: 26, r: 7, fill: res[k] === undefined ? '#D5DBE2' : res[k] ? '#2E9E6A' : '#E35D5B'}, g);
        API.mk('rect', {x: 30, y: 48, width: 500, height: 110, rx: 14, fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 2}, g);
        if (i < Q.length) {
          T(g, 50, 82, `${i + 1}. 나는 누구일까?`, {size: 19, weight: 700, fill: '#2E7D32'});
          const q = Q[i][0], cut = q.length > 24 ? q.lastIndexOf(' ', 24) : -1;
          (cut > 0 ? [q.slice(0, cut), q.slice(cut + 1)] : [q]).forEach((l, j) => T(g, 50, 116 + j * 28, l, {size: 19}));
        } else T(g, 280, 112, `끝! ${Q.length}개 중 ${sc}개`, {size: 26, anchor: 'middle', weight: 700, fill: '#2E7D32'});
        K.forEach((k, j) => {
          const x = 30 + j * 127, on = pick && (k === pick[0] || k === pick[1]);
          const col = !on ? '#C8D0D8' : k === pick[1] ? '#2E9E6A' : '#E35D5B';
          API.mk('rect', {x, y: 190, width: 118, height: 220, rx: 14, fill: '#FFFFFF', stroke: col, 'stroke-width': on ? 4 : 2}, g);
          icon(k, x + 59, 280);
          T(g, x + 59, 380, k, {size: 20, anchor: 'middle', weight: 700});
          T(g, x + 59, 196 + 20, k === '혈장' ? '액체 성분' : '혈구', {size: 16, anchor: 'middle', fill: '#55606E'});
        });
      }
      K.forEach(k => O(k).addEventListener('click', () => {
        if (i >= Q.length) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (pick) return say('이미 골랐다. 다음 설명을 눌러 보자.');
        const ans = Q[i][1], ok = k === ans; pick = [k, ans]; res[i] = ok; if (ok) sc++; draw();
        say(ok ? `정답! ${jo(ans, '이', '가')} 맞다.` : `아쉽다. 정답은 ${ans}이다.`);
      }));
      O('nx').addEventListener('click', () => {
        if (i >= Q.length) return say('다 풀었다.');
        if (!pick) return say('먼저 혈액 성분을 골라 보자.');
        i++; pick = null; draw(); say(i >= Q.length ? `끝! ${Q.length}개 중 ${sc}개를 맞혔다.` : '이 설명은 어떤 혈액 성분일까?');
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; res = []; pick = null; draw(); say('이 설명은 어떤 혈액 성분일까?'); });
      draw(); say('이 설명은 어떤 혈액 성분일까?');
    },

    /* 순환 경로 잇기 + 혈액 흘려 보기 */
    ms2613loop(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const SEQ = [['좌심실', '대동맥', '온몸의 모세혈관', '대정맥', '우심방'], ['우심실', '폐동맥', '허파의 모세혈관', '폐정맥', '좌심방']];
      const NAME = ['온몸순환', '허파순환'];
      const PTS = [
        [[332, 271], [380, 280], [480, 280], [480, 392], [400, 392], [280, 392], [160, 392], [80, 392], [80, 120], [227, 120], [227, 185]],
        [[227, 271], [180, 280], [125, 280], [125, 48], [160, 48], [280, 48], [400, 48], [435, 48], [435, 185], [380, 185], [332, 185]]];
      const MID = 5; /* 모세혈관 지점: 색이 바뀜 */
      const CEN = {좌심실: [332, 271], 우심실: [227, 271], 좌심방: [332, 185], 우심방: [227, 185], 대동맥: [480, 336], 대정맥: [80, 300], 폐동맥: [125, 160], 폐정맥: [435, 116], '온몸의 모세혈관': [280, 392], '허파의 모세혈관': [280, 48]};
      let m = -1, done = [], timer = null, dot = null;
      const say = m2 => { O('msg').textContent = m2; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const hot = k => done.includes(k);
        Object.entries(CAP).forEach(([k, [x, y, f, s]]) => {
          const r = API.mk('rect', {x, y, width: 240, height: 56, rx: 12, fill: f, stroke: hot(k) ? '#E0A100' : s, 'stroke-width': hot(k) ? 5 : 2, style: 'cursor:pointer'}, g);
          r.addEventListener('click', () => pick(k));
          const t = T(g, 280, y + 34, k, {size: 18, anchor: 'middle'}); t.style.pointerEvents = 'none';
        });
        Object.entries(VS).forEach(([k, [d, c, [lx, ly, an]]]) => {
          if (hot(k)) API.mk('path', {d, stroke: '#F6C343', 'stroke-width': 18, fill: 'none', 'stroke-linejoin': 'round'}, g);
          API.mk('path', {d, stroke: c, 'stroke-width': 10, fill: 'none', 'stroke-linejoin': 'round'}, g);
          const hit = API.mk('path', {d, stroke: '#FFFFFF', 'stroke-opacity': 0.01, 'stroke-width': 26, fill: 'none', style: 'cursor:pointer'}, g);
          hit.addEventListener('click', () => pick(k));
          T(g, lx, ly, k, {size: 17, anchor: an, weight: hot(k) ? 700 : 400});
        });
        Object.entries(CH).forEach(([k, [x, y, w, h, f]]) => {
          const r = API.mk('rect', {x, y, width: w, height: h, rx: 10, fill: f, stroke: hot(k) ? '#E0A100' : '#5A2A2A', 'stroke-width': hot(k) ? 6 : 3, style: 'cursor:pointer'}, g);
          r.addEventListener('click', () => pick(k));
          const t = T(g, x + w / 2, y + h / 2 + 6, k, {size: 17, anchor: 'middle', weight: hot(k) ? 700 : 400}); t.style.pointerEvents = 'none';
        });
        done.forEach((k, j) => {
          const [cx, cy] = CEN[k], bx = k.includes('모세') ? cx + 100 : k.endsWith('맥') ? cx : cx - 34, by = k.includes('모세') ? cy - 12 : k.endsWith('맥') ? cy : cy - 24;
          API.mk('circle', {cx: bx, cy: by, r: 12, fill: '#E0A100'}, g);
          const t = T(g, bx, by + 6, String(j + 1), {size: 16, anchor: 'middle', weight: 700, fill: '#FFFFFF'}); t.style.pointerEvents = 'none';
        });
        if (dot) API.mk('circle', {cx: dot[0], cy: dot[1], r: 11, fill: dot[2], stroke: '#FFFFFF', 'stroke-width': 3}, g);
      }
      function pick(k){
        if (timer) return;
        if (m < 0) return say('먼저 온몸순환 또는 허파순환을 골라 보자.');
        const seq = SEQ[m];
        if (done.length >= seq.length) return say(`${NAME[m]} 경로를 완성했다. 혈액 흘려 보기를 눌러 보자.`);
        const want = seq[done.length];
        if (k !== want) return say(`${jo(k, '은', '는')} 다음 순서가 아니다. ${done.length ? done[done.length - 1] + ' 다음에 혈액이 가는 곳은?' : NAME[m] + '은 어디에서 출발할까?'}`);
        done.push(k); draw();
        say(done.length === seq.length ? `완성! ${NAME[m]}: ${seq.join(' → ')}` : `${done.join(' → ')} → ?`);
      }
      [0, 1].forEach(k => O('m' + k).addEventListener('click', () => {
        if (timer) { clearInterval(timer); timer = null; }
        m = k; done = []; dot = null; [0, 1].forEach(j => O('m' + j).classList.toggle('on', j === k)); draw();
        say(`${NAME[k]}: 출발하는 곳부터 차례대로 눌러 보자.`);
      }));
      O('run').addEventListener('click', () => {
        if (timer) return;
        if (m < 0) return say('먼저 순환을 골라 보자.');
        const P = PTS[m], seg = [];
        for (let k = 0; k < P.length - 1; k++) seg.push(Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]));
        const tot = seg.reduce((a, b) => a + b, 0), midL = seg.slice(0, MID).reduce((a, b) => a + b, 0);
        let L = 0;
        say(m === 0 ? '좌심실을 떠난 산소가 많은 혈액이 온몸으로…' : '우심실을 떠난 산소가 적은 혈액이 허파로…');
        timer = setInterval(() => {
          L = Math.min(tot, L + 9);
          let k = 0, acc = 0; while (k < seg.length - 1 && acc + seg[k] < L) { acc += seg[k]; k++; }
          const f = seg[k] ? (L - acc) / seg[k] : 0, x = P[k][0] + (P[k + 1][0] - P[k][0]) * f, y = P[k][1] + (P[k + 1][1] - P[k][1]) * f;
          const rich = m === 0 ? L < midL : L >= midL;
          dot = [x, y, rich ? RED : BLUE]; draw();
          if (L >= tot) {
            clearInterval(timer); timer = null;
            say(m === 0 ? '온몸의 모세혈관에서 산소·영양소를 주고 이산화 탄소·노폐물을 받아 산소가 적은 혈액이 되어 우심방으로 돌아왔다.' : '허파의 모세혈관에서 이산화 탄소를 내보내고 산소를 받아 산소가 많은 혈액이 되어 좌심방으로 돌아왔다.');
          }
        }, 30);
      });
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } m = -1; done = []; dot = null; [0, 1].forEach(j => O('m' + j).classList.remove('on')); draw(); say('온몸순환 또는 허파순환을 골라 보자.'); });
      draw(); say('온몸순환 또는 허파순환을 골라 보자.');
    }
  };
})();

/* 3-1-2 빅데이터의 활용 — 실험실 (덱 접두어 is2312) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const BL = '#1F6FD1', RD = '#D7263D', GR = '#2E9E6A', MU = '#5B6B7F';

  window.DECK_LABS = {
    /* 데이터의 양과 예측(교과서 134쪽: 데이터의 양이 많을수록 예측은 더 정확해진다).
       예측 경로의 퍼짐을 자료 수의 제곱근에 반비례하게 그린 모형(실제 예보 수치가 아님). */
    is2312pred(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), I = k => $(`[data-i="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const NS = [10, 30, 100, 300, 1000, 3000, 10000];
      const OFF = [-1.8, -1.3, -1, -0.7, -0.5, -0.3, -0.1, 0, 0.15, 0.35, 0.6, 0.85, 1.1, 1.45, 1.9];
      const S = {x: 80, y: 380}, C = {x: 200, y: 160}, E = {x: 450, y: 110};
      let real = false;
      const g = API.mk('g', {}, svg);
      // 끝점에서 경로에 수직인 방향
      const dx = E.x - C.x, dy = E.y - C.y, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
      function draw(){
        const N = NS[+I('k').value], sg = 140 * Math.sqrt(10 / N);
        O('n').textContent = `${N.toLocaleString('ko-KR')}개`;
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#EAF3FB'}, g);
        API.mk('path', {d: 'M380 0 L380 40 Q420 70 400 120 Q385 170 430 210 Q470 240 560 230 L560 0 Z', fill: '#DCEBC9'}, g);
        T(g, 470, 40, '육지', {size: 17, fill: GR});
        T(g, 20, 32, '태풍 예측 경로 (48시간 뒤까지)', {size: 18, weight: 700});
        // 예측 범위(±2σ)
        const w = Math.min(2 * sg, 150);
        API.mk('path', {d: `M${S.x} ${S.y} Q${C.x + nx * w * 0.35} ${C.y + ny * w * 0.35} ${E.x + nx * w} ${E.y + ny * w} L${E.x - nx * w} ${E.y - ny * w} Q${C.x - nx * w * 0.35} ${C.y - ny * w * 0.35} ${S.x} ${S.y} Z`, fill: '#F6C6CF', opacity: 0.55}, g);
        OFF.forEach(o => {
          const d = Math.max(-160, Math.min(160, o * sg));
          API.mk('path', {d: `M${S.x} ${S.y} Q${C.x + nx * d * 0.35} ${C.y + ny * d * 0.35} ${E.x + nx * d} ${E.y + ny * d}`, fill: 'none', stroke: RD, 'stroke-width': 1.6, opacity: 0.75}, g);
        });
        if (real) {
          const d = 0.4 * Math.min(sg, 40);
          API.mk('path', {d: `M${S.x} ${S.y} Q${C.x + nx * d} ${C.y + ny * d} ${E.x + nx * d * 1.2} ${E.y + ny * d * 1.2}`, fill: 'none', stroke: '#0F2340', 'stroke-width': 4, 'stroke-dasharray': '10 7'}, g);
          T(g, E.x + nx * d * 1.2 - 6, E.y + ny * d * 1.2 - 12, '실제 경로', {size: 17, anchor: 'end', weight: 700, fill: '#0F2340'});
        }
        API.mk('circle', {cx: S.x, cy: S.y, r: 15, fill: 'none', stroke: BL, 'stroke-width': 5}, g);
        API.mk('path', {d: `M${S.x} ${S.y - 15} Q${S.x + 18} ${S.y - 12} ${S.x + 15} ${S.y} M${S.x} ${S.y + 15} Q${S.x - 18} ${S.y + 12} ${S.x - 15} ${S.y}`, stroke: BL, 'stroke-width': 4, fill: 'none'}, g);
        T(g, S.x + 24, S.y + 26, '현재 위치', {size: 17, fill: BL, weight: 700});
        // 폭 막대
        const pct = Math.round(sg / 140 * 100);
        T(g, 290, 360, '예측 범위의 폭', {size: 17, weight: 700});
        API.mk('rect', {x: 290, y: 372, width: 240, height: 18, rx: 4, fill: '#FFFFFF', stroke: '#B8C2CC'}, g);
        API.mk('rect', {x: 290, y: 372, width: Math.max(4, 240 * pct / 100), height: 18, rx: 4, fill: RD}, g);
        T(g, 290, 414, `자료 10개일 때의 약 ${pct}%`, {size: 17});
        O('msg').textContent = N <= 30 ? `자료가 ${N}개뿐이면 예측 경로가 넓게 퍼져 어디로 갈지 알기 어렵다.`
          : N < 3000 ? `자료가 ${N.toLocaleString('ko-KR')}개로 늘자 예측 경로가 좁게 모인다. 데이터의 양이 많을수록 예측이 정확해진다.`
          : `자료가 ${N.toLocaleString('ko-KR')}개면 예측 범위가 매우 좁다. 이렇게 많은 데이터를 빠르게 분석하려면 슈퍼컴퓨터와 인공지능이 필요하다.`;
      }
      I('k').addEventListener('input', draw);
      O('real').addEventListener('click', () => { real = !real; O('real').textContent = real ? '실제 경로 숨기기' : '실제 경로 보기'; draw(); });
      draw();
    },

    /* 탐구 통2-탐10 디지털 탐구 도구로 교실 소음 실시간 측정(교과서 136–137쪽, 지도서 228–229쪽).
       측정값은 최대 255의 단위 없는 값, 측정 간격 1초. 실험실에서는 1초를 0.5초로 빠르게 재생한다.
       소리 종류별 값은 모형값(실제 기기·교실마다 다름). */
    is2312noise(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), I = k => $(`[data-i="${k}"]`), svg = $('svg');
      const T = mkT(API);
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const MODE = [{n: '조용한 자습', b: 22, r: 10}, {n: '모둠 대화', b: 65, r: 16}];
      const EV = {2: {n: '의자 끄는 소리', v: [150, 140]}, 3: {n: '문 세게 닫기', v: [232]}, 4: {n: '박수', v: [118, 124, 112]}};
      let mode = 0, queue = [], data = [], run = true, last = '조용한 자습';
      let real = null; // 마이크로비트 연결 상태 {port, reader}
      const sample = () => queue.length ? queue.shift() : Math.round(MODE[mode].b + (rnd() - 0.5) * 2 * MODE[mode].r);
      // 시작 기록: 자습 → 대화 → 의자 소리
      for (let i = 0; i < 30; i++) { if (i === 14) mode = 1; if (i === 24) queue.push(150, 140); data.push(sample()); }
      mode = 0;
      const g = API.mk('g', {}, svg);
      const HEART = ['01010', '11111', '11111', '01110', '00100'], FROWN = ['00000', '01010', '00000', '01110', '10001'];
      function draw(){
        const th = +I('th').value; O('th').textContent = String(th);
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#F7F9FB'}, g);
        T(g, 20, 30, real ? '소리 크기 — 마이크로비트 실제 측정 (최근 40개)' : '소리 크기 (최근 40초, 1초 간격, 가상)', {size: 17, weight: 700, fill: real ? GR : API.COL.ink});
        const X0 = 56, Y0 = 300, H = 240, BW = 12;
        API.mk('line', {x1: X0, y1: Y0, x2: 540, y2: Y0, stroke: MU, 'stroke-width': 2}, g);
        API.mk('line', {x1: X0, y1: Y0, x2: X0, y2: Y0 - H - 6, stroke: MU, 'stroke-width': 2}, g);
        [0, 128, 255].forEach(v => { T(g, X0 - 8, Y0 - v / 255 * H + 6, String(v), {size: 16, anchor: 'end', fill: MU}); });
        const show = data.slice(-40);
        show.forEach((v, i) => {
          const h = v / 255 * H, x = X0 + 6 + i * 12;
          API.mk('rect', {x, y: Y0 - h, width: BW - 3, height: Math.max(1, h), fill: v > th ? RD : '#8EC3EA'}, g);
        });
        const ty = Y0 - th / 255 * H;
        API.mk('line', {x1: X0, y1: ty, x2: 540, y2: ty, stroke: '#C26A00', 'stroke-width': 2.5, 'stroke-dasharray': '8 6'}, g);
        T(g, 538, ty - 8, `기준값 ${th}`, {size: 16, anchor: 'end', weight: 700, fill: '#C26A00'});
        T(g, 540, Y0 + 22, '시간 →', {size: 16, anchor: 'end', fill: MU});
        // 현재 값과 LED
        const cur = data[data.length - 1], alarm = cur > th;
        const cnt = show.filter(v => v > th).length;
        T(g, 20, 350, `지금 소리 크기: ${cur}`, {size: 19, weight: 700, fill: alarm ? RD : API.COL.ink});
        T(g, 20, 380, `최근 40초 중 기준값을 넘은 시간: ${cnt}초`, {size: 17});
        T(g, 20, 410, alarm ? '경보: ‘도’ 소리 + 찡그린 얼굴' : '조용함: 하트 표시', {size: 17, weight: 700, fill: alarm ? RD : GR});
        API.mk('rect', {x: 420, y: 318, width: 112, height: 112, rx: 10, fill: '#1B1B1B'}, g);
        (alarm ? FROWN : HEART).forEach((row, r) => [...row].forEach((c, k) => API.mk('rect', {x: 430 + k * 19, y: 328 + r * 19, width: 13, height: 13, rx: 2, fill: c === '1' ? '#FF3B3B' : '#3A2A2A'}, g)));
        if (alarm) T(g, 404, 340, '♪', {size: 26, anchor: 'end', fill: RD, weight: 700});
        O('st').textContent = real ? (run ? '마이크로비트 연결됨 — 실제 소리 측정 중' : '마이크로비트 연결됨 — 기록 멈춤') : run ? `가상 측정 중 — 지금 상황: ${last}` : '측정 멈춤';
        O('msg').textContent = alarm ? `${cur} > 기준값 ${th} → 경보가 울린다. 기준값을 바꾸면 경보가 울리는 소리가 달라진다.`
          : cnt === 0 ? `최근 40초 동안 기준값 ${th}을 넘은 소리가 없다. 기준값이 너무 높으면 큰 소음도 놓칠 수 있다.`
          : `기준값 ${th}보다 큰 소리가 ${cnt}초 있었다(빨간 막대). 어떤 소리가 기준값을 넘는지 확인해 보자.`;
      }
      function push(v){ data.push(Math.max(0, Math.min(255, Math.round(v)))); if (data.length > 200) data.shift(); draw(); }
      function tick(){ push(sample()); }
      let id = setInterval(() => { if (run && !real && document.body.contains(root)) tick(); }, 500);
      O('run').addEventListener('click', () => { run = !run; O('run').textContent = run ? '측정 멈춤' : '측정 시작'; draw(); });
      O('clr').addEventListener('click', () => { data = [0]; draw(); });
      O('ev').querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => {
        if (real) { O('msg').textContent = '마이크로비트로 측정하는 중이다. 가상 소리 단추 대신 교실에서 실제로 소리를 내 보자.'; return; }
        if (i < 2) { mode = i; last = MODE[i].n; } else { queue.push(...EV[i].v); last = EV[i].n; }
        if (!run) tick(); else draw();
      }));
      I('th').addEventListener('input', draw);
      /* 실제 마이크로비트 V2 연결(Web Serial, USB). 마이크로비트 프로그램:
         무한 반복 { 시리얼 출력(줄 바꿈) 소리 크기; 일시 중지 1000 ms } — MakeCode 기본 통신 속도 115200 */
      const say = t => { O('msg').textContent = t; };
      async function disconnect(){
        const r = real; real = null;
        O('conn').textContent = '마이크로비트 연결'; O('conn').classList.remove('on');
        if (r) { try { r.stop = true; await r.reader.cancel(); } catch (e) {} try { r.reader.releaseLock(); } catch (e) {} try { await r.port.close(); } catch (e) {} }
        draw();
      }
      async function connect(){
        if (!('serial' in navigator)) { say('이 브라우저는 USB 연결(Web Serial)을 지원하지 않는다. 컴퓨터의 크롬이나 엣지에서 열어 보자. 가상 소리로는 계속 해 볼 수 있다.'); return; }
        let port;
        try { port = await navigator.serial.requestPort(); }
        catch (e) { say('연결할 장치를 고르지 않았다. 다시 ‘마이크로비트 연결’을 누르고 목록에서 mbed Serial Port 또는 BBC micro:bit을 골라 보자.'); return; }
        try { await port.open({baudRate: 115200}); }
        catch (e) { say('포트를 열 수 없다. MakeCode 창이 마이크로비트와 연결되어 있으면 그 창을 닫거나 연결을 끊은 뒤 다시 눌러 보자.'); return; }
        const reader = port.readable.getReader(), dec = new TextDecoder();
        real = {port, reader, stop: false}; const me = real;
        data = []; run = true; O('run').textContent = '측정 멈춤';
        O('conn').textContent = '연결 끊기'; O('conn').classList.add('on');
        say('연결되었다. 마이크로비트가 1초마다 보내는 소리 크기를 기록한다. 값이 들어오지 않으면 마이크로비트에 측정 프로그램을 넣었는지 확인하자.');
        draw();
        let buf = '';
        try {
          while (!me.stop) {
            const {value, done} = await reader.read();
            if (done) break;
            buf += dec.decode(value, {stream: true});
            const lines = buf.split(/\r?\n/); buf = lines.pop();
            lines.forEach(l => { const v = parseFloat(l); if (!isNaN(v) && run && real === me) push(v); });
          }
        } catch (e) { if (real === me) say('마이크로비트 연결이 끊겼다. USB 케이블을 확인하고 다시 연결해 보자.'); }
        if (real === me) disconnect();
      }
      O('conn').addEventListener('click', () => { real ? disconnect() : connect(); });
      root._is2312noise = {tick, set: push};
      draw();
    },

    /* 키움 활동(교과서 141쪽) 데이터 시각화. 같은 예시 데이터를 표·막대·꺾은선으로 바꿔 본다.
       데이터와 목표선은 수업용 예시값. */
    is2312viz(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg');
      const T = mkT(API);
      const D = ['월', '화', '수', '목', '금', '토', '일'];
      const IT = [
        {n: '수면 시간', u: '시간', v: [6.5, 6, 7, 5.5, 6, 9, 8.5], goal: 8, max: 10, f: v => v.toFixed(1)},
        {n: '걸음 수', u: '걸음', v: [4200, 6800, 5100, 9300, 7600, 12000, 3500], goal: 8000, max: 13000, f: v => v.toLocaleString('ko-KR')}];
      let it = 0, kind = 1;
      const g = API.mk('g', {}, svg);
      function draw(){
        const d = IT[it];
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 12, fill: '#F7F9FB'}, g);
        T(g, 20, 32, `요일별 ${d.n} (예시 데이터)`, {size: 18, weight: 700});
        if (kind === 0) {
          D.forEach((day, i) => {
            const y = 70 + i * 46;
            API.mk('rect', {x: 60, y, width: 440, height: 44, fill: i % 2 ? '#FFFFFF' : '#EEF3F8', stroke: '#D5DCE4'}, g);
            T(g, 120, y + 29, day, {size: 19, anchor: 'middle'});
            T(g, 380, y + 29, `${d.f(d.v[i])} ${d.u}`, {size: 19, anchor: 'middle'});
          });
          T(g, 280, 420, `목표: ${d.f(d.goal)} ${d.u} 이상`, {size: 17, anchor: 'middle', fill: MU});
        } else {
          const X0 = 80, Y0 = 380, W = 400, H = 290;
          API.mk('line', {x1: X0, y1: Y0, x2: X0 + W, y2: Y0, stroke: MU, 'stroke-width': 2}, g);
          API.mk('line', {x1: X0, y1: Y0, x2: X0, y2: Y0 - H - 6, stroke: MU, 'stroke-width': 2}, g);
          [0, d.max / 2, d.max].forEach(v => T(g, X0 - 8, Y0 - v / d.max * H + 6, d.f(v), {size: 16, anchor: 'end', fill: MU}));
          const gy = Y0 - d.goal / d.max * H;
          API.mk('line', {x1: X0, y1: gy, x2: X0 + W, y2: gy, stroke: GR, 'stroke-width': 2.5, 'stroke-dasharray': '8 6'}, g);
          T(g, 552, gy + 6, `목표 ${d.f(d.goal)}`, {size: 16, anchor: 'end', weight: 700, fill: GR});
          const px = i => X0 + 30 + i * 56;
          if (kind === 1) d.v.forEach((v, i) => API.mk('rect', {x: px(i) - 20, y: Y0 - v / d.max * H, width: 40, height: v / d.max * H, rx: 3, fill: v < d.goal ? '#E8505B' : BL}, g));
          else {
            API.mk('polyline', {points: d.v.map((v, i) => `${px(i)},${Y0 - v / d.max * H}`).join(' '), fill: 'none', stroke: BL, 'stroke-width': 3}, g);
            d.v.forEach((v, i) => API.mk('circle', {cx: px(i), cy: Y0 - v / d.max * H, r: 6, fill: v < d.goal ? '#E8505B' : BL}, g));
          }
          D.forEach((day, i) => T(g, px(i), Y0 + 26, day, {size: 17, anchor: 'middle'}));
        }
        const low = d.v.filter(v => v < d.goal).length;
        O('st').textContent = `${d.n} · ${['표', '막대그래프', '꺾은선그래프'][kind]}`;
        O('msg').textContent = kind === 0 ? '표는 정확한 값을 읽기 좋지만, 어느 날이 부족한지 한눈에 보기는 어렵다.'
          : kind === 1 ? `막대그래프로 바꾸니 목표에 못 미친 날(빨간 막대) ${low}일이 한눈에 보인다.`
          : '꺾은선그래프는 요일에 따라 값이 어떻게 변하는지(주말에 달라지는 흐름)를 보기 좋다.';
      }
      O('item').querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { it = i; draw(); }));
      O('kind').querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { kind = i; draw(); }));
      draw();
    }
  };
})();

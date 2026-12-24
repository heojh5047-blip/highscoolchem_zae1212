/* 7-1-2 재해·재난 대비 및 대처 방안 — 실험실 (덱 접두어 ms3712) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const arrow = (API, g, x1, y1, x2, y2, col, w) => {
    API.mk('line', {x1, y1, x2, y2, stroke: col, 'stroke-width': w}, g);
    const a = Math.atan2(y2 - y1, x2 - x1), h = 6 + w * 2;
    API.mk('path', {d: `M${x2} ${y2} L${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} L${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)} Z`, fill: col}, g);
  };

  window.DECK_LABS = {

    ms3712chem(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      // 상황: 사고 지점 위치(나 기준), 바람 방향
      const SC = [
        {site: 'W', wind: 'E', ok: ['N', 'S'], why: '바람이 사고 지점에서 내 쪽으로 분다 → 바람과 직각 방향(북 또는 남)으로 피한다.'},
        {site: 'W', wind: 'W', ok: ['E'], why: '바람이 내 쪽에서 사고 지점으로 분다 → 바람이 불어오는 쪽(동)으로 피한다.'},
        {site: 'N', wind: 'S', ok: ['E', 'W'], why: '바람이 사고 지점에서 내 쪽으로 분다 → 바람과 직각 방향(동 또는 서)으로 피한다.'},
        {site: 'N', wind: 'N', ok: ['S'], why: '바람이 내 쪽에서 사고 지점으로 분다 → 바람이 불어오는 쪽(남)으로 피한다.'}
      ];
      const V = {N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0]}, NM = {N: '북', S: '남', E: '동', W: '서'};
      let si = 0, hi = null, dir = null;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#EEF5EA'}, g);
        const sc = SC[si], cx = 300, cy = 230, sx = cx + V[sc.site][0] * 190, sy = cy + V[sc.site][1] * 150;
        for (let k = 0; k < 5; k++) for (let j = 0; j < 4; j++) {
          const bx = 60 + k * 110, by = 60 + j * 100, w = V[sc.wind];
          arrow(API, g, bx - w[0] * 18, by - w[1] * 18, bx + w[0] * 18, by + w[1] * 18, '#A9B4C0', 2.5);
        }
        API.mk('circle', {cx: sx, cy: sy, r: 30, fill: '#F2C94C', stroke: '#1F2A37', 'stroke-width': 2}, g); T(g, sx, sy + 7, '사고', {size: 18, anchor: 'middle', weight: 700});
        API.mk('circle', {cx, cy, r: 24, fill: '#5B8DD6'}, g); T(g, cx, cy + 7, '나', {size: 18, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        T(g, 20, 30, `바람: ${NM[{N: 'S', S: 'N', E: 'W', W: 'E'}[sc.wind]]}쪽에서 불어옴(회색 화살표)`, {size: 17, weight: 700});
        T(g, 540, 30, 'N ↑', {size: 17, anchor: 'end', fill: '#5B6B7F'});
        if (dir) { const v = V[dir], good = sc.ok.includes(dir); arrow(API, g, cx + v[0] * 30, cy + v[1] * 30, cx + v[0] * 110, cy + v[1] * 110, good ? '#2E9E6A' : '#C62828', 7); }
        if (hi != null) T(g, 20, 420, hi ? '높은 곳으로 ✓' : '지하로 ✗', {size: 18, weight: 700, fill: hi ? '#2E9E6A' : '#C62828'});
      }
      O('hi').addEventListener('click', () => { hi = true; draw(); O('msg').textContent = '맞다. 유해 물질은 대부분 공기보다 무거워 지면을 타고 퍼지므로 높은 곳이 안전하다. 이제 방향을 골라 보자.'; });
      O('lo').addEventListener('click', () => { hi = false; draw(); O('msg').textContent = '위험하다! 무거운 유해 물질이 낮은 곳에 고인다. 높은 곳으로 가야 한다.'; });
      ['N', 'S', 'E', 'W'].forEach(k => O(k).addEventListener('click', () => {
        dir = k; draw(); const sc = SC[si];
        O('msg').textContent = sc.ok.includes(k) ? `좋다! ${sc.why}` : (V[k][0] === V[sc.site][0] && V[k][1] === V[sc.site][1] ? '사고 지점 쪽으로 가면 안 된다! ' : '그 방향은 유해 물질이 따라온다. ') + '바람 방향을 다시 보자.';
      }));
      O('nx').addEventListener('click', () => { si = (si + 1) % SC.length; hi = null; dir = null; draw(); O('msg').textContent = '먼저 높이를 고르고, 이어서 방향을 골라 보자.'; });
      draw(); O('msg').textContent = '먼저 높이를 고르고, 이어서 방향을 골라 보자.';
    },

    ms3712quake(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const ST = ['튼튼한 책상 아래에서 머리 보호', '흔들림이 멈추면 전기·가스 차단', '문을 열어 출구 확보', '계단으로 건물 밖에 나감', '머리를 보호하며 넓은 운동장으로', '안내 방송에 따라 행동'];
      const ORD = [3, 0, 5, 2, 4, 1]; // 화면 배치 순서
      let n = 0, wrong = 0;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        ORD.forEach((s, i) => {
          const x = 20 + (i % 2) * 270, y = 20 + Math.floor(i / 2) * 100, done = s < n;
          const r = API.mk('rect', {x, y, width: 250, height: 80, rx: 12, fill: done ? '#E3F4EA' : '#FFFFFF', stroke: done ? '#2E9E6A' : '#B5C4D3', 'stroke-width': 2.5, style: 'cursor:pointer'}, g);
          r.addEventListener('click', () => pick(s));
          const words = ST[s].split(' '), half = Math.ceil(words.length / 2);
          T(g, x + 125, y + 35, words.slice(0, half).join(' '), {size: 18, anchor: 'middle', weight: 700});
          T(g, x + 125, y + 60, words.slice(half).join(' '), {size: 18, anchor: 'middle', weight: 700});
          if (done) { API.mk('circle', {cx: x + 22, cy: y + 22, r: 15, fill: '#2E9E6A'}, g); T(g, x + 22, y + 28, `${s + 1}`, {size: 16, anchor: 'middle', weight: 700, fill: '#FFFFFF'}); }
        });
        T(g, 280, 345, `진행 ${n} / 6 · 틀린 횟수 ${wrong}`, {size: 18, anchor: 'middle', weight: 700});
      }
      function pick(s){
        if (s < n) return;
        if (s === n) { n++; O('msg').textContent = n === 6 ? '모두 맞혔다! 지진은 반복될 수 있으니 대피 후에도 안내 방송을 따른다.' : `맞다: ${ST[s]}. 다음 행동은?`; }
        else { wrong++; O('msg').textContent = n === 0 ? '흔들리는 동안에는 먼저 몸을 보호해야 한다.' : '아직 이르다. 지금 해야 할 일을 먼저 생각해 보자.'; }
        draw();
      }
      O('reset').addEventListener('click', () => { n = 0; wrong = 0; draw(); O('msg').textContent = '첫 번째로 할 행동을 눌러 보자.'; });
      draw(); O('msg').textContent = '첫 번째로 할 행동을 눌러 보자.';
    },

    ms3712typh(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const ROT = 30; let v = 10;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const cx = 280, cy = 190;
        API.mk('path', {d: `M${cx} ${cy - 120} A120 120 0 0 1 ${cx} ${cy + 120} Z`, fill: '#F8C9C9'}, g);
        API.mk('path', {d: `M${cx} ${cy - 120} A120 120 0 0 0 ${cx} ${cy + 120} Z`, fill: '#DCE8F8'}, g);
        API.mk('circle', {cx, cy, r: 120, fill: 'none', stroke: '#1F2A37', 'stroke-width': 2}, g);
        API.mk('circle', {cx, cy, r: 10, fill: '#1F2A37'}, g);
        if (v) arrow(API, g, cx, cy - 20, cx, cy - 20 - v * 6, '#1F2A37', 5);
        T(g, cx + 12, cy - 30 - v * 3, v ? `이동 ${v}` : '', {size: 16, weight: 700});
        const R = ROT + v, Lw = ROT - v;
        arrow(API, g, cx + 120, cy + 10, cx + 120, cy + 10 - R * 3, '#C62828', 7);
        arrow(API, g, cx - 120, cy - 10, cx - 120, cy - 10 + Lw * 3, '#2F5FA8', 7);
        T(g, cx + 140, cy - 20, `오른쪽 ${R} m/s`, {size: 20, weight: 700, fill: '#C62828'});
        T(g, cx - 140, cy + 20, `왼쪽 ${Lw} m/s`, {size: 20, anchor: 'end', weight: 700, fill: '#2F5FA8'});
        T(g, 280, 360, `회전 바람 ${ROT} m/s ± 이동 속도 ${v} m/s`, {size: 18, anchor: 'middle'});
        T(g, 280, 400, '빨강: 회전 방향 = 이동 방향 · 파랑: 회전 방향 ≠ 이동 방향', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        root.querySelectorAll('.ms3712-btns .btn').forEach(el => el.classList.toggle('on', el.dataset.o === 'v' + v));
        O('msg').textContent = v ? `오른쪽은 ${R} m/s, 왼쪽은 ${Lw} m/s. 진행 방향의 오른쪽에서 바람이 더 강하다.` : '태풍이 멈춰 있으면 양쪽 바람의 세기가 같다.';
      }
      [0, 5, 10].forEach(k => O('v' + k).addEventListener('click', () => { v = k; draw(); }));
      draw();
    }
  };
})();

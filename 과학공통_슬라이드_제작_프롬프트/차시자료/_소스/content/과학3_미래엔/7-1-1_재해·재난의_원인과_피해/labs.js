/* 7-1-1 재해·재난의 원인과 피해 — 실험실 (덱 접두어 ms3711) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const wrap = (s, n) => { const out = []; let line = ''; for (const w of s.split(' ')) { if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w; } if (line.trim()) out.push(line.trim()); return out; };

  window.DECK_LABS = {

    /* 가상 빅데이터 */
    ms3711data(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const D = [
        {t: '우리나라에 영향을 준 태풍 수(월별 누적, 10년, 가상)', x: ['5월', '6월', '7월', '8월', '9월', '10월'], y: [1, 3, 10, 13, 11, 3], u: '개',
         q: '어느 달에 태풍 영향이 가장 많을까?', a: '7월~9월에 집중된다. 이 시기에는 바다의 수온이 높아 태풍이 강하게 발달하고, 우리나라 쪽으로 북상하기 쉽다. 이 시기에 미리 대비해야 한다.'},
        {t: '한 해 폭염일수(가상)', x: ['1년째', '2년째', '3년째', '4년째', '5년째', '6년째', '7년째', '8년째'], y: [8, 11, 7, 13, 15, 12, 18, 21], u: '일',
         q: '폭염일수는 어떤 경향을 보일까?', a: '해마다 오르내리지만 전체적으로 늘어나는 경향이다. 지구 온난화 같은 기후 변화가 원인으로 생각되며, 온열 질환 피해가 커질 수 있다. 한 해 자료만 보지 말고 경향을 보아야 한다.'},
        {t: '어떤 감염병의 주별 환자 수(가상)', x: ['1주', '2주', '3주', '4주', '5주', '6주', '7주', '8주'], y: [5, 12, 30, 70, 95, 60, 28, 10], u: '명',
         q: '환자 수는 어떻게 변했을까?', a: '처음에는 천천히 늘다가 빠르게 늘어 5주째에 가장 많고, 이후 줄었다. 사람 사이 접촉으로 퍼져 빠르게 늘었고, 예방 수칙과 격리 등으로 줄었다고 생각할 수 있다.'}
      ];
      let di = 0, showA = false;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const d = D[di], mx = Math.max(...d.y), n = d.x.length, x0 = 60, w = 470 / n, base = 360, H = 260;
        T(g, 280, 36, d.t, {size: 18, anchor: 'middle', weight: 700});
        API.mk('line', {x1: x0 - 10, y1: base, x2: 545, y2: base, stroke: '#1F2A37', 'stroke-width': 2}, g);
        API.mk('line', {x1: x0 - 10, y1: base, x2: x0 - 10, y2: base - H - 10, stroke: '#1F2A37', 'stroke-width': 2}, g);
        d.y.forEach((v, i) => {
          const h = v / mx * H, x = x0 + i * w;
          API.mk('rect', {x: x + w * 0.15, y: base - h, width: w * 0.7, height: h, fill: v === mx ? '#E07B39' : '#5B8DD6', rx: 3}, g);
          T(g, x + w / 2, base - h - 8, `${v}`, {size: 16, anchor: 'middle', weight: 700});
          T(g, x + w / 2, base + 24, d.x[i], {size: 16, anchor: 'middle'});
        });
        T(g, x0 - 16, base - H - 16, `(${d.u})`, {size: 16, anchor: 'start', fill: '#5B6B7F'});
        T(g, 280, 420, '수업용 가상 자료 · 실제 자료는 3개 이상의 출처를 확인한다', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        root.querySelectorAll('.ms3711-btns .btn').forEach(el => el.classList.toggle('on', el.dataset.o === 'd' + di));
        O('msg').textContent = showA ? d.a : d.q;
      }
      D.forEach((_, i) => O('d' + i).addEventListener('click', () => { di = i; showA = false; draw(); }));
      O('ana').addEventListener('click', () => { showA = true; draw(); });
      draw();
    },

    /* 유형 맞히기 */
    ms3711sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const K = ['감염병 확산', '화학 물질 유출', '운송 수단 사고', '지진', '화산', '기상 재해'];
      const C = [
        ['원인', '세균이나 바이러스가 침, 신체 접촉, 오염된 물을 통해 퍼진다.', 0],
        ['피해', '독성 물질이 강물을 따라 퍼져 넓은 지역의 수질이 오염되었다.', 1],
        ['원인', '선박의 결함과 안전 규정 미준수, 갑작스러운 기상 악화가 겹쳤다.', 2],
        ['원인', '지구 내부의 충격으로 에너지가 순간적으로 방출되었다.', 3],
        ['피해', '분출된 재가 하늘을 덮어 항공기 운항이 중단되었다.', 4],
        ['피해', '며칠째 기온이 매우 높아 열사병 환자가 늘었다.', 5],
        ['원인', '공장 저장 탱크가 낡았고 관리가 소홀했다.', 1],
        ['피해', '건물이 무너지고 바닷가에 해일이 밀려왔다.', 3],
        ['피해', '봉쇄 조치로 경제 활동이 줄고 병원에 환자가 몰렸다.', 0],
        ['원인', '해수 온도가 높아져 강한 열대 저기압이 발달했다.', 5]
      ];
      let i = 0, score = 0, done = false;
      function draw(res){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 36, `카드 ${i + 1} / ${C.length} · 점수 ${score}`, {size: 17, anchor: 'middle', fill: '#5B6B7F'});
        const c = C[i];
        API.mk('rect', {x: 50, y: 70, width: 460, height: 230, rx: 16, fill: '#FFFFFF', stroke: c[0] === '원인' ? '#5B8DD6' : '#E07B39', 'stroke-width': 4}, g);
        API.mk('rect', {x: 70, y: 88, width: 70, height: 34, rx: 17, fill: c[0] === '원인' ? '#5B8DD6' : '#E07B39'}, g);
        T(g, 105, 111, c[0], {size: 18, anchor: 'middle', weight: 700, fill: '#FFFFFF'});
        wrap(c[1], 20).forEach((l, k) => T(g, 280, 175 + k * 34, l, {size: 22, anchor: 'middle', weight: 700}));
        if (res != null) T(g, 280, 360, res ? '정답!' : `정답: ${K[c[2]]}`, {size: 24, anchor: 'middle', weight: 700, fill: res ? '#2E9E6A' : '#C62828'});
      }
      K.forEach((_, k) => O('k' + k).addEventListener('click', () => {
        if (done) return; done = true; const ok = k === C[i][2]; if (ok) score++;
        draw(ok); O('msg').textContent = ok ? `정답! ${K[k]}의 ${C[i][0]}이다.` : `아쉽다. ${K[C[i][2]]}의 ${C[i][0]}이다.`;
      }));
      O('nx').addEventListener('click', () => { if (i < C.length - 1) { i++; done = false; draw(); O('msg').textContent = '어떤 재해·재난일까?'; } else O('msg').textContent = `모든 카드를 풀었다. 점수 ${score} / ${C.length}`; });
      O('reset').addEventListener('click', () => { i = 0; score = 0; done = false; draw(); O('msg').textContent = '어떤 재해·재난일까?'; });
      draw(); O('msg').textContent = '어떤 재해·재난일까?';
    },

    ms3711ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['재난은 생명과 재산에 피해를 줄 수 있는 위험 요인이고, 재해는 그로 인한 피해이다.', true, '재난(위험 요인) → 재해(피해)로 구분한다.'],
        ['감염병은 인구 밀도가 높고 위생 상태가 좋지 않은 곳에서 빠르게 퍼진다.', true, '세계화로 인한 인구 이동도 확산의 주요 원인이다.'],
        ['화학 물질 유출 사고는 피해 범위가 좁고 짧게 끝난다.', false, '바람이나 강물을 따라 넓게 퍼져 피해 범위가 넓고 오래간다.'],
        ['지진의 피해는 발생 지점에서 가까울수록 크다.', true, '규모가 클수록, 가까울수록 피해가 크다.'],
        ['화산 활동은 주로 판의 경계에서 일어난다.', true, '마그마가 지각의 약한 틈을 통해 분출한다.'],
        ['화산재는 햇빛을 가려 지구의 기온을 일시적으로 높인다.', false, '햇빛을 가리면 기온이 일시적으로 낮아진다.'],
        ['지구 온난화로 기상 재해의 발생 빈도와 강도가 커지고 있다.', true, '극한 날씨의 발생 빈도가 늘고 있다.'],
        ['빅데이터 자료는 한 가지 출처만 확인하면 충분하다.', false, '서로 다른 자료를 3개 이상 수집해 정확성을 확인하고 출처를 기록한다.']
      ];
      let i = 0, sc = 0, ans = null;
      const say = m => { O('msg').textContent = m; };
      function wrap(s, n){ const out = []; let line = ''; s.split(' ').forEach(w => { if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w; }); out.push(line.trim()); return out; }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        if (i >= Q.length) { T(g, 280, 190, `${Q.length}문제 중 ${sc}문제 정답!`, {size: 30, anchor: 'middle', weight: 700, fill: '#2E7D32'}); T(g, 280, 240, '처음으로를 눌러 다시 도전해 보자.', {size: 18, anchor: 'middle'}); return; }
        T(g, 280, 40, `문제 ${i + 1} / ${Q.length}   ·   점수 ${sc}`, {size: 17, anchor: 'middle', fill: '#5B6B7F'});
        API.mk('rect', {x: 30, y: 60, width: 500, height: 150, rx: 14, fill: '#FFF6D8', stroke: '#E0B84A', 'stroke-width': 3}, g);
        const ls = wrap(Q[i][0], 22); ls.forEach((l, j) => T(g, 280, 135 - (ls.length - 1) * 16 + j * 32, l, {size: 22, anchor: 'middle', weight: 700}));
        [['○', 150, true], ['×', 410, false]].forEach(([s, x, v]) => {
          const hit = ans !== null && v === Q[i][1];
          API.mk('circle', {cx: x, cy: 310, r: 70, fill: hit ? '#E3F4E8' : '#FFFFFF', stroke: hit ? '#2E9E6A' : '#B8C2CC', 'stroke-width': 4}, g);
          T(g, x, 336, s, {size: 72, anchor: 'middle', weight: 700, fill: v ? '#2F6FD0' : '#C62828'});
        });
      }
      const pick = v => () => {
        if (i >= Q.length) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (ans !== null) return say('다음 문제를 눌러 넘어가자.');
        ans = v; const ok = v === Q[i][1]; if (ok) sc++; draw();
        say((ok ? '정답! ' : `아쉽다. 정답은 ${Q[i][1] ? '○' : '×'}. `) + Q[i][2]);
      };
      O('yes').addEventListener('click', pick(true)); O('no').addEventListener('click', pick(false));
      O('nx').addEventListener('click', () => { if (ans === null && i < Q.length) return say('먼저 ○나 ×를 골라 보자.'); i++; ans = null; draw(); say(i >= Q.length ? `끝! ${sc}문제를 맞혔다.` : '○일까, ×일까?'); });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; ans = null; draw(); say('○일까, ×일까?'); });
      draw(); say('○일까, ×일까?');
    },
  };
})();

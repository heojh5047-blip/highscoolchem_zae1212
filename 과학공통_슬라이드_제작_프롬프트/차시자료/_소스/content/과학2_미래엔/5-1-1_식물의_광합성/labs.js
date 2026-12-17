/* 5-1-1 식물의 광합성 — 실험실 (덱 접두어 ms2511) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };

  window.DECK_LABS = {
    /* 광합성에 필요한 것 / 만들어지는 것 분류 */
    ms2511sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const CARDS = [
        ['이산화 탄소', true, '잎의 기공으로 들어와 광합성의 원료가 된다.'],
        ['포도당', false, '광합성으로 만들어지는 양분이다.'],
        ['빛에너지', true, '엽록소가 흡수하는, 광합성에 필요한 에너지이다.'],
        ['산소', false, '광합성 결과 만들어져 기공으로 나간다.'],
        ['물', true, '뿌리에서 흡수되어 물관을 통해 잎으로 온다.'],
        ['녹말', false, '포도당이 곧 바뀌어 엽록체에 저장된 것이다.']];
      let i = 0, sc = 0, placed = [];
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('ellipse', {cx: 280, cy: 230, rx: 80, ry: 120, fill: '#BFE3B0', stroke: '#2F6B2A', 'stroke-width': 3}, g);
        T(g, 280, 236, '엽록체', {size: 20, anchor: 'middle', weight: 700, fill: '#2F6B2A'});
        T(g, 100, 100, '필요한 것', {size: 20, anchor: 'middle', weight: 700});
        T(g, 460, 100, '만들어지는 것', {size: 20, anchor: 'middle', weight: 700});
        let li = 0, ri = 0;
        placed.forEach(([k, side, ok]) => {
          const y = 140 + (side ? li++ : ri++) * 62, x = side ? 100 : 460;
          API.mk('rect', {x: x - 82, y: y - 24, width: 164, height: 44, rx: 10, fill: ok ? '#E6F4EA' : '#FDECEA', stroke: ok ? '#2E9E6A' : '#E35D5B', 'stroke-width': 2}, g);
          T(g, x, y + 6, CARDS[k][0], {size: 19, anchor: 'middle', weight: 700});
          const ax1 = side ? 185 : 345, ax2 = side ? 210 : 370;
          API.mk('line', {x1: ax1, y1: y, x2: ax2, y2: y, stroke: '#5B6B7F', 'stroke-width': 3}, g);
        });
        if (i < CARDS.length) {
          API.mk('rect', {x: 190, y: 16, width: 180, height: 50, rx: 12, fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 2.5}, g);
          T(g, 280, 49, CARDS[i][0], {size: 22, anchor: 'middle', weight: 700});
        } else T(g, 280, 50, `${sc} / ${CARDS.length}`, {size: 30, anchor: 'middle', weight: 700, fill: '#2E7D32'});
        T(g, 280, 420, '이산화 탄소 ＋ 물 —(빛에너지)→ 포도당 ＋ 산소', {size: 17, anchor: 'middle', fill: '#5B6B7F'});
      }
      const choose = isIn => {
        if (i >= CARDS.length) return say('다 분류했다. 처음으로를 눌러 다시 해 보자.');
        const [nm, ans, why] = CARDS[i], ok = ans === isIn;
        placed.push([i, ans, ok]); if (ok) sc++; i++; draw();
        say(`${ok ? '정답!' : '아쉽다.'} ${jo(nm, '은', '는')} ${ans ? '광합성에 필요한 것' : '광합성으로 만들어지는 것'}이다. ${why}${i >= CARDS.length ? ` 끝! ${CARDS.length}개 중 ${sc}개를 맞혔다.` : ''}`);
      };
      O('in').addEventListener('click', () => choose(true));
      O('out').addEventListener('click', () => choose(false));
      O('reset').addEventListener('click', () => { i = 0; sc = 0; placed = []; draw(); say('위의 카드를 보고 골라 보자.'); });
      draw(); say('위의 카드를 보고 골라 보자.');
    },

    /* 센서로 측정하는 용기 속 이산화 탄소·산소 농도 */
    ms2511sensor(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let light = false, data = [], timer = null, lightLog = [];
      const say = m => { O('msg').textContent = m; };
      const CO0 = 800, OX0 = 20.90;
      const GX = 70, GW = 450, GH = 120;
      const gx = t => GX + t / 10 * GW;
      function graph(top, title, key, lo, hi, col, fmt){
        T(g, 290, top - 10, title, {size: 18, anchor: 'middle', weight: 700});
        API.mk('line', {x1: GX, y1: top, x2: GX, y2: top + GH, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        API.mk('line', {x1: GX, y1: top + GH, x2: GX + GW, y2: top + GH, stroke: '#3B4A5E', 'stroke-width': 2}, g);
        T(g, GX - 6, top + 6, fmt(hi), {size: 16, anchor: 'end', fill: '#5B6B7F'});
        T(g, GX - 6, top + GH, fmt(lo), {size: 16, anchor: 'end', fill: '#5B6B7F'});
        const gy = v => top + GH - (v - lo) / (hi - lo) * GH;
        if (data.length > 1) API.mk('polyline', {points: data.map(d => `${gx(d.t)},${gy(d[key])}`).join(' '), fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linejoin': 'round'}, g);
        if (data.length) { const d = data[data.length - 1]; API.mk('circle', {cx: gx(d.t), cy: gy(d[key]), r: 6, fill: col}, g); }
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('circle', {cx: 40, cy: 34, r: 16, fill: light ? '#F6C343' : '#C9D1DA'}, g);
        T(g, 66, 40, light ? '빛: 켜짐' : '빛: 꺼짐', {size: 18, weight: 700, fill: light ? '#B7791F' : '#5B6B7F'});
        const d = data[data.length - 1];
        T(g, 540, 40, d ? `${d.t}분  CO₂ ${Math.round(d.co)} ppm · O₂ ${d.ox.toFixed(2)} %` : '측정 전', {size: 17, anchor: 'end', weight: 700});
        graph(92, '이산화 탄소 농도(ppm)', 'co', 400, 900, '#5B6B7F', v => String(v));
        graph(282, '산소 농도(%)', 'ox', 20.8, 21.3, '#2E9E6A', v => v.toFixed(1));
        T(g, 290, 430, '시간(분) 0 → 10', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
      }
      function step(){
        const d = data[data.length - 1];
        if (d.t >= 10) { clearInterval(timer); timer = null; return finish(); }
        const n = {t: d.t + 1, co: Math.max(420, d.co + (light ? -38 : 10)), ox: Math.min(21.28, d.ox + (light ? 0.035 : -0.008))};
        data.push(n); lightLog.push(light); draw();
      }
      function finish(){
        const anyOn = lightLog.some(x => x), allOn = lightLog.every(x => x);
        if (allOn) say('10분 측정 끝! 빛을 비추는 동안 이산화 탄소 농도는 감소하고 산소 농도는 증가했다. 광합성에 이산화 탄소가 쓰이고 산소가 만들어진다.');
        else if (anyOn) say('측정 끝! 빛을 비출 때만 이산화 탄소가 줄고 산소가 늘었다. 빛이 없으면 광합성이 일어나지 않는다.');
        else say('측정 끝! 빛이 없을 때는 이산화 탄소가 줄지 않았다. 빛이 없으면 광합성이 일어나지 않는다. (조금 변한 까닭은 다음 중단원 ‘식물의 호흡’에서 배운다.)');
      }
      O('light').addEventListener('click', () => {
        light = !light; O('light').classList.toggle('on', light); draw();
        say(light ? '빛을 켰다. 상추 모종이 광합성을 할 수 있다.' : '빛을 껐다.' + (timer ? ' 그래프의 기울기가 어떻게 바뀌는지 보자.' : ''));
      });
      O('run').addEventListener('click', () => {
        if (timer) return say('측정 중이다. 그래프를 지켜보자.');
        data = [{t: 0, co: CO0, ox: OX0}]; lightLog = []; draw();
        timer = setInterval(step, 350);
        say(light ? '측정을 시작했다. 두 그래프가 어떻게 변하는지 보자.' : '빛을 끈 채 측정을 시작했다. 어떻게 될까?');
      });
      O('reset').addEventListener('click', () => {
        if (timer) clearInterval(timer); timer = null; light = false; data = []; lightLog = []; O('light').classList.remove('on'); draw();
        say('빛을 켜고 측정을 시작해 보자.');
      });
      draw(); say('빛을 켜고 측정을 시작해 보자.');
    },

    /* 아이오딘-아이오딘화 칼륨 용액으로 녹말 검출 */
    ms2511iod(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const LEAF = {a: '햇빛을 받은 잎', b: '햇빛을 받지 않은 잎'};
      const COL = ['#4E9A3E', '#E8E6C8', '#EFEDD2'];
      let cur = null, st = {a: 0, b: 0};
      const say = m => { O('msg').textContent = m; };
      const fill = k => st[k] >= 3 ? (k === 'a' ? '#27306B' : '#B5813A') : COL[st[k]];
      const stName = n => ['처리 전', '탈색함', '헹굼', '용액 떨어뜨림'][n];
      function dish(k, cx){
        const on = cur === k;
        API.mk('ellipse', {cx, cy: 170, rx: 120, ry: 70, fill: '#FFFFFF', stroke: on ? '#2E9E6A' : '#9AA6B2', 'stroke-width': on ? 4 : 2}, g);
        API.mk('rect', {x: cx - 34, y: 140, width: 68, height: 60, rx: 8, fill: fill(k), stroke: '#6F8F4A', 'stroke-width': 2}, g);
        if (st[k] >= 3) API.mk('circle', {cx: cx + 50, cy: 150, r: 9, fill: '#B5813A', opacity: 0.7}, g);
        T(g, cx, 270, LEAF[k], {size: 18, anchor: 'middle', weight: 700});
        T(g, cx, 296, stName(st[k]), {size: 17, anchor: 'middle', fill: '#5B6B7F'});
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 280, 50, cur ? `선택: ${LEAF[cur]} 조각` : '잎 조각을 골라 보자', {size: 20, anchor: 'middle', weight: 700});
        dish('a', 140); dish('b', 420);
        API.mk('rect', {x: 40, y: 330, width: 480, height: 90, rx: 10, fill: '#FFFFFF', stroke: '#9AA6B2', 'stroke-width': 1.5}, g);
        T(g, 60, 356, '결과 기록', {size: 17, weight: 700});
        T(g, 60, 384, `햇빛을 받은 잎: ${st.a >= 3 ? '청람색' : '?'}`, {size: 18});
        T(g, 60, 410, `햇빛을 받지 않은 잎: ${st.b >= 3 ? '갈색(변화 없음)' : '?'}`, {size: 18});
      }
      const pick = k => () => { cur = k; draw(); say(`${LEAF[k]} 조각을 골랐다. ${st[k] >= 3 ? '이미 실험을 마쳤다.' : `다음 단계: ${['① 탈색', '② 헹구기', '③ 용액 떨어뜨리기'][st[k]]}`}`); };
      O('a').addEventListener('click', pick('a'));
      O('b').addEventListener('click', pick('b'));
      const MSG = [
        '에탄올에 넣고 뜨거운 물로 물중탕했다. 엽록소가 녹아 나와 잎이 연한 색이 되었다.',
        '증류수로 헹구어 페트리 접시에 놓았다.',
        ''];
      [1, 2, 3].forEach(n => O('s' + n).addEventListener('click', () => {
        if (!cur) return say('먼저 잎 조각을 골라 보자.');
        if (st[cur] >= n) return say('이미 한 단계이다. 다음 단계로 넘어가자.');
        if (st[cur] !== n - 1) return say(`순서가 맞지 않다. 먼저 ${jo(['① 탈색', '② 헹구기'][st[cur]], '을', '를')} 하자.`);
        st[cur] = n; draw();
        if (n < 3) return say(MSG[n - 1]);
        const m = cur === 'a' ? '청람색으로 변했다! 녹말이 있다. 햇빛을 받은 잎에서 광합성이 일어나 녹말이 만들어졌다.' : '용액의 갈색 그대로이다. 녹말이 없다. 빛을 받지 못해 광합성이 일어나지 않았다.';
        say(m + (st.a >= 3 && st.b >= 3 ? ' 두 잎을 비교하면 광합성산물로 녹말이 만들어짐을 알 수 있다.' : ''));
      }));
      O('reset').addEventListener('click', () => { cur = null; st = {a: 0, b: 0}; draw(); say('잎 조각을 고르고 ①→②→③ 순서로 처리해 보자.'); });
      draw(); say('잎 조각을 고르고 ①→②→③ 순서로 처리해 보자.');
    }
  };
})();

/* 6-1-1 영양소 — 실험실 (덱 접두어 ms2611) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };

  window.DECK_LABS = {
    /* 음식 카드 → 많이 든 영양소 */
    ms2611food(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const CARDS = [
        ['밥', '탄수화물', '#FFFFFF'], ['달걀', '단백질', '#F6A623'], ['버터', '지방', '#F6D365'], ['사과', '바이타민', '#E35D5B'],
        ['멸치', '무기염류', '#9AA6B2'], ['고구마', '탄수화물', '#A0522D'], ['두부', '단백질', '#F4F1E6'], ['참기름', '지방', '#C9872E']];
      const SHORT = {탄수화물: '에너지원', 단백질: '몸 구성', 지방: '구성·에너지', 바이타민: '조절', 무기염류: '구성·조절'};
      const NUT = ['탄수화물', '단백질', '지방', '바이타민', '무기염류'];
      const ROLE = {탄수화물: '주로 에너지원', 단백질: '주로 몸을 구성', 지방: '몸 구성·에너지원', 바이타민: '적은 양으로 조절', 무기염류: '뼈·이 구성, 조절'};
      let i = 0, sc = 0, done = false, res = [], bin = {};
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        for (let k = 0; k < CARDS.length; k++) API.mk('circle', {cx: 210 + k * 20, cy: 22, r: 6, fill: res[k] === undefined ? '#D5DBE2' : res[k] ? '#2E9E6A' : '#E35D5B'}, g);
        if (i < CARDS.length) {
          const [nm, , col] = CARDS[i];
          API.mk('rect', {x: 180, y: 40, width: 200, height: 150, rx: 16, fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 2.5}, g);
          API.mk('circle', {cx: 280, cy: 100, r: 38, fill: col, stroke: '#3B4A5E', 'stroke-width': 2}, g);
          T(g, 280, 175, nm, {size: 26, anchor: 'middle', weight: 700});
        } else {
          API.mk('rect', {x: 130, y: 60, width: 300, height: 80, rx: 14, fill: '#FFFFFF', stroke: '#2E9E6A', 'stroke-width': 3}, g);
          T(g, 280, 110, `끝! ${CARDS.length}개 중 ${sc}개`, {size: 26, anchor: 'middle', weight: 700, fill: '#2E7D32'});
        }
        NUT.forEach((n, k) => {
          const x = 8 + k * 110;
          API.mk('rect', {x, y: 220, width: 104, height: 210, rx: 12, fill: '#FFFFFF', stroke: '#9AA6B2', 'stroke-width': 2}, g);
          T(g, x + 52, 248, n, {size: 18, anchor: 'middle', weight: 700});
          T(g, x + 52, 272, SHORT[n], {size: 16, anchor: 'middle', fill: '#55606E'});
          (bin[n] || []).forEach((f, j) => {
            API.mk('rect', {x: x + 8, y: 286 + j * 36, width: 88, height: 30, rx: 8, fill: '#E7F5EC', stroke: '#2E9E6A', 'stroke-width': 1.5}, g);
            T(g, x + 52, 307 + j * 36, f, {size: 17, anchor: 'middle'});
          });
        });
      }
      NUT.forEach(n => O(n).addEventListener('click', () => {
        if (i >= CARDS.length) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        if (done) return say('이미 골랐다. 다음 음식을 눌러 보자.');
        const [nm, ans] = CARDS[i], ok = n === ans;
        done = true; res[i] = ok; if (ok) sc++;
        (bin[ans] = bin[ans] || []).push(nm); draw();
        say(`${ok ? '정답!' : '아쉽다.'} ${nm}에는 ${jo(ans, '이', '가')} 많이 들어 있다. (${ROLE[ans]})`);
      }));
      O('nx').addEventListener('click', () => {
        if (i >= CARDS.length) return say('다 풀었다.');
        if (!done) return say('먼저 영양소를 골라 보자.');
        i++; done = false; draw(); say(i >= CARDS.length ? `끝! ${CARDS.length}개 중 ${sc}개를 맞혔다.` : '이 음식에 가장 많이 든 영양소는?');
      });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; done = false; res = []; bin = {}; draw(); say('이 음식에 가장 많이 든 영양소는?'); });
      draw(); say('이 음식에 가장 많이 든 영양소는?');
    },

    /* 가상 홈판: 시약 4줄 × 음식물 5칸 */
    ms2611plate(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const FOOD = ['증류수', '밥물', '양파즙', '달걀흰자', '식용유'];
      const FOODC = ['#EAF4FB', '#F4F1E6', '#F3EFC9', '#F2F0EA', '#F6E27A'];
      /* [이름, 짧은 이름, 시약 본래 색, 반응 색, 반응 색 이름, 반응하는 음식 번호, 영양소] */
      const RG = [
        ['아이오딘-아이오딘화 칼륨 용액', '아이오딘', '#B5813A', '#27306B', '청람색', 1, '녹말'],
        ['뷰렛 용액', '뷰렛', '#8FB8E0', '#7B3FA0', '보라색', 3, '단백질'],
        ['수단 Ⅲ 용액', '수단 Ⅲ', '#F08A4B', '#E0304A', '선홍색', 4, '지방'],
        ['베네딕트 용액', '베네딕트', '#3E7CC9', '#D9622B', '황적색', 2, '포도당']];
      let sel = -1, cell = [], heated = false;
      const reset = () => { cell = RG.map(() => FOOD.map(() => false)); heated = false; sel = -1; };
      const say = m => { O('msg').textContent = m; };
      const X = c => 175 + c * 78, Y = r => 92 + r * 78;
      const colOf = (r, c) => {
        if (!cell[r][c]) return FOODC[c];
        const [, , base, pos, , hit] = RG[r];
        if (c !== hit) return base;
        return r === 3 && !heated ? base : pos;
      };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 125, y: 45, width: 400, height: 335, rx: 18, fill: '#E1E6EC', stroke: '#9AA6B2', 'stroke-width': 3}, g);
        FOOD.forEach((f, c) => T(g, X(c), 34, f, {size: 16, anchor: 'middle', weight: 700}));
        RG.forEach((rg, r) => {
          const on = sel === r;
          API.mk('rect', {x: 6, y: Y(r) - 24, width: 112, height: 48, rx: 10, fill: on ? '#FFF6C7' : '#FFFFFF', stroke: on ? '#E0A100' : '#C8D0D8', 'stroke-width': on ? 3 : 1.5}, g);
          T(g, 62, Y(r) + 6, rg[1], {size: 17, anchor: 'middle', weight: 700});
          FOOD.forEach((f, c) => {
            const w = API.mk('circle', {cx: X(c), cy: Y(r), r: 30, fill: colOf(r, c), stroke: '#6B7785', 'stroke-width': 2, style: 'cursor:pointer'}, g);
            w.addEventListener('click', () => drop(r, c));
          });
        });
        if (heated) {
          API.mk('rect', {x: 140, y: Y(3) - 36, width: 370, height: 72, rx: 14, fill: 'none', stroke: '#E35D5B', 'stroke-width': 3, 'stroke-dasharray': '7 5'}, g);
        }
        T(g, 325, 410, heated ? '베네딕트 줄: 뜨거운 물(80～90 ℃)에서 5분 가열함' : '홈을 눌러 시약을 떨어뜨린다.', {size: 17, anchor: 'middle', fill: '#55606E'});
      }
      function result(r, c){
        const [nm, , , , pc, hit, nut] = RG[r];
        if (c !== hit) return `${FOOD[c]}: 색깔 변화 없음 (${nm} 본래 색).`;
        if (r === 3 && !heated) return `${FOOD[c]}: 아직 변화 없음. 베네딕트 반응은 가열해야 한다.`;
        return `${FOOD[c]}: ${pc}! → ${jo(nut, '이', '가')} 들어 있다.`;
      }
      function drop(r, c){
        if (sel < 0) return say('먼저 왼쪽 버튼에서 시약을 골라 보자.');
        if (r !== sel) return say(`지금 고른 시약은 ${RG[sel][1]}이다. ${RG[sel][1]} 줄의 홈을 눌러 보자.`);
        cell[r][c] = true; draw(); say(result(r, c));
      }
      RG.forEach((rg, r) => O('r' + r).addEventListener('click', () => { sel = r; draw(); say(`${rg[0]}을 골랐다. ${rg[1]} 줄의 홈을 눌러 떨어뜨려 보자.`); }));
      O('all').addEventListener('click', () => {
        if (sel < 0) return say('먼저 시약을 골라 보자.');
        FOOD.forEach((f, c) => { cell[sel][c] = true; }); draw();
        const [nm, , , , pc, hit, nut] = RG[sel];
        say(sel === 3 && !heated ? '베네딕트 용액을 모두 넣었다. 아직 색 변화가 없다 — 가열해 보자.' : `${FOOD[hit]}만 ${pc}으로 변했다 → ${FOOD[hit]}에 ${jo(nut, '이', '가')} 들어 있다.`);
      });
      O('heat').addEventListener('click', () => {
        if (!cell[3].some(Boolean)) return say('가열은 베네딕트 용액을 넣은 뒤에 한다. 베네딕트 줄에 먼저 떨어뜨려 보자.');
        heated = true; draw();
        say(cell[3][2] ? '가열했더니 양파즙이 황적색으로 변했다 → 포도당(당분)이 들어 있다.' : '가열했다. 양파즙 칸에도 베네딕트 용액을 넣어 보자.');
      });
      O('reset').addEventListener('click', () => { reset(); draw(); say('시약을 고르고 홈을 눌러 보자.'); });
      reset(); draw(); say('시약을 고르고 홈을 눌러 보자.');
    }
  };
})();

/* 1-2-1 순물질과 혼합물 — 실험실 (덱 접두어 ms2121) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };

  window.DECK_LABS = {
    /* 32쪽: 물질 카드를 순물질·혼합물로 분류 */
    ms2121sort(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const CARDS = [
        ['물', 'p', '한 종류의 물질, 끓는점 100 ℃로 일정'], ['공기', 'm', '질소, 산소, 아르곤 등이 섞여 있다'], ['금', 'p', '녹는점 1064 ℃로 일정'],
        ['식염수', 'm', '물에 소금이 섞여 있다'], ['에탄올', 'p', '끓는점 78 ℃로 일정'], ['우유', 'm', '물에 지방, 단백질 등이 섞여 있다'],
        ['구리', 'p', '한 종류의 물질'], ['탄산음료', 'm', '물, 설탕, 이산화 탄소 등이 섞여 있다'], ['설탕', 'p', '한 종류의 물질'], ['암석', 'm', '여러 광물이 섞여 있다']];
      let i = 0, done = [], answered = false;
      const say = t => { O('msg').textContent = t; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        if (i < CARDS.length) {
          API.mk('rect', {x: 150, y: 20, width: 260, height: 110, rx: 14, fill: '#FFFFFF', stroke: '#5B6B8E', 'stroke-width': 3}, g);
          T(g, 280, 78, CARDS[i][0], {size: 34, anchor: 'middle', weight: 700});
          T(g, 280, 112, `카드 ${i + 1} / ${CARDS.length}`, {size: 16, anchor: 'middle', fill: '#5B6B8E'});
        } else { T(g, 280, 84, '모든 카드를 분류했다!', {size: 28, anchor: 'middle', weight: 700, fill: '#2E7D32'}); }
        [['p', '순물질', 20, '#1F6FD1'], ['m', '혼합물', 290, '#C62828']].forEach(([k, name, x, col]) => {
          API.mk('rect', {x, y: 150, width: 250, height: 275, rx: 12, fill: '#FFFFFF', stroke: col, 'stroke-width': 2}, g);
          T(g, x + 125, 182, name, {size: 22, anchor: 'middle', weight: 700, fill: col});
          done.filter(d => d[1] === k).forEach((d, j) => T(g, x + 125, 220 + j * 40, d[0], {size: 20, anchor: 'middle'}));
        });
      }
      ['p', 'm'].forEach(k => O(k).addEventListener('click', () => {
        if (i >= CARDS.length || answered) return;
        const c = CARDS[i];
        if (k === c[1]) { answered = true; done.push(c); draw(); say(`정답! ${c[0]}: ${c[2]}. 다음 카드를 누르자.`); }
        else say(`다시 생각해 보자. ${c[0]}은(는) 몇 종류의 물질로 이루어져 있을까?`);
      }));
      O('nx').addEventListener('click', () => { if (!answered) { say('먼저 순물질인지 혼합물인지 골라 보자.'); return; } i++; answered = false; draw(); say(i < CARDS.length ? '이 물질은 순물질일까, 혼합물일까?' : '분류 기준: 한 종류의 물질인가? 특성이 일정한가?'); });
      O('reset').addEventListener('click', () => { i = 0; done = []; answered = false; draw(); say('이 물질은 순물질일까, 혼합물일까?'); });
      draw(); say('이 물질은 순물질일까, 혼합물일까?');
    },

    /* 33쪽 그림 Ⅰ-11·스스로 확인하기 3. 소금물 끓는점(약 102 ℃에서 시작, 물이 줄며 조금씩 오름)은 모형값. */
    ms2121salt(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const X0 = 70, Y0 = 400, W = 460, H = 200, TM = 16, px = t => X0 + t / TM * W, py = v => Y0 - (v - 20) / 90 * H;
      let t = 0, v = 20, salt = false, saltT = null, pts = [[0, 20]], timer = null;
      const say = s => { O('msg').textContent = s; };
      const bp = () => salt ? 102 + (t - saltT) * 0.15 : 100;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        const boil = v >= bp() - 1e-6;
        /* 냄비 */
        API.mk('path', {d: 'M60 50 L220 50 L210 150 Q208 162 196 162 L84 162 Q72 162 70 150 Z', fill: salt ? '#E4EEF8' : '#D7ECFB', stroke: '#5B6B8E', 'stroke-width': 3}, g);
        if (boil) [[100, 120], [140, 100], [180, 130], [120, 80], [165, 75]].forEach(([x, y]) => API.mk('circle', {cx: x, cy: y, r: 7, fill: '#FFFFFF', stroke: '#7FB3E0', 'stroke-width': 2}, g));
        if (timer) [100, 140, 180].forEach(x => API.mk('path', {d: `M${x} 192 q8 -10 0 -20`, fill: 'none', stroke: '#E35D5B', 'stroke-width': 3}, g));
        T(g, 250, 70, salt ? '소금물' : '물', {size: 20, weight: 700});
        T(g, 250, 104, `${v.toFixed(1)} ℃`, {size: 28, weight: 700, fill: '#C62828'});
        T(g, 250, 136, boil ? '끓는 중' : timer ? '데워지는 중' : '', {size: 18, fill: boil ? '#1F6FD1' : '#5B6B8E', weight: 700});
        /* 그래프 */
        [20, 50, 80, 110].forEach(y => { API.mk('line', {x1: X0, y1: py(y), x2: X0 + W, y2: py(y), stroke: '#E3E8EE'}, g); T(g, X0 - 8, py(y) + 6, `${y}`, {size: 16, anchor: 'end'}); });
        API.mk('line', {x1: X0, y1: py(100), x2: X0 + W, y2: py(100), stroke: '#1F6FD1', 'stroke-dasharray': '3 4'}, g);
        T(g, X0 + W, py(100) + 20, '100 ℃', {size: 16, anchor: 'end', fill: '#1F6FD1'});
        API.mk('path', {d: `M${X0} ${Y0 - H} L${X0} ${Y0} L${X0 + W} ${Y0}`, fill: 'none', stroke: '#3B4A5E', 'stroke-width': 2}, g);
        T(g, X0 + W, Y0 + 26, '시간(분)', {size: 16, anchor: 'end', weight: 700}); T(g, X0 + 8, Y0 - H - 10, '온도(℃)', {size: 16, weight: 700});
        API.mk('polyline', {points: pts.map(([a, b]) => `${px(a)},${py(b)}`).join(' '), fill: 'none', stroke: '#C62828', 'stroke-width': 4}, g);
        if (saltT !== null) { API.mk('line', {x1: px(saltT), y1: Y0 - H, x2: px(saltT), y2: Y0, stroke: '#8D9AA8', 'stroke-dasharray': '4 4'}, g); T(g, px(saltT) - 6, Y0 - 12, '소금', {size: 16, anchor: 'end', fill: '#5B6B8E'}); }
      }
      function step(){
        t += 0.1; v = Math.min(v + 1.2, bp()); pts.push([t, v]);
        if (t >= TM - 1e-6) { clearInterval(timer); timer = null; say(salt ? '소금물은 끓는 동안에도 온도가 조금씩 오른다 — 끓는점이 일정하지 않다.' : '물은 100 ℃에서 온도가 일정하다. 이번엔 끓을 때 소금을 넣어 보자.'); }
        draw();
      }
      O('go').addEventListener('click', () => { if (timer || t > 0) return; timer = setInterval(step, 40); say('가열하는 중… 물이 끓으면 소금을 넣어 보자.'); draw(); });
      O('salt').addEventListener('click', () => {
        if (salt) { say('소금은 이미 넣었다.'); return; }
        if (!timer) { say('먼저 가열을 시작하자.'); return; }
        if (v < 100) { say('아직 끓기 전이다. 물이 끓을 때 넣어 보자.'); return; }
        salt = true; saltT = t; say('끓던 물이 잠시 끓지 않는다! 끓는점이 100 ℃보다 높아졌기 때문이다.'); draw();
      });
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } t = 0; v = 20; salt = false; saltT = null; pts = [[0, 20]]; draw(); say('가열 시작을 눌러 물을 끓여 보자.'); });
      draw(); say('가열 시작을 눌러 물을 끓여 보자.');
    },

    /* 35쪽 해 보기: 분별 깔때기로 물(아래층)과 식용유(위층) 분리 */
    ms2121funnel(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const WC = '#7FB8EC', OC = '#F2D25C', TOP = 100, BOT = 290, PX = 190 / 100;
      let sep = false, open = false, fw = 60, fo = 40, A = {w: 0, o: 0}, B = {w: 0, o: 0}, timer = null, waitT = null;
      const say = s => { O('msg').textContent = s; };
      const cp = API.mk('clipPath', {id: 'ms2121clip'}, svg);
      API.mk('path', {d: 'M202 60 L318 60 L318 230 L263 292 L257 292 L202 230 Z'}, cp);
      function beaker(x, lab, c){
        API.mk('path', {d: `M${x} 345 L${x} 425 Q${x} 432 ${x + 8} 432 L${x + 102} 432 Q${x + 110} 432 ${x + 110} 425 L${x + 110} 345`, fill: '#FFFFFF', stroke: '#5B6B8E', 'stroke-width': 3}, g);
        const hw = c.w * 0.7, ho = c.o * 0.7;
        if (hw > 0) API.mk('rect', {x: x + 2, y: 430 - hw, width: 106, height: hw, fill: WC}, g);
        if (ho > 0) API.mk('rect', {x: x + 2, y: 430 - hw - ho, width: 106, height: ho, fill: OC}, g);
        T(g, x - 8, 400, lab, {size: 18, anchor: 'end', weight: 700});
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 70, y: 20, width: 10, height: 412, fill: '#8D9AA8'}, g); API.mk('rect', {x: 80, y: 220, width: 130, height: 8, fill: '#8D9AA8'}, g);
        const lg = API.mk('g', {'clip-path': 'url(#ms2121clip)'}, g), tot = fw + fo, yTop = BOT - tot * PX;
        if (sep) { API.mk('rect', {x: 200, y: BOT - fw * PX, width: 120, height: fw * PX + 4, fill: WC}, lg); API.mk('rect', {x: 200, y: yTop, width: 120, height: fo * PX, fill: OC}, lg); }
        else if (tot > 0) { API.mk('rect', {x: 200, y: yTop, width: 120, height: tot * PX + 4, fill: '#C9D8A8'}, lg);
          [[230, 200], [270, 170], [250, 240], [290, 210], [225, 150]].forEach(([x, y]) => { if (y > yTop) API.mk('circle', {cx: x, cy: y, r: 8, fill: OC}, lg); }); }
        API.mk('path', {d: 'M202 60 L318 60 L318 230 L263 292 L257 292 L202 230 Z', fill: 'none', stroke: '#5B6B8E', 'stroke-width': 4}, g);
        API.mk('rect', {x: 248, y: 40, width: 24, height: 22, rx: 4, fill: '#3B4A5E'}, g);
        API.mk('rect', {x: 255, y: 292, width: 10, height: 50, fill: '#FFFFFF', stroke: '#5B6B8E', 'stroke-width': 2}, g);
        API.mk('rect', {x: open ? 254 : 236, y: open ? 300 : 310, width: open ? 12 : 48, height: open ? 28 : 10, rx: 3, fill: open ? '#2E7D32' : '#C62828'}, g);
        T(g, 300, 320, open ? '꼭지 열림' : '꼭지 닫힘', {size: 16, fill: open ? '#2E7D32' : '#C62828', weight: 700});
        if (open && tot > 0) API.mk('rect', {x: 257, y: 342, width: 6, height: 86 - (A.w + A.o) * 0.7, fill: fw > 0 ? WC : OC}, g);
        beaker(205, '(가)', A); beaker(410, '(나)', B);
        if (sep && tot > 0) { if (fo > 0) T(g, 340, yTop + fo * PX / 2 + 6, '식용유', {size: 18, weight: 700, fill: '#8A6D00'}); if (fw > 0) T(g, 340, BOT - fw * PX / 2 + 2, '물', {size: 18, weight: 700, fill: '#1F5FA0'}); }
      }
      function stop(){ if (timer) { clearInterval(timer); timer = null; } }
      function drain(){
        if (fw > 0) { const d = Math.min(1, fw); fw -= d; A.w += d; if (fw === 0) say('물이 다 빠졌다. 이제 꼭지를 닫자!'); }
        else if (fo > 0) { const d = Math.min(1, fo); fo -= d; A.o += d; say('앗! 식용유가 (가)로 들어가고 있다. 꼭지를 닫자.'); }
        else { stop(); }
        draw();
      }
      O('wait').addEventListener('click', () => {
        if (sep) { say('이미 두 층으로 나뉘었다.'); return; }
        if (waitT) return; say('두 층으로 나뉠 때까지 기다리는 중…');
        waitT = setTimeout(() => { waitT = null; sep = true; draw(); say('밀도가 큰 물은 아래층, 작은 식용유는 위층! 마개를 열고 꼭지를 열자.'); }, 900);
      });
      O('tap').addEventListener('click', () => {
        if (!sep) { say('아직 섞여 있다. 두 층으로 나뉠 때까지 기다리자.'); return; }
        open = !open;
        if (open) { if (fw + fo === 0) { open = false; say('깔때기가 비었다.'); } else { timer = setInterval(drain, 50); say(fw > 0 ? '아래층(물)이 (가)로 빠져나온다.' : '꼭지를 열면 식용유가 (가)로 나온다!'); } }
        else { stop(); say(fw > 0 ? `꼭지를 닫았다. 물이 아직 남아 있다.` : A.o > 0 ? '(가)에 식용유가 조금 섞였다. 경계면 근처는 따로 받는 것이 좋다.' : '물만 (가)에 받았다. 이제 위층은 입구로 따르자.'); }
        draw();
      });
      O('pour').addEventListener('click', () => {
        if (open) { say('꼭지를 먼저 닫자.'); return; }
        if (!sep) { say('먼저 두 층으로 나뉘게 하자.'); return; }
        if (fw + fo === 0) { say('깔때기가 비었다.'); return; }
        B.w += fw; B.o += fo; const mix = fw > 0; fw = 0; fo = 0; draw();
        say(mix ? '물이 남아 있어서 (나)에 물과 식용유가 함께 들어갔다. 다시 해 보자.' : A.o > 0 ? '(나)에는 식용유만 들어갔지만 (가)에 식용유가 조금 섞였다. 꼭지를 조금 일찍 닫아 보자.' : '성공! (가) 물, (나) 식용유 — 밀도 차로 분리했다.');
      });
      O('reset').addEventListener('click', () => { stop(); if (waitT) { clearTimeout(waitT); waitT = null; } sep = false; open = false; fw = 60; fo = 40; A = {w: 0, o: 0}; B = {w: 0, o: 0}; draw(); say('물과 식용유 혼합물을 넣었다. 기다리기를 눌러 보자.'); });
      draw(); say('물과 식용유 혼합물을 넣었다. 기다리기를 눌러 보자.');
    }
  };
})();

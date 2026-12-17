/* 4-1-2 원자의 구조와 주기율표 — 실험실 (덱 접두어 ms2412) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  const EL = [null, ['H', '수소', 1, 1], ['He', '헬륨', 18, 1], ['Li', '리튬', 1, 2], ['Be', '베릴륨', 2, 2], ['B', '붕소', 13, 2], ['C', '탄소', 14, 2], ['N', '질소', 15, 2],
    ['O', '산소', 16, 2], ['F', '플루오린', 17, 2], ['Ne', '네온', 18, 2], ['Na', '나트륨', 1, 3], ['Mg', '마그네슘', 2, 3], ['Al', '알루미늄', 13, 3], ['Si', '규소', 14, 3],
    ['P', '인', 15, 3], ['S', '황', 16, 3], ['Cl', '염소', 17, 3], ['Ar', '아르곤', 18, 3], ['K', '칼륨', 1, 4], ['Ca', '칼슘', 2, 4]];

  window.DECK_LABS = {
    ms2412atom(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const TG = [['수소', 1, 0, 1], ['헬륨', 2, 2, 2], ['리튬', 3, 4, 3], ['탄소', 6, 6, 6], ['산소', 8, 8, 8]];
      let p = 0, n = 0, e = 0, t = 0, chk = false;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        T(g, 20, 34, `목표: ${TG[t][0]} 원자`, {size: 22, weight: 700});
        T(g, 540, 34, `양성자 ${TG[t][1]} · 중성자 ${TG[t][2]} · 전자 ${TG[t][3]}`, {size: 16, anchor: 'end', fill: '#5B6B7F'});
        const cx = 200, cy = 230;
        API.mk('circle', {cx, cy, r: 150, fill: 'none', stroke: '#9AA6B2', 'stroke-width': 2, 'stroke-dasharray': '8 6'}, g);
        const nuc = []; for (let k = 0; k < p; k++) nuc.push('p'); for (let k = 0; k < n; k++) nuc.splice(Math.min(nuc.length, 2 * k + 1), 0, 'n');
        nuc.forEach((kind, k) => { const a = k * 2.4, r = 11 * Math.sqrt(k); API.mk('circle', {cx: cx + r * Math.cos(a), cy: cy + r * Math.sin(a), r: 11, fill: kind === 'p' ? '#E35D5B' : '#B8C2CC', stroke: '#3B4A5E', 'stroke-width': 1.5}, g); });
        for (let k = 0; k < e; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / Math.max(e, 1); API.mk('circle', {cx: cx + 150 * Math.cos(a), cy: cy + 150 * Math.sin(a), r: 10, fill: '#4C7BD9', stroke: '#3B4A5E', 'stroke-width': 1.5}, g); }
        if (!p && !n && !e) T(g, cx, cy + 6, '입자를 넣어 보자', {size: 18, anchor: 'middle', fill: '#5B6B7F'});
        const nm = p >= 1 && p <= 20 ? EL[p][1] : '—';
        T(g, 380, 90, '원소', {size: 18, fill: '#5B6B7F'});
        T(g, 380, 126, nm, {size: 30, weight: 700});
        [['양성자', p, '#E35D5B'], ['중성자', n, '#B8C2CC'], ['전자', e, '#4C7BD9']].forEach(([lb, v, c], k) => {
          API.mk('circle', {cx: 390, cy: 176 + k * 40, r: 10, fill: c, stroke: '#3B4A5E', 'stroke-width': 1.5}, g);
          T(g, 408, 182 + k * 40, `${lb} ${v}개`, {size: 19});
        });
        T(g, 380, 314, p === e && p > 0 ? '전기적으로 중성' : p > 0 ? '중성이 아님' : '', {size: 18, weight: 700, fill: p === e ? '#2E7D32' : '#C62828'});
        if (chk) { const ok = p === TG[t][1] && n === TG[t][2] && e === TG[t][3]; T(g, 380, 360, ok ? '성공!' : '다시!', {size: 28, weight: 700, fill: ok ? '#2E7D32' : '#C62828'}); }
      }
      const step = (k, d) => () => {
        const v = {p, n, e}[k] + d;
        if (v < 0) return say('0개보다 적게 할 수 없다.');
        if (v > 10) return say('이 실험실에서는 10개까지만 넣을 수 있다.');
        if (k === 'p') p = v; else if (k === 'n') n = v; else e = v;
        chk = false; draw();
        if (k === 'p') say(p ? `양성자가 ${p}개이므로 ${jo(EL[p][1], '이', '가')} 된다. 양성자수가 원소의 종류를 정한다.` : '양성자가 없으면 원소를 정할 수 없다.');
        else if (k === 'n') say(`중성자 ${n}개. 중성자수를 바꾸어도 원소 이름은 그대로이다.`);
        else say(p === e ? `전자 ${e}개. 양성자수와 같아 전기적으로 중성이다.` : `전자 ${e}개. 원자는 양성자수와 전자 수가 같아야 한다.`);
      };
      ['p', 'n', 'e'].forEach(k => { O(k + '+').addEventListener('click', step(k, 1)); O(k + '-').addEventListener('click', step(k, -1)); });
      O('chk').addEventListener('click', () => {
        chk = true; draw(); const [nm, tp, tn, te] = TG[t];
        if (p === tp && n === tn && e === te) return say(`정답! 양성자가 ${tp}개인 원자는 ${nm} 원자이다. 양성자수와 전자 수가 같아 중성이다.`);
        if (p !== tp) return say(`양성자수가 ${tp}개여야 ${jo(nm, '이', '가')} 된다.`);
        if (e !== te) return say('원소는 맞다. 전자 수를 양성자수와 같게 맞추자.');
        say('원소는 맞다. 표의 중성자수에 맞추어 보자.');
      });
      O('nx').addEventListener('click', () => { t = (t + 1) % TG.length; p = n = e = 0; chk = false; draw(); say(`${jo(TG[t][0], '을', '를')} 만들어 보자.`); });
      draw(); say(`${jo(TG[0][0], '을', '를')} 만들어 보자.`);
    },

    ms2412pt(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const COLX = gr => gr <= 2 ? 20 + (gr - 1) * 62 : 204 + (gr - 13) * 58, ROWY = pe => 44 + (pe - 1) * 60;
      const QS = [['원자 번호 9번 원소를 눌러 보자.', [9]], ['나트륨과 성질이 비슷한 원소를 하나 눌러 보자.', [3, 19]], ['헬륨과 성질이 비슷한 원소를 하나 눌러 보자.', [10, 18]],
        ['양성자가 6개인 원소를 눌러 보자.', [6]], ['3주기 18족 원소를 눌러 보자.', [18]], ['염소와 같은 족이면서 2주기인 원소를 눌러 보자.', [9]]];
      let hi = null, sel = 0, q = -1, qok = 0;
      const say = m => { O('msg').textContent = m; };
      const inHi = z => hi && (hi[0] === 'g' ? EL[z][2] === hi[1] : EL[z][3] === hi[1]);
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        [1, 2, 13, 14, 15, 16, 17, 18].forEach(gr => T(g, COLX(gr) + 27, 30, `${gr}`, {size: 16, anchor: 'middle', fill: '#5B6B7F'}));
        T(g, 167, 30, '3–12', {size: 16, anchor: 'middle', fill: '#9AA6B2'});
        for (let z = 1; z <= 20; z++) {
          const [s, , gr, pe] = EL[z], x = COLX(gr), y = ROWY(pe), on = inHi(z), pk = sel === z;
          const r = API.mk('rect', {x, y, width: 54, height: 54, rx: 6, fill: on ? '#FFE9A8' : '#F6F8FB', stroke: pk ? '#E35D5B' : '#9AA6B2', 'stroke-width': pk ? 4 : 1.5, 'data-z': z, style: 'cursor:pointer'}, g);
          r.addEventListener('click', () => pick(z));
          const a = T(g, x + 4, y + 17, `${z}`, {size: 16, fill: '#5B6B7F'}), b = T(g, x + 27, y + 44, s, {size: 22, weight: 700, anchor: 'middle'});
          [a, b].forEach(el => { el.style.pointerEvents = 'none'; });
        }
        API.mk('rect', {x: 136, y: ROWY(4), width: 62, height: 54, rx: 6, fill: 'none', stroke: '#C8D0D8', 'stroke-dasharray': '5 4'}, g);
        API.mk('rect', {x: 20, y: 296, width: 520, height: 128, rx: 12, fill: '#F6F8FB', stroke: '#C8D0D8'}, g);
        if (q >= 0) { T(g, 36, 330, `문제 ${q + 1}`, {size: 18, weight: 700, fill: '#5B6B7F'}); T(g, 36, 362, QS[q][0], {size: 20, weight: 700}); T(g, 36, 400, `맞힌 수 ${qok}`, {size: 18}); }
        else if (sel) { const [s, nm, gr, pe] = EL[sel]; T(g, 36, 336, `${nm} (${s})`, {size: 26, weight: 700}); T(g, 36, 372, `원자 번호 ${sel} · 양성자 ${sel}개`, {size: 19}); T(g, 36, 404, `${gr}족 · ${pe}주기`, {size: 19}); }
        else T(g, 36, 366, '원소 칸을 눌러 보자.', {size: 20, fill: '#5B6B7F'});
      }
      function pick(z){
        sel = z;
        if (q >= 0) {
          const ok = QS[q][1].includes(z); if (ok) qok++;
          const [s, nm, gr, pe] = EL[z];
          const msg = ok ? `정답! ${nm}(${s}): ${gr}족 ${pe}주기 원소.` : `${nm}(${s}): ${gr}족 ${pe}주기 원소. 다시 생각해 보자.`;
          if (ok) { q = q + 1 < QS.length ? q + 1 : -1; }
          draw(); return say(ok && q < 0 ? `${msg} 문제를 모두 풀었다!` : msg);
        }
        draw(); const [s, nm, gr, pe] = EL[z];
        say(`${nm}(${s}): 원자 번호 ${z}, 양성자 ${z}개, ${gr}족 ${pe}주기.${z === 1 ? ' 수소는 1족이지만 다른 1족 원소와 성질이 다르다.' : ''}`);
      }
      const show = (k, v, txt) => () => { hi = [k, v]; draw(); say(txt); };
      O('g1').addEventListener('click', show('g', 1, '1족: 수소, 리튬, 나트륨, 칼륨. 리튬·나트륨·칼륨은 물과 활발하게 반응한다.'));
      O('g17').addEventListener('click', show('g', 17, '17족: 플루오린, 염소. 같은 세로줄이라 성질이 비슷하다.'));
      O('g18').addEventListener('click', show('g', 18, '18족: 헬륨, 네온, 아르곤. 기체이고 다른 물질과 잘 반응하지 않는다.'));
      O('p2').addEventListener('click', show('p', 2, '2주기: 리튬부터 네온까지 같은 가로줄에 있다.'));
      O('p3').addEventListener('click', show('p', 3, '3주기: 나트륨부터 아르곤까지 같은 가로줄에 있다.'));
      O('q').addEventListener('click', () => { q = 0; qok = 0; hi = null; sel = 0; draw(); say(QS[0][0]); });
      draw(); say('원소 칸을 눌러 정보를 보자.');
    },

    ms2412react(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const INFO = {
        Li: ['리튬', 1, 1, '물 위에서 기체가 생긴다.'], Na: ['나트륨', 1, 2, '물 위를 돌아다니며 기체가 생긴다.'], K: ['칼륨', 1, 3, '불꽃을 내며 기체가 생긴다.'],
        He: ['헬륨', 18, 0, '변화가 없다.'], Ne: ['네온', 18, 0, '변화가 없다.'], Ar: ['아르곤', 18, 0, '변화가 없다.']};
      const rec = {}; let cur = null, tick = 0, timer = null;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#FFFFFF'}, g);
        API.mk('rect', {x: 30, y: 60, width: 300, height: 220, rx: 10, fill: 'none', stroke: '#5B6B7F', 'stroke-width': 3}, g);
        API.mk('rect', {x: 33, y: 120, width: 294, height: 157, fill: '#CFE6F7'}, g);
        T(g, 180, 300, '물이 든 수조', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        if (cur) {
          const [nm, gr, lv] = INFO[cur];
          if (gr === 1) {
            const x = 180 + (lv >= 2 ? Math.sin(tick / 5) * 18 * (lv - 1) : 0);
            API.mk('rect', {x: x - 16, y: 108, width: 32, height: 16, rx: 4, fill: '#C9CED6', stroke: '#3B4A5E', 'stroke-width': 1.5}, g);
            if (lv === 3) API.mk('path', {d: `M${x - 12} 106 Q${x} ${70 - (tick % 6) * 3} ${x + 12} 106 Z`, fill: '#F7A23B', opacity: 0.9}, g);
            for (let k = 0; k < 4 * lv; k++) { const bx = x - 20 + ((k * 37 + tick * 7) % 40), by = 104 - ((tick * (2 + lv) + k * 13) % 40); API.mk('circle', {cx: bx, cy: by, r: 3 + (k % 3), fill: 'none', stroke: '#5B6B7F', 'stroke-width': 1.2}, g); }
          } else {
            API.mk('circle', {cx: 180, cy: 92, r: 26, fill: '#F3E3F7', stroke: '#8A5BA8', 'stroke-width': 2}, g);
            API.mk('line', {x1: 180, y1: 118, x2: 180, y2: 160, stroke: '#8A5BA8', 'stroke-width': 2}, g);
            T(g, 180, 98, nm, {size: 16, anchor: 'middle'});
          }
          T(g, 180, 44, `${nm} (${gr}족)`, {size: 20, weight: 700, anchor: 'middle'});
        } else T(g, 180, 44, '원소를 골라 넣어 보자', {size: 18, anchor: 'middle', fill: '#5B6B7F'});
        T(g, 352, 76, '관찰 기록', {size: 18, weight: 700});
        Object.keys(INFO).forEach((k, i) => {
          const y = 108 + i * 34, [nm, gr] = INFO[k];
          T(g, 352, y, `${nm}(${gr}족)`, {size: 17});
          T(g, 540, y, rec[k] === undefined ? '?' : rec[k] ? '기체 발생' : '변화 없음', {size: 17, anchor: 'end', weight: 700, fill: rec[k] === undefined ? '#9AA6B2' : rec[k] ? '#C62828' : '#1F6FB2'});
        });
        const n1 = ['Li', 'Na', 'K'].filter(k => rec[k] !== undefined).length, n18 = ['He', 'Ne', 'Ar'].filter(k => rec[k] !== undefined).length;
        if (n1 === 3 && n18 === 3) { T(g, 30, 350, '1족: 모두 물과 반응하여 기체가 생긴다.', {size: 18, weight: 700}); T(g, 30, 384, '18족: 모두 기체이고 잘 반응하지 않는다.', {size: 18, weight: 700}); T(g, 30, 418, '→ 같은 족 원소는 성질이 비슷하다.', {size: 18, weight: 700, fill: '#2E7D32'}); }
      }
      Object.keys(INFO).forEach(k => O(k).addEventListener('click', () => {
        cur = k; tick = 0; const [nm, gr, , obs] = INFO[k]; rec[k] = gr === 1;
        if (timer) clearInterval(timer);
        timer = setInterval(() => { tick++; draw(); if (tick > 60) { clearInterval(timer); timer = null; } }, 80);
        draw();
        const left = Object.keys(INFO).filter(x => rec[x] === undefined).length;
        say(`${nm}(${gr}족): ${obs}${left ? ` 남은 원소 ${left}개.` : ' 모두 관찰했다. 같은 족 원소의 공통점을 찾아보자.'}`);
      }));
      draw(); say('1족 원소와 18족 원소를 차례로 물에 넣어 보자.');
    }
  };
})();

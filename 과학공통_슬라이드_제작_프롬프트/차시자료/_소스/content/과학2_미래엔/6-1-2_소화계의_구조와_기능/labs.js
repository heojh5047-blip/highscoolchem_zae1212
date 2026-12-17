/* 6-1-2 소화계의 구조와 기능 — 실험실 (덱 접두어 ms2612) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };

  window.DECK_LABS = {
    /* 설명 → 그림에서 기관 누르기 */
    ms2612organ(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['침샘', ['침을 만들어 입안으로', '분비한다.']],
        ['식도', ['입에서 넘어온 음식물을', '위로 내려보낸다.']],
        ['위', ['위액을 분비하여', '단백질을 소화한다.']],
        ['간', ['쓸개즙을 만든다.']],
        ['쓸개', ['쓸개즙을 저장했다가', '작은창자로 분비한다.']],
        ['이자', ['녹말·단백질·지방을 분해하는', '소화효소가 모두 든', '소화액을 만든다.']],
        ['작은창자', ['융털을 통해 소화된', '영양소를 흡수한다.']],
        ['큰창자', ['찌꺼기에서 주로', '물을 흡수한다.']]];
      /* 기관: 이름, 그리기, 이름표 위치(몸 좌표) */
      const SH = {
        입: [g2 => API.mk('ellipse', {cx: 150, cy: 52, rx: 18, ry: 7, fill: '#E35D5B'}, g2), [150, 52]],
        침샘: [g2 => { const a = API.mk('g', {}, g2); API.mk('ellipse', {cx: 182, cy: 64, rx: 11, ry: 7, fill: '#F6C343'}, a); API.mk('ellipse', {cx: 118, cy: 64, rx: 11, ry: 7, fill: '#F6C343'}, a); return a; }, [182, 64]],
        식도: [g2 => API.mk('path', {d: 'M150 62 L150 150', stroke: '#E8A0A0', 'stroke-width': 12, 'stroke-linecap': 'round', fill: 'none'}, g2), [150, 110]],
        간: [g2 => API.mk('path', {d: 'M80 150 Q 70 205 140 205 L175 172 Q 160 142 80 150 Z', fill: '#A0522D'}, g2), [110, 172]],
        위: [g2 => API.mk('path', {d: 'M150 150 Q 218 132 216 185 Q 210 226 162 214 Q 186 194 158 174 Z', fill: '#F2A5A0'}, g2), [195, 180]],
        이자: [g2 => API.mk('rect', {x: 150, y: 222, width: 72, height: 16, rx: 8, fill: '#F6D365'}, g2), [186, 230]],
        큰창자: [g2 => API.mk('path', {d: 'M110 390 L110 258 L195 258 L195 390 L152 405 L150 425', stroke: '#C98A5A', 'stroke-width': 20, fill: 'none', 'stroke-linejoin': 'round'}, g2), [110, 330]],
        작은창자: [g2 => API.mk('path', {d: 'M128 280 h48 v14 h-48 v14 h48 v14 h-48 v14 h48 v14 h-48 v14 h48', stroke: '#F0B78A', 'stroke-width': 9, fill: 'none', 'stroke-linejoin': 'round'}, g2), [152, 315]],
        쓸개: [g2 => API.mk('ellipse', {cx: 140, cy: 205, rx: 9, ry: 13, fill: '#5DAA5D'}, g2), [140, 205]]};
      const ORDER = ['입', '침샘', '식도', '간', '위', '이자', '큰창자', '작은창자', '쓸개'];
      let i = 0, sc = 0, res = [], picked = null, hint = false;
      const say = m => { O('msg').textContent = m; };
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const b = API.mk('g', {transform: 'translate(-10,4)'}, g);
        API.mk('circle', {cx: 150, cy: 40, r: 40, fill: '#FCE3CF'}, b);
        API.mk('rect', {x: 60, y: 80, width: 180, height: 350, rx: 40, fill: '#FCE3CF'}, b);
        ORDER.forEach(k => {
          const el = SH[k][0](b); el.style.cursor = 'pointer';
          const on = picked === k || (hint && i < Q.length);
          if (picked === k) { el.setAttribute('stroke', '#E0A100'); if (!el.getAttribute('stroke-width') || +el.getAttribute('stroke-width') < 4) el.setAttribute('stroke-width', 4); }
          el.addEventListener('click', () => pick(k));
          const [hx, hy] = SH[k][1];
          const hit = API.mk('circle', {cx: hx, cy: hy, r: 14, fill: '#FFFFFF', 'fill-opacity': 0.01, style: 'cursor:pointer'}, b);
          hit.addEventListener('click', () => pick(k));
          if (on && (hint || picked === k)) {
            const [lx, ly] = SH[k][1];
            const lab = API.mk('g', {}, b);
            API.mk('rect', {x: lx - 34, y: ly - 13, width: 68, height: 24, rx: 6, fill: '#FFFFFF', 'fill-opacity': 0.9, stroke: '#3B4A5E', 'stroke-width': 1}, lab);
            T(lab, lx, ly + 5, k, {size: 16, anchor: 'middle', weight: 700});
            lab.style.pointerEvents = 'none';
          }
        });
        /* 오른쪽 문제 */
        for (let k = 0; k < Q.length; k++) API.mk('circle', {cx: 330 + k * 24, cy: 30, r: 7, fill: res[k] === undefined ? '#D5DBE2' : res[k] ? '#2E9E6A' : '#E35D5B'}, g);
        API.mk('rect', {x: 290, y: 55, width: 260, height: 170, rx: 14, fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 2}, g);
        if (i < Q.length) {
          T(g, 305, 88, `${i + 1}. 이 기관은?`, {size: 19, weight: 700, fill: '#2E7D32'});
          Q[i][1].forEach((l, j) => T(g, 305, 125 + j * 30, l, {size: 19}));
        } else {
          T(g, 420, 130, `끝! ${Q.length}개 중 ${sc}개`, {size: 24, anchor: 'middle', weight: 700, fill: '#2E7D32'});
          T(g, 420, 170, '처음으로를 눌러 다시', {size: 18, anchor: 'middle'});
        }
        T(g, 420, 270, '소화관: 입 → 식도 → 위 →', {size: 17, anchor: 'middle', fill: '#55606E'});
        T(g, 420, 296, '작은창자 → 큰창자 → 항문', {size: 17, anchor: 'middle', fill: '#55606E'});
      }
      function pick(k){
        if (i >= Q.length) return say('다 풀었다. 처음으로를 눌러 다시 해 보자.');
        const ans = Q[i][0], ok = k === ans;
        picked = k;
        if (res[i] === undefined) { res[i] = ok; if (ok) sc++; }
        if (ok) {
          say(`정답! ${jo(ans, '은', '는')} ${Q[i][1].join(' ')}`);
          i++; draw();
          setTimeout(() => { if (picked === k) { picked = null; draw(); } }, 1200);
        } else {
          draw(); say(`${jo(k, '이', '가')} 아니다. 다시 찾아보자.`);
        }
      }
      O('hint').addEventListener('click', () => { hint = !hint; O('hint').classList.toggle('on', hint); draw(); say(hint ? '기관 이름을 보여 준다.' : '이름을 숨겼다.'); });
      O('reset').addEventListener('click', () => { i = 0; sc = 0; res = []; picked = null; draw(); say('설명에 맞는 기관을 그림에서 눌러 보자.'); });
      draw(); say('설명에 맞는 기관을 그림에서 눌러 보자.');
    },

    /* 침의 소화 작용 가상 실험 */
    ms2612saliva(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let t = 0, timer = null, iod = null, ben = null;
      const say = m => { O('msg').textContent = m; };
      const bathed = () => t >= 10;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const heat = ben !== null;
        API.mk('rect', {x: 50, y: 140, width: 300, height: 120, rx: 10, fill: heat ? '#F9D9C9' : t > 0 ? '#D6ECF8' : '#EEF1F5', stroke: '#9AA6B2', 'stroke-width': 2}, g);
        T(g, 200, 250, heat ? '뜨거운 물 80～90 ℃' : t > 0 ? '물 37 ℃' : '물에 담그기 전', {size: 16, anchor: 'middle', fill: '#55606E'});
        [[130, '(가)', '녹말＋증류수', 0], [270, '(나)', '녹말＋침', 1]].forEach(([x, nm, ct, k]) => {
          let col = '#F4F1E6';
          if (ben !== null) col = k === 1 && ben ? '#D9622B' : '#3E7CC9';
          API.mk('rect', {x: x - 18, y: 60, width: 36, height: 170, rx: 18, fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 2.5}, g);
          API.mk('rect', {x: x - 15, y: 120, width: 30, height: 107, rx: 14, fill: col}, g);
          T(g, x, 48, nm, {size: 20, anchor: 'middle', weight: 700});
          T(g, x, 290, ct, {size: 17, anchor: 'middle'});
        });
        /* 시계 */
        API.mk('circle', {cx: 460, cy: 110, r: 50, fill: '#FFFFFF', stroke: '#3B4A5E', 'stroke-width': 2.5}, g);
        const a = (t / 10) * 2 * Math.PI;
        API.mk('path', {d: `M460 110 L460 60 A50 50 0 ${t > 5 ? 1 : 0} 1 ${460 + 50 * Math.sin(a)} ${110 - 50 * Math.cos(a)} Z`, fill: t ? '#BFE3CF' : 'none'}, g);
        T(g, 460, 118, `${t}분`, {size: 22, anchor: 'middle', weight: 700});
        T(g, 460, 186, '담근 시간', {size: 16, anchor: 'middle', fill: '#55606E'});
        /* 받침 유리 */
        T(g, 280, 322, '받침 유리 (아이오딘 반응)', {size: 16, anchor: 'middle', fill: '#55606E'});
        [[200, '(가)', 0], [360, '(나)', 1]].forEach(([x, nm, k]) => {
          API.mk('rect', {x: x - 70, y: 335, width: 140, height: 60, rx: 6, fill: '#EAF2F8', stroke: '#9AA6B2', 'stroke-width': 2}, g);
          let col = null;
          if (iod !== null) col = k === 1 && iod ? '#B5813A' : '#27306B';
          if (col) API.mk('circle', {cx: x, cy: 365, r: 18, fill: col}, g);
          T(g, x, 422, nm, {size: 17, anchor: 'middle', weight: 700});
        });
      }
      O('bath').addEventListener('click', () => {
        if (ben !== null) return say('베네딕트 용액을 이미 넣었다. 처음으로를 눌러 다시 해 보자.');
        if (timer) return;
        if (bathed()) return say('이미 10분 동안 담가 두었다.');
        say('35～40 ℃ 물에 담가 두는 중… (체온과 비슷한 온도)');
        timer = setInterval(() => { t++; draw(); if (t >= 10) { clearInterval(timer); timer = null; say('10분이 지났다. 이제 아이오딘 반응과 베네딕트 반응으로 확인해 보자.'); } }, 180);
      });
      O('iod').addEventListener('click', () => {
        if (timer) return say('담가 두는 중이다. 잠시 기다리자.');
        iod = bathed(); draw();
        say(iod ? '(가) 청람색, (나) 변화 없음 → (나)의 녹말은 침에 의해 분해되었다.' : '(가), (나) 모두 청람색 → 아직 녹말이 그대로 있다. 물에 담가 둔 뒤 다시 해 보자.');
      });
      O('ben').addEventListener('click', () => {
        if (timer) return say('담가 두는 중이다. 잠시 기다리자.');
        ben = bathed(); draw();
        say(ben ? '가열했더니 (가) 변화 없음, (나) 황적색 → (나)에서 녹말이 당분(엿당)으로 분해되었다.' : '(가), (나) 모두 변화 없음 → 아직 당분이 생기지 않았다. 처음으로 돌아가 물에 먼저 담가 보자.');
      });
      O('reset').addEventListener('click', () => { if (timer) { clearInterval(timer); timer = null; } t = 0; iod = null; ben = null; draw(); say('먼저 시험관을 35～40 ℃ 물에 담가 보자.'); });
      draw(); say('먼저 시험관을 35～40 ℃ 물에 담가 보자.');
    },

    /* 영양소의 소화 여행 */
    ms2612trip(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const ST = [['입', '침'], ['위', '위액'], ['작은창자', '이자액·쓸개즙']];
      const NU = ['녹말', '단백질', '지방'];
      /* 각 기관에서: [소화효소, 단계 변화 후 수준] */
      const ACT = [
        [['아밀레이스', 1], [null, 0], ['아밀레이스', 2]],
        [[null, 0], ['펩신 (염산이 도움)', 1], ['트립신', 2]],
        [[null, 0], [null, 0], ['라이페이스 (쓸개즙이 도움)', 2]]];
      const NAME = [['녹말', '녹말 일부 ＋ 엿당', '포도당'], ['단백질', '더 작게 분해된 단백질', '아미노산'], ['지방', '', '지방산 ＋ 모노글리세라이드']];
      const PC = ['#7B3FA0', '#3E7CC9', '#2E9E6A', '#E35D5B'];
      let n = -1, s = -1;
      const say = m => { O('msg').textContent = m; };
      const lvAt = () => { let lv = 0; for (let k = 0; k <= Math.min(s, 2); k++) if (ACT[n][k][0]) lv = Math.max(lv, ACT[n][k][1]); return lv; };
      const bead = (x, y, c) => API.mk('circle', {cx: x, cy: y, r: 12, fill: c, stroke: '#3B4A5E', 'stroke-width': 1.5}, g);
      const link = (x1, x2, y) => API.mk('line', {x1, y1: y, x2, y2: y, stroke: '#3B4A5E', 'stroke-width': 3}, g);
      const tail = (x, y) => API.mk('path', {d: `M${x} ${y} l14 -8 l14 8 l14 -8 l14 8 l14 -8`, stroke: '#D9622B', 'stroke-width': 4, fill: 'none'}, g);
      function mol(lv){
        const y = 230, c = k => n === 0 ? '#F6C343' : PC[k % 4];
        if (n === 2) {
          if (lv < 2) { API.mk('rect', {x: 200, y: y - 40, width: 18, height: 80, rx: 4, fill: '#F6D365', stroke: '#3B4A5E', 'stroke-width': 1.5}, g); [-28, 0, 28].forEach(d => tail(218, y + d)); }
          else { API.mk('rect', {x: 150, y: y - 40, width: 18, height: 80, rx: 4, fill: '#F6D365', stroke: '#3B4A5E', 'stroke-width': 1.5}, g); tail(168, y); tail(290, y - 20); tail(290, y + 25); }
          return;
        }
        if (lv === 0) { link(175, 385, y); for (let k = 0; k < 8; k++) bead(175 + k * 30, y, c(k)); }
        else if (lv === 1) {
          if (n === 0) { link(130, 220, y); for (let k = 0; k < 4; k++) bead(130 + k * 30, y, c(k)); [[290, y - 25], [290, y + 25], [380, y - 25], [380, y + 25]].forEach(([x, yy]) => { link(x, x + 26, yy); bead(x, yy, c(0)); bead(x + 26, yy, c(0)); }); }
          else { link(130, 220, y); link(320, 410, y); for (let k = 0; k < 4; k++) { bead(130 + k * 30, y, c(k)); bead(320 + k * 30, y, c(k + 4)); } }
        } else { for (let k = 0; k < 8; k++) bead(140 + k * 40, y + (k % 2 ? 18 : -18), c(k)); }
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        ST.forEach(([nm, juice], k) => {
          const x = 15 + k * 180, on = s === k;
          API.mk('rect', {x, y: 20, width: 160, height: 80, rx: 12, fill: on ? '#FFF6C7' : '#FFFFFF', stroke: on ? '#E0A100' : '#9AA6B2', 'stroke-width': on ? 3 : 2}, g);
          T(g, x + 80, 54, nm, {size: 21, anchor: 'middle', weight: 700});
          T(g, x + 80, 82, juice, {size: 16, anchor: 'middle', fill: '#55606E'});
          if (k < 2) API.mk('path', {d: `M${x + 163} 60 l14 0 m-6 -6 l6 6 l-6 6`, stroke: '#3B4A5E', 'stroke-width': 2.5, fill: 'none'}, g);
        });
        API.mk('rect', {x: 40, y: 140, width: 480, height: 180, rx: 14, fill: '#FFFFFF', stroke: '#C8D0D8', 'stroke-width': 2}, g);
        if (n < 0) { T(g, 280, 236, '영양소를 골라 보자.', {size: 20, anchor: 'middle', fill: '#55606E'}); return; }
        const lv = lvAt();
        mol(lv);
        T(g, 280, 300, NAME[n][lv], {size: 19, anchor: 'middle', weight: 700});
        const where = s < 0 ? '음식물 속 (먹기 전)' : s > 2 ? '작은창자 융털로 흡수!' : `${ST[s][0]}: ${ACT[n][s][0] || '이 영양소를 분해하는 효소 없음'}`;
        API.mk('rect', {x: 40, y: 345, width: 480, height: 50, rx: 10, fill: s > 2 ? '#E7F5EC' : '#F0F3F7'}, g);
        T(g, 280, 377, where, {size: 19, anchor: 'middle', weight: s > 2 ? 700 : 400, fill: s > 2 ? '#2E7D32' : API.COL.ink});
      }
      NU.forEach((nm, k) => O('n' + k).addEventListener('click', () => {
        n = k; s = -1; NU.forEach((_, j) => O('n' + j).classList.toggle('on', j === k)); draw();
        say(`${jo(nm, '이', '가')} 든 음식물을 먹었다. 다음 기관으로 보내 보자.`);
      }));
      O('go').addEventListener('click', () => {
        if (n < 0) return say('먼저 영양소를 골라 보자.');
        if (s > 2) return say('소화와 흡수가 끝났다. 다른 영양소를 골라 보자.');
        s++; draw();
        if (s > 2) return say(`최종 소화 산물(${NAME[n][2]})이 작은창자 융털을 통해 흡수된다.`);
        const [enz, lv] = ACT[n][s], nm = NU[n], org = ST[s][0];
        say(n === 0 && s === 2 ? '작은창자에서 아밀레이스가 녹말을 엿당으로 분해하고, 엿당은 최종적으로 포도당으로 분해된다.' : enz ? `${org}에서 ${jo(enz.split(' ')[0], '이', '가')} ${jo(nm, '을', '를')} 분해한다 → ${NAME[n][lv]}` : `${org}에서는 ${jo(nm, '이', '가')} 분해되지 않는다.`);
      });
      O('reset').addEventListener('click', () => { n = -1; s = -1; NU.forEach((_, j) => O('n' + j).classList.remove('on')); draw(); say('녹말, 단백질, 지방 중 하나를 골라 보자.'); });
      draw(); say('녹말, 단백질, 지방 중 하나를 골라 보자.');
    }
  };
})();

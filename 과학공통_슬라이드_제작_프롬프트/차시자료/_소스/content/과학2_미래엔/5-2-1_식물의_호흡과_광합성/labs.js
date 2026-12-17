/* 5-2-1 식물의 호흡과 광합성 — 실험실 (덱 접두어 ms2521) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };

  window.DECK_LABS = {
    /* 시각에 따른 광합성량·호흡량과 기체 출입 */
    ms2521day(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      let h = 12, timer = null;
      const say = m => { O('msg').textContent = m; };
      const light = t => (t > 6 && t < 18) ? Math.sin(Math.PI * (t - 6) / 12) : 0;
      const P = t => 10 * light(t), R = 3;
      const hh = t => t === 0 ? '밤 12시' : t === 12 ? '낮 12시' : `${t < 12 ? '오전' : '오후'} ${t % 12}시`;
      function arrow(x1, y1, x2, y2, col, w){
        API.mk('line', {x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, g);
        const a = Math.atan2(y2 - y1, x2 - x1), s = 6 + w * 1.2;
        API.mk('polygon', {points: `${x2},${y2} ${x2 - s * Math.cos(a - 0.5)},${y2 - s * Math.sin(a - 0.5)} ${x2 - s * Math.cos(a + 0.5)},${y2 - s * Math.sin(a + 0.5)}`, fill: col}, g);
      }
      function draw(){
        g.innerHTML = '';
        const L = light(h), day = L > 0;
        API.mk('rect', {x: 0, y: 0, width: 560, height: 260, rx: 14, fill: day ? `rgb(${Math.round(200 + 55 * L)},${Math.round(220 + 25 * L)},${Math.round(240 - 30 * L)})` : '#2E3A55'}, g);
        API.mk('rect', {x: 0, y: 230, width: 560, height: 30, fill: '#9A7B4F'}, g);
        if (day) API.mk('circle', {cx: 60 + (h - 6) / 12 * 440, cy: 140 - 100 * L, r: 24, fill: '#F6C343'}, g);
        else API.mk('circle', {cx: 480, cy: 50, r: 20, fill: '#F2F2E0'}, g);
        T(g, 20, 34, hh(h), {size: 22, weight: 700, fill: day ? API.COL.ink : '#FFFFFF'});
        API.mk('line', {x1: 280, y1: 230, x2: 280, y2: 130, stroke: '#2F6B2A', 'stroke-width': 6}, g);
        [[250, 160, -1], [310, 145, 1]].forEach(([x, y, d]) => API.mk('ellipse', {cx: x, cy: y, rx: 32, ry: 13, fill: '#5CAA4E', stroke: '#2F6B2A', 'stroke-width': 2, transform: `rotate(${d * -20} ${x} ${y})`}, g));
        const net = P(h) - R, wc = day ? API.COL.ink : '#FFFFFF';
        if (Math.abs(net) > 0.3) {
          const inGas = net > 0 ? '이산화 탄소' : '산소', outGas = net > 0 ? '산소' : '이산화 탄소', w = Math.min(10, 2 + Math.abs(net));
          arrow(110, 120, 205, 150, '#5B8DD9', w); T(g, 40, 108, `${inGas} 흡수`, {size: 18, weight: 700, fill: wc});
          arrow(355, 150, 450, 120, '#2E9E6A', w); T(g, 520, 108, `${outGas} 방출`, {size: 18, weight: 700, anchor: 'end', fill: wc});
        } else T(g, 280, 100, '드나드는 기체가 거의 없다', {size: 18, anchor: 'middle', weight: 700, fill: wc});
        /* 막대 */
        T(g, 30, 296, '광합성량', {size: 18, weight: 700});
        API.mk('rect', {x: 130, y: 280, width: 400, height: 22, rx: 6, fill: '#E1E6EC'}, g);
        API.mk('rect', {x: 130, y: 280, width: Math.max(0, P(h) * 40), height: 22, rx: 6, fill: '#2E9E6A'}, g);
        T(g, 30, 336, '호흡량', {size: 18, weight: 700});
        API.mk('rect', {x: 130, y: 320, width: 400, height: 22, rx: 6, fill: '#E1E6EC'}, g);
        API.mk('rect', {x: 130, y: 320, width: R * 40, height: 22, rx: 6, fill: '#F0A35E'}, g);
        /* 시각 눈금 */
        API.mk('line', {x1: 40, y1: 390, x2: 520, y2: 390, stroke: '#9AA6B2', 'stroke-width': 3}, g);
        for (let t = 0; t <= 21; t += 3) {
          const x = 40 + t / 24 * 480;
          API.mk('circle', {cx: x, cy: 390, r: t === h ? 9 : 5, fill: t === h ? '#2E7D32' : '#9AA6B2'}, g);
          T(g, x, 420, `${t}시`, {size: 16, anchor: 'middle', fill: t === h ? API.COL.ink : '#5B6B7F', weight: t === h ? 700 : 400});
        }
      }
      function explain(){
        const p = P(h);
        if (p === 0) return say(`${hh(h)}: 빛이 없어 광합성은 일어나지 않고 호흡만 일어난다. 산소를 흡수하고 이산화 탄소를 방출한다.`);
        if (p > R + 0.3) return say(`${hh(h)}: 광합성과 호흡이 함께 일어나지만 광합성이 더 많다. 이산화 탄소를 흡수하고 산소를 방출한다.`);
        if (p < R - 0.3) return say(`${hh(h)}: 빛이 약해 광합성이 호흡보다 적다. 산소를 흡수하고 이산화 탄소를 방출한다.`);
        return say(`${hh(h)}: 광합성량과 호흡량이 비슷해 겉으로 드나드는 기체가 거의 없다.`);
      }
      const go = d => { h = (h + d + 24) % 24; draw(); explain(); };
      O('prev').addEventListener('click', () => go(-3));
      O('next').addEventListener('click', () => go(3));
      O('play').addEventListener('click', () => {
        if (timer) { clearInterval(timer); timer = null; O('play').classList.remove('on'); return say('재생을 멈추었다.'); }
        O('play').classList.add('on'); h = 0; draw(); explain();
        timer = setInterval(() => { if (h >= 21) { clearInterval(timer); timer = null; O('play').classList.remove('on'); return say('하루 재생 끝! 호흡량 막대는 하루 내내 그대로였다. 호흡은 낮과 밤에 관계없이 항상 일어난다.'); } go(3); }, 1200);
      });
      draw(); explain();
    },

    /* 붙임딱지: 광합성과 호흡의 관계 그림 */
    ms2521stick(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const W = ['이산화 탄소', '물', '포도당', '산소', '빛에너지', '에너지', '엽록체', '마이토콘드리아'];
      /* 빈칸: [x, y, 허용 단어, 짝 그룹] */
      const SLOT = [
        [140, 232, ['엽록체']], [420, 232, ['마이토콘드리아']],
        [80, 40, ['빛에너지']], [480, 40, ['에너지']],
        [280, 38, ['포도당', '산소'], 'up'], [280, 78, ['포도당', '산소'], 'up'],
        [280, 330, ['이산화 탄소', '물'], 'dn'], [280, 370, ['이산화 탄소', '물'], 'dn']];
      let fill = [], cur = 0;
      const say = m => { O('msg').textContent = m; };
      function box(i){
        const [x, y] = SLOT[i], f = fill[i];
        API.mk('rect', {x: x - 72, y: y - 19, width: 144, height: 34, rx: 8, fill: f ? '#FFF6C7' : '#FFFFFF', stroke: i === cur ? '#E0A100' : '#9AA6B2', 'stroke-width': i === cur ? 4 : 2, 'stroke-dasharray': f ? '' : '5 4'}, g);
        T(g, x, y + 5, f || '?', {size: f && f.length > 5 ? 16 : 17, anchor: 'middle', weight: 700, fill: f ? API.COL.ink : '#9AA6B2'});
      }
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('ellipse', {cx: 140, cy: 195, rx: 110, ry: 90, fill: '#BFE3B0', stroke: '#2F6B2A', 'stroke-width': 3}, g);
        API.mk('ellipse', {cx: 420, cy: 195, rx: 110, ry: 90, fill: '#FBD7B5', stroke: '#B5651D', 'stroke-width': 3}, g);
        T(g, 140, 185, '광합성', {size: 20, anchor: 'middle', weight: 700, fill: '#2F6B2A'});
        T(g, 420, 185, '호흡', {size: 20, anchor: 'middle', weight: 700, fill: '#8A4A12'});
        API.mk('path', {d: 'M200 130 Q 280 100 360 130', fill: 'none', stroke: '#2E9E6A', 'stroke-width': 4}, g);
        API.mk('path', {d: 'M360 275 Q 280 320 200 275', fill: 'none', stroke: '#5B6B7F', 'stroke-width': 4}, g);
        API.mk('polygon', {points: '360,130 346,117 344,133', fill: '#2E9E6A'}, g);
        API.mk('polygon', {points: '200,275 214,288 216,272', fill: '#5B6B7F'}, g);
        API.mk('line', {x1: 95, y1: 60, x2: 120, y2: 105, stroke: '#D9A100', 'stroke-width': 4}, g);
        API.mk('line', {x1: 440, y1: 105, x2: 465, y2: 60, stroke: '#C62828', 'stroke-width': 4}, g);
        SLOT.forEach((_, i) => box(i));
        const n = fill.filter(Boolean).length;
        T(g, 280, 420, n === SLOT.length ? '완성! 광합성과 호흡은 물질을 주고받는다.' : `붙인 딱지 ${n} / ${SLOT.length}`, {size: 18, anchor: 'middle', weight: 700, fill: n === SLOT.length ? '#2E7D32' : API.COL.ink});
      }
      const HINT = ['광합성이 일어나는 곳', '호흡이 일어나는 곳', '광합성에 흡수되는 에너지', '호흡으로 얻는 에너지', '광합성에서 생성되어 호흡에 쓰이는 물질', '광합성에서 생성되어 호흡에 쓰이는 물질', '호흡에서 생성되어 광합성에 쓰이는 물질', '호흡에서 생성되어 광합성에 쓰이는 물질'];
      W.forEach((w, k) => O('w' + k).addEventListener('click', () => {
        if (cur >= SLOT.length) return say('다 붙였다. 처음으로를 눌러 다시 해 보자.');
        const [, , ok, grp] = SLOT[cur];
        const used = grp ? SLOT.map((s, i) => s[3] === grp ? fill[i] : null).filter(Boolean) : [];
        if (!ok.includes(w) || used.includes(w)) return say(`${jo(w, '은', '는')} 여기에 맞지 않다. 힌트: ${HINT[cur]}`);
        fill[cur] = w; cur++; draw();
        say(cur >= SLOT.length ? '완성! 광합성의 산물(포도당, 산소)은 호흡에 쓰이고, 호흡의 산물(이산화 탄소, 물)은 광합성에 쓰인다.' : `정답! 다음 빈칸: ${HINT[cur]}`);
      }));
      O('reset').addEventListener('click', () => { fill = []; cur = 0; draw(); say(`노란 빈칸부터 채워 보자. 힌트: ${HINT[0]}`); });
      draw(); say(`노란 빈칸부터 채워 보자. 힌트: ${HINT[0]}`);
    }
  };
})();

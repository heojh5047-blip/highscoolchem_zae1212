/* 3-2-3 해양 표층 순환 — 실험실 (덱 접두어 ms3323) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  function arrow(API, g, x1, y1, x2, y2, col, w){
    API.mk('line', {x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round'}, g);
    const a = Math.atan2(y2 - y1, x2 - x1), h = 6 + w * 2;
    API.mk('path', {d: `M${x2} ${y2} L${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} L${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)} Z`, fill: col}, g);
  }

  window.DECK_LABS = {
    /* 선풍기와 필름 조각 */
    ms3323fan(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const cx = 280, cy = 225, a = 160, b = 100;
      let f1 = false, f2 = false, th = -2.4, trail = [], time = 0;
      const say = s => { O('msg').textContent = s; };
      const pos = t => [cx + a * Math.cos(t), cy + b * Math.sin(t)];
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        API.mk('rect', {x: 60, y: 70, width: 440, height: 310, rx: 12, fill: '#D8ECFA', stroke: '#5B6B7F', 'stroke-width': 3}, g);
        const fan = (x, y, on, dir, lab, ly) => {
          API.mk('rect', {x: x - 16, y: y - 22, width: 32, height: 44, rx: 6, fill: on ? '#2E9E6A' : '#9AA5B1'}, g);
          T(g, x, ly, lab, {size: 16, anchor: 'middle', weight: 700});
          if (on) for (let i = -1; i <= 1; i++) arrow(API, g, x + dir * 30, y + i * 14, x + dir * 110, y + i * 14, '#2E9E6A', 3);
        };
        fan(34, 120, f1, 1, '선풍기 1', 60); fan(526, 330, f2, -1, '선풍기 2', 404);
        if (trail.length > 1) API.mk('path', {d: 'M' + trail.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L'), fill: 'none', stroke: '#3E7CC2', 'stroke-width': 3, 'stroke-dasharray': '8 6'}, g);
        const [x, y] = pos(th);
        API.mk('rect', {x: x - 16, y: y - 11, width: 32, height: 22, rx: 3, fill: '#F2C14E', stroke: '#B08A2E', 'stroke-width': 2}, g);
        T(g, 280, 30, `지난 시간: ${time} 초`, {size: 19, anchor: 'middle', weight: 700});
        T(g, 250, 410, '수조를 위에서 본 모습', {size: 16, anchor: 'middle', fill: '#5B6B7F'});
        O('f1').classList.toggle('on', f1); O('f2').classList.toggle('on', f2);
      }
      O('f1').addEventListener('click', () => { f1 = !f1; draw(); say(`선풍기 1을 ${f1 ? '켰다' : '껐다'}. 2초 지나기를 눌러 보자.`); });
      O('f2').addEventListener('click', () => { f2 = !f2; draw(); say(`선풍기 2를 ${f2 ? '켰다' : '껐다'}. 2초 지나기를 눌러 보자.`); });
      O('run').addEventListener('click', () => {
        if (!trail.length) trail.push(pos(th));
        for (let i = 0; i < 20; i++) {
          const top = Math.sin(th) < 0;
          const v = (top ? (f1 ? 80 : (f2 ? 18 : 0)) : (f2 ? 80 : (f1 ? 18 : 0)));
          th += v * 0.1 / 130; trail.push(pos(th));
        }
        time += 2; draw();
        if (!f1 && !f2) say('바람이 없으니 물도 필름 조각도 움직이지 않는다.');
        else if (f1 && f2) say('바람이 부는 방향으로 물이 계속 흐르며 필름 조각이 수조를 빙 돈다(시계 방향). 해류가 생기는 원리이다.');
        else say('선풍기 하나만 켜도 바람 쪽 물이 바람 방향으로 흐르지만, 반대쪽은 느리게 흐른다.');
      });
      O('reset').addEventListener('click', () => { f1 = f2 = false; th = -2.4; trail = []; time = 0; draw(); say('선풍기를 켜고 2초 지나기를 눌러 보자.'); });
      draw(); say('선풍기를 켜고 2초 지나기를 눌러 보자.');
    },

    /* 바람으로 북태평양 표층 순환 만들기 */
    ms3323gyre(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Y = la => 50 + (65 - la) * 5.2;
      let st = 0, heat = false;
      const MSG = [
        '북태평양이다. 왼쪽은 아시아, 오른쪽은 북아메리카이다. 다음 단계를 눌러 보자.',
        '위도 0°~30°에는 무역풍이 분다. 바람을 따라 해수가 동쪽에서 서쪽으로 흐른다: 북적도 해류.',
        '북적도 해류가 아시아 대륙에 막혀 북쪽으로 방향을 바꾼다: 쿠로시오 해류(따뜻한 해류).',
        '위도 30°~60°에는 편서풍이 분다. 해수가 서쪽에서 동쪽으로 흐른다: 북태평양 해류.',
        '북아메리카 대륙에 막혀 남쪽으로 흐른다: 캘리포니아 해류(차가운 해류). 시계 방향 순환이 완성되었다!'
      ];
      const say = s => { O('msg').textContent = s; };
      const ROUTE = [[440, 14], [300, 14], [180, 14], [150, 22], [150, 32], [170, 42], [260, 44], [380, 44], [420, 38], [435, 28], [425, 18]];
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#CFE3F5'}, g);
        API.mk('path', {d: `M0 0 L150 0 L140 ${Y(50)} L120 ${Y(40)} L112 ${Y(33)} L118 ${Y(22)} L100 ${Y(10)} L70 ${Y(-5)} L0 ${Y(-5)} Z`, fill: '#E8E2D6', stroke: '#8A8270', 'stroke-width': 1.5}, g);
        API.mk('path', {d: `M560 0 L420 0 L425 ${Y(55)} L445 ${Y(45)} L450 ${Y(35)} L465 ${Y(25)} L490 ${Y(15)} L520 ${Y(5)} L560 ${Y(0)} Z`, fill: '#E8E2D6', stroke: '#8A8270', 'stroke-width': 1.5}, g);
        T(g, 16, 40, '아시아', {size: 18, weight: 700}); T(g, 544, 40, '북아메리카', {size: 18, anchor: 'end', weight: 700});
        [0, 30, 60].forEach(la => { API.mk('line', {x1: 0, y1: Y(la), x2: 560, y2: Y(la), stroke: '#5B6B7F', 'stroke-width': 1.5, 'stroke-dasharray': '6 5'}, g); T(g, 8, Y(la) - 6, `${la}°N`, {size: 16}); });
        const W = '#2E9E6A', WARM = '#D9480F', COLD = '#1F5FA8', NEU = '#6B4FA0';
        if (st >= 1) { [230, 330].forEach(x => arrow(API, g, x + 40, Y(6), x - 20, Y(6), W, 3)); T(g, 420, Y(6) + 6, '무역풍', {size: 17, anchor: 'middle', fill: '#2E7D4F', weight: 700});
          arrow(API, g, 430, Y(14), 180, Y(14), WARM, 7); T(g, 300, Y(14) + 30, '북적도 해류', {size: 18, anchor: 'middle', weight: 700}); }
        if (st >= 2) { API.mk('path', {d: `M165 ${Y(15)} Q135 ${Y(28)} 165 ${Y(41)}`, fill: 'none', stroke: WARM, 'stroke-width': 7}, g); arrow(API, g, 160, Y(39), 172, Y(42), WARM, 7); T(g, 172, Y(30), '쿠로시오', {size: 18, weight: 700}); T(g, 172, Y(30) + 22, '해류', {size: 18, weight: 700}); }
        if (st >= 3) { [230, 330].forEach(x => arrow(API, g, x - 20, Y(52), x + 40, Y(52), W, 3)); T(g, 300, Y(55) - 4, '편서풍', {size: 17, anchor: 'middle', fill: '#2E7D4F', weight: 700});
          arrow(API, g, 185, Y(44), 395, Y(44), NEU, 7); T(g, 290, Y(44) + 30, '북태평양 해류', {size: 18, anchor: 'middle', weight: 700}); }
        if (st >= 4) { API.mk('path', {d: `M410 ${Y(43)} Q445 ${Y(30)} 430 ${Y(17)}`, fill: 'none', stroke: COLD, 'stroke-width': 7}, g); arrow(API, g, 434, Y(21), 428, Y(16), COLD, 7); T(g, 410, Y(30), '캘리포니아', {size: 18, anchor: 'end', weight: 700}); T(g, 410, Y(30) + 22, '해류', {size: 18, anchor: 'end', weight: 700}); }
        if (heat) ROUTE.forEach(([x, la], i) => { const f = i <= 5 ? 0 : Math.min(1, (i - 5) / 5); API.mk('circle', {cx: x, cy: Y(la), r: 9, fill: `rgb(${Math.round(217 - f * 186)},${Math.round(72 + f * 23)},${Math.round(15 + f * 153)})`, stroke: '#FFFFFF', 'stroke-width': 2}, g); });
        T(g, 280, 425, `단계 ${st} / 4`, {size: 16, anchor: 'middle', fill: '#5B6B7F'});
      }
      O('next').addEventListener('click', () => { if (st >= 4) return say('순환이 완성되었다. 따뜻한 물 따라가기를 눌러 보자.'); st++; heat = false; draw(); say(MSG[st]); });
      O('heat').addEventListener('click', () => {
        if (st < 4) return say('먼저 다음 단계를 눌러 순환을 완성해 보자.');
        heat = true; draw();
        say('저위도에서 데워진 물(빨강)이 쿠로시오 해류를 타고 고위도로 가며 열을 내놓고 식는다(파랑). 해류는 저위도의 열에너지를 고위도로 운반한다.');
      });
      O('reset').addEventListener('click', () => { st = 0; heat = false; draw(); say(MSG[0]); });
      draw(); say(MSG[0]);
    }
  };
})();

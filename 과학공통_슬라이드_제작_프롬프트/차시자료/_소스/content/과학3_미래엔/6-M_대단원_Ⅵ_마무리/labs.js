/* 6-M 대단원 Ⅵ 마무리 — 실험실 (덱 접두어 ms369) */
(() => {
  const mkT = API => (par, x, y, str, o = {}) => { const t = API.mk('text', {x, y, 'font-size': o.size || 18, 'text-anchor': o.anchor || 'start', fill: o.fill || API.COL.ink, 'font-weight': o.weight || 400}, par); t.textContent = str; return t; };
  const mkRnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  window.DECK_LABS = {

    /* 블록 코딩 교배기 */
    ms369code(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const PAR = [[['R', 'r'], ['R', 'r']], [['R', 'r'], ['r', 'r']], [['R', 'R'], ['r', 'r']]], TH = [[1, 2, 1], [0, 1, 1], [0, 1, 0]];
      let pi = 0, rnd = mkRnd(4242), cnt = [0, 0, 0], last = null;
      function draw(){
        g.innerHTML = '';
        API.mk('rect', {x: 0, y: 0, width: 560, height: 440, rx: 14, fill: '#F6F8FB'}, g);
        const [p1, p2] = PAR[pi];
        const V = [['부모 1', p1.join(', ')], ['부모 2', p2.join(', ')], ['유전자 1', last ? last[0] : '-'], ['유전자 2', last ? last[1] : '-'], ['자손의 유전자형', last ? last[2] : '-'], ['자손의 표현형', last ? last[3] : '-']];
        V.forEach(([k, v], i) => {
          const x = 20 + (i % 2) * 270, y = 20 + Math.floor(i / 2) * 48;
          API.mk('rect', {x, y, width: 255, height: 38, rx: 8, fill: '#FFFFFF', stroke: '#E0B400', 'stroke-width': 2}, g);
          T(g, x + 12, y + 26, k, {size: 16, fill: '#8A6D00'}); T(g, x + 243, y + 26, v, {size: 18, anchor: 'end', weight: 700});
        });
        const N = cnt[0] + cnt[1] + cnt[2], base = 400, H = 210, ks = ['RR의 수', 'Rr의 수', 'rr의 수'], ts = TH[pi].reduce((s, v) => s + v, 0);
        API.mk('line', {x1: 40, y1: base, x2: 530, y2: base, stroke: '#1F2A37', 'stroke-width': 2}, g);
        ks.forEach((k, i) => {
          const x = 70 + i * 160, h = N ? cnt[i] / N * H : 0, th = TH[pi][i] / ts * H;
          API.mk('rect', {x, y: base - th, width: 50, height: th, fill: '#D8DEE6'}, g);
          API.mk('rect', {x: x + 54, y: base - h, width: 50, height: h, fill: '#5B8DD6'}, g);
          T(g, x + 52, base + 24, k, {size: 16, anchor: 'middle'});
          if (N) T(g, x + 79, base - h - 8, `${cnt[i]}`, {size: 16, anchor: 'middle', weight: 700, fill: '#2F5FA8'});
        });
        API.mk('rect', {x: 330, y: 168, width: 16, height: 16, fill: '#D8DEE6'}, g); T(g, 352, 182, '예상 비율', {size: 16});
        API.mk('rect', {x: 440, y: 168, width: 16, height: 16, fill: '#5B8DD6'}, g); T(g, 462, 182, '실행 결과', {size: 16});
        T(g, 20, 182, `실행 ${N}번`, {size: 18, weight: 700});
        root.querySelectorAll('.ms369-btns .btn').forEach(el => el.classList.toggle('on', el.dataset.o === 'p' + pi));
      }
      function once(){
        const [p1, p2] = PAR[pi], a = p1[rnd() < 0.5 ? 0 : 1], b = p2[rnd() < 0.5 ? 0 : 1];
        const gt = a + b, k = gt === 'RR' ? 0 : gt === 'rr' ? 2 : 1; cnt[k]++;
        last = [a, b, gt, k < 2 ? '둥글다' : '주름지다'];
      }
      const ratio = () => { const gcd = (p, q) => q ? gcd(q, p % q) : p, t = TH[pi].filter(v => v), d = t.reduce((s, v) => gcd(s, v), 0); return ['RR', 'Rr', 'rr'].filter((_, i) => TH[pi][i]).join(' : ') + ' = ' + t.map(v => v / d).join(' : '); };
      O('r1').addEventListener('click', () => { once(); draw(); O('msg').textContent = `유전자 1 = ${last[0]}, 유전자 2 = ${last[1]} → 자손의 유전자형 ${last[2]}, 표현형 '${last[3]}'` + (last[2] === 'rR' ? ' (rR은 Rr과 같은 유전자형)' : ''); });
      O('r100').addEventListener('click', () => { for (let i = 0; i < 100; i++) once(); draw(); const N = cnt[0] + cnt[1] + cnt[2]; O('msg').textContent = `${N}번 실행: RR ${cnt[0]}, Rr ${cnt[1]}, rr ${cnt[2]}. 예상 ${ratio()}에 가까워질까?`; });
      PAR.forEach((_, i) => O('p' + i).addEventListener('click', () => { pi = i; rnd = mkRnd(4242 + i); cnt = [0, 0, 0]; last = null; draw(); O('msg').textContent = `예상: ${ratio()}. 실행해 보자.`; }));
      O('reset').addEventListener('click', () => { pi = 0; rnd = mkRnd(4242); cnt = [0, 0, 0]; last = null; draw(); O('msg').textContent = '부모를 고르고 실행해 보자.'; });
      draw(); O('msg').textContent = '부모를 고르고 실행해 보자.';
    },

    ms369ox(root, API){
      const $ = s => root.querySelector(s), O = k => $(`[data-o="${k}"]`), svg = $('svg'), T = mkT(API), g = API.mk('g', {}, svg);
      const Q = [
        ['분열 중인 세포의 염색체를 이루는 두 가닥을 염색분체라고 한다.', true, '두 염색분체는 DNA 복제로 만들어져 유전정보가 같다.'],
        ['체세포분열 결과 만들어진 딸세포는 모세포와 염색체 수가 같다.', true, '염색분체가 분리되어 양쪽으로 나뉘기 때문이다.'],
        ['감수분열에서는 상동염색체가 분리되어 염색체 수가 절반이 된다.', true, '감수 1분열에서 상동염색체가 분리된다.'],
        ['난할이 진행될수록 세포 하나의 크기는 점점 커진다.', false, '난할은 세포가 자라지 않고 빠르게 분열하므로 세포 크기가 점점 작아진다.'],
        ['멘델은 한 세대가 짧고 자손이 많은 완두를 실험 재료로 썼다.', true, '대립형질이 뚜렷하고 자가수분과 타가수분이 쉬운 점도 장점이다.'],
        ['잡종 1대(Rr)를 자가수분하면 둥근 완두와 주름진 완두가 1 : 1로 나온다.', false, '분리의 법칙에 따라 3 : 1로 나온다.'],
        ['미맹이 아닌 부모 사이에서 미맹인 자녀가 태어날 수 있다.', true, '부모가 모두 Aa이면 aa 자녀가 태어날 수 있다.'],
        ['AB형과 O형인 부모 사이에서 AB형 자녀가 태어날 수 있다.', false, '자녀는 AO 또는 BO이므로 A형이나 B형만 태어난다.']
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

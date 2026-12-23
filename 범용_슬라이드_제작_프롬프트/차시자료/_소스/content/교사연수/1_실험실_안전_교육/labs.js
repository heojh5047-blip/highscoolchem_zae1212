window.DECK_LABS = {
  // 실습 타이머: data-min(분)에서 거꾸로 센다 (AUTHORING.md 6.1 시험을 마친 코드)
  ts1timer(root, API){
    const O = k => root.querySelector(`[data-o="${k}"]`), B = k => root.querySelector(`[data-act="${k}"]`);
    const full = (+root.dataset.min || 10) * 60;
    let left = full, endAt = 0, id = 0;
    const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    function show(){
      O('t').textContent = fmt(Math.max(0, Math.ceil(left)));
      O('msg').textContent = left <= 0 ? '시간이 끝났습니다 — 정리해 주세요' : id ? (left <= 60 ? '1분 남았습니다' : '진행 중') : (left < full ? '멈춤' : '시작을 누르세요');
      B('go').textContent = id ? '멈춤' : '시작';
    }
    function tick(){ left = (endAt - Date.now()) / 1000; if (left <= 0){ left = 0; clearInterval(id); id = 0; } show(); }
    B('go').addEventListener('click', () => { if (id){ clearInterval(id); id = 0; } else if (left > 0){ endAt = Date.now() + left * 1000; id = setInterval(tick, 250); } show(); });
    B('plus').addEventListener('click', () => { left += 60; if (id) endAt += 60000; show(); });
    B('reset').addEventListener('click', () => { clearInterval(id); id = 0; left = full; show(); });
    show();
  },
  // 유해화학물질 판단: 원고 Ⅰ-5 나 표의 기준함량(%) — 0 = 해당 없음 (선택 순서와 같음)
  ts1hazard(root, API){
    const D = [ // [유독물질, 사고대비물질, 슬라이더 최댓값]
      [10, 10, 40], [10, 10, 100], [6, 35, 50], [5, 0, 50], [5, 0, 50], [10, 10, 30], [10, 85, 100], [5, 98, 100],
      [1, 0, 10], [1, 0, 10], [0.1, 0, 1], [25, 0, 100] ];
    const O = k => root.querySelector(`[data-o="${k}"]`), I = k => root.querySelector(`[data-i="${k}"]`);
    const fmt = v => (Math.round(v * 100) / 100).toString();
    function setMax(){ const d = D[+I('sub').value]; const r = I('c'); r.max = d[2]; r.step = d[2] / 200; if (+r.value > d[2]) r.value = d[2]; }
    function draw(){
      const d = D[+I('sub').value], c = +I('c').value;
      O('c').textContent = fmt(c) + ' %';
      O('t1').textContent = d[0] + ' %';
      O('t2').textContent = d[1] ? d[1] + ' %' : '해당 없음';
      let ok, msg;
      if (d[1] && c >= d[1]){ ok = '해당'; msg = '사고대비물질 기준 이상 — 취급 내용 기록 5년 보존'; }
      else if (c >= d[0]){ ok = '해당'; msg = '유독물질 기준 이상 — 표시(서식4)·주 1회 점검'; }
      else { ok = '해당하지 않음'; msg = '기준함량 미만'; }
      O('ok').textContent = ok; O('ok').style.color = ok === '해당' ? API.COL.plus : API.COL.field;
      O('msg').textContent = msg;
    }
    I('sub').addEventListener('change', () => { setMax(); draw(); });
    I('c').addEventListener('input', draw);
    root.querySelector('[data-act="reset"]').addEventListener('click', () => { I('sub').value = 0; setMax(); I('c').value = 9; draw(); });
    setMax(); draw();
  },
  // 활동 7 교구 수량 산출(지도안 예시: 29명, 4학생당 1, 목록 8개 중 고장 2개)
  ts1qty(root, API){
    const O = k => root.querySelector(`[data-o="${k}"]`), I = k => root.querySelector(`[data-i="${k}"]`);
    const D = {n: 29, h: 8, b: 2, c: 1};
    function draw(){
      const n = +I('n').value, h = +I('h').value, b = Math.min(+I('b').value, h), c = +I('c').value;
      const min = Math.ceil(n / 4), use = h - b, lack = Math.max(0, min - use), need = min * c;
      O('n').textContent = n + '명'; O('h').textContent = h + '개'; O('b').textContent = b + '개'; O('c').textContent = c + '학급';
      O('min').textContent = min + '개';
      O('use').textContent = use + '개 · 부족 ' + lack + '개';
      O('use').style.color = lack ? API.COL.plus : API.COL.field;
      O('msg').textContent = lack ? '목록상으로는 ' + h + '개지만 수업에 쓸 수 있는 것은 ' + use + '개입니다' : '최소 기준량은 채웠습니다';
      O('need').textContent = need + '개' + (need > use ? ' (부족 ' + (need - use) + '개)' : '');
    }
    root.querySelectorAll('input').forEach(i => i.addEventListener('input', draw));
    root.querySelector('[data-act="reset"]').addEventListener('click', () => { for (const k in D) I(k).value = D[k]; draw(); });
    draw();
  },
  // 활동 8 예산 미션(지도안 가정값, 만 원 단위)
  ts1budget(root, API){
    const O = k => root.querySelector(`[data-o="${k}"]`), C = [...root.querySelectorAll('input[type=checkbox]')];
    const cost = [40, 20, 40, 35];
    function draw(){
      const sum = C.reduce((a, c, i) => a + (c.checked ? cost[i] : 0), 0);
      O('sum').textContent = sum + '만 원';
      O('sum').style.color = sum > 100 ? API.COL.plus : API.COL.field;
      O('msg').textContent = sum > 100 ? '예산 초과 — 무엇을 연기하거나 다른 예산으로 돌릴까요?'
        : sum === 0 ? '항목을 골라 보세요'
        : !C[0].checked ? '안전장비 보완이 빠졌습니다 — 먼저 검토할까요?' : '남은 예산 ' + (100 - sum) + '만 원';
    }
    C.forEach(c => c.addEventListener('change', draw));
    root.querySelector('[data-act="reset"]').addEventListener('click', () => { C.forEach(c => c.checked = false); draw(); });
    draw();
  }
};

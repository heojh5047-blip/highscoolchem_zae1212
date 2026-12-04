window.DECK_LABS = {
  fs1timer(root, API){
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
};

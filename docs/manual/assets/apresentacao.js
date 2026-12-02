/* Navegação da apresentação: setas, espaço, toque, F = tela cheia, número na URL (#3). */
(() => {
  const palco = document.querySelector('.palco');
  const slides = [...document.querySelectorAll('.slide')];
  const barra = document.querySelector('.barra-p');
  const cont = document.querySelector('.nav .cont');
  const ajuda = document.querySelector('.ajuda');
  let atual = -1;

  const ajustar = () => {
    const e = Math.min(innerWidth / 1280, innerHeight / 720);
    palco.style.transform = `translate(${(innerWidth - 1280 * e) / 2}px, ${(innerHeight - 720 * e) / 2}px) scale(${e})`;
    palco.style.left = 0; palco.style.top = 0;
  };
  const demosDe = (s) => (window.Demos || []).filter((d) => s.contains(d.el));
  const ir = (n) => {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (n === atual) return;
    if (atual >= 0) { demosDe(slides[atual]).forEach((d) => d.parar()); slides[atual].classList.remove('ativo'); }
    atual = n;
    const s = slides[n];
    s.classList.add('ativo');
    s.querySelectorAll('.a').forEach((e) => { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; });
    barra.style.width = `${((n + 1) / slides.length) * 100}%`;
    cont.textContent = `${n + 1} / ${slides.length}`;
    document.querySelector('.nav').style.color = s.classList.contains('s-preto') ? '#9ca3af' : '#6b7280';
    history.replaceState(null, '', `#${n + 1}`);
    setTimeout(() => demosDe(s).forEach((d) => { d.ajustar(); d.visivel = true; d.iniciar(); }), 700);
  };
  const prox = () => ir(atual + 1), ant = () => ir(atual - 1);
  addEventListener('keydown', (e) => {
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); prox(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); ant(); }
    else if (e.key === 'Home') ir(0); else if (e.key === 'End') ir(slides.length - 1);
    else if (e.key.toLowerCase() === 'f') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); }
  });
  document.querySelector('.b-prox').addEventListener('click', prox);
  document.querySelector('.b-ant').addEventListener('click', ant);
  // Mouse (TV/projetor): clique esquerdo avança, clique direito volta.
  const deBotao = (e) => e.target.closest && e.target.closest('.nav, button, a, input, select, textarea');
  addEventListener('click', (e) => { if (e.button === 0 && !deBotao(e)) prox(); });
  addEventListener('contextmenu', (e) => { e.preventDefault(); if (!deBotao(e)) ant(); });
  let x0 = null;
  addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) (dx < 0 ? prox : ant)(); x0 = null; });
  addEventListener('resize', ajustar);
  ajustar();
  ir((parseInt(location.hash.slice(1), 10) || 1) - 1);
  ajuda.classList.add('on'); setTimeout(() => ajuda.classList.remove('on'), 4500);
})();

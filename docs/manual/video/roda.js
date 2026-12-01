/* Roda o vídeo inteiro uma vez. O gravador lê window.__eventos (quando cada fala começa) e window.__fim. */
(async () => {
  const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
  const dur = await (await fetch('duracoes.json')).json();
  const cenas = [...document.querySelectorAll('.cena')];
  const sec = document.querySelector('.vtopo .sec'), tit = document.querySelector('.vtopo .tit'), barra = document.querySelector('.vbarra i');
  const agora = () => performance.timeOrigin + performance.now();
  window.__eventos = [];
  const marca = (k) => window.__eventos.push({ k, t: agora() });
  const demos = window.Demos;
  window.__rodar = async () => {
    for (let n = 0; n < cenas.length; n++) {
      const c = cenas[n];
      cenas.forEach((x) => x.classList.toggle('on', x === c));
      sec.textContent = c.dataset.sec || ''; tit.textContent = c.dataset.tit || '';
      barra.style.width = `${(n / cenas.length) * 100}%`;
      if (c.dataset.tipo === 'demo') {
        const d = demos.find((x) => c.contains(x.el));
        d.ajustar(); d.reiniciarTela(); d.mostrarFinal(); d.leg.textContent = ''; d.num.textContent = '';
        await dorme(350);
        marca(`c${n}-i`);
        await dorme((dur[`c${n}-i`] || 2) * 1000 + 500);
        d.passos.forEach((p, i) => { const k = `c${n}-${i + 1}`; p.minimo = p.fala && dur[k] ? dur[k] * 1000 + 350 : 0; p.k = k; });
        d.aoPasso = (i, p) => { if (p.fala && p.fala.trim()) marca(p.k); };
        await d.tocarUma();
        await dorme(500);
      } else {
        const lns = [...c.querySelectorAll('.ln')];
        await dorme(600);
        for (const l of lns) {
          l.classList.add('on'); marca(l.dataset.k);
          await dorme((dur[l.dataset.k] || 2) * 1000 + 500);
        }
        await dorme(c.classList.contains('amarela') ? 400 : 1200);
      }
    }
    barra.style.width = '100%';
    window.__fim = true;
  };
  window.__pronto = true;
})();

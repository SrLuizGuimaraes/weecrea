/* Player das telas animadas. Cada .demo tem um roteiro (JSON) com passos: fala, ir, mover, clicar, digitar, texto,
   mostrar, ocultar, ativar, desativar, esperar, ms. Os seletores valem só dentro da própria tela. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
  const SETA = '<svg viewBox="0 0 24 24"><path d="M4 3l7.5 17 2.4-7.1L21 10.5z" fill="#0b0b0b" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  class Demo {
    constructor(el) {
      this.el = el;
      this.app = $('.app', el);
      this.vp = $('.vp', el);
      this.passos = JSON.parse($('script.roteiro', el).textContent);
      this.inicial = this.app.innerHTML;
      this.leg = $('.demo-leg .txt', el);
      this.num = $('.demo-leg .num', el);
      this.pontos = $('.demo-leg .pontos', el);
      this.run = 0;
      this.tocando = false;
      this.botao = $('.b-tocar', el);
      this.botao.addEventListener('click', () => (this.tocando ? this.parar() : this.iniciar()));
      $('.b-reiniciar', el).addEventListener('click', () => this.iniciar());
      this.pontos.innerHTML = this.passos.map(() => '<i></i>').join('');
      this.ajustar();
      new ResizeObserver(() => this.ajustar()).observe(this.vp);
      this.reiniciarTela();
      this.mostrarFinal();
    }
    escala() { return this.app.getBoundingClientRect().width / this.app.offsetWidth || 1; }
    ajustar() {
      const e = this.vp.clientWidth / this.app.offsetWidth;
      this.app.style.transform = `scale(${e})`;
      this.vp.style.height = `${this.app.offsetHeight * e}px`;
    }
    reiniciarTela() {
      this.app.innerHTML = this.inicial;
      this.cur = document.createElement('div');
      this.cur.className = 'cursor';
      this.cur.innerHTML = SETA;
      this.cur.style.transform = 'translate(860px, 430px)';
      this.app.appendChild(this.cur);
    }
    mostrarFinal() { this.leg.textContent = 'Toque em "Tocar" para ver o passo a passo.'; this.num.textContent = 'Demo'; }
    parar() { this.run++; this.tocando = false; this.botao.textContent = '▶ Tocar'; }
    async iniciar() {
      const id = ++this.run;
      this.tocando = true;
      this.botao.textContent = '❚❚ Pausar';
      this.reiniciarTela();
      this.pontos.querySelectorAll('i').forEach((i) => i.classList.remove('f'));
      await dorme(500);
      for (let i = 0; i < this.passos.length; i++) {
        if (id !== this.run) return;
        await this.passo(this.passos[i], i, id);
        this.pontos.children[i]?.classList.add('f');
      }
      if (id !== this.run) return;
      await dorme(2600);
      if (id === this.run && this.visivel) this.iniciar(); else if (id === this.run) this.parar();
    }
    alvo(sel) { const e = $(sel, this.app); if (!e) console.warn('demo: não achei', sel); return e; }
    async passo(p, i, id) {
      const t0 = performance.now();
      if (this.aoPasso) this.aoPasso(i, p);
      if (p.fala) {
        this.leg.style.opacity = 0;
        await dorme(120);
        this.leg.textContent = p.fala;
        this.num.textContent = `${i + 1} / ${this.passos.length}`;
        this.leg.style.opacity = 1;
      }
      if (p.ir) { $$('.tela', this.app).forEach((t) => t.classList.toggle('off', '#' + t.id !== p.ir)); await dorme(250); }
      if (p.mover) {
        const e = this.alvo(p.mover);
        if (e) {
          const a = this.app.getBoundingClientRect(), r = e.getBoundingClientRect(), s = this.escala();
          const fx = p.ponto ? p.ponto[0] : 0.5, fy = p.ponto ? p.ponto[1] : 0.55;
          this.cur.style.transform = `translate(${(r.left - a.left) / s + (r.width / s) * fx}px, ${(r.top - a.top) / s + (r.height / s) * fy}px)`;
        }
        await dorme(reduzido ? 100 : 800);
      }
      if (id !== this.run) return;
      if (p.clicar) {
        this.cur.classList.remove('clica'); void this.cur.offsetWidth; this.cur.classList.add('clica');
        const e = p.mover && this.alvo(p.mover);
        if (e) { e.classList.add('press'); setTimeout(() => e.classList.remove('press'), 220); }
        await dorme(320);
      }
      if (p.digitar) {
        const e = this.alvo(p.digitar.alvo);
        if (e) {
          e.classList.remove('ph'); e.classList.add('foco');
          const t = p.digitar.texto;
          for (let k = 1; k <= t.length; k++) {
            if (id !== this.run) return;
            e.innerHTML = t.slice(0, k).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<span class="cx"></span>';
            await dorme(reduzido ? 5 : 55);
          }
          e.textContent = t; e.classList.remove('foco');
        }
      }
      for (const x of [].concat(p.texto || [])) { const e = this.alvo(x.alvo); if (e) { e.classList.remove('ph'); e.innerHTML = x.valor; } }
      if (p.largura) for (const [s, w] of Object.entries(p.largura)) { const e = this.alvo(s); if (e) e.style.width = w; }
      if (p.altura) for (const [s, h] of Object.entries(p.altura)) { const e = this.alvo(s); if (e) e.style.height = h; }
      for (const s of [].concat(p.mostrar || [])) this.alvo(s)?.classList.remove('off');
      for (const s of [].concat(p.ocultar || [])) this.alvo(s)?.classList.add('off');
      for (const s of [].concat(p.ativar || [])) this.alvo(s)?.classList.add('on');
      for (const s of [].concat(p.desativar || [])) this.alvo(s)?.classList.remove('on');
      for (const s of [].concat(p.destacar || [])) { const e = this.alvo(s); if (e) { e.classList.remove('dest-pulso'); void e.offsetWidth; e.classList.add('dest-pulso'); } }
      const falta = (p.minimo || 0) - (performance.now() - t0);
      await dorme(Math.max(reduzido ? 200 : p.ms ?? 1100, falta));
    }
    /** Toca uma vez só (usado na gravação do vídeo). */
    async tocarUma() {
      const id = ++this.run;
      this.tocando = true;
      this.reiniciarTela();
      this.pontos.querySelectorAll('i').forEach((i) => i.classList.remove('f'));
      await dorme(500);
      for (let i = 0; i < this.passos.length; i++) {
        if (id !== this.run) return;
        await this.passo(this.passos[i], i, id);
        this.pontos.children[i]?.classList.add('f');
      }
      await dorme(900);
      this.tocando = false;
    }
  }

  const demos = $$('.demo').map((el) => new Demo(el));
  window.Demos = demos;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        const d = demos.find((x) => x.el === e.target);
        if (d.el.closest('[data-apresentacao]')) return;
        d.visivel = e.isIntersecting && e.intersectionRatio >= .55;
        if (d.visivel && !d.tocando && !d.jaTocou && !reduzido) { d.jaTocou = true; d.iniciar(); }
        if (!e.isIntersecting && d.tocando) d.parar();
      });
    }, { threshold: [0, .55, 1] });
    demos.forEach((d) => io.observe(d.el));
  }

  /* Sumário: marca a seção que está na tela. */
  const links = $$('.sumario a[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    const alvos = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
    const io2 = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); });
    }, { rootMargin: '-80px 0px -70% 0px' });
    alvos.forEach((a) => io2.observe(a));
  }
})();

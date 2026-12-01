// Peças para desenhar as "telas" animadas e montar as páginas. Usado por gerar.mjs.
const ic = {
  chart: 'M3 3v18h18 M7 15v3 M12 9v9 M17 5v13',
  mega: 'M3 11l14-6v14L3 13z M7 13v4a2 2 0 0 0 4 0v-2',
  users: 'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1 M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7 M21 20v-1a4 4 0 0 0-3-3.9 M16 4.1a3.5 3.5 0 0 1 0 6.8',
  film: 'M3 4h18v16H3z M7 4v16 M17 4v16 M3 9h4 M3 15h4 M17 9h4 M17 15h4',
  box: 'M21 8l-9-5-9 5v8l9 5 9-5z M3 8l9 5 9-5 M12 13v8',
  wallet: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 7l12-3v3 M17 14h2',
  plug: 'M9 2v6 M15 2v6 M6 8h12v4a6 6 0 0 1-12 0z M12 18v4',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M19 12l2-1-2-4-2 1-2-1V5h-4v2l-2 1-2-1-2 4 2 1v2l-2 1 2 4 2-1 2 1v2h4v-2l2-1 2 1 2-4-2-1z',
  home: 'M3 11l9-8 9 8 M5 10v10h14V10 M10 20v-6h4v6',
  clap: 'M3 8h18v12H3z M3 8l3-5h4l-3 5 M10 8l3-5h4l-3 5',
  store: 'M3 9l2-5h14l2 5 M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0 M5 12v8h14v-8',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21a8 8 0 0 1 16 0',
  build: 'M4 21V4h10v17 M14 9h6v12 M8 8h2 M8 12h2 M8 16h2 M2 21h20',
  trend: 'M3 17l6-6 4 4 8-8 M15 7h6v6',
};
export const icone = (k) => `<svg viewBox="0 0 24 24"><path d="${ic[k]}"/></svg>`;

export const MENUS = {
  loja: [['Painel', 'chart'], ['Campanhas', 'mega'], ['Creators', 'users'], ['Biblioteca', 'film'], ['Produtos e cupons', 'box'], ['Financeiro', 'wallet'], ['Conexões', 'plug'], ['Configurações', 'gear']],
  creator: [['Início', 'home'], ['Campanhas', 'mega'], ['Conteúdos', 'clap'], ['Financeiro', 'wallet'], ['Marketplace', 'store'], ['Perfil', 'user']],
  weethub: [['Painel', 'chart'], ['Empresas', 'build'], ['Creators', 'users'], ['Receita', 'trend']],
};
const SUB = { loja: 'Área da loja', creator: 'Área do creator', weethub: 'Área Weethub' };
const NOME = { loja: 'Ateliê Jabuticaba', creator: 'Marina Souza', weethub: 'Equipe Weethub' };

/** Barra lateral. `ativo` é o rótulo do item destacado; os itens têm id `m-<rótulo sem espaço>` para o cursor. */
export function lateral(perfil, ativo) {
  const itens = MENUS[perfil].map(([r, i]) => `<div class="m-it${r === ativo ? ' on' : ''}" id="m-${slug(r)}">${icone(i)}${r}</div>`).join('');
  return `<aside class="m-lado"><img class="logo" src="assets/logo-claro.svg" alt="WEECREA"><div class="sub">${SUB[perfil]}</div>${itens}<div class="m-usuario"><span>${NOME[perfil]}</span><span>⏻</span></div></aside>`;
}
export const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');

export const tela = (id, corpo, off = false) => `<section class="tela${off ? ' off' : ''}" id="${id}">${corpo}</section>`;
export const cab = (t, s = '') => `<div class="m-tit">${t}</div>${s ? `<div class="m-sub">${s}</div>` : ''}`;
export const tag = (t, tom = '') => `<span class="m-tag ${tom}">${t}</span>`;
export const btn = (t, id = '', v = '') => `<span class="m-btn ${v}"${id ? ` id="${id}"` : ''}>${t}</span>`;
export const campo = (rot, id, val = '', extra = '') => `<label class="m-campo"><span>${rot}</span><div class="m-in${val ? '' : ' ph'} ${extra}" id="${id}">${val || '&nbsp;'}</div></label>`;
export const kpi = (l, v, d = '') => `<div class="m-cartao m-kpi"><div class="l">${l}</div><div class="v">${v}</div>${d ? `<div class="d">${d}</div>` : ''}</div>`;
export const abas = (lista, ativa, prefixo = 'ab') => `<div class="m-abas">${lista.map((a, i) => `<div class="m-aba${i === ativa ? ' on' : ''}" id="${prefixo}${i}">${a}</div>`).join('')}</div>`;
export const tabela = (cab_, linhas) => `<table class="m-t"><tr>${cab_.map((c) => `<th>${c}</th>`).join('')}</tr>${linhas.map((l) => `<tr${l.id ? ` id="${l.id}"` : ''}${l.classe ? ` class="${l.classe}"` : ''}>${l.c.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
export const toast = (t, id = 'toast') => `<div class="pop m-toast off" id="${id}">${t}</div>`;
export const modal = (id, titulo, corpo) => `<div class="m-fundo off" id="${id}"><div class="m-modal"><h4>${titulo}</h4>${corpo}</div></div>`;

/** Uma página do sistema: lateral + corpo. Mostre/oculte com { ir: "#id" }. */
export const pag = (id, perfil, ativo, corpo, off = true) => `<section class="tela fx${off ? ' off' : ''}" id="${id}">${lateral(perfil, ativo)}<div class="m-corpo pad">${corpo}</div></section>`;
/** Tela solta, centralizada (login, página pública). */
export const solta = (id, corpo, off = false) => `<section class="tela ct${off ? ' off' : ''}" id="${id}">${corpo}</section>`;

/** Animação: `html` é o conteúdo do .app; `roteiro` a lista de passos. */
export function demo(titulo, html, roteiro, { centro = false } = {}) {
  return `<div class="demo"><div class="demo-barra"><span class="pts"><i></i><i></i><i></i></span><span class="tit">${titulo}</span><button class="sec b-reiniciar" title="Recomeçar">↻</button><button class="b-tocar">▶ Tocar</button></div><div class="vp"><div class="app${centro ? ' centro' : ''}">${html}</div></div><div class="demo-leg"><span class="num">Demo</span><span class="txt"></span><span class="pontos"></span></div><script type="application/json" class="roteiro">${JSON.stringify(roteiro)}</script></div>`;
}

/** Tela de login (usada em vários manuais). */
export const login = (emailFinal, nomeBotao = 'Entrar') => `<div style="width:340px;background:#fff;border:1px solid var(--c3);border-radius:12px;padding:26px;display:grid;gap:12px;box-shadow:0 8px 30px rgba(0,0,0,.08)"><div style="text-align:center"><img src="assets/logo-claro.svg" alt="WEECREA" style="height:34px"><div style="font-size:18px;font-weight:800;margin-top:14px">Entrar</div><div style="color:var(--t3)">Entre na sua conta</div></div>${campo('E-mail', 'l-email')}${campo('Senha', 'l-senha')}<span class="m-btn g" id="l-entrar">${nomeBotao}</span><div style="text-align:center;text-decoration:underline;color:var(--t2)" id="l-esqueci">Esqueci minha senha</div></div>`;

/** Bloco de uma função do manual. */
export function funcao({ id, n, titulo, menu, intro, passos, extra = '', animacao = '' }) {
  return `<article class="func" id="${id}"><h3><span class="n">${n}</span>${titulo}</h3>${menu ? `<div class="menu">Onde fica: <b>${menu}</b></div>` : ''}${intro ? `<p>${intro}</p>` : ''}${animacao}${passos ? `<ol class="passos">${passos.map((p) => `<li>${p}</li>`).join('')}</ol>` : ''}${extra}</article>`;
}
export const dica = (t) => `<div class="dica"><span>${t}</span></div>`;
export const aviso = (t) => `<div class="aviso"><span>${t}</span></div>`;
export const atencao = (t) => `<div class="atencao"><span>${t}</span></div>`;

/** Esqueleto da página de manual (capa + sumário + conteúdo). */
export function pagina({ titulo, selo, h1, texto, chips, sumario, corpo, outro }) {
  const sum = sumario.map((g) => `<h4>${g.titulo}</h4>${g.itens.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}`).join('');
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${titulo} · WEECREA</title><link rel="icon" href="assets/logo-claro.svg"><link rel="stylesheet" href="assets/manual.css"></head><body>
<header class="topo"><div class="topo-in"><img src="assets/logo-claro.svg" alt="WEECREA"><span class="tag">${selo}</span><nav><a href="manual-usuario.html"${selo.includes('usuário') ? ' class="on"' : ''}>Manual do usuário</a><a href="manual-administrador.html"${selo.includes('administrador') ? ' class="on"' : ''}>Manual do administrador</a><a href="apresentacao.html">Apresentação</a><a href="video-apresentacao.html">Vídeo</a></nav></div></header>
<section class="capa"><div class="capa-in"><div class="chips">${chips.map((c, i) => `<span class="chip${i === 0 ? ' am' : ''}">${c}</span>`).join('')}</div><h1>${h1}</h1><p>${texto}</p></div></section>
<div class="layout${sumario.length ? '' : ' um'}">${sumario.length ? `<nav class="sumario" aria-label="Sumário">${sum}</nav>` : ''}<main>${corpo}</main></div>
<footer class="rodape">WEECREA · Weethub Creators · ${outro}</footer>
<script src="assets/manual.js"></script></body></html>`;
}

// Prepara o vídeo narrado: cria index.html (cenas em 1920x1080) e roteiro.json (textos da narração).
// Uso: node docs/manual/video/preparar.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { demos as du } from '../usuario.mjs';
import { demos as da, fluxo } from '../admin.mjs';
import { ciclo } from '../apresentacao.mjs';

const pasta = dirname(fileURLToPath(import.meta.url));

const L = 'Para a loja', C = 'Para o creator', W = 'Administração Weethub', D = 'Por dentro';
const cenas = [
  { tipo: 'abertura', linhas: ['Esta é a WEECREA, a plataforma que liga a sua loja da Nuvemshop a creators de conteúdo.', 'Cada creator ganha um cupom, envia vídeos, e o sistema calcula sozinho a comissão de cada venda.', 'Vamos ver, passo a passo, tudo o que o sistema faz.'] },
  { tipo: 'demo', sec: 'Visão geral', titulo: 'O caminho de uma campanha', d: ciclo, intro: 'Primeiro, uma visão geral: o caminho completo de uma campanha.' },
  { tipo: 'divisor', sec: L, titulo: 'Usando como loja', linhas: ['Começando pela loja.'] },
  { tipo: 'demo', sec: L, titulo: 'Entrar no sistema', d: du.dLogin, intro: 'Para começar, vamos entrar no sistema.' },
  { tipo: 'demo', sec: L, titulo: 'Conectar a Nuvemshop', d: du.dConexoes, intro: 'O primeiro passo da loja é conectar a Nuvemshop.' },
  { tipo: 'demo', sec: L, titulo: 'Produtos e cupons', d: du.dProdutos, intro: 'Em seguida, os produtos e os cupons.' },
  { tipo: 'demo', sec: L, titulo: 'Critérios e link de convite', d: du.dConfig, intro: 'Agora, as configurações: critérios de aprovação e o link de convite.' },
  { tipo: 'demo', sec: L, titulo: 'Aprovar creators', d: du.dCreators, intro: 'Chegou a hora de aprovar creators.' },
  { tipo: 'demo', sec: L, titulo: 'Criar uma campanha', d: du.dCampanha, intro: 'Vamos criar uma campanha.' },
  { tipo: 'demo', sec: L, titulo: 'Convidar creators', d: du.dConvite, intro: 'E convidar os creators para ela.' },
  { tipo: 'demo', sec: L, titulo: 'Benefícios', d: du.dBeneficio, intro: 'Os benefícios premiam quem vende mais.' },
  { tipo: 'demo', sec: L, titulo: 'Biblioteca de vídeos', d: du.dBiblioteca, intro: 'A biblioteca reúne todos os vídeos enviados pelos creators.' },
  { tipo: 'demo', sec: L, titulo: 'Painel de vendas', d: du.dPainel, intro: 'O painel mostra os resultados das vendas.' },
  { tipo: 'demo', sec: L, titulo: 'Pagar comissões', d: du.dFinanceiro, intro: 'E o financeiro cuida do pagamento das comissões.' },
  { tipo: 'divisor', sec: C, titulo: 'Usando como creator', linhas: ['Agora, a visão do creator.'] },
  { tipo: 'demo', sec: C, titulo: 'Cadastro pelo link', d: du.dCadastro, intro: 'Tudo começa pelo cadastro, feito pelo link ou pelo QR code da loja.' },
  { tipo: 'demo', sec: C, titulo: 'Início', d: du.dInicio, intro: 'A tela inicial resume as vendas e o cupom do creator.' },
  { tipo: 'demo', sec: C, titulo: 'Aceitar uma campanha', d: du.dAceitar, intro: 'Para valer, o creator precisa aceitar a campanha.' },
  { tipo: 'demo', sec: C, titulo: 'Enviar vídeo', d: du.dVideo, intro: 'Depois, ele envia os vídeos.' },
  { tipo: 'demo', sec: C, titulo: 'Financeiro do creator', d: du.dFinCreator, intro: 'No financeiro, o creator acompanha o que vai receber.' },
  { tipo: 'demo', sec: C, titulo: 'Marketplace', d: du.dMarket, intro: 'O marketplace mostra outras lojas que procuram creators.' },
  { tipo: 'demo', sec: C, titulo: 'Perfil', d: du.dPerfil, intro: 'E o perfil guarda os dados do creator.' },
  { tipo: 'divisor', sec: W, titulo: 'Administração da plataforma', linhas: ['Por fim, a administração da plataforma, feita pela Weethub.'] },
  { tipo: 'demo', sec: W, titulo: 'Painel Weethub', d: da.dPainel, intro: 'Este é o painel geral, com todas as empresas.' },
  { tipo: 'demo', sec: W, titulo: 'Criar uma empresa', d: da.dEmpresa, intro: 'Veja como cadastrar uma nova empresa cliente.' },
  { tipo: 'demo', sec: W, titulo: 'Acompanhar uma empresa', d: da.dDetalhe, intro: 'Cada empresa pode ser acompanhada em detalhe.' },
  { tipo: 'demo', sec: W, titulo: 'Creators da base', d: da.dCreators, intro: 'A Weethub também enxerga todos os creators.' },
  { tipo: 'demo', sec: W, titulo: 'Receita', d: da.dReceita, intro: 'E acompanha a receita da plataforma.' },
  { tipo: 'divisor', sec: D, titulo: 'Como funciona por dentro', linhas: ['Agora, um olhar por dentro do sistema.'] },
  { tipo: 'demo', sec: D, titulo: 'O caminho de uma venda', d: da.dFluxoPedido, intro: 'Veja o caminho de uma venda, da compra até a comissão.' },
  { tipo: 'comissao', sec: D, titulo: 'Como a comissão é calculada', linhas: ['Um pedido pago de trezentos e oitenta e nove reais e noventa centavos.', 'Tira-se o desconto do cupom, de trinta e oito reais e noventa e nove centavos.', 'Sobram trezentos e cinquenta reais e noventa e um centavos, que são a base da comissão. O frete não entra.', 'Numa campanha de quinze por cento, a comissão é de cinquenta e dois reais e sessenta e quatro centavos.', 'Se o pedido for cancelado ou devolvido, a comissão é estornada automaticamente.'] },
  { tipo: 'demo', sec: D, titulo: 'Publicação automática', d: da.dPublicar, intro: 'E as atualizações do sistema vão ao ar de forma automática.' },
  { tipo: 'fecho', linhas: ['Esta foi a WEECREA: campanhas, cupons, vídeos, vendas e comissões em um só lugar, para a loja, para o creator e para a Weethub.', 'Vale lembrar que a conexão com a Nuvemshop ainda será validada em uma loja real, e que algumas telas ainda usam dados de demonstração.', 'Obrigado por assistir.'] },
];

const limpa = (s) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const roteiro = [];
const clip = (k, texto) => roteiro.push({ k, texto: limpa(texto) });
const demoHtml = [];

const html = cenas.map((c, n) => {
  const id = `c${n}`;
  if (c.tipo === 'demo') {
    clip(`${id}-i`, c.intro);
    const passos = JSON.parse(c.d.match(/<script type="application\/json" class="roteiro">([\s\S]*?)<\/script>/)[1]);
    passos.forEach((p, i) => { if (p.fala && p.fala.trim()) clip(`${id}-${i + 1}`, p.fala); });
    return `<section class="cena" id="${id}" data-tipo="demo" data-sec="${c.sec}" data-tit="${c.titulo}">${c.d}</section>`;
  }
  c.linhas.forEach((t, i) => clip(`${id}-${i + 1}`, t));
  const linhas = c.linhas.map((t, i) => `<p class="ln" data-k="${id}-${i + 1}">${limpa(t)}</p>`).join('');
  if (c.tipo === 'abertura' || c.tipo === 'fecho') {
    return `<section class="cena cheia preta" id="${id}" data-tipo="cartao" data-sec="" data-tit=""><img class="logo-v" src="../assets/logo-escuro.svg" alt="WEECREA"><h1>${c.tipo === 'abertura' ? 'Creators que vendem.<br><em>Comissão que se calcula sozinha.</em>' : 'Obrigado.<br><em>WEECREA</em>'}</h1><div class="lns">${linhas}</div></section>`;
  }
  if (c.tipo === 'divisor') {
    return `<section class="cena cheia amarela" id="${id}" data-tipo="cartao" data-sec="" data-tit=""><span class="k">${c.sec}</span><h1>${c.titulo}</h1><div class="lns">${linhas}</div></section>`;
  }
  // comissão
  const conta = [['Pedido pago (produtos)', 'R$ 389,90', ''], ['Desconto do cupom', '− R$ 38,99', ''], ['Base da comissão (sem frete)', 'R$ 350,91', ''], ['Comissão da campanha: 15%', 'R$ 52,64', 't'], ['Pedido cancelado ou devolvido', 'Estorno automático', 'e']];
  return `<section class="cena cheia clara" id="${id}" data-tipo="cartao" data-sec="${c.sec}" data-tit="${c.titulo}"><div class="conta">${conta.map((l, i) => `<div class="l ${l[2]} ln" data-k="${id}-${i + 1}"><span>${l[0]}</span><b>${l[1]}</b></div>`).join('')}</div></section>`;
}).join('\n');

const pagina = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Vídeo WEECREA</title><link rel="stylesheet" href="../assets/manual.css"><link rel="stylesheet" href="video.css"></head>
<body class="video" data-apresentacao><header class="vtopo"><img src="../assets/logo-claro.svg" alt="WEECREA"><span class="sec"></span><b class="tit"></b></header>
<main>${html.split('src="assets/').join('src="../assets/')}</main><div class="vbarra"><i></i></div>
<script src="../assets/manual.js"></script><script src="roda.js"></script></body></html>`;

writeFileSync(join(pasta, 'index.html'), pagina);
writeFileSync(join(pasta, 'roteiro.json'), JSON.stringify(roteiro, null, 1));
console.log('cenas', cenas.length, 'clipes de narração', roteiro.length, 'caracteres', roteiro.reduce((s, r) => s + r.texto.length, 0));

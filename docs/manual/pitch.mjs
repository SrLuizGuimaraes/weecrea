// Pitch para os sócios (HTML, 16:9): a apresentação completa resumida, com telas reais do sistema.
// Reaproveita o visual e as animações da apresentação (assets/apresentacao.css e .js).
// Gerar: node docs/manual/pitch.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ciclo } from './apresentacao.mjs';
import { demos as du } from './usuario.mjs';
import { demos as da } from './admin.mjs';

const slide = (tema, corpo, extra = '') => `<section class="slide s-${tema}"${extra}>${corpo}</section>`;
const a = (i, html, tag = 'div', cls = '') => `<${tag} class="a ${cls}" style="--i:${i}">${html}</${tag}>`;
// Telas reais do sistema em movimento: a página rola, o cursor anda e clica, e o zoom acompanha.
// Cada passo: [instante em %, rolagem em px, zoom, cursor x %, cursor y %]. "cliques" são instantes em %.
const H = { form: 1252, biblioteca: 1900, sugeridos: 864, painel: 1889, financeiro: 1343, weethub: 864 };
const DEMOS = {
  form: { origem: '30% 20%', cliques: [14, 62, 84], passos: [[0, 0, 1, 96, 94], [10, 0, 1, 40, 22], [16, 0, 1, 40, 22], [22, 0, 1.15, 60, 35], [34, 0, 1.15, 60, 35], [60, 462, 1, 30, 70], [66, 462, 1, 30, 70], [84, 462, 1, 86, 90], [92, 462, 1, 86, 90], [100, 0, 1, 96, 94]] },
  biblioteca: { origem: '40% 30%', cliques: [14, 50, 82], passos: [[0, 0, 1, 96, 94], [10, 0, 1, 62, 26], [16, 0, 1, 62, 26], [44, 600, 1, 50, 40], [52, 600, 1, 50, 40], [76, 1110, 1, 70, 60], [84, 1110, 1, 82, 28], [92, 1110, 1, 82, 28], [100, 0, 1, 96, 94]] },
  sugeridos: { origem: '55% 40%', cliques: [18, 62], passos: [[0, 0, 1, 96, 94], [12, 0, 1, 93, 14], [20, 0, 1, 93, 14], [34, 0, 1.3, 40, 52], [50, 0, 1.3, 40, 52], [64, 0, 1.3, 78, 48], [90, 0, 1.3, 78, 48], [100, 0, 1, 96, 94]] },
  painel: { origem: '55% 25%', cliques: [18, 70], passos: [[0, 0, 1, 96, 94], [12, 0, 1.25, 58, 44], [22, 0, 1.25, 58, 44], [40, 0, 1, 50, 44], [62, 1100, 1, 40, 60], [72, 1100, 1, 40, 60], [90, 1100, 1, 40, 60], [100, 0, 1, 96, 94]] },
  financeiro: { origem: '50% 20%', cliques: [16, 70], passos: [[0, 0, 1, 96, 94], [10, 0, 1, 34, 18], [18, 0, 1, 34, 18], [40, 0, 1, 60, 36], [62, 553, 1, 70, 55], [72, 553, 1, 90, 40], [90, 553, 1, 90, 40], [100, 0, 1, 96, 94]] },
  weethub: { origem: '75% 55%', cliques: [20, 66], passos: [[0, 0, 1, 96, 94], [14, 0, 1, 75, 40], [24, 0, 1.3, 75, 52], [44, 0, 1.3, 60, 58], [60, 0, 1.3, 68, 62], [90, 0, 1.3, 68, 62], [100, 0, 1, 96, 94]] },
};
const fatia = (t, corpo) => `${t}%{${corpo}}`;
const quadros = (id) => {
  const d = DEMOS[id], h = H[id];
  const pg = d.passos.map(([t, sy, z]) => fatia(t, `transform:translateY(-${((sy / h) * 100).toFixed(2)}%) scale(${z})`)).join('');
  const cur = d.passos.map(([t, , , x, y]) => fatia(t, `left:${x}%;top:${y}%`)).join('');
  const rip = fatia(0, 'opacity:0;transform:scale(.2)') + d.cliques.map((c) => fatia(c - 0.2, 'opacity:0;transform:scale(.2)') + fatia(c, 'opacity:.95;transform:scale(.5)') + fatia(c + 4, 'opacity:0;transform:scale(2.2)')).join('') + fatia(100, 'opacity:0;transform:scale(.2)');
  return `@keyframes pg-${id}{${pg}}@keyframes cur-${id}{${cur}}@keyframes rip-${id}{${rip}}.m-${id} .pg{transform-origin:${d.origem};animation:pg-${id} 16s ease-in-out infinite}.m-${id} .cur{animation:cur-${id} 16s ease-in-out infinite}.m-${id} .rip{animation:rip-${id} 16s linear infinite}`;
};
const cssDemos = Object.keys(DEMOS).map(quadros).join('');
const SETA = '<svg class="seta" width="22" height="28" viewBox="0 0 22 28"><path d="M2 2l0 20 5-5 4 9 4-2-4-9 7 0z" fill="#0b0b0b" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
// Na Biblioteca, os vídeos da primeira linha tocam uma prévia (mudo, em repetição) por cima da captura.
const CARDS = [[374, 'ex7', 'Aprovado', 'ok', 'Sofia Bezerra', 'TikTok · tiktok'], [601, 'ex2', 'Reprovado', 'no', 'Marina Couto', 'Instagram · feed'], [829, 'ex1', 'Em análise', 'an', 'Sofia Bezerra', 'Instagram · feed'], [1057, 'ex5', 'Em análise', 'an', 'Mariana Alves', 'Instagram · reels'], [1283, 'ex4', 'Aprovado', 'ok', 'Júlia Andrade', 'Instagram · story']];
const previas = CARDS.map(([x, v, st, c, nome, rede]) => `<div class="pv" style="left:${(x / 16.16).toFixed(2)}%;top:${(373 / 19).toFixed(2)}%;width:${(214 / 16.16).toFixed(2)}%;height:${(379 / 19).toFixed(2)}%"><video src="pitch/vid/${v}.mp4" muted loop playsinline preload="auto"></video><span class="st ${c}">● ${st}</span><span class="nm"><b>${nome}</b>${rede}</span></div>`).join('');
// Tela real do sistema dentro de uma janela de navegador (em movimento quando há roteiro).
const tela = (arq, alt) => DEMOS[arq]
  ? `<div class="jan m-${arq}"><div class="jan-b"><i></i><i></i><i></i></div><div class="vp"><div class="pg"><img src="pitch/full/${arq}.jpg" alt="${alt}">${arq === 'biblioteca' ? previas : ''}</div><div class="cur"><span class="rip"></span>${SETA}</div></div></div>`
  : `<div class="jan"><div class="jan-b"><i></i><i></i><i></i></div><img src="pitch/img/${arq}.jpg" alt="${alt}"></div>`;
const comTela = (tema, kick, titulo, pontos, arq, alt) => slide(tema, `${a(0, kick, 'span', 'kick')}<div class="dois"><div>${a(1, titulo, 'h2')}<ul>${pontos.map((p, i) => a(2 + i, p, 'li')).join('')}</ul></div>${a(3, tela(arq, alt))}</div>`);
const comDemo = (tema, kick, titulo, pontos, d) => slide(tema, `${a(0, kick, 'span', 'kick')}<div class="dois"><div>${a(1, titulo, 'h2')}<ul>${pontos.map((p, i) => a(2 + i, p, 'li')).join('')}</ul></div>${a(3, d)}</div>`);
const cartoes = (lista, cls = 'g3') => `<div class="grid ${cls}">${lista.map((c, i) => a(2 + i, `<div class="ic">${c[0]}</div><b>${c[1]}</b><p>${c[2]}</p>`, 'div', 'card ' + (c[3] || ''))).join('')}</div>`;

const slides = [
  slide('preto', `${a(0, '<img class="logo-g" src="assets/logo-escuro.svg" alt="WEECREA">')}${a(1, 'Creators que vendem.<br><em>Comissão que se calcula sozinha.</em>', 'h2', 'capa-h')}${a(2, 'Plataforma para a loja gerir creators, cupons, vídeos e comissões, ligada à Nuvemshop.', 'p', 'lead')}${a(3, 'Weethub Creators', 'span', 'kick')}`),

  slide('claro', `${a(0, 'A dor', 'span', 'kick')}${a(1, 'Faltam <em>criativos</em> para anunciar', 'h2')}${cartoes([['🎞️', 'Volume e variedade', 'Lojistas e agências não conseguem produzir criativos na quantidade e na variedade que as plataformas de anúncio pedem hoje.'], ['🐢', 'Material lento', 'A Weethub vê isso no dia a dia: receber material dos clientes é lento e traz pouca opção.'], ['📢', 'Cara de anúncio', 'O conteúdo da própria marca costuma ser institucional ou de venda direta e prende menos atenção do que alguém real recomendando o produto.']])}`),

  slide('preto', `${a(0, 'O problema', 'span', 'kick')}${a(1, 'Creators resolvem, mas a gestão é <em>manual</em>', 'h2')}${cartoes([['✍️', 'Posts um a um', 'Cada post é combinado individualmente com cada creator.'], ['🧮', 'Planilha', 'O acompanhamento fica em planilha, sem visão de quem entrega e vende.'], ['💬', 'WhatsApp e ligação', 'A conversa se espalha por mensagem e telefone, e nada fica registrado.'], ['😮‍💨', 'O lojista desanima', 'No médio e longo prazo, o trabalho manual faz o lojista abandonar os creators.', 'y']], 'g4')}`),

  slide('claro', `${a(0, 'O mercado', 'span', 'kick')}${a(1, 'Nosso <em>diferencial</em> frente ao mercado', 'h2')}${cartoes([['🏷️', 'Concorrentes', 'Há empresas no mercado que já entregam o que propomos.'], ['💸', 'Mais caro, e sem o creator', 'Elas custam mais, e o lojista ainda precisa conseguir o creator por conta própria.'], ['⭐', 'Nosso diferencial', 'Facilita a gestão e permite prospectar a base do próprio cliente: quem já tem o produto (sem custo de envio de um novo) e provavelmente já gosta da marca.', 'y']])}`),

  slide('preto', `${a(0, 'A solução', 'span', 'kick')}${a(1, 'Uma plataforma, <em>três áreas</em>', 'h2')}${cartoes([['🏬', 'Loja', 'Cria campanhas, aprova creators, vê vídeos e vendas e paga as comissões.', 'y'], ['🎬', 'Creator', 'Divulga com o cupom, envia vídeos e acompanha o que vai receber.'], ['🧭', 'Weethub', 'Administra as empresas, acompanha o uso e a receita da plataforma.']])}`),

  slide('claro', `${a(0, 'O ciclo completo', 'span', 'kick')}${a(1, 'Do convite à <em>comissão</em>', 'h2')}<div style="flex:1;display:flex;align-items:center;justify-content:center;margin-top:10px">${a(2, `<div style="width:730px">${ciclo}</div>`)}</div>`),

  comDemo('claro', 'Para o creator', 'Entrar é <em>simples</em>', ['Link ou QR code da loja, sem instalar nada', 'Aprovado na hora se cumpre os critérios', 'O cupom nasce sozinho na Nuvemshop'], du.dCadastro),
  comDemo('preto', 'Para a loja', 'Conectar leva <em>minutos</em>', ['Um clique em Conectar e autorizar na Nuvemshop', 'Produtos e pedidos recentes chegam sozinhos', 'Cupons criados direto na loja'], du.dConexoes),
  comDemo('claro', 'Convite', 'Convidar por <em>link ou QR code</em>', ['Cada loja tem a sua página de cadastro', 'Link e QR code prontos para divulgar', 'Convite por e-mail para quem você já conhece'], du.dConvite),
  comDemo('preto', 'Para a loja', 'A loja <em>decide</em> quem entra', ['Critérios: seguidores, engajamento, redes', 'Aprovação automática ou análise manual', 'O sistema nunca recusa sozinho'], du.dCreators),
  comTela('preto', 'Para a loja', 'Campanhas com <em>meta e comissão</em>', ['Produtos, datas, metas e comissão por campanha', 'Aberta a todos os aprovados ou só a convidados', 'Convite por link e QR code; recusa só pelo lojista'], 'form', 'Formulário Nova campanha'),
  comDemo('claro', 'Para o creator', 'Aceitar a campanha é <em>um clique</em>', ['O convite chega com briefing e benefícios', 'O creator vê meta, comissão e prazo', 'Aceitou, já pode enviar vídeos'], du.dAceitar),
  comDemo('preto', 'Para o creator', 'Enviar o vídeo <em>antes de postar</em>', ['O creator manda o arquivo dentro da campanha', 'A loja aprova ou reprova com motivo', 'Aprovado, é só postar e informar o link'], du.dVideo),
  comTela('claro', 'Vídeos', 'Todos os vídeos num <em>só lugar</em>', ['O creator envia o arquivo, dentro da campanha', 'A loja aprova, reprova com motivo e baixa em .zip', 'Depois de aprovado, o creator informa o link com “Já postei”'], 'biblioteca', 'Biblioteca de vídeos'),
  comTela('preto', 'Produtos sugeridos', 'A loja <em>orienta</em> o que divulgar', ['Categorias como “Mais vendidos” e “Lançamentos”', 'O creator vê as categorias com o cupom para copiar', 'Produtos vêm direto da Nuvemshop'], 'sugeridos', 'Categorias de produtos sugeridos'),

  comDemo('preto', 'Vendas', 'Cada venda encontra <em>o seu creator</em>', ['O cupom identifica o creator e a campanha', 'Aviso assinado da Nuvemshop, sem duplicar', 'Conferência diária recupera o que faltar'], da.dFluxoPedido),
  slide('claro', `${a(0, 'Comissão', 'span', 'kick')}${a(1, 'Calculada sozinha, <em>sem erro de planilha</em>', 'h2')}<div class="conta">${[['Pedido pago (valor dos produtos)', '<b>R$ 389,90</b>', ''], ['Desconto do cupom', '<b>− R$ 38,99</b>', ''], ['Base da comissão (sem frete)', '<b>R$ 350,91</b>', ''], ['Comissão da campanha: 15%', '<b>R$ 52,64</b>', 't'], ['Pedido cancelado ou devolvido', '<b>Estorno automático</b>', 'e']].map((l, i) => a(2 + i, `<span>${l[0]}</span>${l[1]}`, 'div', 'l ' + l[2])).join('')}</div>${a(8, 'A comissão fica em retenção por alguns dias (padrão: 7) antes de ser liberada para pagamento.', 'p', 'lead')}`),

  comTela('preto', 'Resultados', 'Quanto veio <em>dos cupons</em>', ['Total faturado pela loja e a parte via cupons, em destaque', 'Comparativo com o período anterior', 'Ranking de creators e produtos mais vendidos'], 'painel', 'Painel de vendas da loja'),
  comTela('claro', 'Financeiro', 'Pagar com <em>controle</em>', ['Retido, liberado, pago e estornado', 'Extrato de cada venda, com a comissão e o status', 'Pagamento registrado pela loja'], 'financeiro', 'Financeiro da loja'),
  comDemo('claro', 'Para o creator', 'Saber <em>quanto vai receber</em>', ['Em retenção, a receber e recebido', 'Extrato de cada venda e comissão', 'Dados de pagamento guardados com segurança'], du.dFinCreator),
  comTela('preto', 'Weethub', 'Visão de <em>toda a plataforma</em>', ['Empresas, creators, vendas e receita', 'Cadastro de empresas e convite do dono', 'Receita por mês e por empresa'], 'weethub', 'Painel Weethub'),


  slide('amarelo', `${a(0, 'Decisões de hoje', 'span', 'kick')}${a(1, 'Do piloto ao <em>lançamento</em>', 'h2')}<div class="tl">${[['Hoje', 'Loja piloto', 'Escolher a loja para o teste com pedidos reais.'], ['Hoje', 'Modelo de preço', 'Mensalidade [R$ __], % sobre vendas [__ %] ou híbrido.'], ['Depois', 'Piloto', 'Primeira loja operando com creators reais.'], ['Futuro', 'Evolução', 'Busca de vídeos no Instagram e TikTok, marketplace de marcas e fatura única.']].map((p, i) => a(2 + i, `<span>${p[0]}</span><b>${p[1]}</b><p>${p[2]}</p>`, 'div', 'p')).join('')}</div>`),

  slide('preto', `<div style="margin:auto 0;display:grid;gap:24px;justify-items:start">${a(0, '<img class="logo-g" style="height:80px" src="assets/logo-escuro.svg" alt="WEECREA">')}${a(1, 'Obrigado.<br><em>Perguntas?</em>', 'h2', 'capa-h')}${a(2, 'Os manuais e a apresentação completa estão na mesma pasta.', 'p', 'lead')}</div>`),
];

const css = `.jan{border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 24px 60px rgba(0,0,0,.35),0 0 0 1px rgba(128,128,128,.35)}.jan-b{height:22px;background:#1c1c1c;display:flex;align-items:center;gap:6px;padding:0 10px}.jan-b i{width:8px;height:8px;border-radius:50%;background:#555}.jan-b i:nth-child(1){background:#ff5f57}.jan-b i:nth-child(2){background:#febc2e}.jan-b i:nth-child(3){background:#28c840}.jan img{display:block;width:100%}.pv{position:absolute;border-radius:10px;overflow:hidden;background:#111;font-family:inherit}.pv video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.pv .st{position:absolute;top:8px;right:8px;font-size:8px;font-weight:700;padding:2px 6px;border-radius:99px;background:#fff;color:#111}.pv .st.ok{background:#dcfce7;color:#166534}.pv .st.no{background:#fee2e2;color:#b91c1c}.pv .st.an{background:#fef3c7;color:#92400e}.pv .nm{position:absolute;left:0;right:0;bottom:0;padding:18px 8px 6px;font-size:7px;color:#e5e7eb;background:linear-gradient(transparent,rgba(0,0,0,.75))}.pv .nm b{display:block;font-size:9px;color:#fff}.vp{position:relative;overflow:hidden;aspect-ratio:1616/790;background:#fff}.pg{position:absolute;left:0;top:0;width:100%;will-change:transform}.cur{position:absolute;width:0;height:0;z-index:3;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}.cur .seta{position:absolute;left:0;top:0}.rip{position:absolute;left:-18px;top:-18px;width:36px;height:36px;border-radius:50%;background:rgba(253,212,6,.55);border:3px solid #fdd406;opacity:0}${cssDemos}`;

export const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pitch · WEECREA</title><link rel="icon" href="assets/logo-claro.svg"><link rel="stylesheet" href="assets/manual.css"><link rel="stylesheet" href="assets/apresentacao.css"><style>${css}</style></head><body data-apresentacao>
<div class="palco" data-apresentacao>${slides.join('\n')}<div class="barra-p"></div><div class="ajuda">← → para navegar · F tela cheia</div><div class="nav"><span class="ctl"><button class="b-ant" aria-label="Anterior">‹</button><button class="b-prox" aria-label="Próximo">›</button></span><span class="cont"></span></div></div>
<script src="assets/manual.js"></script><script src="assets/apresentacao.js"></script><script>setInterval(function(){document.querySelectorAll('.pv video').forEach(function(v){if(v.offsetParent!==null){if(v.paused)v.play().catch(function(){})}else if(!v.paused){v.pause()}})},400)</script></body></html>`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(fileURLToPath(new URL('./pitch.html', import.meta.url)), html);
  console.log('ok pitch.html', Math.round(html.length / 1024), 'KB');
}

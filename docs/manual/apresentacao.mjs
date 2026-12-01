// Apresentação em HTML (slides 16:9). Reaproveita as telas animadas dos manuais.
import { demo, solta } from './lib.mjs';
import { demos as du } from './usuario.mjs';
import { demos as da, fluxo, passosFluxo } from './admin.mjs';

const ciclo = demo('O caminho de uma campanha',
  solta('t1', fluxo([['🔗', 'Convite', 'Link ou QR code da loja'], ['📝', 'Cadastro', 'O creator se inscreve'], ['✅', 'Aprovação', 'Automática ou manual'], ['🎟️', 'Cupom', 'Criado na Nuvemshop'], ['🎬', 'Vídeos', 'Enviados e aprovados'], ['🛒', 'Venda', 'Compra com o cupom'], ['💰', 'Comissão', 'Calculada sozinha']], 2)),
  passosFluxo(['A loja divulga o link ou o QR code de convite.', 'O creator se cadastra em poucos segundos.', 'Se cumpre os critérios da loja, é aprovado na hora. Se não, vai para a análise.', 'O sistema cria o cupom do creator direto na Nuvemshop.', 'O creator envia os vídeos; a loja aprova e baixa.', 'Cada compra com o cupom entra no painel.', 'A comissão é calculada, retida pelo prazo combinado e liberada para pagamento.']),
  { centro: true });

const slide = (tema, corpo, extra = '') => `<section class="slide s-${tema}"${extra}>${corpo}</section>`;
const a = (i, html, tag = 'div', cls = '') => `<${tag} class="a ${cls}" style="--i:${i}">${html}</${tag}>`;
const comDemo = (tema, kick, titulo, pontos, d) => slide(tema, `${a(0, kick, 'span', 'kick')}<div class="dois"><div>${a(1, titulo, 'h2')}<ul>${pontos.map((p, i) => a(2 + i, p, 'li')).join('')}</ul></div>${a(3, d)}</div>`);

const slides = [
  slide('preto', `${a(0, '<img class="logo-g" src="assets/logo-escuro.svg" alt="WEECREA">')}${a(1, 'Creators que vendem.<br><em>Comissão que se calcula sozinha.</em>', 'h2', 'capa-h')}${a(2, 'Plataforma para a loja gerir creators de conteúdo, cupons, vídeos e comissões, ligada à Nuvemshop.', 'p', 'lead')}${a(3, 'Weethub Creators · Apresentação · 02/12/2026', 'span', 'kick')}`),

  slide('claro', `${a(0, 'O problema', 'span', 'kick')}${a(1, 'Vender com creators ainda é <em>trabalho manual</em>', 'h2')}<div class="grid g4">${[['🎟️', 'Cupons na mão', 'Um cupom criado por vez, na loja, para cada creator.'], ['📱', 'Vídeos espalhados', 'Chegam por WhatsApp, e-mail e direct, e se perdem.'], ['🧮', 'Comissão em planilha', 'Conta de cabeça, com erro quando há cancelamento.'], ['❓', 'Sem visão', 'Difícil saber quem realmente vende e quanto pagar.']].map((c, i) => a(2 + i, `<div class="ic">${c[0]}</div><b>${c[1]}</b><p>${c[2]}</p>`, 'div', 'card')).join('')}</div>`),

  slide('preto', `${a(0, 'A solução', 'span', 'kick')}${a(1, 'Uma plataforma, <em>três áreas</em>', 'h2')}<div class="grid g3">${[['🏬', 'Loja', 'Cria campanhas, aprova creators, vê vídeos e vendas e paga as comissões.', 'y'], ['🎬', 'Creator', 'Divulga com o cupom, envia vídeos e acompanha o que vai receber.', ''], ['🧭', 'Weethub', 'Administra as empresas, acompanha o uso e a receita da plataforma.', '']].map((c, i) => a(2 + i, `<div class="ic">${c[0]}</div><b>${c[1]}</b><p>${c[2]}</p>`, 'div', 'card ' + c[3])).join('')}</div>`),

  slide('claro', `${a(0, 'O ciclo completo', 'span', 'kick')}${a(1, 'Do convite à <em>comissão</em>', 'h2')}<div style="flex:1;display:flex;align-items:center;justify-content:center;margin-top:10px">${a(2, `<div style="width:730px">${ciclo}</div>`)}</div>`),

  comDemo('claro', 'Para o creator', 'Entrar é <em>simples</em>', ['Link ou QR code da loja, sem instalar nada', 'Aprovado na hora se cumpre os critérios', 'O cupom nasce sozinho na Nuvemshop'], du.dCadastro),
  comDemo('preto', 'Para a loja', 'A loja <em>decide</em> quem entra', ['Critérios: seguidores, engajamento, redes', 'Aprovação automática ou análise manual', 'O sistema nunca recusa sozinho'], du.dCreators),
  comDemo('claro', 'Campanhas', 'Meta, comissão e <em>briefing</em>', ['Produtos, datas e comissão por campanha', 'Metas geral e individual', 'Benefícios: bônus e prêmios para o topo'], du.dCampanha),
  comDemo('claro', 'Vídeos', 'Todos os vídeos num <em>só lugar</em>', ['Filtros por rede, campanha, tag e creator', 'Aprovar, reprovar com motivo e criar coleções', 'Baixar um, vários ou todos em .zip'], du.dBiblioteca),
  comDemo('preto', 'Vendas', 'Cada venda encontra o <em>seu creator</em>', ['O cupom identifica o creator e a campanha', 'Aviso assinado da Nuvemshop, sem duplicar', 'Conferência diária recupera o que faltar'], da.dFluxoPedido),

  slide('claro', `${a(0, 'Comissão', 'span', 'kick')}${a(1, 'Calculada sozinha, <em>sem erro de planilha</em>', 'h2')}<div class="conta">${[['Pedido pago (valor dos produtos)', '<b>R$ 389,90</b>', ''], ['Desconto do cupom', '<b>− R$ 38,99</b>', ''], ['Base da comissão (sem frete)', '<b>R$ 350,91</b>', ''], ['Comissão da campanha: 15%', '<b>R$ 52,64</b>', 't'], ['Pedido cancelado ou devolvido', '<b>Estorno automático</b>', 'e']].map((l, i) => a(2 + i, `<span>${l[0]}</span>${l[1]}`, 'div', 'l ' + l[2])).join('')}</div>${a(8, 'A comissão fica em retenção por alguns dias (padrão: 7) antes de ser liberada para pagamento.', 'p', 'lead')}`),

  comDemo('claro', 'Resultados', 'Vendas <em>à vista</em>', ['Vendas, pedidos com cupom e ticket médio', 'Ranking de creators e produtos mais vendidos', 'Visões por período e por creator'], du.dPainel),
  comDemo('claro', 'Financeiro', 'Pagar com <em>controle</em>', ['Retido, liberado e pago por creator', 'Pagamento registrado com forma, data e comprovante', 'Extrato de cada venda, estorno e pagamento'], du.dFinanceiro),
  comDemo('preto', 'Weethub', 'Visão de <em>toda a plataforma</em>', ['Empresas, creators, vendas e receita', 'Cadastro de empresas e convite do dono', '"Ver como a loja" para dar suporte'], da.dPainel),

  slide('claro', `${a(0, 'Tecnologia e segurança', 'span', 'kick')}${a(1, 'Feita para <em>crescer com segurança</em>', 'h2')}<div class="grid g3 dens">${[['⚙️', 'Base moderna', 'Next.js, React, banco Postgres e publicação automática na Vercel.'], ['🔒', 'Dados protegidos', 'Token da Nuvemshop, CPF e Pix cifrados. Avisos da Nuvemshop com assinatura conferida.'], ['🧪', 'Testada', '123 testes automatizados rodam antes de cada publicação.'], ['📜', 'LGPD', 'Pedidos de acesso e exclusão de dados tratados pelo sistema.'], ['👥', 'Perfis isolados', 'Cada loja vê só os próprios dados; cada perfil, só a sua área.'], ['🔌', 'Nuvemshop', 'Conexão por OAuth, cupons e pedidos por API e webhooks.']].map((c, i) => a(2 + i, `<div class="ic">${c[0]}</div><b>${c[1]}</b><p>${c[2]}</p>`, 'div', 'card')).join('')}</div>`),

  slide('preto', `${a(0, 'Onde estamos', 'span', 'kick')}${a(1, 'O que está <em>pronto</em> e o que falta validar', 'h2')}<div class="grid g2" style="margin-top:26px">${a(2, `<div class="card"><b>Pronto</b><ul class="lista-g ok"><li>Cadastro, aprovação e critérios</li><li>Campanhas, benefícios e convites</li><li>Cupons, vídeos, painel e financeiro</li><li>Área Weethub e publicação automática</li><li>123 testes automatizados</li></ul></div>`)}${a(3, `<div class="card"><b>Em validação</b><ul class="lista-g pend"><li>Conversa com uma loja Nuvemshop real</li><li>Comissão gravada no banco a partir dos pedidos reais</li><li>Telas ainda com dados de demonstração</li><li>Conferência de pedidos 1 vez por dia (plano gratuito)</li></ul></div>`)}</div>`),

  slide('amarelo', `${a(0, 'Próximos passos', 'span', 'kick')}${a(1, 'Do piloto ao <em>lançamento</em>', 'h2')}<div class="tl">${[['01/12', 'Teste em loja real', 'Compra de teste com cupom ponta a ponta e conferência das regras da Nuvemshop.'], ['02/12', 'Apresentação', 'Demonstração do ciclo completo para os sócios.'], ['Depois', 'Piloto', 'Primeira loja operando com creators reais.'], ['Futuro', 'Evolução', 'Busca de vídeos no Instagram e TikTok, marketplace de marcas e fatura única.']].map((p, i) => a(2 + i, `<span>${p[0]}</span><b>${p[1]}</b><p>${p[2]}</p>`, 'div', 'p')).join('')}</div>`),

  slide('preto', `<div style="margin:auto 0;display:grid;gap:24px;justify-items:start">${a(0, '<img class="logo-g" style="height:80px" src="assets/logo-escuro.svg" alt="WEECREA">')}${a(1, 'Obrigado.<br><em>Perguntas?</em>', 'h2', 'capa-h')}${a(2, 'Os manuais do usuário e do administrador estão na mesma pasta desta apresentação.', 'p', 'lead')}</div>`),
];

export const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Apresentação · WEECREA</title><link rel="icon" href="assets/logo-claro.svg"><link rel="stylesheet" href="assets/manual.css"><link rel="stylesheet" href="assets/apresentacao.css"></head><body data-apresentacao>
<div class="palco" data-apresentacao>${slides.join('\n')}<div class="barra-p"></div><div class="ajuda">← → para navegar · F tela cheia</div><div class="nav"><span class="ctl"><button class="b-ant" aria-label="Anterior">‹</button><button class="b-prox" aria-label="Próximo">›</button></span><span class="cont"></span></div></div>
<script src="assets/manual.js"></script><script src="assets/apresentacao.js"></script></body></html>`;
export { ciclo };

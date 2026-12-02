// Pitch para os sócios (HTML, 16:9): a apresentação completa resumida, com telas reais do sistema.
// Reaproveita o visual e as animações da apresentação (assets/apresentacao.css e .js).
// Gerar: node docs/manual/pitch.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ciclo } from './apresentacao.mjs';

const slide = (tema, corpo, extra = '') => `<section class="slide s-${tema}"${extra}>${corpo}</section>`;
const a = (i, html, tag = 'div', cls = '') => `<${tag} class="a ${cls}" style="--i:${i}">${html}</${tag}>`;
// Tela real do sistema dentro de uma janela de navegador.
const tela = (arq, alt) => `<div class="jan"><div class="jan-b"><i></i><i></i><i></i></div><img src="pitch/img/${arq}.jpg" alt="${alt}"></div>`;
const comTela = (tema, kick, titulo, pontos, arq, alt) => slide(tema, `${a(0, kick, 'span', 'kick')}<div class="dois"><div>${a(1, titulo, 'h2')}<ul>${pontos.map((p, i) => a(2 + i, p, 'li')).join('')}</ul></div>${a(3, tela(arq, alt))}</div>`);
const cartoes = (lista, cls = 'g3') => `<div class="grid ${cls}">${lista.map((c, i) => a(2 + i, `<div class="ic">${c[0]}</div><b>${c[1]}</b><p>${c[2]}</p>`, 'div', 'card ' + (c[3] || ''))).join('')}</div>`;

const slides = [
  slide('preto', `${a(0, '<img class="logo-g" src="assets/logo-escuro.svg" alt="WEECREA">')}${a(1, 'Creators que vendem.<br><em>Comissão que se calcula sozinha.</em>', 'h2', 'capa-h')}${a(2, 'Plataforma para a loja gerir creators, cupons, vídeos e comissões, ligada à Nuvemshop.', 'p', 'lead')}${a(3, 'Weethub Creators · Pitch para os sócios', 'span', 'kick')}`),

  slide('claro', `${a(0, 'O problema', 'span', 'kick')}${a(1, 'Vender com creators ainda é <em>trabalho manual</em>', 'h2')}${cartoes([['🎟️', 'Cupons na mão', 'Um cupom criado por vez, na loja, para cada creator.'], ['📱', 'Vídeos espalhados', 'Chegam por WhatsApp, e-mail e direct, e se perdem.'], ['🧮', 'Comissão em planilha', 'Conta de cabeça, com erro quando há cancelamento.'], ['❓', 'Sem visão', 'Difícil saber quem realmente vende e quanto pagar.']], 'g4')}`),

  slide('preto', `${a(0, 'A solução', 'span', 'kick')}${a(1, 'Uma plataforma, <em>três áreas</em>', 'h2')}${cartoes([['🏬', 'Loja', 'Cria campanhas, aprova creators, vê vídeos e vendas e paga as comissões.', 'y'], ['🎬', 'Creator', 'Divulga com o cupom, envia vídeos e acompanha o que vai receber.'], ['🧭', 'Weethub', 'Administra as empresas, acompanha o uso e a receita da plataforma.']])}`),

  slide('claro', `${a(0, 'O ciclo completo', 'span', 'kick')}${a(1, 'Do convite à <em>comissão</em>', 'h2')}<div style="flex:1;display:flex;align-items:center;justify-content:center;margin-top:10px">${a(2, `<div style="width:730px">${ciclo}</div>`)}</div>`),

  comTela('preto', 'Para a loja', 'Campanhas com <em>meta e comissão</em>', ['Produtos, datas, metas e comissão por campanha', 'Aberta a todos os aprovados ou só a convidados', 'Convite por link e QR code; recusa só pelo lojista'], 'form', 'Formulário Nova campanha'),
  comTela('claro', 'Vídeos', 'Todos os vídeos num <em>só lugar</em>', ['O creator envia o arquivo, dentro da campanha', 'A loja aprova, reprova com motivo e baixa em .zip', 'Depois de aprovado, o creator informa o link com “Já postei”'], 'biblioteca', 'Biblioteca de vídeos'),
  comTela('preto', 'Produtos sugeridos', 'A loja <em>orienta</em> o que divulgar', ['Categorias como “Mais vendidos” e “Lançamentos”', 'O creator vê as categorias com o cupom para copiar', 'Produtos vêm direto da Nuvemshop'], 'sugeridos', 'Categorias de produtos sugeridos'),

  slide('claro', `${a(0, 'Comissão', 'span', 'kick')}${a(1, 'Calculada sozinha, <em>sem erro de planilha</em>', 'h2')}<div class="conta">${[['Pedido pago (valor dos produtos)', '<b>R$ 389,90</b>', ''], ['Desconto do cupom', '<b>− R$ 38,99</b>', ''], ['Base da comissão (sem frete)', '<b>R$ 350,91</b>', ''], ['Comissão da campanha: 15%', '<b>R$ 52,64</b>', 't'], ['Pedido cancelado ou devolvido', '<b>Estorno automático</b>', 'e']].map((l, i) => a(2 + i, `<span>${l[0]}</span>${l[1]}`, 'div', 'l ' + l[2])).join('')}</div>${a(8, 'A comissão fica em retenção por alguns dias (padrão: 7) antes de ser liberada para pagamento.', 'p', 'lead')}`),

  comTela('preto', 'Resultados', 'Quanto veio <em>dos cupons</em>', ['Total faturado pela loja e a parte via cupons, em destaque', 'Comparativo com o período anterior', 'Ranking de creators e produtos mais vendidos'], 'painel', 'Painel de vendas da loja'),
  comTela('claro', 'Financeiro', 'Pagar com <em>controle</em>', ['Retido, liberado, pago e estornado', 'Extrato de cada venda, com a comissão e o status', 'Pagamento registrado pela loja'], 'financeiro', 'Financeiro da loja'),
  comTela('preto', 'Weethub', 'Visão de <em>toda a plataforma</em>', ['Empresas, creators, vendas e receita', 'Cadastro de empresas e convite do dono', 'Receita por mês e por empresa'], 'weethub', 'Painel Weethub'),

  slide('claro', `${a(0, 'Onde estamos', 'span', 'kick')}${a(1, 'O que está <em>pronto</em> e o que falta validar', 'h2')}<div class="grid g2" style="margin-top:26px">${a(2, `<div class="card"><b>Pronto</b><ul class="lista-g ok"><li>Cadastro, aprovação e critérios</li><li>Campanhas, benefícios e convites</li><li>Cupons, vídeos, produtos sugeridos, painel e financeiro</li><li>Área Weethub e publicação automática</li><li>152 testes automatizados</li></ul></div>`)}${a(3, `<div class="card"><b>Em validação</b><ul class="lista-g pend"><li>Conversa com uma loja Nuvemshop real</li><li>Comissão gravada a partir dos pedidos reais</li><li>Telas ainda com dados de demonstração</li><li>Configuração de produção (banco, e-mail, vídeos)</li></ul></div>`)}</div>`),

  slide('amarelo', `${a(0, 'Decisões de hoje', 'span', 'kick')}${a(1, 'Do piloto ao <em>lançamento</em>', 'h2')}<div class="tl">${[['Hoje', 'Loja piloto', 'Escolher a loja para o teste com pedidos reais.'], ['Hoje', 'Modelo de preço', 'Mensalidade [R$ __], % sobre vendas [__ %] ou híbrido.'], ['Depois', 'Piloto', 'Primeira loja operando com creators reais.'], ['Futuro', 'Evolução', 'Busca de vídeos no Instagram e TikTok, marketplace de marcas e fatura única.']].map((p, i) => a(2 + i, `<span>${p[0]}</span><b>${p[1]}</b><p>${p[2]}</p>`, 'div', 'p')).join('')}</div>`),

  slide('preto', `<div style="margin:auto 0;display:grid;gap:24px;justify-items:start">${a(0, '<img class="logo-g" style="height:80px" src="assets/logo-escuro.svg" alt="WEECREA">')}${a(1, 'Obrigado.<br><em>Perguntas?</em>', 'h2', 'capa-h')}${a(2, 'Os manuais e a apresentação completa estão na mesma pasta.', 'p', 'lead')}</div>`),
];

const css = `.jan{border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 24px 60px rgba(0,0,0,.35),0 0 0 1px rgba(128,128,128,.35)}.jan-b{height:22px;background:#1c1c1c;display:flex;align-items:center;gap:6px;padding:0 10px}.jan-b i{width:8px;height:8px;border-radius:50%;background:#555}.jan-b i:nth-child(1){background:#ff5f57}.jan-b i:nth-child(2){background:#febc2e}.jan-b i:nth-child(3){background:#28c840}.jan img{display:block;width:100%}`;

export const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pitch · WEECREA</title><link rel="icon" href="assets/logo-claro.svg"><link rel="stylesheet" href="assets/manual.css"><link rel="stylesheet" href="assets/apresentacao.css"><style>${css}</style></head><body data-apresentacao>
<div class="palco" data-apresentacao>${slides.join('\n')}<div class="barra-p"></div><div class="ajuda">← → para navegar · F tela cheia</div><div class="nav"><span class="ctl"><button class="b-ant" aria-label="Anterior">‹</button><button class="b-prox" aria-label="Próximo">›</button></span><span class="cont"></span></div></div>
<script src="assets/manual.js"></script><script src="assets/apresentacao.js"></script></body></html>`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(fileURLToPath(new URL('./pitch.html', import.meta.url)), html);
  console.log('ok pitch.html', Math.round(html.length / 1024), 'KB');
}

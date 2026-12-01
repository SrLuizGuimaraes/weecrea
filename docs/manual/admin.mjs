// Conteúdo do manual do administrador (Weethub + implantação).
import { abas, aviso, atencao, btn, cab, campo, demo, dica, funcao, kpi, modal, pag, solta, tabela, tag, toast } from './lib.mjs';

const clica = (alvo, fala, extra = {}) => ({ fala, mover: alvo, clicar: true, ...extra });
const mira = (alvo, fala, extra = {}) => ({ fala, mover: alvo, ...extra });

/** Faixa de etapas para os fluxos: cada caixa acende na ordem. */
const fluxo = (itens, linhas = 1) => {
  const por = Math.ceil(itens.length / linhas);
  const blocos = [];
  for (let l = 0; l < linhas; l++) {
    blocos.push(`<div class="m-linha" style="gap:6px;justify-content:center">${itens.slice(l * por, (l + 1) * por).map((it, i) => { const n = l * por + i; return `${i ? '<span style="font-weight:800;color:var(--amarelo-t);font-size:22px">›</span>' : ''}<div class="m-cartao" id="e${n}" style="width:${Math.floor(820 / por) - 22}px;min-height:134px;text-align:center;display:grid;gap:6px;align-content:center;padding:12px 8px"><div style="font-size:30px;line-height:1">${it[0]}</div><b style="font-size:15px">${it[1]}</b><div style="color:var(--t3);font-size:12.5px;line-height:1.35">${it[2]}</div></div>`; }).join('')}</div>`);
  }
  return `<div style="width:100%;display:grid;gap:14px;padding:0 20px">${blocos.join('')}</div>`;
};
const passosFluxo = (falas) => falas.map((f, n) => ({ fala: f, ativar: `#e${n}`, destacar: `#e${n}`, ms: 1500 }));

const dPainel = demo('Painel Weethub',
  pag('t1', 'weethub', 'Painel', cab('Painel Weethub', 'Visão de todas as empresas') + `<div class="m-grade g4">${kpi('Empresas', '3')}${kpi('Creators na base', '42')}${kpi('Vendas com creators', 'R$ 61.200', '+9%')}${kpi('Receita mensal estimada', 'R$ 2.450')}</div><div class="m-cartao" style="margin-top:10px"><b>Vendas por empresa</b><div style="display:grid;gap:9px;margin-top:9px"><div class="m-linha"><span style="width:120px">Ateliê Jabuticaba</span><div class="m-barra" style="flex:1"><i id="b1" style="width:3%"></i></div></div><div class="m-linha"><span style="width:120px">Casa Ipê</span><div class="m-barra" style="flex:1"><i id="b2" style="width:3%"></i></div></div><div class="m-linha"><span style="width:120px">Bela Raiz</span><div class="m-barra" style="flex:1"><i id="b3" style="width:3%"></i></div></div></div></div>`, false),
  [
    { fala: 'Ao entrar com o acesso Weethub, você cai no Painel: o retrato de toda a plataforma.', ms: 1800 },
    mira('.m-kpi', 'No alto, quantas empresas, quantos creators, quanto as empresas venderam com creators e a receita mensal estimada da Weethub.', { ponto: [0.5, 0.5], ms: 2400 }),
    mira('#b1', 'Embaixo, as vendas de cada empresa lado a lado. Serve para saber onde agir primeiro.', { largura: { '#b1': '92%', '#b2': '61%', '#b3': '34%' }, ms: 2000 }),
  ]);

const dEmpresa = demo('Criar uma empresa e convidar o dono',
  pag('t1', 'weethub', 'Empresas', cab('Empresas', 'Lojas clientes da plataforma') + `<div class="m-linha fim" style="margin-bottom:8px">${btn('Nova empresa', 'e-nova')}</div>${tabela(['Empresa', 'Estado', 'Integração', 'Creators'], [{ c: ['Ateliê Jabuticaba', tag('Ativa', 'ok'), tag('Conectada', 'ok'), '9'] }, { c: ['Casa Ipê', tag('Ativa', 'ok'), tag('Conectada', 'ok'), '6'] }, { c: ['Doce Lar', tag('Implantação', 'in'), tag('Desconectada'), '0'], id: 'e-lin', classe: 'rev off dest' }])}${toast('Convite enviado para joana@docelar.com.br', 'tt')}` + modal('em', 'Nova empresa', `<div class="m-grade g2" style="gap:8px">${campo('Nome da loja', 'em-nome')}${campo('Endereço da página (slug)', 'em-slug')}${campo('Nome do dono', 'em-dono')}${campo('E-mail do dono', 'em-mail')}</div><div class="m-linha fim">${btn('Cancelar', '', 's')}${btn('Criar e convidar', 'em-ok')}</div>`), false),
  [
    { fala: 'Em Empresas ficam todas as lojas clientes. Para cadastrar uma nova, clique em Nova empresa.', mover: '#e-nova', clicar: true, mostrar: '#em', ms: 1200 },
    clica('#em-nome', 'Informe o nome da loja.', { digitar: { alvo: '#em-nome', texto: 'Doce Lar' } }),
    clica('#em-slug', 'O slug vira o endereço da página de cadastro de creators: /c/doce-lar. Use letras minúsculas e hífen.', { digitar: { alvo: '#em-slug', texto: 'doce-lar' } }),
    clica('#em-dono', 'Nome e e-mail de quem vai administrar a loja.', { digitar: { alvo: '#em-dono', texto: 'Joana Reis' } }),
    clica('#em-mail', '', { digitar: { alvo: '#em-mail', texto: 'joana@docelar.com.br' } }),
    clica('#em-ok', 'Clique em Criar e convidar. A empresa nasce em Implantação e o dono recebe um e-mail para criar a senha.', { ocultar: '#em', mostrar: ['#e-lin', '#tt'], destacar: '#e-lin', ms: 2000 }),
  ]);

const dDetalhe = demo('Acompanhar uma empresa',
  pag('t1', 'weethub', 'Empresas', cab('Doce Lar', 'Detalhe da empresa') + `<div class="m-grade g4">${kpi('Campanhas ativas', '0')}${kpi('Creators aprovados', '0')}${kpi('Vendas com creators', 'R$ 0')}${kpi('Vídeos', '0')}</div><div class="m-grade g2" style="margin-top:10px"><div class="m-cartao" style="display:grid;gap:7px"><b>Integração</b><div class="m-linha entre"><span>Nuvemshop</span><span id="d-int">${tag('Desconectada')}</span></div><div style="color:var(--t3)">A própria loja conecta em Conexões.</div></div><div class="m-cartao" style="display:grid;gap:7px"><b>Status da empresa</b><div class="m-linha"><span class="m-chip on" id="d-impl">Implantação</span><span class="m-chip" id="d-ativa">Ativa</span><span class="m-chip" id="d-susp">Suspensa</span></div><div class="m-linha fim">${btn('Salvar', 'd-salvar')}${btn('Ver como a loja', 'd-ver', 's')}</div></div></div>${toast('Status atualizado', 'tt')}`, false) +
  pag('t2', 'loja', 'Painel', `<div class="m-in" style="background:var(--amarelo-f);border-color:#f2d64a;height:28px;margin-bottom:8px;font-weight:700">Você está vendo como Doce Lar (modo Weethub, somente consulta)</div>` + cab('Painel', 'Doce Lar') + `<div class="m-grade g4">${kpi('Vendas', 'R$ 0')}${kpi('Pedidos com cupom', '0')}${kpi('Creators ativos', '0')}${kpi('Comissões a pagar', 'R$ 0')}</div>`),
  [
    { fala: 'Clique em uma empresa para ver o detalhe: campanhas, creators, vendas, vídeos e se a Nuvemshop está conectada.', ms: 2200 },
    clica('#d-ativa', 'O Status da empresa controla o acesso: Implantação (configurando), Ativa (em uso) ou Suspensa.', { ativar: '#d-ativa', desativar: '#d-impl' }),
    clica('#d-salvar', 'Clique em Salvar para registrar a mudança.', { mostrar: '#tt' }),
    clica('#d-ver', 'Ver como a loja abre o painel exatamente como a loja o enxerga. Ótimo para dar suporte sem pedir print.', { ocultar: '#tt', ir: '#t2', ms: 2400 }),
  ]);

const dCreators = demo('Creators da base',
  pag('t1', 'weethub', 'Creators', cab('Creators', 'Todos os creators de todas as empresas') + `<div class="m-linha" style="margin-bottom:8px"><span class="m-in" style="width:200px;height:28px" id="cr-busca">Buscar nome ou e-mail</span><span class="m-in" style="width:150px;height:28px">Todas as empresas</span><span class="m-in" style="width:130px;height:28px">Todos os estados</span>${btn('Filtrar', 'cr-f', 's')}</div>${tabela(['Creator', 'Empresas', 'Seguidores', 'Vendas'], [{ c: ['Marina Souza', '2', '9,4 mil', 'R$ 8.940'], id: 'cr1' }, { c: ['Ana Prado', '1', '8,2 mil', 'R$ 4.300'], id: 'cr2' }, { c: ['Caio Reis', '1', '1,9 mil', 'R$ 2.870'], id: 'cr3' }])}`, false),
  [
    { fala: 'Em Creators, você vê quem está na base inteira, não só em uma loja.', ms: 1800 },
    clica('#cr-busca', 'Procure por nome ou e-mail e filtre por empresa ou estado.', { digitar: { alvo: '#cr-busca', texto: 'marina' } }),
    clica('#cr-f', 'Clique em Filtrar.', { ocultar: ['#cr2', '#cr3'] }),
    { fala: 'Útil para confirmar se a mesma pessoa atua em mais de uma loja e para dar suporte a um creator.', destacar: '#cr1', ms: 2200 },
  ]);

const dReceita = demo('Receita da Weethub',
  pag('t1', 'weethub', 'Receita', cab('Receita', 'O que a plataforma fatura') + abas(['Por mês', 'Por empresa'], 0, 'rc') + `<div class="m-grade g3" style="margin-bottom:10px">${kpi('Receita do mês', 'R$ 2.450')}${kpi('Receita do trimestre', 'R$ 6.900')}${kpi('Ticket médio por empresa', 'R$ 817')}</div><div class="m-cartao"><div class="m-grafico"><i id="rg1" style="height:6%"></i><i id="rg2" style="height:6%"></i><i id="rg3" style="height:6%"></i><i id="rg4" style="height:6%"></i><i id="rg5" style="height:6%"></i><i id="rg6" style="height:6%"></i></div></div>`, false) +
  pag('t2', 'weethub', 'Receita', cab('Receita', 'O que a plataforma fatura') + abas(['Por mês', 'Por empresa'], 1, 'rc') + tabela(['Empresa', 'Vendas com creators', 'Receita Weethub'], [{ c: ['Ateliê Jabuticaba', 'R$ 38.400', 'R$ 1.150'] }, { c: ['Casa Ipê', 'R$ 14.100', 'R$ 700'] }, { c: ['Bela Raiz', 'R$ 8.700', 'R$ 600'] }])),
  [
    mira('#rg1', 'A tela Receita mostra o quanto a plataforma fatura, mês a mês.', { altura: { '#rg1': '40%', '#rg2': '48%', '#rg3': '55%', '#rg4': '62%', '#rg5': '78%', '#rg6': '95%' }, ms: 2200 }),
    clica('#rc1', 'Na aba Por empresa, veja quanto cada cliente rende.', { ir: '#t2', ms: 2200 }),
  ]);

const dFluxoPedido = demo('O caminho de uma venda, por dentro',
  solta('t1', fluxo([['🛒', 'Compra', 'Cliente usa o cupom MARINA10'], ['🏬', 'Nuvemshop', 'Pedido pago'], ['🔔', 'Webhook', 'Aviso assinado (HMAC)'], ['⚙️', 'WEECREA', 'Grava sem duplicar'], ['🎯', 'Atribuição', 'Creator e campanha'], ['⏳', 'Retenção', 'Comissão em espera'], ['✅', 'Liberada', 'Pronta para pagar'], ['💸', 'Paga', 'Loja registra']], 2)),
  passosFluxo(['O cliente compra na loja usando o cupom do creator.', 'A Nuvemshop confirma o pagamento do pedido.', 'Ela avisa o WEECREA por webhook. A assinatura do aviso é conferida: aviso falso é descartado.', 'O pedido é buscado e gravado. O mesmo aviso repetido não duplica nada.', 'O sistema descobre de qual creator e de qual campanha é o pedido.', 'A comissão nasce "em retenção" pelo número de dias configurado na loja.', 'Passado o prazo, vira "liberada": pronta para pagar.', 'A loja paga por fora e registra. Se o pedido for cancelado ou devolvido, a comissão é estornada.']),
  { centro: true });

const dPublicar = demo('Publicação automática na Vercel',
  solta('t1', fluxo([['🔀', 'Merge na main', 'Pull Request aprovado'], ['🧪', 'Testes', 'tsc + npm test'], ['🏗️', 'Build', 'prisma migrate deploy'], ['🚀', 'Deploy', 'vercel deploy --prod'], ['🌐', 'No ar', 'weecrea.vercel.app']], 1)),
  passosFluxo(['Quando um Pull Request é mesclado na main, o GitHub Actions começa o "Deploy do sistema".', 'Primeiro roda a verificação de tipos e os testes. Se algo falhar, nada vai ao ar.', 'Em seguida o build: em produção, as migrações do banco são aplicadas antes.', 'O resultado é enviado à Vercel com o token guardado no segredo VERCEL_TOKEN.', 'Em alguns minutos a nova versão está no ar. Para voltar, promova o deploy anterior na Vercel.']),
  { centro: true });

const S = (id, n, titulo, menu, intro, passos, animacao, extra = '') => funcao({ id, n, titulo, menu, intro, passos, animacao, extra });

export const sumario = [
  { titulo: 'Começar', itens: [['papel', 'O papel do administrador'], ['estado', 'O que está pronto hoje']] },
  { titulo: 'Operação (Weethub)', itens: [['painel', 'Painel Weethub'], ['empresa', 'Criar empresa'], ['detalhe', 'Acompanhar empresa'], ['creators', 'Creators da base'], ['receita', 'Receita']] },
  { titulo: 'Como funciona por dentro', itens: [['venda', 'O caminho de uma venda'], ['comissao', 'Regras da comissão']] },
  { titulo: 'Implantação', itens: [['requisitos', 'Variáveis e serviços'], ['vercel', 'Publicar na Vercel'], ['nuvemshop', 'App da Nuvemshop'], ['banco', 'Banco de dados'], ['rotinas', 'Rotinas e e-mails'], ['seguranca', 'Segurança e LGPD'], ['local', 'Rodar no computador']] },
  { titulo: 'Suporte', itens: [['problemas', 'Solução de problemas'], ['confirmar', 'O que confirmar com loja real']] },
];

export const corpo = `
<section class="parte" id="papel"><span class="sel">Comece por aqui</span><h2>O papel do administrador</h2>
<p>Há dois tipos de administração na WEECREA. Este manual cobre os dois:</p>
<div class="grade3"><div class="cartao e"><b>Administrador Weethub</b><p>Usa a área <code>/weethub</code>: cadastra empresas, acompanha o uso, dá suporte e vê a receita. Não precisa saber programar.</p></div><div class="cartao e"><b>Administrador técnico</b><p>Publica o sistema, configura variáveis, banco, Nuvemshop e e-mail, e resolve problemas de infraestrutura.</p></div></div>
${aviso('A área Weethub só aparece para o perfil Weethub. Cada loja vê apenas os próprios dados; a Weethub vê todas e pode "ver como a loja" sem alterar nada.')}</section>

<section class="parte" id="estado" style="margin-top:32px"><span class="sel">Comece por aqui</span><h2>O que está pronto hoje</h2>
<p>Conforme os guias do repositório (<code>docs/DEPLOY-VERCEL.md</code> e <code>docs/NUVEMSHOP.md</code>), estes pontos ainda pedem atenção antes de uma operação com dinheiro real:</p>
<ul class="lista"><li><b>Nuvemshop:</b> o código foi testado com uma API simulada e <b>ainda não conversou com uma loja real</b>. Faltam as chaves do app e uma loja de teste.</li><li><b>Comissões:</b> o pedido é gravado e atribuído, mas a geração da comissão no banco depende da etapa do Financeiro (ponto de ligação <code>aoGravarPedido</code>).</li><li><b>Demonstração:</b> algumas telas ainda trabalham com dados de exemplo e mostram um aviso de demonstração.</li><li><b>Conferência de pedidos:</b> roda uma vez por dia (6h), limite do plano gratuito da Vercel.</li></ul>
${atencao('Antes do piloto com uma loja real, faça uma compra de teste e confira a lista de <a href="#confirmar">o que confirmar</a>. Enquanto isso, as telas dos manuais mostram o funcionamento previsto.')}</section>

<section class="parte" id="operacao"><span class="sel">Operação</span><h2>Administrando pela área Weethub</h2></section>
${S('painel', 1, 'Painel Weethub', 'Weethub → Painel', 'O retrato de toda a plataforma.', ['Entre com o e-mail Weethub. Você abre o <b>Painel Weethub</b>.', 'Leia <b>Empresas</b>, <b>Creators na base</b>, <b>Vendas com creators</b> e <b>Receita mensal estimada</b>.', 'Compare as empresas em <b>Vendas por empresa</b> para ver onde há mais ou menos movimento.'], dPainel)}
${S('empresa', 2, 'Criar uma empresa e convidar o dono', 'Weethub → Empresas → Nova empresa', 'Cada loja cliente é uma empresa. O cadastro dela é feito aqui.', ['Em <b>Empresas</b>, clique em <b>Nova empresa</b>.', 'Preencha <b>Nome da loja</b> e <b>Endereço da página (slug)</b>.', 'Preencha <b>Nome do dono</b> e <b>E-mail do dono</b>.', 'Clique em <b>Criar e convidar</b>. A empresa nasce em <b>Implantação</b> e o dono recebe o e-mail para criar a senha.', 'Avise o dono para conectar a Nuvemshop em <b>Conexões</b> e configurar os critérios.'], dEmpresa, atencao('O slug aparece no link público de cadastro dos creators e não deve ser trocado depois que o link for divulgado.') + dica('Se o e-mail do convite não chegar, confira <code>RESEND_API_KEY</code> e <code>EMAIL_REMETENTE</code> (veja Implantação). O dono pode usar "Esqueci minha senha".'))}
${S('detalhe', 3, 'Acompanhar uma empresa', 'Weethub → Empresas → abrir a empresa', 'Resumo da operação de uma loja e controle do acesso dela.', ['Clique na empresa. Veja <b>Campanhas ativas</b>, <b>Creators aprovados</b>, <b>Vendas com creators</b> e <b>Vídeos</b>.', 'Confira a <b>Integração</b>: se a Nuvemshop está conectada.', 'Mude o <b>Status da empresa</b> (Implantação, Ativa ou Suspensa) e clique em <b>Salvar</b>.', 'Use <b>Ver como a loja</b> para abrir as telas da loja em modo consulta.'], dDetalhe, atencao('Suspender uma empresa bloqueia o uso pela loja. Avise o dono antes.'))}
${S('creators', 4, 'Creators da base', 'Weethub → Creators', 'A lista de todos os creators, de todas as empresas.', ['Digite um nome ou e-mail e use os filtros de empresa e estado.', 'Clique em <b>Filtrar</b>.', 'Veja em quantas empresas a pessoa atua, seguidores e vendas.'], dCreators)}
${S('receita', 5, 'Receita', 'Weethub → Receita', 'O que a plataforma fatura com as empresas.', ['Veja <b>Receita do mês</b>, <b>Receita do trimestre</b> e <b>Ticket médio por empresa</b>.', 'Na aba <b>Por mês</b>, acompanhe a evolução.', 'Na aba <b>Por empresa</b>, compare quanto cada cliente rende.'], dReceita, aviso('A receita mostrada é uma <b>estimativa</b> calculada sobre as vendas com creators.'))}

<section class="parte" id="dentro"><span class="sel">Por dentro</span><h2>Como o sistema funciona por dentro</h2></section>
${S('venda', 1, 'O caminho de uma venda', 'Automático', 'Entender este caminho ajuda a achar onde algo travou.', null, dFluxoPedido, `<table class="t"><tr><th>Etapa</th><th>Onde olhar se falhar</th></tr><tr><td>Webhook</td><td>Loja → Conexões → "Avisos registrados na Nuvemshop" e "Último aviso".</td></tr><tr><td>Pedido gravado</td><td>Loja → Conexões → "Pedidos recebidos".</td></tr><tr><td>Atribuição</td><td>O pedido tem cupom de um creator aprovado? A campanha estava ativa e foi aceita antes do pagamento?</td></tr><tr><td>Conferência diária</td><td>Todo dia às 6h o sistema busca os pedidos que mudaram nos últimos 7 dias e corrige o que o webhook perdeu.</td></tr></table>`)}
<article class="func" id="comissao"><h3><span class="n">2</span>Regras da comissão</h3>
<table class="t"><tr><th>Regra</th><th>Como funciona</th></tr>
<tr><td><b>Quem recebe</b></td><td>O creator dono do cupom do pedido. O código é comparado sem diferenciar maiúsculas de minúsculas.</td></tr>
<tr><td><b>Quando gera</b></td><td>Somente pedido <b>pago</b>. Cancelado ou devolvido estorna.</td></tr>
<tr><td><b>Qual campanha</b></td><td>Ativa na data do pagamento (horário de São Paulo), aceita pelo creator <b>antes</b> do pagamento e com o produto comprado. Empate: maior comissão, depois a mais antiga.</td></tr>
<tr><td><b>Base de cálculo</b></td><td>Valor dos produtos menos o desconto do cupom, sem frete.</td></tr>
<tr><td><b>Percentual</b></td><td>O da campanha (travado no aceite do creator). Sem campanha, o padrão da loja: 10%.</td></tr>
<tr><td><b>Retenção</b></td><td>Dias entre o pagamento e a liberação (padrão da loja: 7).</td></tr>
<tr><td><b>Pagamento</b></td><td>Feito por fora e apenas registrado. O sistema não movimenta dinheiro.</td></tr></table></article>

<section class="parte" id="implantacao"><span class="sel">Implantação</span><h2>Colocando o sistema no ar</h2><p>Para quem tem acesso à Vercel, ao GitHub e ao Portal de Parceiros da Nuvemshop.</p></section>
<article class="func" id="requisitos"><h3><span class="n">1</span>Variáveis de ambiente e serviços</h3><div class="menu">Onde fica: <b>Vercel → Settings → Environment Variables</b></div>
<table class="t"><tr><th>Variável</th><th>Obrigatória</th><th>Para quê</th></tr>
<tr><td><code>DATABASE_URL</code></td><td>Sim</td><td>Banco Postgres (Neon), com <code>sslmode=require</code>.</td></tr>
<tr><td><code>AUTH_SECRET</code></td><td>Sim</td><td>Assina as sessões de login.</td></tr>
<tr><td><code>CRIPTO_CHAVE</code></td><td>Sim</td><td>Cifra o token da Nuvemshop, CPF e Pix. <b>Se trocar, o que foi cifrado se perde.</b></td></tr>
<tr><td><code>APP_URL</code></td><td>Sim</td><td>Endereço público em HTTPS (links dos e-mails e webhooks).</td></tr>
<tr><td><code>CRON_SECRET</code></td><td>Sim</td><td>Protege a rotina diária de conferência.</td></tr>
<tr><td><code>RESEND_API_KEY</code>, <code>EMAIL_REMETENTE</code></td><td>Para e-mails</td><td>Sem eles, nenhum e-mail chega (aparecem só no log).</td></tr>
<tr><td><code>BLOB_READ_WRITE_TOKEN</code></td><td>Para vídeos</td><td>Armazenamento dos vídeos enviados (Vercel Blob).</td></tr>
<tr><td><code>NUVEMSHOP_APP_ID</code>, <code>NUVEMSHOP_CLIENT_SECRET</code>, <code>NUVEMSHOP_USER_AGENT</code></td><td>Para a integração</td><td>Dados do app no Portal de Parceiros. O User-Agent precisa ter um contato.</td></tr></table>
${dica('Gere os segredos com <code>node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'base64\'))"</code> e cole direto na Vercel. Nunca grave segredos em arquivos do projeto: o repositório é público.')}</article>
${S('vercel', 2, 'Publicar na Vercel', 'GitHub e Vercel', 'O sistema é publicado automaticamente a cada mudança na branch principal.', ['No projeto da Vercel: <b>Settings → Git → Connect Git Repository</b> e escolha o repositório. Deixe <code>main</code> como Production Branch.', 'Cadastre as variáveis da seção anterior em <b>Production</b>.', 'Para a publicação pelo GitHub Actions, cadastre o segredo <code>VERCEL_TOKEN</code> em <b>GitHub → Settings → Secrets and variables → Actions</b>. O token é gerado na conta dona do projeto Vercel.', 'Faça o merge na <code>main</code>. Acompanhe em <b>Actions → Deploy do sistema</b>.', 'Confira no ar: <code>/entrar</code> abre, o login funciona e a loja consegue criar uma campanha.'], dPublicar, atencao('Os deploys de Pull Request (preview) <b>não</b> aplicam migrações no banco. Só a produção roda <code>prisma migrate deploy</code>. Nunca use o banco de produção em preview.') + dica('Para voltar uma versão: Vercel → Deployments → deploy anterior → <b>Promote to Production</b>.'))}
<article class="func" id="nuvemshop"><h3><span class="n">3</span>Configurar o app da Nuvemshop</h3><div class="menu">Onde fica: <b>Portal de Parceiros da Nuvemshop</b></div>
<table class="t"><tr><th>Campo</th><th>Valor</th></tr>
<tr><td>URL de redirecionamento (OAuth)</td><td><code>https://SEU-DOMINIO/api/nuvemshop/oauth</code></td></tr>
<tr><td>Escopos</td><td><code>read_products</code>, <code>read_orders</code>, <code>read_coupons</code>, <code>write_coupons</code></td></tr>
<tr><td>URLs de LGPD (as três)</td><td><code>https://SEU-DOMINIO/api/nuvemshop/webhooks</code></td></tr></table>
<ol class="passos"><li>Copie o <b>App ID</b> e o <b>Client Secret</b> para as variáveis da Vercel.</li><li>Defina <code>APP_URL</code> com <b>HTTPS</b>: sem isso os webhooks não são registrados.</li><li>Depois de mudar escopos, a loja precisa <b>reinstalar o app</b> para receber um token novo.</li><li>A loja clica em <b>Conectar Nuvemshop</b> (Conexões): o sistema troca o código por um token cifrado, registra os webhooks e importa produtos e os pedidos dos últimos 90 dias.</li></ol></article>
<article class="func" id="banco"><h3><span class="n">4</span>Banco de dados</h3>
<ul class="lista"><li>Crie o banco no Neon (ou <b>Storage → Create → Neon</b> na Vercel, que já preenche <code>DATABASE_URL</code>).</li><li>As tabelas são criadas pelas <b>migrações</b>, aplicadas automaticamente no build de produção.</li><li>O banco nasce <b>vazio</b>: ninguém consegue entrar. Para um piloto, rode <code>npm run db:seed</code> com <code>DATABASE_URL</code> de produção e <code>SENHA_EXEMPLO</code> definida; para loja real, crie só o acesso da Weethub e cadastre a loja em <b>Empresas</b>.</li></ul>
${atencao('Troque ou remova as pessoas de exemplo (<code>loja@</code>, <code>creator@</code>, <code>weethub@exemplo.com</code>) antes de operar com dados reais.')}</article>
<article class="func" id="rotinas"><h3><span class="n">5</span>Rotinas automáticas e e-mails</h3>
<ul class="lista"><li><b>Conferência de pedidos:</b> <code>/api/cron/reconciliar</code>, todo dia às 6h (configurada em <code>vercel.json</code>). No plano Pro pode ser feita a cada 6 horas (<code>0 */6 * * *</code>).</li><li><b>E-mails:</b> enviados pelo Resend (senha, aprovação, convites). O domínio do remetente precisa estar verificado lá.</li><li><b>Upload de vídeos:</b> usa o Vercel Blob. Sem <code>BLOB_READ_WRITE_TOKEN</code>, o envio responde "indisponível".</li></ul></article>
<article class="func" id="seguranca"><h3><span class="n">6</span>Segurança e LGPD</h3>
<ul class="lista"><li>Token da Nuvemshop, CPF e chave Pix são guardados <b>cifrados</b> (<code>CRIPTO_CHAVE</code>). Faça cópia dessa chave em local seguro.</li><li>Os webhooks têm a assinatura conferida; avisos falsos são recusados.</li><li>Cada perfil acessa só a própria área; cada loja só vê os próprios dados.</li><li>Os pedidos de exclusão e de acesso a dados enviados pela Nuvemshop (LGPD) chegam em <code>/api/nuvemshop/webhooks</code> e são tratados pelo sistema.</li><li>O limite de envios do cadastro público protege de uso descuidado, mas não de ataque coordenado.</li></ul></article>
<article class="func" id="local"><h3><span class="n">7</span>Rodar no computador (desenvolvimento)</h3>
<p>Precisa só do Node 24. O banco local (PGlite) roda dentro do Node, sem instalar nada.</p>
<table class="t"><tr><th>Comando</th><th>O que faz</th></tr>
<tr><td><code>npm install</code></td><td>Instala as dependências.</td></tr>
<tr><td><code>cp .env.example .env</code></td><td>Cria o arquivo de variáveis (preencha AUTH_SECRET, CRIPTO_CHAVE, CRON_SECRET).</td></tr>
<tr><td><code>npm run db:local</code></td><td>Sobe o banco local (deixe aberto).</td></tr>
<tr><td><code>npm run db:migrar</code> e <code>npm run db:seed</code></td><td>Cria as tabelas e carrega os dados de exemplo.</td></tr>
<tr><td><code>npm run dev</code></td><td>Abre o sistema em <code>http://localhost:3000</code>.</td></tr>
<tr><td><code>npx tsc --noEmit &amp;&amp; npm test &amp;&amp; npm run build</code></td><td>Verificação completa antes de abrir um Pull Request.</td></tr></table></article>

<section class="parte" id="suporte"><span class="sel">Suporte</span><h2>Quando algo dá errado</h2></section>
<article class="func" id="problemas"><h3><span class="n">1</span>Solução de problemas</h3>
<table class="t"><tr><th>Sintoma</th><th>Causa provável</th><th>O que fazer</th></tr>
<tr><td>Deploy falha em "vercel pull" com token vazio</td><td>Segredo <code>VERCEL_TOKEN</code> não cadastrado.</td><td>Cadastre em GitHub → Settings → Secrets and variables → Actions.</td></tr>
<tr><td>Deploy falha com "Project not found"</td><td>O token não tem acesso ao projeto/equipe configurados.</td><td>Confira <code>VERCEL_ORG_ID</code> e <code>VERCEL_PROJECT_ID</code> e a conta dona do token.</td></tr>
<tr><td>Deploy falha no <code>npm test</code></td><td>Teste quebrado.</td><td>Veja o log do passo "Run npm test", corrija em um PR.</td></tr>
<tr><td>Build falha ao migrar</td><td><code>DATABASE_URL</code> errada.</td><td>Confira a string do Neon e <code>sslmode=require</code>.</td></tr>
<tr><td>Ninguém consegue entrar</td><td>Banco vazio.</td><td>Rode o seed ou crie o acesso Weethub.</td></tr>
<tr><td>E-mails não chegam</td><td>Faltam <code>RESEND_API_KEY</code>/<code>EMAIL_REMETENTE</code> ou domínio não verificado.</td><td>Configure; enquanto isso o dono usa "Esqueci minha senha".</td></tr>
<tr><td>Todo webhook da Nuvemshop dá 401</td><td>Formato da assinatura diferente do esperado.</td><td>Veja a lista em "O que confirmar".</td></tr>
<tr><td>Conexão falha com "pedido de conexão expirou"</td><td>A Nuvemshop não devolveu o parâmetro <code>state</code>.</td><td>Veja "O que confirmar" e tente de novo.</td></tr>
<tr><td>Cupom em "Erro na loja"</td><td>A Nuvemshop recusou (ex.: código já existe).</td><td>O dono corrige e usa "Tentar de novo".</td></tr>
<tr><td>Dados cifrados ilegíveis</td><td><code>CRIPTO_CHAVE</code> foi trocada.</td><td>Restaure a chave antiga; senão a loja reconecta e o creator refaz Pix/CPF.</td></tr></table></article>
<article class="func" id="confirmar"><h3><span class="n">2</span>O que confirmar com uma loja de teste</h3>
<p>Antes do piloto, faça uma compra de teste com cupom e confira (suposições do código ainda não validadas na Nuvemshop):</p>
<ol class="passos"><li><b>Assinatura do webhook:</b> cabeçalho <code>x-linkedstore-hmac-sha256</code>, aceito em hexadecimal ou base64.</li><li><b>State no OAuth:</b> a Nuvemshop devolve o <code>state</code> que enviamos?</li><li><b>Desconto do pedido:</b> o campo <code>discount</code> inclui o cupom? Compare com o valor na Nuvemshop.</li><li><b>Frete e estado:</b> <code>shipping_cost_customer</code> e <code>shipping_address.province</code>.</li><li><b>Pausar cupom:</b> <code>PUT /coupons/{id}</code> com <code>valid: false/true</code> é aceito?</li><li><b>Reembolso parcial:</b> lido de <code>GET /orders/{id}/history/values</code>.</li><li><b>Tamanho dos IDs:</b> os IDs da loja cabem em 32 bits? Se não, migrar para BigInt antes de importar.</li></ol></article>
`;

export const demos = { dPainel, dEmpresa, dDetalhe, dCreators, dReceita, dFluxoPedido, dPublicar };
export { fluxo, passosFluxo };

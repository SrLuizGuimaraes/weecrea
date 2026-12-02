// Conteúdo do manual do usuário (loja e creator).
import { abas, aviso, atencao, btn, cab, campo, demo, dica, funcao, kpi, login, modal, pag, solta, tabela, tag, toast } from './lib.mjs';

const clica = (alvo, fala, extra = {}) => ({ fala, mover: alvo, clicar: true, ...extra });
const mira = (alvo, fala, extra = {}) => ({ fala, mover: alvo, ...extra });

/* ============================ LOJA ============================ */
const dLogin = demo('Entrar no sistema',
  solta('t1', login()) + pag('t2', 'loja', 'Painel', cab('Painel', 'Ateliê Jabuticaba') + `<div class="m-grade g4">${kpi('Vendas', 'R$ 18.420', '+12%')}${kpi('Pedidos com cupom', '64')}${kpi('Creators ativos', '9')}${kpi('Comissões a pagar', 'R$ 1.380')}</div>`),
  [
    { fala: 'Abra o endereço do sistema. A primeira tela pede e-mail e senha.', ms: 1400 },
    clica('#l-email', 'Clique no campo E-mail e digite o e-mail do seu cadastro.', { digitar: { alvo: '#l-email', texto: 'loja@exemplo.com' } }),
    clica('#l-senha', 'Depois a senha. Ela fica escondida enquanto você digita.', { digitar: { alvo: '#l-senha', texto: '••••••••••' } }),
    clica('#l-entrar', 'Clique em Entrar. O sistema abre a área do seu perfil: aqui, a área da loja.', { ir: '#t2' }),
  ]);

const dConexoes = demo('Conectar a Nuvemshop',
  pag('t1', 'loja', 'Conexões', cab('Conexões', 'Integrações da sua loja') + `<div class="m-cartao" style="display:grid;gap:12px"><div class="m-linha entre"><div><b style="font-size:14px">Nuvemshop</b><div class="m-sub" style="margin:0" id="c-loja">Nenhuma loja ligada ainda</div></div><span id="c-st">${tag('Desconectada')}</span></div><div class="m-linha" id="c-acao">${btn('Conectar Nuvemshop', 'c-btn')}</div><div class="m-grade g3 rev off" id="c-nums">${kpi('Produtos importados', '42')}${kpi('Pedidos recebidos', '18')}${kpi('Último aviso', 'agora')}</div></div>`, false) +
  `<div class="m-fundo off" id="auth"><div class="m-modal"><div style="color:var(--t3);font-size:11px">Nuvemshop · Autorizar aplicativo</div><h4>O app WEECREA quer acessar a sua loja</h4><div>Ler produtos e pedidos · Criar e editar cupons</div><div class="m-linha fim">${btn('Cancelar', '', 's')}${btn('Autorizar', 'a-ok')}</div></div></div>`,
  [
    { fala: 'Entre em Conexões, no menu. Ali você liga a loja da Nuvemshop ao WEECREA.', mover: '#m-conexoes', ms: 1200 },
    clica('#c-btn', 'Clique em Conectar Nuvemshop. Você vai para a página da Nuvemshop.', { mostrar: '#auth' }),
    clica('#a-ok', 'Na Nuvemshop, clique em Autorizar para liberar o acesso a produtos, pedidos e cupons.', { ocultar: '#auth' }),
    { fala: 'Pronto: voltou ao WEECREA, já conectado. Os produtos e os pedidos dos últimos 90 dias são trazidos sozinhos.', texto: [{ alvo: '#c-st', valor: tag('Conectada', 'ok') }, { alvo: '#c-loja', valor: 'Loja Ateliê Jabuticaba (Nuvemshop)' }], ocultar: '#c-acao', mostrar: '#c-nums', destacar: '#c-nums', ms: 1800 },
  ]);

const dProdutos = demo('Produtos e cupons',
  pag('t1', 'loja', 'Produtos e cupons', cab('Produtos e cupons', 'Produtos da loja e cupons dos creators') + abas(['Produtos', 'Cupons'], 0) + `<div class="m-linha entre" style="margin-bottom:10px"><span>Última sincronização: ontem</span>${btn('Sincronizar produtos', 'p-sync', 's')}</div>${tabela(['Produto', 'Preço', 'Estoque'], [{ c: ['Vela aromática', 'R$ 79,90', '120'] }, { c: ['Jogo americano linho', 'R$ 119,00', '34'] }, { c: ['Cesta artesanal', 'R$ 189,00', '12'], id: 'p-nova', classe: 'rev off' }])}${toast('3 produtos novos importados', 'tt')}`, false) +
  pag('t2', 'loja', 'Produtos e cupons', cab('Produtos e cupons', 'Produtos da loja e cupons dos creators') + abas(['Produtos', 'Cupons'], 1) + tabela(['Cupom', 'Creator', 'Estado', ''], [{ c: ['MARINA10', 'Marina Souza', `<span id="cp1">${tag('Ativo', 'ok')}</span>`, btn('Pausar', 'cp-pausar', 's')] }, { c: ['JOAO10', 'João Lima', tag('Erro na loja', 'pe'), btn('Tentar de novo', 'cp-retry', 's')], id: 'cp2' }]) + toast('Cupom pausado na Nuvemshop', 'tc')),
  [
    mira('#p-sync', 'Em Produtos, o botão Sincronizar produtos busca na Nuvemshop o que for novo.'),
    { fala: 'Clique e aguarde alguns segundos: os produtos novos entram na lista.', clicar: true, mostrar: ['#p-nova', '#tt'], ms: 1600 },
    clica('#ab1', 'Abra a aba Cupons. Cada creator aprovado ganha um cupom criado direto na sua loja.', { ir: '#t2' }),
    clica('#cp-pausar', 'Para suspender um cupom sem apagar, clique em Pausar. Ele deixa de valer na loja e dá para Reativar depois.', { texto: { alvo: '#cp1', valor: tag('Pausado', 'av') }, mostrar: '#tc' }),
    clica('#cp-retry', 'Se um cupom aparecer como Erro na loja, clique em Tentar de novo. O motivo do erro aparece ao lado.', { ocultar: '#tc', destacar: '#cp2' }),
  ]);

const dConfig = demo('Configurações: critérios e link de convite',
  pag('t1', 'loja', 'Configurações', cab('Configurações', 'Critérios, página de cadastro e e-mails') + `<div class="m-grade g2"><div class="m-cartao" style="display:grid;gap:8px"><b>Critérios de aprovação</b>${campo('Seguidores mínimos', 'k-seg', '1000')}${campo('Engajamento mínimo (%)', 'k-eng', '2')}<div class="m-linha"><span class="m-chk" id="k-prod"></span> Exigir que já tenha o produto</div><div class="m-linha"><span class="m-sw" id="k-auto"></span> Aprovação automática</div></div><div class="m-cartao" style="display:grid;gap:8px;align-content:start"><b>Página de cadastro</b><div class="m-linha"><span class="m-sw on" id="k-insc"></span> Inscrições abertas</div><div class="m-linha" id="k-ver">${btn('Ver link e QR code', 'k-link', 's')}</div><div class="rev off m-linha" id="k-qr"><div class="m-qr"></div><div style="display:grid;gap:6px"><div class="m-in" style="height:28px;font-size:11px">weecrea.vercel.app/c/atelie-jabuticaba</div>${btn('Copiar link', 'k-copiar')}</div></div></div></div>${toast('Link copiado', 'tt')}`, false),
  [
    { fala: 'Em Configurações você decide quem pode entrar. Comece pelos critérios mínimos.', mover: '#m-configuracoes', ms: 1200 },
    clica('#k-seg', 'Seguidores mínimos: quem tiver menos que isso não passa na aprovação automática.', { digitar: { alvo: '#k-seg', texto: '3000' } }),
    clica('#k-eng', 'Engajamento mínimo, em porcentagem. Deixe vazio se não quiser exigir.', { digitar: { alvo: '#k-eng', texto: '3' } }),
    clica('#k-auto', 'Ligue a Aprovação automática: quem cumprir os critérios entra na hora. Os outros caem na fila para você analisar.', { ativar: '#k-auto' }),
    clica('#k-link', 'Em Página de cadastro, veja o link e o QR code de convite que você divulga para os creators.', { mostrar: '#k-qr' }),
    clica('#k-copiar', 'Clique em Copiar link e mande por Instagram, WhatsApp ou e-mail.', { mostrar: '#tt' }),
  ]);

const dCreators = demo('Aprovar creators',
  pag('t1', 'loja', 'Creators', cab('Creators', 'Quem pediu para participar') + abas(['Aprovação', 'Ativos', 'Recusados'], 0) + tabela(['Creator', 'Seguidores', 'Engajamento', 'Critérios', ''], [{ c: ['Ana Prado', '8,2 mil', '4,1%', tag('Bate os critérios', 'ok'), `<span id="r1">${btn('Aprovar', 'ap1')} ${btn('Recusar', '', 's')}</span>`], id: 'l1' }, { c: ['Caio Reis', '1,9 mil', '1,2%', tag('Abaixo do mínimo', 'av'), `${btn('Aprovar', '', 's')} ${btn('Recusar', '', 's')}`] }]) + toast('Ana aprovada. Cupom ANA10 criado na loja.', 'tt'), false) +
  pag('t2', 'loja', 'Creators', cab('Creators', 'Quem pediu para participar') + abas(['Aprovação', 'Ativos', 'Recusados'], 1) + tabela(['Creator', 'Cupom', 'Vendas', 'Estado'], [{ c: ['Marina Souza', 'MARINA10', 'R$ 6.120', tag('Ativo', 'ok')] }, { c: ['Ana Prado', 'ANA10', 'R$ 0', tag('Ativo', 'ok')], id: 'ana', classe: 'dest' }])),
  [
    { fala: 'Em Creators, a aba Aprovação lista quem se cadastrou. Cada linha mostra seguidores, engajamento e se bate os critérios.', ms: 2000 },
    mira('#l1', 'A Ana cumpre todos os critérios. Se a aprovação automática estiver desligada, é você quem decide.', { ponto: [0.3, 0.5] }),
    clica('#ap1', 'Clique em Aprovar. O sistema cria o cupom dela na Nuvemshop e avisa o creator por e-mail.', { mostrar: '#tt' }),
    clica('#ab1', 'Na aba Ativos ela já aparece, com o cupom pronto para divulgar.', { ir: '#t2', ocultar: '#tt', destacar: '#ana' }),
  ]);

const dCampanha = demo('Criar uma campanha',
  pag('t1', 'loja', 'Campanhas', cab('Campanhas', 'Suas ações com creators') + abas(['Ativas', 'Futuras', 'Encerradas', 'Benefícios'], 0) + `<div class="m-linha fim" style="margin-bottom:8px">${btn('Nova campanha', 'n-nova')}</div>${tabela(['Campanha', 'Período', 'Comissão', 'Estado'], [{ c: ['Dia das Mães', '01/05 a 12/05', '10%', tag('Encerrada')] }, { c: ['Verão 27 no linho', '01/12 a 31/12', '12%', tag('Ativa', 'ok')], id: 'n-linha', classe: 'rev off dest' }])}${toast('Campanha criada', 'tt')}`, false) +
  pag('t2', 'loja', 'Campanhas', cab('Nova campanha', 'Dados da campanha') + `<div class="m-grade g2" style="gap:8px">${campo('Nome', 'f-nome')}${campo('Comissão (%)', 'f-com')}${campo('Início', 'f-ini', '01/12/2026')}${campo('Fim', 'f-fim', '31/12/2026')}${campo('Meta geral (R$)', 'f-meta', '20.000')}${campo('Meta individual por creator (R$)', 'f-ind', '2.000')}</div><div style="margin-top:8px">${campo('Briefing', 'f-brief', '', 'area')}</div><div class="m-linha entre" style="margin-top:10px"><div class="m-linha"><span class="m-chip" id="f-prod">Jogo americano linho</span><span class="m-chip">Vela aromática</span><span class="m-chip">Todos</span></div><div class="m-linha">${btn('Cancelar', '', 's')}${btn('Salvar', 'f-salvar')}</div></div>`),
  [
    { fala: 'Entre em Campanhas e clique em Nova campanha.', mover: '#m-campanhas', ms: 800 },
    clica('#n-nova', 'Clique em Nova campanha.', { ir: '#t2' }),
    clica('#f-nome', 'Dê um nome que o creator reconheça.', { digitar: { alvo: '#f-nome', texto: 'Verão 27 no linho' } }),
    clica('#f-com', 'Defina a comissão: o percentual sobre cada venda feita com o cupom do creator.', { digitar: { alvo: '#f-com', texto: '12' } }),
    clica('#f-prod', 'Escolha os produtos da campanha. Sem escolher nenhum, vale para todos.', { ativar: '#f-prod' }),
    clica('#f-brief', 'O briefing é o que o creator vai ler: o que mostrar, o tom, marcações e o que evitar.', { digitar: { alvo: '#f-brief', texto: 'Mostre o jogo americano na mesa posta. Cite o cupom.' } }),
    clica('#f-salvar', 'Clique em Salvar. A campanha começa na data de início e aparece em Ativas.', { ir: '#t1', mostrar: ['#n-linha', '#tt'], destacar: '#n-linha' }),
  ]);

const dConvite = demo('Convidar creators para a campanha',
  pag('t1', 'loja', 'Campanhas', cab('Verão 27 no linho', 'Ativa · 01/12 a 31/12 · 12%') + `<div class="m-grade g3" style="margin-bottom:10px">${kpi('Participando', '2')}${kpi('Pedidos', '0')}${kpi('Vídeos', '0')}</div><div class="m-cartao" style="display:grid;gap:8px"><b>Convidar creators aprovados</b><div class="m-linha"><span class="m-chk" id="v1"></span> Marina Souza <span style="color:var(--t3)">· MARINA10</span></div><div class="m-linha"><span class="m-chk" id="v2"></span> Ana Prado <span style="color:var(--t3)">· ANA10</span></div><div class="m-linha fim">${btn('Enviar convites', 'v-env')}</div></div>${toast('2 convites enviados', 'tt')}`, false),
  [
    { fala: 'Abra a campanha. Na parte de baixo, marque quem você quer convidar entre os creators já aprovados.', ms: 1600 },
    clica('#v1', 'Marque a Marina.', { ativar: '#v1' }),
    clica('#v2', 'E a Ana. Cada um recebe um convite por e-mail e vê a campanha na área dele.', { ativar: '#v2' }),
    clica('#v-env', 'Clique em Enviar convites. O creator só começa a valer na campanha depois que aceitar.', { mostrar: '#tt' }),
  ]);

const dBeneficio = demo('Benefícios (recompensas por meta)',
  pag('t1', 'loja', 'Campanhas', cab('Campanhas', 'Suas ações com creators') + abas(['Ativas', 'Futuras', 'Encerradas', 'Benefícios'], 3) + `<div class="m-linha fim" style="margin-bottom:8px">${btn('Novo benefício', 'b-novo')}</div>${tabela(['Benefício', 'Recompensa', 'Quando vale'], [{ c: ['Comissão em dobro', 'Multiplicar a comissão por 2', 'Ao bater a meta'] }, { c: ['Bônus de estreia', 'Somar 2% à comissão', 'Num período'], id: 'b-linha', classe: 'rev off dest' }])}` + modal('b-m', 'Novo benefício', `${campo('Nome', 'b-nome')}${campo('Recompensa', 'b-rec', 'Somar pontos à comissão')}${campo('Somar (%)', 'b-pct')}${campo('Quando vale', 'b-quando', 'Ao bater a meta')}<div class="m-linha fim">${btn('Cancelar', '', 's')}${btn('Criar benefício', 'b-criar')}</div>`), false),
  [
    { fala: 'Benefícios são prêmios para quem vende mais: você os cadastra uma vez e usa em qualquer campanha.', ms: 1800 },
    clica('#b-novo', 'Em Campanhas, aba Benefícios, clique em Novo benefício.', { mostrar: '#b-m' }),
    clica('#b-nome', 'Dê um nome.', { digitar: { alvo: '#b-nome', texto: 'Bônus de estreia' } }),
    clica('#b-pct', 'Escolha o prêmio. Aqui, somar pontos de comissão a quem bater a meta.', { digitar: { alvo: '#b-pct', texto: '2' } }),
    clica('#b-criar', 'Clique em Criar benefício. Depois é só marcá-lo ao montar uma campanha.', { ocultar: '#b-m', mostrar: '#b-linha', destacar: '#b-linha' }),
  ]);

const dBiblioteca = demo('Biblioteca de vídeos',
  pag('t1', 'loja', 'Biblioteca', cab('Biblioteca', 'Vídeos enviados pelos creators') + `<div class="m-linha" style="margin-bottom:10px"><span class="m-chip on">Todos os status</span><span class="m-chip" id="bi-ana">Em análise</span><span class="m-chip">Instagram</span><span class="m-chip">TikTok</span><span class="m-chip">Todas as campanhas</span></div><div class="m-grade g4"><div><div class="m-miniatura" id="vd1"><span class="st" id="s1">${tag('Em análise', 'av')}</span></div><div class="m-linha" style="margin-top:4px"><span class="m-chk" id="ck1"></span>Marina</div></div><div><div class="m-miniatura b2" id="vd2"><span class="st" id="s2">${tag('Em análise', 'av')}</span></div><div class="m-linha" style="margin-top:4px"><span class="m-chk" id="ck2"></span>Ana</div></div><div><div class="m-miniatura b3"><span class="st">${tag('Aprovado', 'ok')}</span></div><div class="m-linha" style="margin-top:4px"><span class="m-chk"></span>Marina</div></div><div><div class="m-miniatura b4"><span class="st">${tag('Aprovado', 'ok')}</span></div><div class="m-linha" style="margin-top:4px"><span class="m-chk"></span>Caio</div></div></div><div class="m-linha fim" style="margin-top:10px">${btn('Reprovar', 'bi-rep', 's')}${btn('Baixar .zip', 'bi-zip', 's')}${btn('Aprovar selecionados', 'bi-ap')}</div>${toast('Vídeos aprovados', 'tt')}` + modal('rep', 'Reprovar vídeo', `${campo('Motivo (obrigatório)', 'rp-m')}<div class="m-linha fim">${btn('Cancelar', '', 's')}${btn('Reprovar', 'rp-ok', 'r')}</div>`), false),
  [
    { fala: 'A Biblioteca reúne todos os vídeos recebidos. Use os filtros por status, rede, campanha, tag e creator.', mover: '#bi-ana', ms: 1600 },
    clica('#ck1', 'Marque os vídeos que quer analisar.', { ativar: '#ck1' }),
    clica('#ck2', 'Você pode marcar vários de uma vez.', { ativar: '#ck2' }),
    clica('#bi-ap', 'Aprovar selecionados libera o uso dos vídeos nos seus anúncios e na sua loja.', { texto: { alvo: '#s1', valor: tag('Aprovado', 'ok') }, mostrar: '#tt' }),
    clica('#bi-rep', 'Para recusar, clique em Reprovar. É obrigatório dizer o que precisa mudar: o creator recebe o motivo.', { ocultar: '#tt', mostrar: '#rep' }),
    clica('#rp-m', 'Escreva de forma clara e gentil.', { digitar: { alvo: '#rp-m', texto: 'Falta citar o cupom na legenda.' } }),
    clica('#rp-ok', 'Confirme. O vídeo fica Reprovado e o creator pode enviar outro.', { ocultar: '#rep', texto: { alvo: '#s2', valor: tag('Reprovado', 'pe') } }),
    clica('#bi-zip', 'Baixar .zip leva os vídeos marcados (ou todos) de uma vez para o seu computador.', { mostrar: '#tt', texto: { alvo: '#tt', valor: 'videos-2026-12-01.zip pronto' } }),
  ]);

const dPainel = demo('Painel de vendas',
  pag('t1', 'loja', 'Painel', cab('Painel', 'Resultados com creators') + `<div class="m-linha" style="margin-bottom:8px"><span class="m-chip on">Por período</span><span class="m-chip">Por creator</span><span class="m-in" style="height:26px">De 01/11/2026</span><span class="m-in" style="height:26px">Até 30/11/2026</span></div><div class="m-grade g4">${kpi('Vendas', 'R$ 18.420', '+12%')}${kpi('Pedidos com cupom', '64')}${kpi('Ticket médio', 'R$ 287')}${kpi('Comissões a pagar', 'R$ 1.380')}</div><div class="m-grade g2" style="margin-top:10px"><div class="m-cartao"><b>Vendas por creator</b><div class="m-grafico" style="margin-top:8px"><i id="g1" style="height:8%"></i><i id="g2" style="height:8%"></i><i id="g3" style="height:8%"></i><i id="g4" style="height:8%"></i><i id="g5" style="height:8%"></i></div></div><div class="m-cartao" id="rank"><b>Ranking de creators</b>${tabela(['#', 'Creator', 'Vendas'], [{ c: ['1', 'Marina Souza', 'R$ 6.120'] }, { c: ['2', 'Ana Prado', 'R$ 4.300'] }, { c: ['3', 'Caio Reis', 'R$ 2.870'] }])}</div></div>`, false),
  [
    { fala: 'O Painel é a primeira tela da loja. No alto, os números do período que você escolher (De e Até).', ms: 1800 },
    mira('#g1', 'O gráfico mostra quanto cada creator vendeu.', { altura: { '#g1': '90%', '#g2': '70%', '#g3': '52%', '#g4': '38%', '#g5': '22%' }, ms: 1600 }),
    mira('#rank', 'O ranking mostra quem mais vende. Embaixo, ainda estão os produtos mais vendidos e o mapa de creators por estado.', { destacar: '#rank', ms: 1800 }),
  ]);

const dFinanceiro = demo('Financeiro: pagar comissões',
  pag('t1', 'loja', 'Financeiro', cab('Financeiro', 'Comissões dos creators') + abas(['Visão geral', 'Carteira de creators', 'Faturas'], 1) + tabela(['Creator', 'Em retenção', 'A pagar (liberado)', ''], [{ c: ['Marina Souza', 'R$ 210,00', '<b id="f-val">R$ 612,00</b>', `<span id="f-pg">${btn('Pagar', 'f-pagar')}</span>`] }, { c: ['Ana Prado', 'R$ 95,00', 'R$ 0,00', ''] }]) + toast('Pagamento registrado', 'tt') + modal('pm', 'Registrar pagamento', `<div class="m-grade g2" style="gap:8px">${campo('Forma', 'pm-forma', 'Pix')}${campo('Data do pagamento', 'pm-data', '01/12/2026')}</div>${campo('Comprovante (opcional)', 'pm-comp', 'comprovante-marina.pdf')}<div class="m-linha fim">${btn('Voltar', '', 's')}${btn('Confirmar', 'pm-ok')}</div>`), false),
  [
    { fala: 'Em Financeiro, a Carteira de creators mostra o que cada um tem em retenção e o que já está liberado para pagar.', ms: 2000 },
    clica('#f-pagar', 'Faça o Pix ou a transferência por fora, no seu banco. Depois clique em Pagar para registrar aqui.', { mostrar: '#pm' }),
    mira('#pm-forma', 'Informe a forma, a data e, se quiser, anexe o comprovante.', { ms: 1500 }),
    clica('#pm-ok', 'Confirme. O saldo do creator zera e o pagamento entra no extrato.', { ocultar: '#pm', texto: { alvo: '#f-val', valor: 'R$ 0,00' }, mostrar: '#tt' }),
  ]);

/* ============================ CREATOR ============================ */
const dCadastro = demo('Cadastro do creator (pela página pública da loja)',
  solta('t1', `<div style="width:420px;background:#fff;border:1px solid var(--c3);border-radius:12px;padding:20px;display:grid;gap:9px;box-shadow:0 8px 30px rgba(0,0,0,.08)"><div><b style="font-size:16px">Seja creator do Ateliê Jabuticaba</b><div style="color:var(--t3)">Ganhe comissão por cada venda com o seu cupom.</div></div><div class="m-grade g2" style="gap:8px">${campo('Nome', 'cd-nome')}${campo('E-mail', 'cd-mail')}${campo('Instagram', 'cd-ig')}${campo('Seguidores', 'cd-seg')}</div><span class="m-btn g" id="cd-env">Quero participar</span></div>`) +
  solta('t2', `<div style="width:380px;background:#fff;border:1px solid var(--c3);border-radius:12px;padding:22px;display:grid;gap:10px;text-align:center"><div style="font-size:30px">🎉</div><b style="font-size:16px">Cadastro aprovado!</b><div>Seu cupom já está pronto.</div><div class="m-cupom">ANA10</div><div style="color:var(--t3)">Enviamos um e-mail para você criar a senha.</div></div>`, true),
  [
    { fala: 'O creator chega pelo link ou pelo QR code que a loja divulgou. Não precisa instalar nada.', ms: 1800 },
    clica('#cd-nome', 'Ele preenche o nome...', { digitar: { alvo: '#cd-nome', texto: 'Ana Prado' } }),
    clica('#cd-mail', '...o e-mail...', { digitar: { alvo: '#cd-mail', texto: 'ana@exemplo.com' } }),
    clica('#cd-ig', '...o Instagram e quantos seguidores tem.', { digitar: { alvo: '#cd-ig', texto: '@anaprado' } }),
    clica('#cd-seg', '', { digitar: { alvo: '#cd-seg', texto: '8200' } }),
    clica('#cd-env', 'Quero participar. Se ele cumprir os critérios da loja, é aprovado na hora.', { ir: '#t2', ms: 2200 }),
    { fala: 'Se não cumprir, o cadastro fica em análise e a loja decide depois. Em ambos os casos o creator recebe um e-mail.', ms: 2400 },
  ]);

const dInicio = demo('Início do creator',
  pag('t1', 'creator', 'Início', cab('Início', 'Olá, Marina') + `<div class="m-grade g4">${kpi('Vendas no mês', 'R$ 2.340')}${kpi('Pedidos no mês', '11')}${kpi('Comissão do mês', 'R$ 234,00')}${kpi('Sua posição', '1º')}</div><div class="m-grade g2" style="margin-top:10px"><div class="m-cartao" style="display:grid;gap:8px"><b>Seu cupom</b><div class="m-linha"><span class="m-cupom">MARINA10</span>${btn('Copiar cupom', 'i-copiar', 's')}</div></div><div class="m-cartao" style="display:grid;gap:7px"><b>Suas metas nas campanhas</b><div class="m-linha entre"><span>Verão 27 no linho</span><span>R$ 1.400 de R$ 2.000</span></div><div class="m-barra"><i id="i-meta" style="width:5%"></i></div></div></div>${toast('Cupom copiado', 'tt')}`, false),
  [
    { fala: 'O Início mostra, de relance, quanto você vendeu e ganhou neste mês e em que posição está entre os creators da loja.', ms: 2200 },
    clica('#i-copiar', 'Copiar cupom: é o código que você divulga nos seus vídeos e stories.', { mostrar: '#tt' }),
    mira('#i-meta', 'A barra mostra o quanto falta para bater a meta de cada campanha.', { largura: { '#i-meta': '70%' }, ms: 1800 }),
  ]);

const dAceitar = demo('Aceitar uma campanha',
  pag('t1', 'creator', 'Campanhas', cab('Campanhas', 'Convites e campanhas em andamento') + `<div class="m-cartao" style="display:grid;gap:8px" id="ca"><div class="m-linha entre"><b style="font-size:14px">Verão 27 no linho</b><span id="ca-st">${tag('Convidado', 'in')}</span></div><div>Comissão de <b>12%</b> · 01/12 a 31/12 · meta individual R$ 2.000</div><div class="m-in area" style="height:46px;background:var(--c1)">Mostre o jogo americano na mesa posta. Cite o cupom na legenda.</div><div class="m-linha"><span class="m-chk" id="ca-ck"></span> Li o briefing e concordo com as regras da campanha</div><div class="m-linha fim">${btn('Aceitar campanha', 'ca-ok')}</div></div>${toast('Campanha aceita', 'tt')}`, false),
  [
    { fala: 'Quando uma loja convida você, o convite chega por e-mail e aparece em Campanhas.', ms: 1600 },
    mira('.m-in.area', 'Leia o briefing com calma: ele diz o que mostrar, o tom e o que evitar.', { ms: 1800 }),
    clica('#ca-ck', 'Marque que leu e concorda com as regras.', { ativar: '#ca-ck' }),
    clica('#ca-ok', 'Clique em Aceitar campanha. Só as vendas feitas depois do aceite contam para você.', { texto: { alvo: '#ca-st', valor: tag('Aceito', 'ok') }, mostrar: '#tt' }),
  ]);

const dVideo = demo('Enviar um vídeo',
  pag('t1', 'creator', 'Conteúdos', cab('Conteúdos', 'Seus vídeos') + `<div class="m-linha fim" style="margin-bottom:8px">${btn('Enviar vídeo', 'v-novo')}</div>${tabela(['Vídeo', 'Campanha', 'Rede', 'Estado'], [{ c: ['Mesa posta com linho', 'Verão 27', 'Instagram', tag('Aprovado', 'ok')] }, { c: ['Unboxing do kit', 'Verão 27', 'TikTok', `<span id="v-st">${tag('Em análise', 'av')}</span>`], id: 'v-linha', classe: 'rev off dest' }])}${toast('Vídeo enviado para análise', 'tt')}` + modal('vm', 'Enviar vídeo', `${campo('Campanha', 'vm-camp', 'Verão 27 no linho')}${campo('Arquivo do vídeo', 'vm-link')}<div class="m-linha fim">${btn('Cancelar', '', 's')}${btn('Enviar para análise', 'vm-ok')}</div>`), false),
  [
    clica('#v-novo', 'Em Conteúdos, clique em Enviar vídeo.', { mostrar: '#vm' }),
    mira('#vm-camp', 'Escolha a campanha. O vídeo ainda não foi postado: a loja aprova antes.', { ms: 1400 }),
    clica('#vm-link', 'Escolha o arquivo do vídeo no seu aparelho.', { digitar: { alvo: '#vm-link', texto: 'unboxing-kit.mp4' } }),
    clica('#vm-ok', 'Clique em Enviar para análise. A loja analisa e você vê o estado: Em análise, Aprovado ou Reprovado.', { ocultar: '#vm', mostrar: ['#v-linha', '#tt'] }),
    { fala: 'Depois que a loja aprovar, poste o vídeo e volte para clicar em Já postei e informar o link da publicação.', ms: 2400 },
  ]);

const dFinCreator = demo('Financeiro do creator',
  pag('t1', 'creator', 'Financeiro', cab('Financeiro', 'Suas comissões') + `<div class="m-grade g3">${kpi('Em retenção', 'R$ 210,00')}${kpi('A receber', 'R$ 612,00')}${kpi('Recebido', 'R$ 1.480,00')}</div><div class="m-cartao" style="margin-top:10px;display:grid;gap:7px"><b>Dados para receber</b><div class="m-grade g2" style="gap:8px">${campo('Nome completo', 'fc-nome')}${campo('CPF', 'fc-cpf')}${campo('Tipo da chave Pix', 'fc-tipo', 'E-mail')}${campo('Chave Pix', 'fc-chave')}</div><div class="m-linha fim">${btn('Salvar', 'fc-salvar')}</div></div>${toast('Dados salvos', 'tt')}`, false),
  [
    { fala: 'Em Financeiro, "Em retenção" é o que ainda está no prazo de segurança. "A receber" já foi liberado e a loja vai pagar.', ms: 2400 },
    clica('#fc-nome', 'Preencha seus dados para receber: nome, CPF e a chave Pix.', { digitar: { alvo: '#fc-nome', texto: 'Marina Souza' } }),
    clica('#fc-cpf', '', { digitar: { alvo: '#fc-cpf', texto: '123.456.789-00' } }),
    clica('#fc-chave', 'A chave Pix é para onde a loja manda o seu dinheiro.', { digitar: { alvo: '#fc-chave', texto: 'marina@exemplo.com' } }),
    clica('#fc-salvar', 'Salve. Seus dados ficam guardados com segurança.', { mostrar: '#tt' }),
  ]);

const dMarket = demo('Marketplace de lojas',
  pag('t1', 'creator', 'Marketplace', cab('Marketplace', 'Lojas que estão procurando creators') + `<div class="m-grade g2"><div class="m-cartao" style="display:grid;gap:7px"><b style="font-size:14px">Casa Ipê</b><div style="color:var(--t3)">Decoração e casa · comissão a partir de 10%</div><div class="m-linha fim"><span id="mk1">${btn('Quero participar', 'mk-btn')}</span></div></div><div class="m-cartao" style="display:grid;gap:7px"><b style="font-size:14px">Bela Raiz</b><div style="color:var(--t3)">Cosméticos naturais · comissão a partir de 8%</div><div class="m-linha fim">${btn('Quero participar', '', 's')}</div></div></div>${toast('Candidatura enviada', 'tt')}`, false),
  [
    { fala: 'No Marketplace você descobre outras lojas que aceitam creators, com a comissão de cada uma.', ms: 2000 },
    clica('#mk-btn', 'Clique em Quero participar e envie a sua candidatura.', { texto: { alvo: '#mk1', valor: tag('Candidatura enviada', 'am') }, mostrar: '#tt' }),
    { fala: 'A loja analisa pelos critérios dela. Se aprovar, você ganha um cupom daquela loja.', ms: 2200 },
  ]);

const dPerfil = demo('Seu perfil',
  pag('t1', 'creator', 'Perfil', cab('Perfil', 'Seus dados') + `<div class="m-grade g2" style="gap:8px">${campo('Nome', 'pf-nome', 'Marina Souza')}${campo('WhatsApp', 'pf-wa', '(11) 91234-5678')}${campo('Instagram', 'pf-ig', '@marinasouza')}${campo('Seguidores no Instagram', 'pf-seg', '8.100')}${campo('TikTok', 'pf-tk', '@marina')}${campo('Cidade', 'pf-cid', 'São Paulo')}</div><div style="margin-top:8px">${campo('Fale sobre você', 'pf-bio', 'Decoração e rotina em casa.', 'area')}</div><div class="m-linha fim" style="margin-top:8px">${btn('Salvar perfil', 'pf-salvar')}</div>${toast('Perfil salvo', 'tt')}`, false),
  [
    clica('#pf-seg', 'Mantenha os seguidores atualizados: as lojas usam isso nos critérios de aprovação.', { digitar: { alvo: '#pf-seg', texto: '9.400' } }),
    clica('#pf-salvar', 'Clique em Salvar perfil.', { mostrar: '#tt' }),
  ]);

/* ============================ PÁGINA ============================ */
const S = (id, n, titulo, menu, intro, passos, animacao, extra = '') => funcao({ id, n, titulo, menu, intro, passos, animacao, extra });

export const sumario = [
  { titulo: 'Começar', itens: [['visao', 'Como o sistema funciona'], ['entrar', 'Entrar e trocar a senha']] },
  { titulo: 'Para a loja', itens: [['conectar', 'Conectar a Nuvemshop'], ['produtos', 'Produtos e cupons'], ['config', 'Critérios e link de convite'], ['aprovar', 'Aprovar creators'], ['campanha', 'Criar uma campanha'], ['convidar', 'Convidar creators'], ['beneficios', 'Benefícios'], ['biblioteca', 'Biblioteca de vídeos'], ['painel', 'Painel de vendas'], ['financeiro', 'Pagar comissões']] },
  { titulo: 'Para o creator', itens: [['cadastro', 'Cadastro pelo link'], ['inicio', 'Início'], ['aceitar', 'Aceitar campanha'], ['video', 'Enviar vídeo'], ['fincreator', 'Financeiro'], ['mercado', 'Marketplace'], ['perfil', 'Perfil']] },
  { titulo: 'Consulta', itens: [['regras', 'Regras e prazos'], ['estados', 'Significado dos estados'], ['duvidas', 'Dúvidas frequentes']] },
];

export const corpo = `
<section class="parte" id="visao"><span class="sel">Comece por aqui</span><h2>Como o sistema funciona</h2>
<p>A WEECREA liga a sua loja da Nuvemshop a creators que divulgam seus produtos em vídeo. Cada creator recebe um cupom, e o sistema calcula sozinho a comissão de cada venda feita com ele.</p>
<div class="grade3"><div class="cartao e"><b>Loja</b><p>Cria campanhas, aprova creators, vê os vídeos e as vendas e paga as comissões.</p></div><div class="cartao e"><b>Creator</b><p>Divulga com o cupom, envia vídeos e acompanha quanto vai receber.</p></div><div class="cartao"><b>Weethub</b><p>Cuida da plataforma e das empresas. Veja o manual do administrador.</p></div></div>
<p><b>O caminho completo, em 6 passos:</b></p>
<ol class="passos"><li>A loja conecta a Nuvemshop e cria uma campanha.</li><li>Divulga o link ou o QR code de convite.</li><li>O creator se cadastra e é aprovado na hora (se cumprir os critérios) ou entra na fila.</li><li>O creator ganha um cupom, aceita a campanha e envia vídeos.</li><li>Cada compra com o cupom vira um pedido no painel da loja.</li><li>A comissão é calculada, fica em retenção por alguns dias e depois é liberada para pagamento.</li></ol>
${atencao('<b>Fase de testes:</b> a conexão com a Nuvemshop ainda será validada com uma loja real e algumas telas podem mostrar dados de demonstração. Os passos abaixo descrevem o funcionamento previsto.')}
${aviso('As telas animadas deste manual tocam sozinhas quando aparecem na tela. Use o botão <b>Tocar</b> ou <b>↻</b> para ver de novo, e <b>Pausar</b> para parar.')}</section>

<section class="parte" id="entrar" style="margin-top:32px"><span class="sel">Comece por aqui</span><h2>Entrar e trocar a senha</h2></section>
${S('entrar-f', 1, 'Entrar no sistema', 'Tela inicial', 'Você recebe um e-mail para criar a senha. Depois disso, entra sempre pelo mesmo endereço.', ['Abra o endereço do sistema.', 'Digite seu e-mail e senha e clique em <b>Entrar</b>.', 'Esqueceu a senha? Clique em <b>Esqueci minha senha</b>, informe o e-mail e siga o link que chegar.'], dLogin, dica('Cada pessoa vê só a sua área: loja, creator ou Weethub. Se entrar e não vir o que esperava, confira com qual e-mail você entrou.'))}

<section class="parte" id="loja"><span class="sel">Para a loja</span><h2>Usando como loja</h2><p>Tudo que a pessoa responsável pela loja precisa fazer, na ordem em que normalmente acontece.</p></section>
${S('conectar', 1, 'Conectar a Nuvemshop', 'Conexões', 'É o primeiro passo. Sem ele o sistema não cria cupons nem recebe as vendas.', ['Abra <b>Conexões</b> no menu.', 'Clique em <b>Conectar Nuvemshop</b>.', 'Na Nuvemshop, entre na sua conta e clique em <b>Autorizar</b>.', 'Você volta ao WEECREA com a loja <b>Conectada</b> e os produtos importados.'], dConexoes, atencao('Só o administrador da conta Nuvemshop consegue autorizar. Se mudar as permissões do app, desconecte e conecte de novo.') + dica('Em Conexões você acompanha quantos produtos e pedidos já chegaram e quando foi o último aviso da Nuvemshop.'))}
${S('produtos', 2, 'Produtos e cupons', 'Produtos e cupons', 'Veja os produtos importados e controle os cupons dos creators.', ['Em <b>Produtos</b>, clique em <b>Sincronizar produtos</b> quando cadastrar algo novo na Nuvemshop.', 'Na aba <b>Cupons</b>, use <b>Pausar</b> para suspender um cupom e <b>Reativar</b> para voltar a valer.', '<b>Desativar</b> encerra o cupom de vez.', 'Cupom com <b>Erro na loja</b>? Leia o motivo e clique em <b>Tentar de novo</b>.'], dProdutos)}
${S('config', 3, 'Critérios e link de convite', 'Configurações', 'Aqui você define quem pode entrar e como divulga o convite.', ['Preencha os <b>Critérios</b>: seguidores mínimos, engajamento mínimo, redes e se o creator precisa já ter o produto.', 'Ligue a <b>Aprovação automática</b> se quiser que quem cumprir os critérios entre na hora.', 'Em <b>Página de cadastro</b>, deixe as <b>Inscrições abertas</b> e copie o <b>link</b> ou baixe o <b>QR code</b>.', 'Em <b>E-mails</b>, personalize o texto dos convites e escolha, se quiser, uma campanha para já convidar quem entrar.'], dConfig, dica('O sistema nunca recusa ninguém sozinho: quem não cumpre os critérios vai para a fila de análise, e a decisão é sua.'))}
${S('aprovar', 4, 'Aprovar creators', 'Creators', 'A fila de quem pediu para participar e a lista de quem já está ativo.', ['Abra <b>Creators</b>. A aba <b>Aprovação</b> mostra os pedidos.', 'Veja seguidores, engajamento e se a pessoa <b>bate os critérios</b>. Clique no nome para ver o perfil completo e os vídeos.', 'Clique em <b>Aprovar</b> ou <b>Recusar</b>.', 'Ao aprovar, o cupom é criado na Nuvemshop e o creator recebe um e-mail.'], dCreators, `<p>As abas <b>Ativos</b> e <b>Recusados</b> guardam o histórico. Um creator recusado pode ser aprovado depois.</p>`)}
${S('campanha', 5, 'Criar uma campanha', 'Campanhas → Nova campanha', 'Uma campanha define o produto, o período, a meta e a comissão.', ['Em <b>Campanhas</b>, clique em <b>Nova campanha</b>.', 'Preencha <b>Nome</b>, <b>Início</b>, <b>Fim</b> e <b>Comissão (%)</b>.', 'Defina a <b>Meta geral</b> e a <b>Meta individual por creator</b>, se quiser.', 'Escolha os <b>produtos</b> (vazio = todos), o <b>briefing</b> e as <b>tags</b>.', 'Escolha <b>Quem vê</b>: todos os creators ou só os convidados.', 'Clique em <b>Salvar rascunho</b> para continuar depois, ou em <b>Salvar</b> com a campanha ativa.'], dCampanha, aviso('A campanha fica em <b>Futuras</b> até a data de início, vai para <b>Ativas</b> e depois para <b>Encerradas</b> sozinha.'))}
${S('convidar', 6, 'Convidar creators para a campanha', 'Campanhas → abrir a campanha', 'Os convites aparecem na área do creator e chegam por e-mail.', ['Abra a campanha na lista.', 'Em <b>Convidar creators aprovados</b>, marque quem você quer.', 'Clique em <b>Enviar convites</b>.', 'Acompanhe em <b>Participando</b> quem já aceitou, e veja os pedidos e vídeos da campanha na mesma tela.'], dConvite, `<p>Para encerrar antes do prazo, use <b>Cancelar campanha</b>.</p>`)}
${S('beneficios', 7, 'Benefícios', 'Campanhas → aba Benefícios', 'Recompensas para estimular os creators: bônus na comissão, comissão em dobro, prêmio para o topo do ranking.', ['Abra a aba <b>Benefícios</b> e clique em <b>Novo benefício</b>.', 'Dê um <b>nome</b> e escolha a <b>recompensa</b>: somar pontos à comissão, multiplicar a comissão ou dar um prêmio.', 'Escolha <b>quando vale</b>: ao bater a meta, num período ou para os principais do ranking.', 'Clique em <b>Criar benefício</b> e marque-o na campanha desejada.'], dBeneficio, atencao('Um benefício que já está em uso por uma campanha não pode ser excluído.'))}
${S('biblioteca', 8, 'Biblioteca de vídeos', 'Biblioteca', 'Todos os vídeos enviados pelos creators, prontos para analisar e baixar.', ['Filtre por <b>status</b>, <b>rede</b>, <b>campanha</b>, <b>tag</b> ou <b>creator</b>, e alterne entre <b>Grade</b> e <b>Lista</b>.', 'Marque os vídeos e clique em <b>Aprovar selecionados</b>.', 'Para recusar, clique em <b>Reprovar</b> e escreva o motivo (obrigatório).', 'Use <b>Baixar</b> para levar um, vários ou todos em um arquivo .zip.', 'Crie uma <b>Nova coleção</b> para separar, por exemplo, os <b>Melhores para anúncio</b>.'], dBiblioteca, `<p>Recebeu um vídeo por WhatsApp ou e-mail? Use <b>Enviar vídeo recebido por fora</b> para guardá-lo na biblioteca junto com os outros.</p>` + dica('Os vídeos aprovados trazem os direitos de uso combinados com o creator. Confira antes de usar em anúncios pagos.'))}
${S('painel', 9, 'Painel de vendas', 'Painel', 'O resumo do que os creators estão vendendo.', ['Escolha o período nos campos <b>De</b> e <b>Até</b> e clique em <b>Filtrar</b>.', 'Leia os números: vendas, pedidos com cupom, ticket médio e comissões a pagar.', 'Alterne entre as visões <b>Por período</b> e <b>Por creator</b>.', 'Veja o <b>ranking de creators</b>, os <b>produtos mais vendidos</b> e o mapa dos <b>creators aprovados por estado</b>.'], dPainel)}
${S('financeiro', 10, 'Pagar comissões', 'Financeiro', 'Veja o que cada creator tem a receber e registre os pagamentos.', ['Abra a <b>Carteira de creators</b>. A coluna <b>A pagar (liberado)</b> já passou do prazo de retenção.', 'Faça o Pix ou a transferência no seu banco.', 'Clique em <b>Pagar</b>, informe a <b>forma</b> e a <b>data</b>, anexe o <b>comprovante</b> (opcional) e clique em <b>Confirmar</b>.', 'Para vários de uma vez, use <b>Registrar pagamento</b> em lote e <b>Confirmar lote pago</b>.', 'O <b>Extrato de comissões</b> lista cada venda, estorno e pagamento.'], dFinanceiro, atencao('O WEECREA <b>não movimenta dinheiro</b>: ele só calcula e registra. O pagamento ao creator é feito por você, no seu banco.') + aviso('Se um pedido for cancelado ou devolvido, a comissão é <b>estornada</b> e o valor sai do saldo do creator.'))}

<section class="parte" id="creator"><span class="sel">Para o creator</span><h2>Usando como creator</h2><p>O que fazer para divulgar, enviar vídeos e receber.</p></section>
${S('cadastro', 1, 'Cadastro pelo link', 'Link ou QR code da loja', 'Todo creator entra por um convite da loja.', ['Abra o link (ou aponte a câmera para o QR code).', 'Preencha nome, e-mail, redes e quantos seguidores tem.', 'Clique em <b>Quero participar</b>.', 'Aprovado na hora? Você vê seu cupom. Em análise? Aguarde o e-mail da loja.', 'Abra o e-mail e <b>crie sua senha</b> para entrar na sua área.'], dCadastro)}
${S('inicio', 2, 'Início', 'Início', 'Seu resumo: quanto vendeu e ganhou, seu cupom e suas metas.', ['Veja <b>Vendas no mês</b>, <b>Pedidos no mês</b>, <b>Comissão do mês</b> e <b>Sua posição</b>.', 'Clique em <b>Copiar cupom</b> e use o código nos seus vídeos, stories e bio.', 'Acompanhe as barras de <b>meta</b> de cada campanha.', 'Há convites esperando? Eles aparecem em <b>Convites pendentes</b>.'], dInicio)}
${S('aceitar', 3, 'Aceitar uma campanha', 'Campanhas', 'Antes de valer, você precisa aceitar as regras da campanha.', ['Abra <b>Campanhas</b> e veja o convite.', 'Leia o <b>briefing</b> inteiro.', 'Marque <b>Li o briefing e concordo com as regras da campanha</b>.', 'Clique em <b>Aceitar campanha</b>.'], dAceitar, atencao('Só as vendas feitas <b>depois do aceite</b> contam para a campanha. Aceite antes de começar a divulgar.'))}
${S('video', 4, 'Enviar vídeo', 'Conteúdos', 'Mande seus vídeos para a loja analisar e usar.', ['Em <b>Conteúdos</b>, clique em <b>Enviar vídeo</b>.', 'Escolha a <b>campanha</b> e o <b>arquivo</b> do vídeo (ou envie direto de dentro da campanha, em <b>Campanhas</b>).', 'Acompanhe: <b>Em análise</b>, <b>Aprovado</b> ou <b>Reprovado</b> (com o motivo). O vídeo ainda não foi postado: a loja aprova antes.', 'Depois de aprovado, poste e clique em <b>Já postei</b> para informar o link da publicação (Instagram ou TikTok).', 'Depois de alguns dias, clique em <b>Métricas</b> e informe views, curtidas e comentários.'], dVideo)}
${S('fincreator', 5, 'Financeiro', 'Financeiro', 'O que você tem a receber e para onde o dinheiro vai.', ['Entenda os três valores: <b>Em retenção</b> (aguardando o prazo), <b>A receber</b> (liberado) e <b>Recebido</b> (já pago).', 'Preencha <b>Dados para receber</b>: nome completo, CPF, tipo e chave Pix.', 'Clique em <b>Salvar</b>.'], dFinCreator, atencao('Sem os dados de Pix preenchidos, a loja não consegue te pagar. Confira se a chave está correta.'))}
${S('mercado', 6, 'Marketplace', 'Marketplace', 'Encontre outras lojas que querem creators.', ['Abra o <b>Marketplace</b> e veja as lojas abertas.', 'Clique em <b>Quero participar</b> na que combinar com você.', 'Aguarde a resposta da loja. Se aprovar, você ganha um cupom dela.'], dMarket)}
${S('perfil', 7, 'Perfil', 'Perfil', 'Seus dados e redes sociais.', ['Mantenha <b>nome</b>, <b>WhatsApp</b>, <b>Instagram</b>, <b>TikTok</b> e <b>seguidores</b> atualizados.', 'Escreva uma frase em <b>Fale sobre você</b>.', 'Clique em <b>Salvar perfil</b>.'], dPerfil)}

<section class="parte" id="regras"><span class="sel">Consulta</span><h2>Regras e prazos</h2></section>
<table class="t"><tr><th>Assunto</th><th>Como funciona</th></tr>
<tr><td><b>Quem ganha a venda</b></td><td>O pedido vai para o creator dono do cupom usado na compra. O cupom funciona com letras maiúsculas ou minúsculas.</td></tr>
<tr><td><b>Quando conta</b></td><td>Só pedidos <b>pagos</b> geram comissão. Pedido aberto ou cancelado não gera.</td></tr>
<tr><td><b>Qual campanha</b></td><td>A campanha ativa na data do pagamento, que o creator aceitou antes, e que inclua o produto comprado. Se houver mais de uma, vale a de maior comissão.</td></tr>
<tr><td><b>Valor da comissão</b></td><td>Percentual da campanha sobre o valor dos produtos, já descontado o cupom e sem o frete. Sem campanha, vale a comissão padrão da loja (10%).</td></tr>
<tr><td><b>Retenção</b></td><td>A comissão fica "em retenção" por alguns dias (padrão: 7) depois do pagamento do pedido. Só então é liberada para pagar.</td></tr>
<tr><td><b>Cancelamento ou devolução</b></td><td>A comissão é estornada e some do saldo, mesmo que já estivesse liberada.</td></tr>
<tr><td><b>Pagamento</b></td><td>Feito pela loja, fora do sistema (Pix ou transferência), e registrado em Financeiro.</td></tr></table>

<section class="parte" id="estados"><span class="sel">Consulta</span><h2>Significado dos estados</h2></section>
<table class="t"><tr><th>Onde</th><th>Estados</th></tr>
<tr><td><b>Creator</b></td><td><span class="m-tag av">Pendente</span> aguardando análise · <span class="m-tag ok">Aprovado</span> pode divulgar · <span class="m-tag pe">Recusado</span> · <span class="m-tag">Pausado</span></td></tr>
<tr><td><b>Cupom</b></td><td><span class="m-tag ok">Ativo</span> · <span class="m-tag">Desativado</span> · <span class="m-tag pe">Erro na loja</span> a Nuvemshop não aceitou: tente de novo</td></tr>
<tr><td><b>Campanha</b></td><td><span class="m-tag">Rascunho</span> · <span class="m-tag in">Agendada</span> · <span class="m-tag ok">Ativa</span> · <span class="m-tag">Encerrada</span> · <span class="m-tag pe">Cancelada</span></td></tr>
<tr><td><b>Vídeo</b></td><td><span class="m-tag av">Em análise</span> · <span class="m-tag ok">Aprovado</span> · <span class="m-tag pe">Reprovado</span></td></tr>
<tr><td><b>Comissão</b></td><td><span class="m-tag av">Em retenção</span> · <span class="m-tag in">Liberada</span> · <span class="m-tag ok">Paga</span> · <span class="m-tag pe">Estornada</span></td></tr></table>

<section class="parte" id="duvidas"><span class="sel">Consulta</span><h2>Dúvidas frequentes</h2></section>
<article class="func"><h3>A venda não apareceu no painel</h3><ul class="lista"><li>Confira se o cliente usou exatamente o cupom do creator.</li><li>O pedido só conta quando está <b>pago</b>.</li><li>A Nuvemshop avisa o sistema na hora; se algo falhar, a conferência diária recupera os pedidos dos últimos 7 dias.</li><li>Em Conexões, veja se a loja está <b>Conectada</b> e quando foi o último aviso.</li></ul></article>
<article class="func"><h3>O cupom está com "Erro na loja"</h3><ul class="lista"><li>Abra Produtos e cupons, aba Cupons, e leia o motivo.</li><li>Corrija na Nuvemshop se for o caso (por exemplo, um cupom com o mesmo código) e clique em <b>Tentar de novo</b>.</li></ul></article>
<article class="func"><h3>A comissão não foi liberada</h3><ul class="lista"><li>Ela só libera depois dos dias de retenção. Veja a data no extrato.</li><li>Se o pedido foi cancelado ou devolvido, a comissão foi estornada.</li></ul></article>
<article class="func"><h3>Não consigo entrar</h3><ul class="lista"><li>Use <b>Esqueci minha senha</b> com o e-mail do cadastro.</li><li>O link do e-mail expira. Peça outro se precisar.</li></ul></article>
`;

export const demos = { dLogin, dConexoes, dProdutos, dConfig, dCreators, dCampanha, dConvite, dBeneficio, dBiblioteca, dPainel, dFinanceiro, dCadastro, dInicio, dAceitar, dVideo, dFinCreator, dMarket, dPerfil };

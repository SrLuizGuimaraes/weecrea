// Relatórios de cupons (M9): receita por cupom para a loja e o que os cupons do creator trouxeram.
// Funções puras sobre D (dados reais carregados do banco ou de exemplo).
// "Receita" = o que o cliente pagou no pedido (total com frete) menos o devolvido, como no faturamento do painel.
import type { DadosExemplo } from '../../../dados-exemplo/gerar';
import { descreverVariacao, periodoAnterior, variacaoPercentual } from '@/dominio/comparativo';
import { diaEmSaoPaulo } from '@/lib/datas';

type Pedido = DadosExemplo['pedidos'][number];

const receita = (p: Pedido) => Math.max(0, p.totalCentavos - p.devolvidoCentavos);
const pago = (p: Pedido) => !!p.pagoEm && (p.estado === 'pago' || p.estado === 'devolvido_parcial');
const cancelado = (p: Pedido) => p.estado === 'cancelado' || p.estado === 'devolvido';
const pct = (parte: number, todo: number) => (todo > 0 ? Math.round((parte / todo) * 1000) / 10 : 0);
/** Dia do pedido para o período: pagamento (se pago) ou criação. */
const diaDo = (p: Pedido) => diaEmSaoPaulo(p.pagoEm ?? p.criadoEm);
/** Primeiro código do pedido (vários cupons vêm separados por vírgula). */
const codigoDo = (p: Pedido) => (p.cupom ?? '').split(',').map((c) => c.trim().toUpperCase()).find(Boolean);

export function receitaPorCupom(D: DadosExemplo, lojaId: string, f: { de: string; ate: string }) {
  const daLoja = D.pedidos.filter((p) => p.lojaId === lojaId);
  const ant = periodoAnterior(f.de, f.ate);
  const no = (de: string, ate: string) => daLoja.filter((p) => diaDo(p) >= de && diaDo(p) <= ate);
  const atuais = no(f.de, f.ate);
  const anteriores = no(ant.de, ant.ate);
  const cuponsDaLoja = D.cupons.filter((c) => c.lojaId === lojaId);
  const resumo = (lista: Pedido[]) => {
    const pagos = lista.filter(pago);
    const total = pagos.reduce((s, p) => s + receita(p), 0);
    const influenciada = pagos.filter((p) => p.creatorId).reduce((s, p) => s + receita(p), 0);
    return { total, influenciada, pedidos: pagos.length };
  };
  const agora = resumo(atuais);
  const antes = resumo(anteriores);

  const codigos = [...new Set([...atuais, ...anteriores].map(codigoDo).filter((c): c is string => !!c))];
  const totalCupons = atuais.filter((p) => pago(p) && codigoDo(p)).reduce((s, p) => s + receita(p), 0);
  const linhas = codigos.map((codigo) => {
    const doCodigo = (lista: Pedido[]) => lista.filter((p) => codigoDo(p) === codigo);
    const a = doCodigo(atuais), b = doCodigo(anteriores);
    const cupom = cuponsDaLoja.find((c) => c.codigo.toUpperCase() === codigo);
    const aprovado = a.filter(pago).reduce((s, p) => s + receita(p), 0);
    const anterior = b.filter(pago).reduce((s, p) => s + receita(p), 0);
    return {
      codigo, deCreator: !!cupom, status: cupom?.status, creator: cupom ? D.creators.find((c) => c.id === cupom.creatorId)?.nome : undefined,
      aprovado, pedidosAprovados: a.filter(pago).length, pedidosCancelados: a.filter(cancelado).length,
      percentual: pct(aprovado, totalCupons), anterior, variacao: descreverVariacao(variacaoPercentual(aprovado, anterior)),
    };
  }).filter((l) => l.aprovado > 0 || l.pedidosCancelados > 0 || l.anterior > 0)
    .sort((x, y) => y.aprovado - x.aprovado || y.pedidosAprovados - x.pedidosAprovados);

  return {
    ...agora, percentualInfluenciada: pct(agora.influenciada, agora.total), totalCupons,
    anterior: { ...antes, de: ant.de, ate: ant.ate },
    variacao: {
      total: descreverVariacao(variacaoPercentual(agora.total, antes.total)),
      influenciada: descreverVariacao(variacaoPercentual(agora.influenciada, antes.influenciada)),
    },
    linhas,
  };
}

/** Para o creator: quanto cada cupom dele trouxe, em quais empresas e em quais campanhas ele participou. */
export function cuponsDoCreator(D: DadosExemplo, creatorId: string) {
  const meus = D.pedidos.filter((p) => p.creatorId === creatorId);
  const nomeLoja = (id: string) => D.lojas.find((l) => l.id === id)?.nome ?? '—';
  const lojaIds = [...new Set([...D.cupons.filter((c) => c.creatorId === creatorId).map((c) => c.lojaId), ...meus.map((p) => p.lojaId)])];
  const porLoja = lojaIds.map((lojaId) => {
    const daLoja = meus.filter((p) => p.lojaId === lojaId);
    const cupom = D.cupons.find((c) => c.creatorId === creatorId && c.lojaId === lojaId);
    const pagos = daLoja.filter(pago);
    return {
      lojaId, loja: nomeLoja(lojaId), cupom: cupom?.codigo ?? '—', status: cupom?.status,
      trouxe: pagos.reduce((s, p) => s + receita(p), 0), pedidos: pagos.length, cancelados: daLoja.filter(cancelado).length,
    };
  }).sort((a, b) => b.trouxe - a.trouxe);

  const campanhas = D.participacoes.filter((p) => p.creatorId === creatorId && p.status === 'aceito').map((p) => {
    const k = D.campanhas.find((c) => c.id === p.campanhaId);
    const pagos = meus.filter((x) => x.campanhaId === p.campanhaId && pago(x));
    return k && { id: k.id, nome: k.nome, status: k.status, lojaId: k.lojaId, loja: nomeLoja(k.lojaId), trouxe: pagos.reduce((s, x) => s + receita(x), 0), pedidos: pagos.length };
  }).filter((x): x is NonNullable<typeof x> => !!x).sort((a, b) => b.trouxe - a.trouxe);

  return {
    total: porLoja.reduce((s, l) => s + l.trouxe, 0), pedidos: porLoja.reduce((s, l) => s + l.pedidos, 0),
    empresas: porLoja.filter((l) => l.pedidos > 0 || l.cupom !== '—').length, porLoja, campanhas,
  };
}

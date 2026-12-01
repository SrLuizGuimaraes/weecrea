// Dados do painel de vendas (M9). Hoje lê os dados de exemplo; depois, o banco.
import type { Centavos } from '@/contratos/tipos';
import type { DadosExemplo } from '../../../dados-exemplo/gerar';
import { diaEmSaoPaulo, somarDias } from '@/lib/datas';
import { descreverVariacao, periodoAnterior, variacaoPercentual } from '@/dominio/comparativo';

export interface FiltroPainel { de: string; ate: string; creatorId?: string; dias?: number }

/** Lê os filtros da URL: ?dias=7|30|90, ou ?de=&ate=, e ?creator=. */
export function lerFiltro(D: DadosExemplo, p: { dias?: string; de?: string; ate?: string; creator?: string }): FiltroPainel {
  const creatorId = p.creator || undefined;
  if (p.de && p.ate && /^\d{4}-\d{2}-\d{2}$/.test(p.de) && /^\d{4}-\d{2}-\d{2}$/.test(p.ate)) {
    return { de: p.de <= p.ate ? p.de : p.ate, ate: p.de <= p.ate ? p.ate : p.de, ...(creatorId ? { creatorId } : {}) };
  }
  const dias = [7, 30, 90].includes(Number(p.dias)) ? Number(p.dias) : 30;
  return { de: somarDias(D.hoje, -(dias - 1)), ate: D.hoje, dias, ...(creatorId ? { creatorId } : {}) };
}

const valorVenda = (p: { baseComissaoCentavos: Centavos; devolvidoCentavos: Centavos }) => Math.max(0, p.baseComissaoCentavos - p.devolvidoCentavos);

/** Pedidos pagos (que contam venda) de uma loja, atribuídos a creator, no período. */
function pedidosPagos(D: DadosExemplo, lojaId: string, f: FiltroPainel) {
  return D.pedidos.filter((p) => p.lojaId === lojaId && p.creatorId && p.pagoEm
    && (p.estado === 'pago' || p.estado === 'devolvido_parcial')
    && (!f.creatorId || p.creatorId === f.creatorId)
    && diaEmSaoPaulo(p.pagoEm) >= f.de && diaEmSaoPaulo(p.pagoEm) <= f.ate);
}

/** Quanto o cliente pagou no pedido (com frete), menos o que foi devolvido. */
const valorFaturado = (p: { totalCentavos: Centavos; devolvidoCentavos: Centavos }) => Math.max(0, p.totalCentavos - p.devolvidoCentavos);

/**
 * Faturamento da loja no período: tudo que os clientes pagaram (todos os pedidos pagos, com ou sem cupom)
 * e a parte que veio pelos cupons de creator gerados pela plataforma. O filtro de creator só afeta a parte dos cupons.
 */
export function faturamentoDaLoja(D: DadosExemplo, lojaId: string, f: FiltroPainel) {
  const calcular = (de: string, ate: string) => {
    const noPeriodo = (p: { pagoEm?: string }) => !!p.pagoEm && diaEmSaoPaulo(p.pagoEm) >= de && diaEmSaoPaulo(p.pagoEm) <= ate;
    const pagos = D.pedidos.filter((p) => p.lojaId === lojaId && (p.estado === 'pago' || p.estado === 'devolvido_parcial') && noPeriodo(p));
    const viaCupom = pagos.filter((p) => p.creatorId && (!f.creatorId || p.creatorId === f.creatorId));
    const total = pagos.reduce((s, p) => s + valorFaturado(p), 0);
    const cupons = viaCupom.reduce((s, p) => s + valorFaturado(p), 0);
    return { total, pedidosTotal: pagos.length, cupons, pedidosCupons: viaCupom.length, semCupom: Math.max(0, total - cupons), pedidosSemCupom: pagos.length - viaCupom.length };
  };
  const atual = calcular(f.de, f.ate);
  const ant = periodoAnterior(f.de, f.ate);
  const anterior = calcular(ant.de, ant.ate);
  return {
    ...atual,
    percentualCupons: atual.total > 0 ? Math.round((atual.cupons / atual.total) * 1000) / 10 : 0,
    anterior: { ...anterior, de: ant.de, ate: ant.ate },
    variacao: {
      total: descreverVariacao(variacaoPercentual(atual.total, anterior.total)),
      cupons: descreverVariacao(variacaoPercentual(atual.cupons, anterior.cupons)),
      semCupom: descreverVariacao(variacaoPercentual(atual.semCupom, anterior.semCupom)),
    },
  };
}

export function painelDaLoja(D: DadosExemplo, lojaId: string, f: FiltroPainel) {
  const pedidos = pedidosPagos(D, lojaId, f);
  const vendas = pedidos.reduce((s, p) => s + valorVenda(p), 0);
  const ant = periodoAnterior(f.de, f.ate);
  const pedidosAnt = pedidosPagos(D, lojaId, { ...f, de: ant.de, ate: ant.ate });
  const vendasAnt = pedidosAnt.reduce((s, p) => s + valorVenda(p), 0);
  const ticket = pedidos.length ? Math.round(vendas / pedidos.length) : 0;
  const ticketAnt = pedidosAnt.length ? Math.round(vendasAnt / pedidosAnt.length) : 0;
  const variacoes = {
    vendas: descreverVariacao(variacaoPercentual(vendas, vendasAnt)),
    pedidos: descreverVariacao(variacaoPercentual(pedidos.length, pedidosAnt.length)),
    ticket: descreverVariacao(variacaoPercentual(ticket, ticketAnt)),
  };
  const creatorsAtivos = D.afiliacoes.filter((a) => a.lojaId === lojaId && a.status === 'aprovado').length;
  const videos = D.videos.filter((v) => v.lojaId === lojaId && (!f.creatorId || v.creatorId === f.creatorId)
    && diaEmSaoPaulo(v.enviadoEm) >= f.de && diaEmSaoPaulo(v.enviadoEm) <= f.ate).length;
  const aPagar = D.comissoes.filter((c) => c.lojaId === lojaId && c.status === 'liberada' && !c.retida
    && (!f.creatorId || c.creatorId === f.creatorId)).reduce((s, c) => s + c.valorCentavos, 0);

  // Série por dia (ou por semana acima de 45 dias)
  const totalDias = Math.round((Date.parse(f.ate) - Date.parse(f.de)) / 86400000) + 1;
  const porSemana = totalDias > 45;
  const serie: { rotulo: string; valor: number }[] = [];
  for (let d = f.de; d <= f.ate; d = somarDias(d, porSemana ? 7 : 1)) {
    const fim = porSemana ? somarDias(d, 6) : d;
    const valor = pedidos.filter((p) => { const dia = diaEmSaoPaulo(p.pagoEm!); return dia >= d && dia <= fim; }).reduce((s, p) => s + valorVenda(p), 0);
    serie.push({ rotulo: `${d.slice(8, 10)}/${d.slice(5, 7)}`, valor });
  }

  // Ranking de creators
  const porCreator = new Map<string, { vendas: number; pedidos: number }>();
  for (const p of pedidos) {
    const r = porCreator.get(p.creatorId!) ?? { vendas: 0, pedidos: 0 };
    r.vendas += valorVenda(p); r.pedidos += 1; porCreator.set(p.creatorId!, r);
  }
  const rankingCreators = [...porCreator].map(([creatorId, r]) => ({
    creatorId, nome: D.creators.find((c) => c.id === creatorId)?.nome ?? creatorId,
    cupom: D.cupons.find((c) => c.creatorId === creatorId && c.lojaId === lojaId)?.codigo ?? '—', ...r,
  })).sort((a, b) => b.vendas - a.vendas);

  // Produtos mais vendidos (soma dos itens)
  const porProduto = new Map<string, { nome: string; quantidade: number; valor: number }>();
  for (const p of pedidos) for (const i of p.itens) {
    const chave = i.produtoId ?? String(i.produtoNuvemshopId);
    const r = porProduto.get(chave) ?? { nome: i.nome, quantidade: 0, valor: 0 };
    r.quantidade += i.quantidade; r.valor += i.quantidade * i.precoUnitarioCentavos; porProduto.set(chave, r);
  }
  const produtos = [...porProduto.values()].sort((a, b) => b.quantidade - a.quantidade || b.valor - a.valor);

  // Estados dos creators aprovados
  const ufs: Record<string, number> = {};
  for (const a of D.afiliacoes.filter((x) => x.lojaId === lojaId && x.status === 'aprovado')) {
    const uf = D.creators.find((c) => c.id === a.creatorId)?.uf;
    if (uf) ufs[uf] = (ufs[uf] ?? 0) + 1;
  }

  const creatorsDoFiltro = D.afiliacoes.filter((a) => a.lojaId === lojaId && (a.status === 'aprovado' || a.status === 'pausado'))
    .map((a) => ({ id: a.creatorId, nome: D.creators.find((c) => c.id === a.creatorId)?.nome ?? a.creatorId }));

  return {
    indicadores: { vendas, pedidos: pedidos.length, ticket, creatorsAtivos, videos, aPagar },
    variacoes,
    faturamento: faturamentoDaLoja(D, lojaId, f),
    serie, porSemana, rankingCreators, produtos, ufs, creatorsDoFiltro,
  };
}

/** Início do creator: cupons, números do mês, posição no ranking, metas e convites. */
export function inicioDoCreator(D: DadosExemplo, creatorId: string, lojaId?: string) {
  const lojas = D.afiliacoes.filter((a) => a.creatorId === creatorId && (a.status === 'aprovado' || a.status === 'pausado'))
    .map((a) => D.lojas.find((l) => l.id === a.lojaId)!).filter(Boolean);
  const loja = lojas.find((l) => l.id === lojaId) ?? lojas[0];
  if (!loja) return { lojas, loja: undefined };
  const inicioMes = `${D.hoje.slice(0, 8)}01`;
  const f: FiltroPainel = { de: inicioMes, ate: D.hoje };
  const todos = pedidosPagos(D, loja.id, f);
  const meus = todos.filter((p) => p.creatorId === creatorId);
  const vendas = meus.reduce((s, p) => s + valorVenda(p), 0);
  const ranking = [...new Set(todos.map((p) => p.creatorId!))]
    .map((id) => ({ id, v: todos.filter((p) => p.creatorId === id).reduce((s, p) => s + valorVenda(p), 0) }))
    .sort((a, b) => b.v - a.v);
  const posicao = ranking.findIndex((r) => r.id === creatorId) + 1;
  const comissaoMes = D.comissoes.filter((c) => c.creatorId === creatorId && c.lojaId === loja.id && c.status !== 'estornada'
    && meus.some((p) => p.id === c.pedidoId)).reduce((s, c) => s + c.valorCentavos, 0);
  const metas = D.participacoes.filter((p) => p.creatorId === creatorId && p.status === 'aceito')
    .map((p) => D.campanhas.find((k) => k.id === p.campanhaId)!)
    .filter((k) => k && k.lojaId === loja.id && k.status === 'ativa' && k.metaIndividualCentavos)
    .map((k) => ({
      campanha: k, meta: k.metaIndividualCentavos!,
      realizado: D.pedidos.filter((p) => p.campanhaId === k.id && p.creatorId === creatorId && (p.estado === 'pago' || p.estado === 'devolvido_parcial'))
        .reduce((s, p) => s + valorVenda(p), 0),
    }));
  const convites = D.participacoes.filter((p) => p.creatorId === creatorId && p.status === 'convidado')
    .map((p) => D.campanhas.find((k) => k.id === p.campanhaId)!).filter((k) => k && k.lojaId === loja.id);
  const cupom = D.cupons.find((c) => c.creatorId === creatorId && c.lojaId === loja.id);
  return { lojas, loja, cupom, vendas, pedidos: meus.length, comissaoMes, posicao, totalRanking: ranking.length, metas, convites };
}

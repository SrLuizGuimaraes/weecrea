import { describe, expect, it } from 'vitest';
import type { DadosExemplo } from '../../../dados-exemplo/gerar';
import { cuponsDoCreator, receitaPorCupom } from './cupons';

type P = DadosExemplo['pedidos'][number];
const pedido = (p: Partial<P>): P => ({
  id: Math.random().toString(36), lojaId: 'l1', nuvemshopId: 1, numero: '1', itens: [], subtotalCentavos: 10000, descontoCentavos: 0,
  freteCentavos: 0, totalCentavos: 10000, baseComissaoCentavos: 10000, devolvidoCentavos: 0, estado: 'pago',
  criadoEm: '2026-11-20T15:00:00Z', pagoEm: '2026-11-20T15:00:00Z', autocompra: false, envioCreator: false, ...p,
});
const base = (pedidos: P[]): DadosExemplo => ({
  geradoEm: '', hoje: '2026-11-30', usuarios: [], produtos: [], beneficios: [], videos: [], colecoes: [], comissoes: [], pagamentos: [],
  lojas: [{ id: 'l1', nome: 'Loja Um' }, { id: 'l2', nome: 'Loja Dois' }] as DadosExemplo['lojas'],
  creators: [{ id: 'c1', nome: 'Marina' }, { id: 'c2', nome: 'Rafa' }] as DadosExemplo['creators'],
  afiliacoes: [], cupons: [
    { id: 'cp1', lojaId: 'l1', creatorId: 'c1', codigo: 'MARINA10', status: 'ativo' },
    { id: 'cp2', lojaId: 'l1', creatorId: 'c2', codigo: 'RAFA10', status: 'pausado' },
    { id: 'cp3', lojaId: 'l2', creatorId: 'c1', codigo: 'MARINA15', status: 'ativo' },
  ],
  campanhas: [
    { id: 'k1', lojaId: 'l1', nome: 'Verão', status: 'ativa' },
    { id: 'k2', lojaId: 'l2', nome: 'Natal', status: 'encerrada' },
  ] as DadosExemplo['campanhas'],
  participacoes: [
    { campanhaId: 'k1', creatorId: 'c1', status: 'aceito' },
    { campanhaId: 'k2', creatorId: 'c1', status: 'aceito' },
    { campanhaId: 'k1', creatorId: 'c2', status: 'convidado' },
  ],
  pedidos,
});

const periodo = { de: '2026-11-01', ate: '2026-11-30' };

describe('receitaPorCupom (loja)', () => {
  const D = base([
    pedido({ cupom: 'MARINA10', creatorId: 'c1', totalCentavos: 30000 }),
    pedido({ cupom: 'marina10', creatorId: 'c1', totalCentavos: 10000, devolvidoCentavos: 2000, estado: 'devolvido_parcial' }),
    pedido({ cupom: 'RAFA10', creatorId: 'c2', totalCentavos: 20000 }),
    pedido({ cupom: 'BOASVINDAS10', totalCentavos: 15000 }),
    pedido({ totalCentavos: 25000 }),
    pedido({ cupom: 'MARINA10', creatorId: 'c1', estado: 'cancelado', totalCentavos: 9999, pagoEm: undefined }),
    pedido({ cupom: 'RAFA10', creatorId: 'c2', totalCentavos: 50000, pagoEm: '2026-10-15T15:00:00Z', criadoEm: '2026-10-15T15:00:00Z' }),
    pedido({ lojaId: 'l2', cupom: 'MARINA15', creatorId: 'c1', totalCentavos: 77700 }),
  ]);
  const r = receitaPorCupom(D, 'l1', periodo);

  it('receita total e a parte influenciada pelos cupons de creator', () => {
    expect(r.total).toBe(30000 + 8000 + 20000 + 15000 + 25000);
    expect(r.influenciada).toBe(30000 + 8000 + 20000);
    expect(r.percentualInfluenciada).toBe(59.2);
  });
  it('uma linha por cupom, sem diferenciar maiúsculas, com cupons da loja marcados', () => {
    expect(r.linhas.map((l) => [l.codigo, l.aprovado, l.pedidosAprovados, l.pedidosCancelados, l.deCreator])).toEqual([
      ['MARINA10', 38000, 2, 1, true],
      ['RAFA10', 20000, 1, 0, true],
      ['BOASVINDAS10', 15000, 1, 0, false],
    ]);
    expect(r.linhas[0]!.creator).toBe('Marina');
    expect(r.linhas[0]!.percentual).toBe(52.1); // 38000 de 73000 em cupons
  });
  it('compara com o período anterior', () => {
    expect(r.linhas.find((l) => l.codigo === 'RAFA10')!.anterior).toBe(50000);
    expect(r.anterior.total).toBe(50000);
  });
});

describe('cuponsDoCreator', () => {
  const D = base([
    pedido({ cupom: 'MARINA10', creatorId: 'c1', campanhaId: 'k1', totalCentavos: 30000 }),
    pedido({ cupom: 'MARINA10', creatorId: 'c1', totalCentavos: 10000 }),
    pedido({ cupom: 'MARINA10', creatorId: 'c1', estado: 'cancelado', pagoEm: undefined }),
    pedido({ lojaId: 'l2', cupom: 'MARINA15', creatorId: 'c1', campanhaId: 'k2', totalCentavos: 50000 }),
    pedido({ cupom: 'RAFA10', creatorId: 'c2', totalCentavos: 99999 }),
  ]);
  const r = cuponsDoCreator(D, 'c1');

  it('quanto cada cupom trouxe, por empresa', () => {
    expect(r.total).toBe(90000);
    expect(r.pedidos).toBe(3);
    expect(r.porLoja.map((l) => [l.loja, l.cupom, l.trouxe, l.pedidos, l.cancelados])).toEqual([
      ['Loja Dois', 'MARINA15', 50000, 1, 0],
      ['Loja Um', 'MARINA10', 40000, 2, 1],
    ]);
  });
  it('campanhas em que participou, com o que vendeu em cada uma', () => {
    expect(r.campanhas.map((c) => [c.nome, c.loja, c.trouxe])).toEqual([['Natal', 'Loja Dois', 50000], ['Verão', 'Loja Um', 30000]]);
  });
  it('não conta pedidos de outros creators', () => {
    expect(r.porLoja.every((l) => l.trouxe < 99999)).toBe(true);
  });
});

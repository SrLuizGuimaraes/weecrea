import { describe, expect, it } from 'vitest';
import inicial from '../../../dados-exemplo/dados.json';
import type { DadosExemplo } from '../../../dados-exemplo/gerar';
import { faturamentoDaLoja, lerFiltro } from './dados';

const D = inicial as unknown as DadosExemplo;

describe('faturamento da loja (painel)', () => {
  const f = lerFiltro(D, { dias: '90' });
  for (const lojaId of ['l1', 'l2']) {
    it(`${lojaId}: total = cupons + sem cupom, e os cupons cabem no total`, () => {
      const r = faturamentoDaLoja(D, lojaId, f);
      expect(r.total).toBeGreaterThan(0);
      expect(r.cupons).toBeGreaterThan(0);
      expect(r.cupons).toBeLessThanOrEqual(r.total);
      expect(r.cupons + r.semCupom).toBe(r.total);
      expect(r.pedidosCupons + r.pedidosSemCupom).toBe(r.pedidosTotal);
    });
  }
  it('o total conta pedidos sem cupom de creator; o filtro de creator só reduz a parte dos cupons', () => {
    const todos = faturamentoDaLoja(D, 'l1', f);
    const um = faturamentoDaLoja(D, 'l1', { ...f, creatorId: 'c1' });
    expect(um.total).toBe(todos.total);
    expect(um.cupons).toBeLessThan(todos.cupons);
  });
  it('não mistura lojas', () => {
    const l1 = faturamentoDaLoja(D, 'l1', f).total, l2 = faturamentoDaLoja(D, 'l2', f).total;
    expect(l1).not.toBe(l2);
  });
  it('compara com o período anterior de mesma duração', () => {
    const r = faturamentoDaLoja(D, 'l1', f);
    expect(r.anterior.ate < f.de).toBe(true);
    expect(r.anterior.total).toBeGreaterThanOrEqual(0);
    expect(r.variacao.total.texto).toMatch(/^(▲ +|▼ −|novo|0%)/);
  });
});

// Comparativo com o período anterior (painel da loja). Funções puras, sem banco.
import { somarDias } from '@/lib/datas';

/** Quantos dias tem o período (de e ate contam). */
export function diasDoPeriodo(de: string, ate: string): number {
  const ms = Date.parse(`${ate.slice(0, 10)}T12:00:00Z`) - Date.parse(`${de.slice(0, 10)}T12:00:00Z`);
  return Math.max(1, Math.round(ms / 86_400_000) + 1);
}

/** O período de mesma duração que termina no dia anterior ao início: 01 a 30 vira 02 a 31 do mês anterior. */
export function periodoAnterior(de: string, ate: string): { de: string; ate: string } {
  const dias = diasDoPeriodo(de, ate);
  return { de: somarDias(de, -dias), ate: somarDias(de, -1) };
}

/** Variação em % (uma casa) do período atual sobre o anterior. null = não há base (anterior zerado e atual positivo). */
export function variacaoPercentual(atual: number, anterior: number): number | null {
  if (anterior > 0) return Math.round(((atual - anterior) / anterior) * 1000) / 10;
  return atual > 0 ? null : 0;
}

export interface Variacao { texto: string; positiva: boolean; detalhe: string }

/** Texto pronto para a tela. `menorEMelhor` inverte as cores (ex.: custos). */
export function descreverVariacao(v: number | null, menorEMelhor = false): Variacao {
  if (v === null) return { texto: 'novo', positiva: true, detalhe: 'sem vendas no período anterior' };
  if (v === 0) return { texto: '0%', positiva: true, detalhe: 'igual ao período anterior' };
  const sobe = v > 0;
  const nf = Math.abs(v).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  return { texto: `${sobe ? '▲ +' : '▼ −'}${nf}%`, positiva: menorEMelhor ? !sobe : sobe, detalhe: `${sobe ? 'a mais' : 'a menos'} que no período anterior` };
}

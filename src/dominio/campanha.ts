// R-12, R-13 e R-35. Dono: M5.
import type { Campanha, DataISO, Participacao } from '@/contratos/tipos';
import { diaEmSaoPaulo } from '@/lib/datas';

/** R-12. rascunho, agendada, ativa (no dia de início), encerrada (após o fim), cancelada (manual). */
export function statusDaCampanha(c: Campanha, hoje: DataISO): Campanha['status'] {
  if (c.status === 'rascunho' || c.status === 'cancelada') return c.status;
  const dia = hoje.length > 10 ? diaEmSaoPaulo(hoje) : hoje;
  if (dia < c.inicio.slice(0, 10)) return 'agendada';
  if (dia > c.fim.slice(0, 10)) return 'encerrada';
  return 'ativa';
}

/** R-13. Em campanha ativa: pode aumentar comissão e prazo e ganhar benefícios; não pode reduzir, encurtar nem tirar. */
export function validarEdicaoCampanhaAtiva(antes: Campanha, depois: Campanha): string[] {
  if (antes.status !== 'ativa') return [];
  const erros: string[] = [];
  if (depois.comissaoBps < antes.comissaoBps) erros.push('Em campanha ativa a comissão não pode diminuir.');
  if (depois.fim.slice(0, 10) < antes.fim.slice(0, 10)) erros.push('Em campanha ativa o prazo não pode ser encurtado.');
  if (depois.inicio.slice(0, 10) !== antes.inicio.slice(0, 10)) erros.push('Em campanha ativa o início não pode mudar.');
  const tirados = antes.beneficioIds.filter((b) => !depois.beneficioIds.includes(b));
  if (tirados.length) erros.push('Em campanha ativa não é possível tirar benefícios.');
  return erros;
}

/** R-35. Aberta aparece para todos os aprovados; só convidados, apenas para convidados e aceitos. */
export function campanhaVisivelPara(c: Campanha, creatorId: string, participacoes: Participacao[]): boolean {
  if (c.visibilidade === 'aberta') return true;
  return participacoes.some((p) => p.campanhaId === c.id && p.creatorId === creatorId && (p.status === 'convidado' || p.status === 'aceito'));
}

/** O que já está ligado à campanha: creators que aceitaram, vendas atribuídas e vídeos enviados. */
export interface VinculosCampanha { aceitos: number; pedidos: number; videos: number }

/** Publicar um rascunho ou reativar uma cancelada: o status volta a seguir as datas (R-12). */
export function statusAoPublicar(c: Campanha, hoje: DataISO): Campanha['status'] {
  const status = statusDaCampanha({ ...c, status: 'agendada' }, hoje);
  if (status === 'encerrada') throw new Error('O prazo desta campanha já acabou. Edite a data de fim antes de publicar ou reativar.');
  return status;
}

/** Voltar para rascunho só enquanto nenhum creator aceitou e nenhuma venda entrou na campanha (não mexe em comissão). */
export function motivoParaNaoVoltarARascunho(c: Campanha, v: VinculosCampanha): string | undefined {
  if (c.status === 'rascunho') return 'A campanha já é rascunho.';
  if (v.aceitos > 0) return `${v.aceitos} creator(s) já aceitaram esta campanha. Cancele em vez de voltar para rascunho.`;
  if (v.pedidos > 0) return 'Já há venda atribuída a esta campanha. Cancele em vez de voltar para rascunho.';
  return undefined;
}

/** Excluir só campanha sem creator aceito, venda ou vídeo; com histórico, o caminho é cancelar. */
export function motivoParaNaoExcluir(v: VinculosCampanha): string | undefined {
  if (v.aceitos > 0 || v.pedidos > 0 || v.videos > 0) {
    return 'Esta campanha já tem creators, vendas ou vídeos. Cancele para guardar o histórico em vez de excluir.';
  }
  return undefined;
}

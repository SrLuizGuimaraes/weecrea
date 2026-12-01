// Produtos sugeridos pelas lojas ao creator. Dono: M3.
import { exigirCreator } from '@/lib/acesso';
import { carregarDadosCreator } from '@/lib/dados-reais';
import { ProvedorDados } from '@/lib/dados-reais-cliente';
import { hojeSP } from '@/lib/datas';
import { TelaProdutosSugeridos } from './tela';

export default async function ProdutosSugeridos({ searchParams }: { searchParams: Promise<{ loja?: string }> }) {
  const { creatorId } = await exigirCreator();
  const { loja } = await searchParams;
  const D = await carregarDadosCreator(creatorId, hojeSP());
  return <ProvedorDados D={D}><TelaProdutosSugeridos creatorId={creatorId} lojaId={loja} /></ProvedorDados>;
}

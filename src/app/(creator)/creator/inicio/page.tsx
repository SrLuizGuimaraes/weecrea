// Início do creator. Dono: M9. Lê do banco (src/lib/dados-reais.ts).
import { exigirCreator } from '@/lib/acesso';
import { carregarDadosCreator } from '@/lib/dados-reais';
import { ProvedorDados } from '@/lib/dados-reais-cliente';
import { hojeSP } from '@/lib/datas';
import { TelaInicio } from './tela';

export default async function InicioCreator({ searchParams }: { searchParams: Promise<{ loja?: string }> }) {
  const { creatorId, nome } = await exigirCreator();
  const { loja } = await searchParams;
  const D = await carregarDadosCreator(creatorId, hojeSP());
  return <ProvedorDados D={D}><TelaInicio creatorId={creatorId} nome={nome} lojaId={loja} /></ProvedorDados>;
}

// Conteúdos do creator. Dono: M8.
import { exigirCreator } from '@/lib/acesso';
import { carregarDadosCreator } from '@/lib/dados-reais';
import { ProvedorDados } from '@/lib/dados-reais-cliente';
import { hojeSP } from '@/lib/datas';
import { TelaConteudos } from './tela';

export default async function Conteudos() {
  const { creatorId } = await exigirCreator();
  const D = await carregarDadosCreator(creatorId, hojeSP());
  return <ProvedorDados D={D}><TelaConteudos creatorId={creatorId} /></ProvedorDados>;
}

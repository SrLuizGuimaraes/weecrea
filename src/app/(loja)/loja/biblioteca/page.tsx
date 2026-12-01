// Biblioteca de vídeos da loja. Dono: M8.
import { exigirLoja } from '@/lib/acesso';
import { carregarDadosLoja } from '@/lib/dados-reais';
import { ProvedorDados } from '@/lib/dados-reais-cliente';
import { hojeSP } from '@/lib/datas';
import { TelaBiblioteca, type ParamsBiblioteca } from './tela';

export default async function Biblioteca({ searchParams }: { searchParams: Promise<ParamsBiblioteca> }) {
  const { lojaId } = await exigirLoja();
  const D = await carregarDadosLoja(lojaId, hojeSP());
  return <ProvedorDados D={D}><TelaBiblioteca lojaId={lojaId} p={await searchParams} /></ProvedorDados>;
}

// Painel de vendas da loja. Dono: M9. Lê do banco (src/lib/dados-reais.ts).
import { CabecalhoPagina } from '@/componentes';
import { exigirLoja } from '@/lib/acesso';
import { carregarDadosLoja } from '@/lib/dados-reais';
import { ProvedorDados } from '@/lib/dados-reais-cliente';
import { hojeSP } from '@/lib/datas';
import { PainelLoja, type ParamsPainel } from '@/modulos/m9-painel/painel-loja';

export default async function PainelDaLoja({ searchParams }: { searchParams: Promise<ParamsPainel> }) {
  const { lojaId } = await exigirLoja();
  const D = await carregarDadosLoja(lojaId, hojeSP());
  return (
    <ProvedorDados D={D}>
      <CabecalhoPagina titulo="Painel" descricao="Vendas com cupom dos seus creators, por período ou por creator." />
      <PainelLoja lojaId={lojaId} params={await searchParams} base="/loja/painel" />
    </ProvedorDados>
  );
}

'use client';
// "Seus cupons" no Início do creator (M9): quanto cada cupom trouxe, em quais empresas e em quais campanhas participou.
import Link from 'next/link';
import { Cartao, CartaoIndicador, EtiquetaStatus, Tabela, Td } from '@/componentes';
import { formatarReais } from '@/dominio/dinheiro';
import type { DadosExemplo } from '../../../dados-exemplo/gerar';
import { cuponsDoCreator } from './cupons';

export function CuponsDoCreator({ D, creatorId }: { D: DadosExemplo; creatorId: string }) {
  const r = cuponsDoCreator(D, creatorId);
  return (
    <section className="mt-8 space-y-4">
      <h2 className="text-lg font-bold">Seus cupons</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <CartaoIndicador rotulo="Seus cupons já trouxeram" valor={formatarReais(r.total)} detalhe="Pedidos pagos, desde o começo" />
        <CartaoIndicador rotulo="Pedidos com os seus cupons" valor={r.pedidos} />
        <CartaoIndicador rotulo="Empresas" valor={r.empresas} detalhe={`${r.campanhas.length} campanha(s) aceita(s)`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Cartao titulo="Por empresa">
          <Tabela colunas={['Empresa', 'Cupom', 'Trouxe', 'Pedidos', 'Cancelados']} alinharDireita={[2, 3, 4]} vazio="Você ainda não tem cupom em nenhuma loja.">
            {r.porLoja.map((l) => (
              <tr key={l.lojaId}>
                <Td><Link href={`/creator/inicio?loja=${l.lojaId}`} className="hover:underline">{l.loja}</Link></Td>
                <Td><span className="font-mono text-xs">{l.cupom}</span> {l.status && l.status !== 'ativo' && <EtiquetaStatus status={l.status} />}</Td>
                <Td direita>{formatarReais(l.trouxe)}</Td><Td direita>{l.pedidos}</Td><Td direita>{l.cancelados}</Td>
              </tr>
            ))}
          </Tabela>
        </Cartao>
        <Cartao titulo="Campanhas em que você participou">
          <Tabela colunas={['Campanha', 'Empresa', 'Status', 'Trouxe', 'Pedidos']} alinharDireita={[3, 4]} vazio="Você ainda não aceitou nenhuma campanha.">
            {r.campanhas.map((k) => (
              <tr key={k.id}>
                <Td className="font-medium">{k.nome}</Td><Td>{k.loja}</Td><Td><EtiquetaStatus status={k.status} /></Td>
                <Td direita>{formatarReais(k.trouxe)}</Td><Td direita>{k.pedidos}</Td>
              </tr>
            ))}
          </Tabela>
        </Cartao>
      </div>
    </section>
  );
}

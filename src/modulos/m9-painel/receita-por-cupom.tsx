'use client';
// Receita por cupom no painel da loja (M9): todos os cupons usados no período, a parte de cada um e o comparativo.
import { Cartao, Etiqueta, EtiquetaStatus, Tabela, Td } from '@/componentes';
import { GraficoRosca } from '@/componentes/graficos';
import { formatarReais } from '@/dominio/dinheiro';
import type { DadosExemplo } from '../../../dados-exemplo/gerar';
import { receitaPorCupom } from './cupons';

const CORES = ['var(--cor-destaque)', 'var(--cor-info)', 'var(--cor-sucesso)', 'var(--cor-aviso)', 'var(--cor-perigo)', 'var(--cor-suave)'];

export function ReceitaPorCupom({ D, lojaId, f }: { D: DadosExemplo; lojaId: string; f: { de: string; ate: string } }) {
  const r = receitaPorCupom(D, lojaId, f);
  const principais = r.linhas.filter((l) => l.aprovado > 0).slice(0, 5);
  const resto = r.totalCupons - principais.reduce((s, l) => s + l.aprovado, 0);
  const fatias = [...principais.map((l) => ({ rotulo: l.codigo, valor: l.aprovado })), ...(resto > 0 ? [{ rotulo: 'Outros', valor: resto }] : [])]
    .map((x, i) => ({ ...x, cor: CORES[i % CORES.length]! }));
  return (
    <Cartao titulo="Receita por cupom">
      <div className="grid gap-8 2xl:grid-cols-[minmax(0,280px)_1fr]">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-1 2xl:content-start">
          <div>
            <p className="text-sm text-suave">Receita total da loja</p>
            <p className="text-2xl font-bold tabular-nums">{formatarReais(r.total)}</p>
            <p className={`text-xs ${r.variacao.total.positiva ? 'text-sucesso' : 'text-perigo'}`}>{r.variacao.total.texto} <span className="text-suave">{r.variacao.total.detalhe}</span></p>
          </div>
          <div>
            <p className="text-sm text-suave">Receita influenciada pelos creators</p>
            <p className="text-2xl font-bold tabular-nums text-destaque">{formatarReais(r.influenciada)}</p>
            <p className="text-sm text-destaque">{r.percentualInfluenciada.toLocaleString('pt-BR')}% do total</p>
            <p className={`text-xs ${r.variacao.influenciada.positiva ? 'text-sucesso' : 'text-perigo'}`}>{r.variacao.influenciada.texto} <span className="text-suave">{r.variacao.influenciada.detalhe}</span></p>
          </div>
          {fatias.length > 0 && (
            <div className="sm:col-span-2 lg:col-span-1">
              <GraficoRosca fatias={fatias} centro={formatarReais(r.totalCupons)} legendaCentro="com cupom" />
              <ul className="mt-3 space-y-1.5 text-xs">
                {fatias.map((x) => (
                  <li key={x.rotulo} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2"><i className="block size-2.5 rounded-full" style={{ background: x.cor }} />{x.rotulo}</span>
                    <span className="tabular-nums text-suave">{r.totalCupons ? ((x.valor / r.totalCupons) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : 0}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <Tabela colunas={['Cupom', 'De quem', 'Aprovado', '% dos cupons', 'Pedidos aprovados', 'Cancelados', 'vs. anterior']} alinharDireita={[2, 3, 4, 5]}
          vazio="Nenhum pedido com cupom no período.">
          {r.linhas.map((l) => (
            <tr key={l.codigo}>
              <Td><div className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs">{l.codigo}</span>{l.status && l.status !== 'ativo' && <EtiquetaStatus status={l.status} />}</div></Td>
              <Td className="whitespace-nowrap">{l.deCreator ? l.creator : <Etiqueta>Cupom da loja</Etiqueta>}</Td>
              <Td direita>{formatarReais(l.aprovado)}</Td>
              <Td direita>{l.percentual.toLocaleString('pt-BR')}%</Td>
              <Td direita>{l.pedidosAprovados}</Td>
              <Td direita>{l.pedidosCancelados}</Td>
              <Td><span className={`text-xs ${l.variacao.positiva ? 'text-sucesso' : 'text-perigo'}`} title={`Anterior: ${formatarReais(l.anterior)}`}>{l.variacao.texto}</span></Td>
            </tr>
          ))}
        </Tabela>
      </div>
    </Cartao>
  );
}

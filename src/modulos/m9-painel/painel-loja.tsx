'use client';
// Painel de vendas da loja (M9). Usado em /loja/painel e no "ver como cliente" da Weethub. Lê o estado da demonstração.
import { BarChart3, DollarSign, Film, ShoppingBag, Ticket, Users, Wallet } from 'lucide-react';
import { Abas, Cartao, CartaoIndicador, Chip, Tabela, Td } from '@/componentes';
import { classeEntrada } from '@/componentes/campos';
import { BarrasHorizontais, GraficoColunas, MapaBrasil } from '@/componentes/graficos';
import { formatarReais } from '@/dominio/dinheiro';
import type { Variacao } from '@/dominio/comparativo';
import { formatarData } from '@/lib/datas';
import { formatarNumero } from '@/lib/demo/util';
import { useDemo } from '@/lib/demo/estado';
import { useDadosOpcional } from '@/lib/dados-reais-cliente';
import { ReceitaPorCupom } from './receita-por-cupom';
import Form from 'next/form';
import { Pessoa } from '@/componentes/avatar';
import { lerFiltro, painelDaLoja } from './dados';

/** Comparativo com o período anterior: seta, % e cor (verde sobe, vermelho cai). */
function Comparativo({ v }: { v: Variacao }) {
  return <p className={`mt-0.5 text-xs font-semibold ${v.texto === 'novo' || v.positiva ? 'text-sucesso' : 'text-perigo'}`} title={v.detalhe}>{v.texto} <span className="font-normal text-suave">{v.detalhe}</span></p>;
}

export type ParamsPainel = { dias?: string; de?: string; ate?: string; creator?: string; visao?: string };

export function PainelLoja({ lojaId, params, base }: { lojaId: string; params: ParamsPainel; base: string }) {
  // Dados reais quando a página carrega do banco (ProvedorDados); senão, os dados de exemplo.
  const real = useDadosOpcional();
  const { D: demo } = useDemo();
  const D = real?.D ?? demo;
  const f = lerFiltro(D, params);
  const d = painelDaLoja(D, lojaId, f);
  const fat = d.faturamento;
  const visao = params.visao === 'creator' ? 'creator' : 'periodo';
  const link = (extra: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    const tudo = { dias: f.dias ? String(f.dias) : undefined, de: f.dias ? undefined : f.de, ate: f.dias ? undefined : f.ate, creator: f.creatorId, visao, ...extra };
    for (const [k, v] of Object.entries(tudo)) if (v) q.set(k, v);
    return `${base}?${q}`;
  };
  const i = d.indicadores;
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-cartao border border-borda bg-superficie p-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {[7, 30, 90].map((n) => <Chip key={n} href={link({ dias: String(n), de: undefined, ate: undefined })} ativo={f.dias === n}>{n} dias</Chip>)}
        </div>
        <Form action={base} className="flex flex-wrap items-end gap-2">
          <input type="hidden" name="visao" value={visao} />
          <label className="text-xs text-suave">De<input type="date" name="de" defaultValue={f.de} className={classeEntrada} /></label>
          <label className="text-xs text-suave">Até<input type="date" name="ate" defaultValue={f.ate} className={classeEntrada} /></label>
          <label className="text-xs text-suave">Creator
            <select name="creator" defaultValue={f.creatorId ?? ''} className={classeEntrada}>
              <option value="">Todos</option>
              {d.creatorsDoFiltro.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </label>
          <button type="submit" className="h-10 rounded-controle bg-texto px-4 text-sm font-semibold text-fundo">Filtrar</button>
        </Form>
      </div>
      <p className="text-xs text-suave">Período: {formatarData(f.de)} a {formatarData(f.ate)}. Os números de vendas abaixo usam a base de comissão dos pedidos pagos com cupom de creator, menos devoluções.</p>

      <Cartao titulo="Faturamento da loja no período">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="text-xs text-suave">Total faturado pelos clientes</p>
            <p className="text-3xl font-bold tracking-tight">{formatarReais(fat.total)}</p>
            <p className="text-xs text-suave">{formatarNumero(fat.pedidosTotal)} pedidos pagos, com ou sem cupom</p>
            <Comparativo v={fat.variacao.total} />
          </div>
          <div className="rounded-cartao border-2 border-dashed border-destaque bg-destaque-fraco p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-destaque-tinta"><Ticket size={14} />Veio pelos cupons dos creators</p>
            <p className="text-3xl font-bold tracking-tight text-destaque-tinta">{formatarReais(fat.cupons)}</p>
            <p className="text-xs text-suave">{formatarNumero(fat.pedidosCupons)} pedidos · {fat.percentualCupons.toLocaleString('pt-BR')}% do total</p>
            <Comparativo v={fat.variacao.cupons} />
          </div>
          <div>
            <p className="text-xs text-suave">Sem cupom de creator</p>
            <p className="text-3xl font-bold tracking-tight text-suave">{formatarReais(fat.semCupom)}</p>
            <p className="text-xs text-suave">{formatarNumero(fat.pedidosSemCupom)} pedidos</p>
            <Comparativo v={fat.variacao.semCupom} />
          </div>
        </div>
        <div className="mt-4" role="img" aria-label={`Cupons de creators: ${fat.percentualCupons}% do faturamento`}>
          <div className="flex h-3 overflow-hidden rounded-full bg-superficie-2">
            <div className="bg-destaque transition-all" style={{ width: `${Math.min(100, fat.percentualCupons)}%` }} />
          </div>
          <div className="mt-1 flex justify-between text-xs text-suave"><span>Cupons dos creators</span><span>Demais vendas</span></div>
        </div>
        <p className="mt-2 text-xs text-suave">Valores pagos pelos clientes (com frete), menos devoluções. Comparado com {formatarData(fat.anterior.de)} a {formatarData(fat.anterior.ate)} (mesmo número de dias, logo antes). {f.creatorId ? 'A parte dos cupons mostra só o creator filtrado; o total é da loja toda.' : ''}</p>
      </Cartao>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <CartaoIndicador rotulo="Vendas com cupom (base de comissão)" valor={formatarReais(i.vendas)} variacao={d.variacoes.vendas} detalhe="vs. período anterior" icone={<DollarSign size={14} />} />
        <CartaoIndicador rotulo="Pedidos com cupom" valor={formatarNumero(i.pedidos)} variacao={d.variacoes.pedidos} detalhe="vs. período anterior" icone={<ShoppingBag size={14} />} />
        <CartaoIndicador rotulo="Ticket médio" valor={formatarReais(i.ticket)} variacao={d.variacoes.ticket} detalhe="vs. período anterior" icone={<BarChart3 size={14} />} />
        <CartaoIndicador rotulo="Creators ativos" valor={i.creatorsAtivos} icone={<Users size={14} />} />
        <CartaoIndicador rotulo="Vídeos recebidos" valor={i.videos} icone={<Film size={14} />} />
        <CartaoIndicador rotulo="Comissões a pagar" valor={formatarReais(i.aPagar)} icone={<Wallet size={14} />} />
      </div>

      <ReceitaPorCupom D={D} lojaId={lojaId} f={f} />

      <Abas ativa={visao} abas={[
        { chave: 'periodo', rotulo: 'Por período', href: link({ visao: 'periodo' }) },
        { chave: 'creator', rotulo: 'Por creator', href: link({ visao: 'creator' }) },
      ]} />

      {visao === 'periodo' ? (
        <Cartao titulo={d.porSemana ? 'Vendas por semana' : 'Vendas por dia'}>
          <GraficoColunas pontos={d.serie.map((p) => ({ ...p, texto: formatarReais(p.valor) }))} />
        </Cartao>
      ) : (
        <Cartao titulo="Vendas por creator">
          <BarrasHorizontais itens={d.rankingCreators.map((c) => ({ rotulo: c.nome, valor: c.vendas, texto: formatarReais(c.vendas) }))} />
        </Cartao>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Cartao titulo="Ranking de creators">
          <Tabela colunas={['#', 'Creator', 'Cupom', 'Pedidos', 'Vendas']} alinharDireita={[3, 4]} vazio="Nenhuma venda no período.">
            {d.rankingCreators.map((c, n) => (
              <tr key={c.creatorId}><Td>{n + 1}</Td><Td><Pessoa nome={c.nome} /></Td><Td className="font-mono text-xs">{c.cupom}</Td><Td direita>{c.pedidos}</Td><Td direita>{formatarReais(c.vendas)}</Td></tr>
            ))}
          </Tabela>
        </Cartao>
        <Cartao titulo="Produtos mais vendidos">
          <Tabela colunas={['Produto', 'Unidades', 'Valor']} alinharDireita={[1, 2]} vazio="Nenhuma venda no período.">
            {d.produtos.slice(0, 8).map((p) => (
              <tr key={p.nome}><Td>{p.nome}</Td><Td direita>{p.quantidade}</Td><Td direita>{formatarReais(p.valor)}</Td></tr>
            ))}
          </Tabela>
        </Cartao>
      </div>

      <Cartao titulo="Creators aprovados por estado">
        <div className="grid gap-6 md:grid-cols-[minmax(0,320px)_1fr]">
          <MapaBrasil valores={d.ufs} />
          <BarrasHorizontais itens={Object.entries(d.ufs).sort((a, b) => b[1] - a[1]).map(([uf, n]) => ({ rotulo: uf, valor: n, texto: `${n} creator${n > 1 ? 's' : ''}` }))} />
        </div>
      </Cartao>
    </div>
  );
}

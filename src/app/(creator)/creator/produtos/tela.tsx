'use client';
// O que cada loja sugere ao creator divulgar, por categoria. Dono: M3.
import { CabecalhoPagina, Cartao, Chip, Vazio } from '@/componentes';
import { BotaoCopiar } from '@/componentes/em-breve';
import { formatarReais } from '@/dominio/dinheiro';
import { useDados } from '@/lib/dados-reais-cliente';
import { categoriasSugeridasDaLoja } from '@/modulos/m3-nuvemshop/sugeridos-dados';

export function TelaProdutosSugeridos({ creatorId, lojaId: lojaUrl }: { creatorId: string; lojaId?: string }) {
  const { D } = useDados();
  // Só as lojas em que o creator está aprovado.
  const lojas = D.lojas.filter((l) => D.afiliacoes.some((a) => a.lojaId === l.id && a.creatorId === creatorId && a.status === 'aprovado'));
  const loja = lojas.find((l) => l.id === lojaUrl) ?? lojas[0];
  if (!loja) {
    return (<><CabecalhoPagina titulo="Produtos sugeridos" /><Vazio titulo="Você ainda não está em nenhuma loja">Quando uma loja aprovar o seu cadastro, os produtos que ela sugere aparecem aqui.</Vazio></>);
  }
  const categorias = categoriasSugeridasDaLoja(D, loja.id).filter((c) => c.produtos.length);
  const cupom = D.cupons.find((c) => c.creatorId === creatorId && c.lojaId === loja.id);
  return (
    <>
      <CabecalhoPagina titulo="Produtos sugeridos" descricao={`O que ${loja.nome} quer que você divulgue. Use o seu cupom para ganhar comissão em cada venda.`}
        acoes={cupom ? <div className="flex items-center gap-2"><span className="font-mono text-sm font-semibold">{cupom.codigo}</span><BotaoCopiar texto={cupom.codigo} rotulo="Copiar cupom" /></div> : undefined} />
      {lojas.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2">{lojas.map((l) => <Chip key={l.id} href={`/creator/produtos?loja=${l.id}`} ativo={l.id === loja.id}>{l.nome}</Chip>)}</div>
      )}
      {!categorias.length && <Vazio titulo="Esta loja ainda não sugeriu produtos">Assim que ela montar as categorias, você vê tudo aqui.</Vazio>}
      <div className="space-y-6">
        {categorias.map(({ categoria, produtos }) => (
          <section key={categoria.id}>
            <h2 className="text-lg font-semibold">{categoria.nome}</h2>
            {categoria.descricao && <p className="mb-3 text-sm text-suave">{categoria.descricao}</p>}
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {produtos.map((p) => (
                <Cartao key={p.id}>
                  <div className="flex items-start gap-3">
                    {p.imagemUrl
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={p.imagemUrl} alt="" className="size-14 shrink-0 rounded-controle object-cover" />
                      : <div className="grid size-14 shrink-0 place-items-center rounded-controle bg-superficie-2 text-xs text-suave">sem foto</div>}
                    <div className="min-w-0"><p className="font-medium leading-snug">{p.nome}</p><p className="mt-1 text-sm text-suave">{formatarReais(p.precoCentavos)}</p></div>
                  </div>
                </Cartao>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

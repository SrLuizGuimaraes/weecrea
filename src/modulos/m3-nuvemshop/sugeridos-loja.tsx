'use client';
// Aba "Sugeridos" de Produtos e cupons: o lojista monta categorias de produtos que sugere aos creators. Dono: M3.
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AreaTexto, Botao, Campo, Cartao, Modal, Vazio } from '@/componentes';
import { formatarReais } from '@/dominio/dinheiro';
import { useDados } from '@/lib/dados-reais-cliente';
import { categoriasSugeridasDaLoja, type CategoriaComProdutos } from './sugeridos-dados';
import { excluirCategoriaSugeridaServidor, salvarCategoriaSugeridaServidor } from './sugeridos-servidor';

function FormCategoria({ lojaId, atual, aoSalvar }: { lojaId: string; atual?: CategoriaComProdutos['categoria']; aoSalvar: () => void }) {
  const { D, executar } = useDados();
  const produtos = D.produtos.filter((p) => p.lojaId === lojaId);
  const [marcados, setMarcados] = useState<Set<string>>(new Set(atual?.produtoIds ?? []));
  const [busca, setBusca] = useState('');
  const visiveis = useMemo(() => produtos.filter((p) => p.nome.toLocaleLowerCase('pt-BR').includes(busca.trim().toLocaleLowerCase('pt-BR'))), [produtos, busca]);
  const alternar = (id: string) => setMarcados((m) => { const n = new Set(m); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  return (
    <form className="space-y-3" onSubmit={async (e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const ok = await executar(() => salvarCategoriaSugeridaServidor(
        { nome: String(f.get('nome')), descricao: String(f.get('descricao') ?? ''), produtoIds: [...marcados] }, atual?.id,
      ), atual ? 'Categoria salva' : 'Categoria criada');
      if (ok) aoSalvar();
    }}>
      <Campo rotulo="Nome da categoria" name="nome" required maxLength={60} defaultValue={atual?.nome} placeholder="Mais vendidos" />
      <AreaTexto rotulo="Para que serve (o creator vê)" name="descricao" rows={2} defaultValue={atual?.descricao} placeholder="Os que mais convertem. Ótimos para começar." />
      <div>
        <div className="mb-1 flex items-center justify-between text-sm"><span className="font-medium">Produtos ({marcados.size} escolhidos)</span>
          {!!marcados.size && <button type="button" className="text-xs underline" onClick={() => setMarcados(new Set())}>Limpar</button>}</div>
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar produto" aria-label="Buscar produto"
          className="mb-2 h-9 w-full rounded-controle border border-borda-forte bg-superficie px-3 text-sm" />
        <div className="max-h-64 space-y-1 overflow-auto rounded-controle border border-borda p-2">
          {visiveis.map((p) => (
            <label key={p.id} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-superficie-2">
              <input type="checkbox" checked={marcados.has(p.id)} onChange={() => alternar(p.id)} className="size-4 accent-[var(--cor-inverso)]" />
              <span className="min-w-0 flex-1 truncate">{p.nome}</span>
              <span className="text-xs text-suave">{formatarReais(p.precoCentavos)}</span>
            </label>
          ))}
          {!visiveis.length && <p className="p-2 text-sm text-suave">{produtos.length ? 'Nenhum produto com esse nome.' : 'Sincronize os produtos da Nuvemshop primeiro.'}</p>}
        </div>
      </div>
      <div className="flex justify-end"><Botao type="submit" disabled={!marcados.size}>{atual ? 'Salvar' : 'Criar categoria'}</Botao></div>
    </form>
  );
}

export function SugeridosLoja({ lojaId }: { lojaId: string }) {
  const { D, executar } = useDados();
  const categorias = categoriasSugeridasDaLoja(D, lojaId);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="max-w-2xl text-sm text-suave">Monte categorias com os produtos que você quer que os creators divulguem. Elas aparecem para eles na área <b>Produtos sugeridos</b>.</p>
        <Modal titulo="Nova categoria de produtos" gatilho={<Botao><Plus size={16} />Nova categoria</Botao>} largura="max-w-xl">
          {(fechar) => <FormCategoria lojaId={lojaId} aoSalvar={fechar} />}
        </Modal>
      </div>
      {!categorias.length && <Vazio titulo="Nenhuma categoria ainda">Crie, por exemplo, &quot;Mais vendidos&quot; ou &quot;Lançamentos&quot; para orientar os creators.</Vazio>}
      <div className="grid gap-4 lg:grid-cols-2">
        {categorias.map(({ categoria, produtos }) => (
          <Cartao key={categoria.id} titulo={categoria.nome} acao={
            <div className="flex gap-1">
              <Modal titulo="Editar categoria" largura="max-w-xl" gatilho={<Botao tamanho="p" variante="fantasma" aria-label={`Editar ${categoria.nome}`}><Pencil size={14} /></Botao>}>
                {(fechar) => <FormCategoria lojaId={lojaId} atual={categoria} aoSalvar={fechar} />}
              </Modal>
              <Botao tamanho="p" variante="fantasma" aria-label={`Excluir ${categoria.nome}`}
                onClick={() => { if (window.confirm(`Excluir a categoria "${categoria.nome}"? Os produtos continuam na loja.`)) executar(() => excluirCategoriaSugeridaServidor(categoria.id), 'Categoria excluída'); }}><Trash2 size={14} /></Botao>
            </div>}>
            {categoria.descricao && <p className="mb-3 text-sm text-suave">{categoria.descricao}</p>}
            <ul className="space-y-1.5 text-sm">
              {produtos.map((p) => <li key={p.id} className="flex items-center justify-between gap-2"><span className="truncate">{p.nome}</span><span className="text-xs text-suave">{formatarReais(p.precoCentavos)}</span></li>)}
              {!produtos.length && <li className="text-suave">Os produtos desta categoria saíram da loja. Edite para escolher outros.</li>}
            </ul>
          </Cartao>
        ))}
      </div>
    </div>
  );
}

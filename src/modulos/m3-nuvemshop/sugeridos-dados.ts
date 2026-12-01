// Monta as categorias sugeridas com os produtos já resolvidos (usado pela loja e pelo creator).
import type { CategoriaSugerida, Produto } from '@/contratos/tipos';
import type { DadosExemplo } from '../../../dados-exemplo/gerar';

export interface CategoriaComProdutos { categoria: CategoriaSugerida; produtos: Produto[] }

export function categoriasSugeridasDaLoja(D: DadosExemplo, lojaId: string): CategoriaComProdutos[] {
  const produtos = new Map(D.produtos.filter((p) => p.lojaId === lojaId).map((p) => [p.id, p]));
  return D.categoriasSugeridas.filter((c) => c.lojaId === lojaId).map((categoria) => ({
    categoria,
    // Produto que saiu da Nuvemshop some da lista sozinho.
    produtos: categoria.produtoIds.map((id) => produtos.get(id)).filter((p): p is Produto => !!p),
  }));
}

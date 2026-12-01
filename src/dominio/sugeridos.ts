// Categorias de produtos sugeridos pelo lojista aos creators. Funções puras, sem banco.

export const LIMITE_NOME = 60;
export const LIMITE_PRODUTOS = 100;

export interface EntradaCategoria { nome: string; descricao?: string; produtoIds: string[] }
export type ResultadoCategoria = { ok: true; dado: { nome: string; descricao?: string; produtoIds: string[] } } | { ok: false; erro: string };

const chave = (t: string) => t.trim().toLocaleLowerCase('pt-BR');

/**
 * Confere nome, produtos e duplicidade. `idsDaLoja` são os produtos da própria loja (nunca de outra);
 * `nomesDasOutras` são as demais categorias da loja (o nome não pode repetir).
 */
export function validarCategoriaSugerida(f: EntradaCategoria, idsDaLoja: string[], nomesDasOutras: string[]): ResultadoCategoria {
  const nome = f.nome.trim().replace(/\s+/g, ' ');
  if (!nome) return { ok: false, erro: 'Dê um nome para a categoria.' };
  if (nome.length > LIMITE_NOME) return { ok: false, erro: `O nome pode ter até ${LIMITE_NOME} letras.` };
  if (nomesDasOutras.some((n) => chave(n) === chave(nome))) return { ok: false, erro: 'Já existe uma categoria com esse nome.' };
  const produtoIds = [...new Set(f.produtoIds)];
  if (!produtoIds.length) return { ok: false, erro: 'Escolha pelo menos um produto.' };
  if (produtoIds.length > LIMITE_PRODUTOS) return { ok: false, erro: `Escolha no máximo ${LIMITE_PRODUTOS} produtos.` };
  const daLoja = new Set(idsDaLoja);
  if (produtoIds.some((id) => !daLoja.has(id))) return { ok: false, erro: 'Há produto que não é desta loja.' };
  const descricao = f.descricao?.trim();
  return { ok: true, dado: { nome, ...(descricao ? { descricao } : {}), produtoIds } };
}

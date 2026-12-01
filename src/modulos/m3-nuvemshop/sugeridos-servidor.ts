'use server';
// Categorias de produtos sugeridos (criar, editar, excluir). Só o lojista, e só da própria loja.
import { revalidatePath } from 'next/cache';
import { validarCategoriaSugerida, type EntradaCategoria } from '@/dominio/sugeridos';
import { comoAcao, ErroDeRegra, type Resultado } from '@/lib/acao';
import { exigirLoja } from '@/lib/acesso';
import { db } from '@/lib/db';

const atualizarTelas = () => { revalidatePath('/loja/produtos'); revalidatePath('/creator/produtos'); };

/** Cria (sem id) ou edita (com id) uma categoria da loja logada. */
export async function salvarCategoriaSugeridaServidor(f: EntradaCategoria, id?: string): Promise<Resultado> {
  return comoAcao(async () => {
    const { lojaId } = await exigirLoja();
    const [produtos, outras] = await Promise.all([
      db.produto.findMany({ where: { lojaId }, select: { id: true } }),
      db.categoriaSugerida.findMany({ where: { lojaId, ...(id ? { id: { not: id } } : {}) }, select: { nome: true } }),
    ]);
    if (id && !(await db.categoriaSugerida.findFirst({ where: { id, lojaId }, select: { id: true } }))) throw new ErroDeRegra('Categoria não encontrada.');
    const r = validarCategoriaSugerida(f, produtos.map((p) => p.id), outras.map((o) => o.nome));
    if (!r.ok) throw new ErroDeRegra(r.erro);
    const dados = { nome: r.dado.nome, descricao: r.dado.descricao ?? null, produtoIds: r.dado.produtoIds };
    if (id) await db.categoriaSugerida.update({ where: { id }, data: dados });
    else await db.categoriaSugerida.create({ data: { lojaId, ...dados } });
    atualizarTelas();
  });
}

export async function excluirCategoriaSugeridaServidor(id: string): Promise<Resultado> {
  return comoAcao(async () => {
    const { lojaId } = await exigirLoja();
    const r = await db.categoriaSugerida.deleteMany({ where: { id, lojaId } });
    if (!r.count) throw new ErroDeRegra('Categoria não encontrada.');
    atualizarTelas();
  });
}

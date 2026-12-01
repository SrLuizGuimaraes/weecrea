'use server';
// Ações de vídeos no banco (M8): o creator envia e atualiza métricas; a loja aprova, reprova e monta coleções.
// Cada uma confere quem está logado e a quem o dado pertence.
import { revalidatePath } from 'next/cache';
import { statusDaCampanha } from '@/dominio/campanha';
import { validarEnvioVideo, validarLinkPublicacao } from '@/dominio/video';
import { comoAcao, ErroDeRegra, type Resultado } from '@/lib/acao';
import { exigirCreator, exigirLoja } from '@/lib/acesso';
import { mapCampanha } from '@/lib/dados-reais';
import { hojeSP } from '@/lib/datas';
import { db } from '@/lib/db';

const atualizarTelas = () => { revalidatePath('/loja/biblioteca'); revalidatePath('/creator/conteudos'); revalidatePath('/creator/campanhas'); revalidatePath('/loja/campanhas'); };

export interface EnvioDoCreator {
  campanhaId: string;
  arquivoUrl: string; miniaturaUrl?: string; tamanhoBytes?: number; duracaoSeg?: number;
}

/** O creator envia o arquivo de um vídeo (ainda não postado) de uma campanha em que está aceito e ativa. Entra em análise. */
export async function enviarVideoCreatorServidor(f: EnvioDoCreator): Promise<Resultado<{ id: string }>> {
  return comoAcao(async () => {
    const { creatorId } = await exigirCreator();
    const campanha = await db.campanha.findUnique({ where: { id: f.campanhaId } });
    if (!campanha) throw new ErroDeRegra('Campanha não encontrada.');
    const participacao = await db.participacao.findFirst({ where: { campanhaId: campanha.id, creatorId }, select: { status: true } });
    if (participacao?.status === 'convidado') throw new ErroDeRegra('Aceite o convite desta campanha (em Campanhas) antes de enviar vídeos.');
    if (participacao?.status !== 'aceito') throw new ErroDeRegra('Você não está nesta campanha.');
    const k = mapCampanha(campanha);
    if (statusDaCampanha(k, hojeSP()) !== 'ativa') throw new ErroDeRegra('Esta campanha não está ativa: só dá para enviar vídeos enquanto ela estiver valendo.');
    const r = validarEnvioVideo({ arquivoUrl: f.arquivoUrl, miniaturaUrl: f.miniaturaUrl });
    if (!r.ok) throw new ErroDeRegra(r.erro);
    const v = await db.video.create({
      data: {
        lojaId: campanha.lojaId, campanhaId: campanha.id, creatorId, origem: 'creator',
        arquivoUrl: r.dado.arquivoUrl, miniaturaUrl: r.dado.miniaturaUrl ?? null,
        duracaoSeg: f.duracaoSeg ?? null, tamanhoBytes: f.tamanhoBytes ?? null,
        tags: campanha.tags, status: 'em_analise', direito: k.entrega !== 'publicar' ? 'organico_e_anuncio' : 'organico',
      },
    });
    atualizarTelas();
    return { id: v.id };
  });
}

/** A loja guarda na biblioteca um vídeo que recebeu por fora. Já entra aprovado. */
export async function enviarVideoLojaServidor(f: { arquivoUrl: string; miniaturaUrl?: string; tamanhoBytes?: number; duracaoSeg?: number; campanhaId?: string }): Promise<Resultado<{ id: string }>> {
  return comoAcao(async () => {
    const { lojaId } = await exigirLoja();
    if (f.campanhaId && !(await db.campanha.findFirst({ where: { id: f.campanhaId, lojaId }, select: { id: true } }))) throw new ErroDeRegra('Campanha não encontrada.');
    const r = validarEnvioVideo({ arquivoUrl: f.arquivoUrl, miniaturaUrl: f.miniaturaUrl });
    if (!r.ok) throw new ErroDeRegra(r.erro);
    const v = await db.video.create({
      data: {
        lojaId, campanhaId: f.campanhaId || null, origem: 'upload_loja', arquivoUrl: r.dado.arquivoUrl, miniaturaUrl: r.dado.miniaturaUrl ?? null,
        duracaoSeg: f.duracaoSeg ?? null, tamanhoBytes: f.tamanhoBytes ?? null, status: 'aprovado', direito: 'organico',
      },
    });
    atualizarTelas();
    return { id: v.id };
  });
}

/** "Já postei": depois que a loja aprovou, o creator informa o link da publicação. A rede é descoberta pelo endereço. */
export async function informarPublicacaoServidor(videoId: string, link: string): Promise<Resultado> {
  return comoAcao(async () => {
    const { creatorId } = await exigirCreator();
    const v = await db.video.findFirst({ where: { id: videoId, creatorId }, select: { status: true } });
    if (!v) throw new ErroDeRegra('Vídeo não encontrado.');
    if (v.status !== 'aprovado') throw new ErroDeRegra('Só dá para informar o link depois que a loja aprovar o vídeo.');
    const r = validarLinkPublicacao(link);
    if (!r.ok) throw new ErroDeRegra(r.erro);
    await db.video.update({ where: { id: videoId }, data: { link: r.link, rede: r.rede, formato: r.rede === 'tiktok' ? 'tiktok' : undefined, publicadoEm: new Date() } });
    atualizarTelas();
  });
}

export async function atualizarMetricasServidor(videoId: string, m: { views?: number; curtidas?: number; comentarios?: number }): Promise<Resultado> {
  return comoAcao(async () => {
    const { creatorId } = await exigirCreator();
    const ok = (n?: number) => n === undefined || (Number.isInteger(n) && n >= 0);
    if (!ok(m.views) || !ok(m.curtidas) || !ok(m.comentarios)) throw new ErroDeRegra('Use números inteiros, de zero para cima.');
    const r = await db.video.updateMany({ where: { id: videoId, creatorId }, data: { views: m.views ?? null, curtidas: m.curtidas ?? null, comentarios: m.comentarios ?? null } });
    if (!r.count) throw new ErroDeRegra('Vídeo não encontrado.');
    atualizarTelas();
  });
}

export async function aprovarVideosServidor(ids: string[]): Promise<Resultado<{ n: number }>> {
  return comoAcao(async () => {
    const { lojaId } = await exigirLoja();
    const r = await db.video.updateMany({ where: { id: { in: ids }, lojaId, status: { not: 'aprovado' } }, data: { status: 'aprovado', motivoReprovacao: null } });
    atualizarTelas();
    return { n: r.count };
  });
}

export async function reprovarVideoServidor(id: string, motivo: string): Promise<Resultado> {
  return comoAcao(async () => {
    const { lojaId } = await exigirLoja();
    if (!motivo.trim()) throw new ErroDeRegra('O motivo da reprovação é obrigatório.');
    const r = await db.video.updateMany({ where: { id, lojaId }, data: { status: 'reprovado', motivoReprovacao: motivo.trim() } });
    if (!r.count) throw new ErroDeRegra('Vídeo não encontrado.');
    atualizarTelas();
  });
}

const videosDaLoja = async (lojaId: string, ids: string[]) => (await db.video.findMany({ where: { lojaId, id: { in: ids } }, select: { id: true } })).map((v) => v.id);

export async function criarColecaoServidor(nome: string, videoIds: string[] = []): Promise<Resultado<{ id: string }>> {
  return comoAcao(async () => {
    const { lojaId } = await exigirLoja();
    if (!nome.trim()) throw new ErroDeRegra('Dê um nome para a coleção.');
    const c = await db.colecao.create({ data: { lojaId, nome: nome.trim(), videoIds: await videosDaLoja(lojaId, videoIds) } });
    atualizarTelas();
    return { id: c.id };
  });
}

export async function adicionarNaColecaoServidor(colecaoId: string, videoIds: string[]): Promise<Resultado<{ n: number }>> {
  return comoAcao(async () => {
    const { lojaId } = await exigirLoja();
    const c = await db.colecao.findFirst({ where: { id: colecaoId, lojaId } });
    if (!c) throw new ErroDeRegra('Coleção não encontrada.');
    const novos = (await videosDaLoja(lojaId, videoIds)).filter((id) => !c.videoIds.includes(id));
    if (novos.length) await db.colecao.update({ where: { id: c.id }, data: { videoIds: [...c.videoIds, ...novos] } });
    atualizarTelas();
    return { n: novos.length };
  });
}

export async function removerDaColecaoServidor(colecaoId: string, videoId: string): Promise<Resultado> {
  return comoAcao(async () => {
    const { lojaId } = await exigirLoja();
    const c = await db.colecao.findFirst({ where: { id: colecaoId, lojaId } });
    if (!c) throw new ErroDeRegra('Coleção não encontrada.');
    await db.colecao.update({ where: { id: c.id }, data: { videoIds: c.videoIds.filter((id) => id !== videoId) } });
    atualizarTelas();
  });
}

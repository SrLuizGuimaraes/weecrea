// Regras do envio de vídeo pelo creator (M8). Funções puras.
export type Entrega = 'publicar' | 'entregar_arquivo' | 'publicar_e_entregar';
export interface EntradaVideo { entrega: Entrega; link?: string; arquivoUrl?: string; miniaturaUrl?: string }
export type ResultadoVideo = { ok: true; dado: { link?: string; arquivoUrl?: string; miniaturaUrl?: string } } | { ok: false; erro: string };

const LINK_REDE = /^https?:\/\/([a-z0-9-]+\.)*(instagram\.com|tiktok\.com)\//i;
/** Só aceitamos arquivos que estão no nosso armazenamento (Vercel Blob), nunca uma URL qualquer. */
const URL_BLOB = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i;

export function validarEnvioVideo(f: EntradaVideo): ResultadoVideo {
  const link = f.link?.trim() || undefined;
  const arquivoUrl = f.arquivoUrl?.trim() || undefined;
  const miniaturaUrl = f.miniaturaUrl?.trim() || undefined;
  const pedeLink = f.entrega !== 'entregar_arquivo';
  const pedeArquivo = f.entrega !== 'publicar';
  if (pedeLink && !link) return { ok: false, erro: 'Esta campanha pede o link da publicação.' };
  if (pedeArquivo && !arquivoUrl) return { ok: false, erro: 'Esta campanha pede o arquivo do vídeo.' };
  if (link && !LINK_REDE.test(link)) return { ok: false, erro: 'O link precisa ser do Instagram ou do TikTok.' };
  if (arquivoUrl && !URL_BLOB.test(arquivoUrl)) return { ok: false, erro: 'Arquivo inválido. Envie o vídeo de novo.' };
  if (miniaturaUrl && !URL_BLOB.test(miniaturaUrl)) return { ok: false, erro: 'Miniatura inválida. Envie o vídeo de novo.' };
  return { ok: true, dado: { ...(link ? { link } : {}), ...(arquivoUrl ? { arquivoUrl } : {}), ...(miniaturaUrl ? { miniaturaUrl } : {}) } };
}

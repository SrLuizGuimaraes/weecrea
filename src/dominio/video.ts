// Regras do envio de vídeo pelo creator (M8). Funções puras.
// O creator envia o ARQUIVO para a loja aprovar antes de postar: não pede link nem rede social.
export interface EntradaVideo { arquivoUrl?: string; miniaturaUrl?: string; link?: string }
export type ResultadoVideo = { ok: true; dado: { arquivoUrl: string; miniaturaUrl?: string; link?: string } } | { ok: false; erro: string };

const LINK_REDE = /^https?:\/\/([a-z0-9-]+\.)*(instagram\.com|tiktok\.com)\//i;
const LINK_INSTAGRAM = /^https?:\/\/([a-z0-9-]+\.)*instagram\.com\//i;
/** Só aceitamos arquivos que estão no nosso armazenamento (Vercel Blob), nunca uma URL qualquer. */
const URL_BLOB = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i;

export function validarEnvioVideo(f: EntradaVideo): ResultadoVideo {
  const arquivoUrl = f.arquivoUrl?.trim() || undefined;
  const miniaturaUrl = f.miniaturaUrl?.trim() || undefined;
  const link = f.link?.trim() || undefined;
  if (!arquivoUrl) return { ok: false, erro: 'Envie o arquivo do vídeo.' };
  if (!URL_BLOB.test(arquivoUrl)) return { ok: false, erro: 'Arquivo inválido. Envie o vídeo de novo.' };
  if (miniaturaUrl && !URL_BLOB.test(miniaturaUrl)) return { ok: false, erro: 'Miniatura inválida. Envie o vídeo de novo.' };
  // O link da publicação é opcional (para quando o creator já tiver postado).
  if (link && !LINK_REDE.test(link)) return { ok: false, erro: 'O link precisa ser do Instagram ou do TikTok.' };
  return { ok: true, dado: { arquivoUrl, ...(miniaturaUrl ? { miniaturaUrl } : {}), ...(link ? { link } : {}) } };
}

export type RedeDoLink = 'instagram' | 'tiktok';

/** Rede social a que o link pertence (pelo endereço), ou undefined se não for Instagram nem TikTok. */
export function redeDoLink(link: string): RedeDoLink | undefined {
  const l = link.trim();
  if (!LINK_REDE.test(l)) return undefined;
  return l.toLowerCase().includes('instagram.com/') && LINK_INSTAGRAM.test(l) ? 'instagram' : 'tiktok';
}

/** "Já postei": confere o link da publicação e descobre a rede sozinho. */
export function validarLinkPublicacao(link: string): { ok: true; link: string; rede: RedeDoLink } | { ok: false; erro: string } {
  const l = link.trim();
  if (!l) return { ok: false, erro: 'Cole o link da publicação.' };
  const rede = redeDoLink(l);
  if (!rede) return { ok: false, erro: 'O link precisa ser do Instagram ou do TikTok (começar com https://).' };
  return { ok: true, link: l, rede };
}

import { describe, expect, it } from 'vitest';
import { validarEnvioVideo } from './video';

const blob = 'https://abc123.public.blob.vercel-storage.com/videos/x-AbC.mp4';

describe('envio de vídeo pelo creator', () => {
  it('só precisa do arquivo: não pede link nem rede social', () => {
    expect(validarEnvioVideo({ arquivoUrl: blob })).toEqual({ ok: true, dado: { arquivoUrl: blob } });
  });
  it('sem arquivo não envia', () => {
    expect(validarEnvioVideo({})).toMatchObject({ ok: false, erro: 'Envie o arquivo do vídeo.' });
    expect(validarEnvioVideo({ link: 'https://instagram.com/reel/a/' })).toMatchObject({ ok: false });
  });
  it('só aceita arquivo e miniatura do nosso armazenamento', () => {
    expect(validarEnvioVideo({ arquivoUrl: 'https://site-qualquer.com/v.mp4' })).toMatchObject({ ok: false });
    expect(validarEnvioVideo({ arquivoUrl: blob, miniaturaUrl: 'http://x.com/a.jpg' })).toMatchObject({ ok: false });
    expect(validarEnvioVideo({ arquivoUrl: blob, miniaturaUrl: 'https://abc123.public.blob.vercel-storage.com/miniaturas/m.jpg' })).toMatchObject({ ok: true });
  });
  it('o link da publicação é opcional, mas se vier tem de ser do Instagram ou do TikTok', () => {
    expect(validarEnvioVideo({ arquivoUrl: blob, link: ' https://www.instagram.com/reel/abc/ ' })).toMatchObject({ ok: true, dado: { link: 'https://www.instagram.com/reel/abc/' } });
    expect(validarEnvioVideo({ arquivoUrl: blob, link: 'https://vm.tiktok.com/xyz/' })).toMatchObject({ ok: true });
    expect(validarEnvioVideo({ arquivoUrl: blob, link: 'https://youtube.com/watch?v=1' })).toMatchObject({ ok: false });
  });
});

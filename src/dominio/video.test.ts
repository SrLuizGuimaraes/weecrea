import { describe, expect, it } from 'vitest';
import { validarEnvioVideo } from './video';

const blob = 'https://abc123.public.blob.vercel-storage.com/videos/x-AbC.mp4';

describe('envio de vídeo pelo creator', () => {
  it('publicar: pede só o link, do Instagram ou do TikTok', () => {
    expect(validarEnvioVideo({ entrega: 'publicar', link: 'https://www.instagram.com/reel/abc/' })).toMatchObject({ ok: true });
    expect(validarEnvioVideo({ entrega: 'publicar', link: 'https://vm.tiktok.com/xyz/' })).toMatchObject({ ok: true });
    expect(validarEnvioVideo({ entrega: 'publicar', link: 'https://youtube.com/watch?v=1' })).toMatchObject({ ok: false });
    expect(validarEnvioVideo({ entrega: 'publicar' })).toMatchObject({ ok: false, erro: 'Esta campanha pede o link da publicação.' });
  });
  it('entregar arquivo: pede só o arquivo', () => {
    expect(validarEnvioVideo({ entrega: 'entregar_arquivo', arquivoUrl: blob })).toMatchObject({ ok: true });
    expect(validarEnvioVideo({ entrega: 'entregar_arquivo', link: 'https://instagram.com/reel/a/' })).toMatchObject({ ok: false, erro: 'Esta campanha pede o arquivo do vídeo.' });
  });
  it('publicar e entregar: pede os dois', () => {
    expect(validarEnvioVideo({ entrega: 'publicar_e_entregar', link: 'https://instagram.com/reel/a/', arquivoUrl: blob })).toMatchObject({ ok: true });
    expect(validarEnvioVideo({ entrega: 'publicar_e_entregar', link: 'https://instagram.com/reel/a/' })).toMatchObject({ ok: false });
  });
  it('só aceita arquivo e miniatura do nosso armazenamento', () => {
    expect(validarEnvioVideo({ entrega: 'entregar_arquivo', arquivoUrl: 'https://site-qualquer.com/v.mp4' })).toMatchObject({ ok: false });
    expect(validarEnvioVideo({ entrega: 'entregar_arquivo', arquivoUrl: blob, miniaturaUrl: 'http://x.com/a.jpg' })).toMatchObject({ ok: false });
  });
  it('limpa espaços', () => {
    expect(validarEnvioVideo({ entrega: 'publicar', link: '  https://tiktok.com/@a/video/1  ' })).toEqual({ ok: true, dado: { link: 'https://tiktok.com/@a/video/1' } });
  });
});

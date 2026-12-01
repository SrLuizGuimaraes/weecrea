// Copia os manuais e a apresentação (docs/manual) para public/manual, que a Vercel serve em /manual/...
// O vídeo narrado (44 MB) fica numa release do GitHub e é baixado aqui, para não pesar o repositório.
// Se algo falhar, só avisa: o sistema continua sendo publicado.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';

const origem = 'docs/manual', destino = 'public/manual';
const VIDEO = process.env.VIDEO_URL || 'https://github.com/SrLuizGuimaraes/weecrea/releases/download/video-v1/WEECREA-apresentacao.mp4';
// Não leva a pasta de gravação do vídeo (docs/manual/video) nem os códigos-fonte (.mjs).
const barra = String.fromCharCode(92);
const filtro = (s) => {
  const p = s.split(barra).join('/');
  if (p === 'docs/manual/video' || p.startsWith('docs/manual/video/')) return false;
  return !p.endsWith('.mjs');
};
try {
  rmSync(destino, { recursive: true, force: true });
  mkdirSync(destino, { recursive: true });
  cpSync(origem, destino, { recursive: true, filter: filtro });
  console.log('[manuais] copiados para', destino);
  try {
    const r = await fetch(VIDEO);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    mkdirSync(`${destino}/video`, { recursive: true });
    writeFileSync(`${destino}/video/WEECREA-apresentacao.mp4`, Buffer.from(await r.arrayBuffer()));
    console.log('[manuais] vídeo baixado');
  } catch (e) { console.warn('[manuais] sem vídeo desta vez:', e.message); }
} catch (e) { console.warn('[manuais] não foi possível publicar os manuais:', e.message); }

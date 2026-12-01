// Junta a narração (audio/*.wav nos instantes de eventos.json) ao vídeo mudo -> saida/WEECREA-apresentacao.mp4
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const aqui = dirname(fileURLToPath(import.meta.url));
const ev = JSON.parse(readFileSync(join(aqui, 'saida', 'eventos.json'), 'utf8'));
const SR = 24000, ATRASO = 0.12; // a captura chega ~0,1 s depois do que a página fez
const pcm = (arq) => { const b = readFileSync(arq); let p = 12; while (p < b.length) { const id = b.toString('ascii', p, p + 4), n = b.readUInt32LE(p + 4); if (id === 'fmt ') { if (b.readUInt32LE(p + 12) !== SR || b.readUInt16LE(p + 22) !== 16) throw new Error('formato inesperado ' + arq); } if (id === 'data') return new Int16Array(b.buffer.slice(b.byteOffset + p + 8, b.byteOffset + p + 8 + n)); p += 8 + n + (n % 2); } throw new Error('sem data'); };
const dur = Math.ceil(Math.max(...ev.eventos.map((e) => e.s)) + 15) * SR;
const mix = new Int32Array(dur);
for (const e of ev.eventos) { const a = pcm(join(aqui, 'audio', `${e.k}.wav`)); const ini = Math.round((e.s + ATRASO) * SR); for (let i = 0; i < a.length; i++) mix[ini + i] += a[i]; }
const out = new Int16Array(dur); for (let i = 0; i < dur; i++) out[i] = Math.max(-32768, Math.min(32767, mix[i]));
const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + out.length * 2, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(out.length * 2, 40);
writeFileSync(join(aqui, 'saida', 'narracao.wav'), Buffer.concat([h, Buffer.from(out.buffer)]));
const r = spawnSync('ffmpeg', ['-y', '-i', join(aqui, 'saida', 'video-mudo.mp4'), '-i', join(aqui, 'saida', 'narracao.wav'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-shortest', '-movflags', '+faststart', join(aqui, 'saida', 'WEECREA-apresentacao.mp4')], { stdio: 'inherit' });
process.exit(r.status);

// Grava index.html em 1920x1080 a 30 qps (Chrome sem janela) -> saida/video-mudo.mp4 e saida/eventos.json.
// Precisa do pacote puppeteer-core: instale numa pasta qualquer (npm i puppeteer-core) e passe PUPPETEER_DIR=essa pasta.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname } from 'node:path';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, '..');
const puppeteer = createRequire(join(process.env.PUPPETEER_DIR, 'x.js'))('puppeteer-core');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FPS = 30;
const tipos = { '.html': 'text/html;charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = createServer(async (q, s) => {
  try { const u = decodeURIComponent(q.url.split('?')[0]); const d = await readFile(join(raiz, u)); s.writeHead(200, { 'content-type': tipos[extname(u)] || 'application/octet-stream' }); s.end(d); } catch { s.writeHead(404); s.end('x'); }
}).listen(4174);

await mkdir(join(aqui, 'saida'), { recursive: true });
const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), join(aqui, 'saida', 'video-mudo.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });

const nav = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 0, defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 }, args: ['--hide-scrollbars', '--force-color-profile=srgb', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
const page = await nav.newPage();
await page.goto('http://localhost:4174/video/index.html', { waitUntil: 'networkidle0' });
await page.waitForFunction('window.__pronto === true');
await page.evaluateHandle('document.fonts.ready');

let ultimo = null, recebidos = 0;
const cdp = await page.createCDPSession();
cdp.on('Page.screencastFrame', async (f) => { ultimo = Buffer.from(f.data, 'base64'); recebidos++; cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
while (!ultimo) await new Promise((r) => setTimeout(r, 20));

const t0 = Date.now();
let escritos = 0, ocupado = false;
const tick = setInterval(async () => {
  if (ocupado) return; ocupado = true;
  const devidos = Math.floor((Date.now() - t0) / (1000 / FPS));
  while (escritos < devidos) { if (!ff.stdin.write(ultimo)) await new Promise((r) => ff.stdin.once('drain', r)); escritos++; }
  ocupado = false;
}, 1000 / 60);

page.evaluate('window.__rodar()').catch((e) => console.error('erro na página', e));
let ult = 0;
while (!(await page.evaluate('window.__fim === true'))) {
  await new Promise((r) => setTimeout(r, 1000));
  const s = Math.round((Date.now() - t0) / 1000);
  if (s - ult >= 30) { ult = s; console.log(`${s}s gravados, ${(recebidos / s).toFixed(1)} quadros novos/s`); }
}
await new Promise((r) => setTimeout(r, 1500));
clearInterval(tick);
const eventos = await page.evaluate('window.__eventos');
await writeFile(join(aqui, 'saida', 'eventos.json'), JSON.stringify({ t0, eventos: eventos.map((e) => ({ k: e.k, s: (e.t - t0) / 1000 })) }, null, 1));
await cdp.send('Page.stopScreencast');
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
await nav.close(); srv.close();
console.log('ok', Math.round((Date.now() - t0) / 1000), 's,', escritos, 'quadros');

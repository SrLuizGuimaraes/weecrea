// Gera manual-usuario.html, manual-administrador.html e apresentacao.html. Rode: node docs/manual/gerar.mjs
import { writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pagina } from './lib.mjs';
import * as usuario from './usuario.mjs';

const pasta = dirname(fileURLToPath(import.meta.url));
const grava = (nome, html) => { writeFileSync(join(pasta, nome), html); console.log('ok', nome, Math.round(html.length / 1024) + ' KB'); };

grava('manual-usuario.html', pagina({
  titulo: 'Manual do usuário', selo: 'Manual do usuário',
  h1: 'Tudo que você faz na <em>WEECREA</em>, passo a passo',
  texto: 'Para lojas e creators. Cada função tem uma tela animada mostrando exatamente onde clicar.',
  chips: ['Manual do usuário', 'Loja', 'Creator', 'Telas animadas'],
  sumario: usuario.sumario, corpo: usuario.corpo, outro: 'Manual do usuário',
}));

if (existsSync(join(pasta, 'admin.mjs'))) {
  const admin = await import('./admin.mjs');
  grava('manual-administrador.html', pagina({
    titulo: 'Manual do administrador', selo: 'Manual do administrador',
    h1: 'Administrando a <em>plataforma</em> WEECREA',
    texto: 'Para a equipe Weethub e quem coloca o sistema no ar: empresas, creators, receita, conexão com a Nuvemshop, publicação e solução de problemas.',
    chips: ['Manual do administrador', 'Weethub', 'Implantação', 'Telas animadas'],
    sumario: admin.sumario, corpo: admin.corpo, outro: 'Manual do administrador',
  }));
}
if (existsSync(join(pasta, 'apresentacao.mjs'))) {
  const ap = await import('./apresentacao.mjs');
  grava('apresentacao.html', ap.html);
}

grava('index.html', pagina({
  titulo: 'Manuais e apresentação', selo: 'Central de ajuda',
  h1: 'Manuais, apresentação e <em>vídeo</em> da WEECREA',
  texto: 'Tudo para aprender a usar a plataforma: guias passo a passo com telas animadas, a apresentação e um vídeo narrado de 14 minutos.',
  chips: ['Central de ajuda', 'Loja', 'Creator', 'Weethub'], sumario: [], outro: 'Central de ajuda',
  corpo: `<div class="hub"><a href="manual-usuario.html"><i>📘</i><b>Manual do usuário</b><span>Loja e creator: cada função com uma tela animada, regras, estados e dúvidas.</span></a><a href="manual-administrador.html"><i>🛠️</i><b>Manual do administrador</b><span>Área Weethub, implantação, Nuvemshop, banco, rotinas e solução de problemas.</span></a><a href="apresentacao.html"><i>🖥️</i><b>Apresentação</b><span>17 slides animados. Setas para navegar e F para tela cheia.</span></a><a href="video-apresentacao.html"><i>🎬</i><b>Vídeo narrado</b><span>O sistema inteiro em 1920x1080, com narração, em cerca de 14 minutos.</span></a></div>`,
}));
grava('video-apresentacao.html', pagina({
  titulo: 'Vídeo da apresentação', selo: 'Vídeo',
  h1: 'O sistema inteiro, <em>narrado</em>',
  texto: 'Loja, creator e administração Weethub em cerca de 14 minutos, em 1920x1080.',
  chips: ['Vídeo', '1920x1080', 'Narrado em português'], sumario: [], outro: 'Vídeo da apresentação',
  corpo: `<div class="video-wrap"><video controls preload="metadata" src="video/WEECREA-apresentacao.mp4"></video></div><p>O vídeo não carregou? <a href="video/WEECREA-apresentacao.mp4" download>Baixe o arquivo (MP4, 44 MB)</a>.</p>`,
}));

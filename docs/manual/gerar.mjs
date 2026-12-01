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

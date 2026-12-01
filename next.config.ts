import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Os vídeos vão direto do navegador para o Vercel Blob; o servidor só autoriza.
  serverExternalPackages: ['@electric-sql/pglite'],
  // Central de ajuda (manuais, apresentação e vídeo): arquivos estáticos copiados para public/manual no build.
  async rewrites() {
    return [{ source: '/manual', destination: '/manual/index.html' }];
  },
};

export default nextConfig;

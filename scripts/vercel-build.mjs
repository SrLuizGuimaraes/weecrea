// Build na Vercel. Dono: M1.
// Em produção, aplica as migrações do Prisma antes do build (prisma migrate deploy só aplica as que faltam).
// Nos previews (PRs), não mexe no banco: só faz o build.
import { execSync } from 'node:child_process';

const rodar = (comando) => execSync(comando, { stdio: 'inherit' });

if (process.env.VERCEL_ENV === 'production' && process.env.DATABASE_URL) {
  try {
    rodar('npx prisma migrate deploy');
  } catch (erro) {
    // Já aconteceu de o banco não entregar a trava das migrações (P1002) porque outra migração estava rodando.
    // Se não falta nenhuma migração, o deploy pode seguir; se falta, o build precisa falhar.
    console.warn('[build] migrate deploy falhou; conferindo se o banco já está em dia...');
    try {
      rodar('npx prisma migrate status');
      console.warn('[build] banco em dia: seguindo sem migrar.');
    } catch {
      throw erro;
    }
  }
} else {
  console.log('[build] sem migração (não é produção ou sem DATABASE_URL)');
}
rodar('node scripts/publicar-manuais.mjs');
rodar('npx next build');

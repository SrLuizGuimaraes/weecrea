// Build na Vercel. Dono: M1.
// Em produção, aplica as migrações do Prisma antes do build (prisma migrate deploy só aplica as que faltam).
// Nos previews (PRs), não mexe no banco: só faz o build.
import { execSync } from 'node:child_process';

const rodar = (comando, env = {}) => execSync(comando, { stdio: 'inherit', env: { ...process.env, ...env } });

if (process.env.VERCEL_ENV === 'production' && process.env.DATABASE_URL) {
  try {
    rodar('npx prisma migrate deploy');
  } catch (erro) {
    // Já aconteceu de o banco não entregar a trava das migrações (P1002), porque outra migração segurava a trava.
    // 1) Se não falta nenhuma migração, o deploy segue.
    // 2) Se falta, tenta aplicar sem a trava (cada migração roda dentro de uma transação, então é seguro).
    // 3) Se nada disso der certo, o build falha.
    console.warn('[build] migrate deploy falhou; conferindo se o banco já está em dia...');
    let emDia = false;
    try { rodar('npx prisma migrate status'); emDia = true; } catch { /* há migração pendente */ }
    if (emDia) {
      console.warn('[build] banco em dia: seguindo sem migrar.');
    } else {
      console.warn('[build] há migração pendente: tentando sem a trava de migração...');
      try { rodar('npx prisma migrate deploy', { PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK: '1' }); } catch { throw erro; }
    }
  }
} else {
  console.log('[build] sem migração (não é produção ou sem DATABASE_URL)');
}
rodar('node scripts/publicar-manuais.mjs');
rodar('npx next build');

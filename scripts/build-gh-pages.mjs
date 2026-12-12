import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const apiRoutes = [
  path.join(root, 'src', 'app', 'api', 'chat', 'route.ts'),
  path.join(root, 'src', 'app', 'api', 'resume', '[role]', 'route.ts'),
];

function main() {
  const backups = [];
  try {
    execSync('node scripts/build-rag-index.mjs', { stdio: 'inherit' });
    for (const routeFile of apiRoutes) {
      if (fs.existsSync(routeFile)) {
        const backupFile = `${routeFile}.bak`;
        fs.copyFileSync(routeFile, backupFile);
        fs.unlinkSync(routeFile);
        backups.push({ routeFile, backupFile });
      }
    }
    execSync('npx next build', {
      stdio: 'inherit',
      env: { ...process.env, STATIC_EXPORT: 'true', NEXT_PUBLIC_STATIC_EXPORT: 'true' },
    });
  } finally {
    for (const { routeFile, backupFile } of backups) {
      if (fs.existsSync(backupFile)) {
        fs.mkdirSync(path.dirname(routeFile), { recursive: true });
        fs.copyFileSync(backupFile, routeFile);
        fs.unlinkSync(backupFile);
      }
    }
  }
}

main();

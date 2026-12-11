import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const routeFile = path.join(root, 'src', 'app', 'api', 'chat', 'route.ts');
const backupFile = path.join(root, '.api-chat-route.ts.bak');

function main() {
  let backedUp = false;
  try {
    execSync('node scripts/build-rag-index.mjs', { stdio: 'inherit' });
    if (fs.existsSync(routeFile)) {
      fs.copyFileSync(routeFile, backupFile);
      fs.unlinkSync(routeFile);
      backedUp = true;
    }
    execSync('npx next build', {
      stdio: 'inherit',
      env: { ...process.env, STATIC_EXPORT: 'true' },
    });
  } finally {
    if (backedUp && fs.existsSync(backupFile)) {
      fs.mkdirSync(path.dirname(routeFile), { recursive: true });
      fs.copyFileSync(backupFile, routeFile);
      fs.unlinkSync(backupFile);
    }
  }
}

main();

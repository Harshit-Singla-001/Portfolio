import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ROLES_PATH = path.join(ROOT, 'content', 'roles.json');
const OUT_DIR = path.join(ROOT, 'public', 'resumes');

async function main() {
  let chromium;
  try {
    ({ chromium } = await import('playwright'));
  } catch {
    console.error(
      '[build:pdfs] Playwright is not installed. Run `npm i -D playwright && npx playwright install chromium` to generate PDFs.'
    );
    process.exit(1);
  }

  const roles = JSON.parse(fs.readFileSync(ROLES_PATH, 'utf-8'));
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const port = 3456;
  const server = spawn('npx', ['next', 'start', '-p', String(port)], {
    stdio: 'ignore',
    shell: true,
  });

  await new Promise((r) => setTimeout(r, 2500));

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    for (const role of roles) {
      const url = `http://localhost:${port}/resume/${role.id}`;
      await page.goto(url, { waitUntil: 'networkidle' });
      const outPath = path.join(OUT_DIR, role.pdfFilename);
      await page.pdf({
        path: outPath,
        format: 'A4',
        printBackground: true,
        margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' },
      });
      console.log(`[build:pdfs] Generated ${role.pdfFilename}`);
    }
  } finally {
    await browser.close();
    server.kill();
  }
}

main();

// Build separate per CrazyGames e Poki, in dist-crazygames/ e dist-poki/, più uno zip pronto da caricare.
// Il sito normale (dist/, GitHub Pages e itch.io) non cambia.
// Uso: npm run build:portals            (tutti e due)
//      npm run build:portals -- poki    (uno solo)
import { execSync } from 'node:child_process';
import { rmSync, statSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const all = ['crazygames', 'poki'];
const wanted = process.argv.slice(2).filter((a) => all.includes(a));
const run = (cmd) => execSync(cmd, { stdio: 'inherit' });

const size = (dir) =>
  readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(join(dir, e.name)) : statSync(join(dir, e.name)).size), 0);

run('npx tsc --noEmit');
for (const mode of wanted.length ? wanted : all) {
  const out = `dist-${mode}`;
  rmSync(out, { recursive: true, force: true });
  rmSync(`trainland-${mode}.zip`, { force: true });
  run(`npx vite build --mode ${mode}`);
  run(`npx vite-node scripts/portal-models.ts -- ${out}`);
  // index.html nella radice dello zip, come vogliono i due portali.
  run(`cd ${out} && zip -qr ../trainland-${mode}.zip .`);
  console.log(`\n${mode}: ${out}/ ${(size(out) / 1e6).toFixed(1)} MB, zip trainland-${mode}.zip ${(statSync(`trainland-${mode}.zip`).size / 1e6).toFixed(1)} MB\n`);
}

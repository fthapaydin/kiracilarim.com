// Builds the web panel into ./htdocs for Apache / cPanel shared hosting.
// Upload the *contents* of htdocs/ to the site's document root (public_html or htdocs).
// Build-time settings come from .env / .env.production(.local) or the shell:
//   VITE_API_BASE_URL, VITE_GOOGLE_CLIENT_ID, VITE_APP_ENCRYPTION_KEY
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'htdocs';
// One fixed command string (no user input), run through the shell so npm
// resolves on Windows too.
const build = spawnSync(`npm run build -- --outDir ${OUT} --emptyOutDir && node scripts/prerender.mjs --outDir ${OUT}`, {
  stdio: 'inherit',
  shell: true,
});
if (build.status !== 0) {
  console.error('\nBuild failed.');
  process.exit(build.status ?? 1);
}

const required = ['index.html', 'app.html', 'sitemap.xml', '.htaccess', 'assets'];
const missing = required.filter((f) => !existsSync(join(OUT, f)));
if (missing.length) {
  console.error(`\nhtdocs is incomplete, missing: ${missing.join(', ')}`);
  process.exit(1);
}

const maps = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.map')) maps.push(p);
  }
};
walk(OUT);
if (maps.length) {
  console.error(`\nSource maps must not be published: ${maps.join(', ')}`);
  process.exit(1);
}

if (!process.env.VITE_GOOGLE_CLIENT_ID && !existsSync('.env.production.local')) {
  console.warn('\nNote: VITE_GOOGLE_CLIENT_ID may be unset; the Google button is hidden when it is empty.');
}
console.log(`\nReady: upload the contents of ./${OUT}/ (including the hidden .htaccess) to the document root.`);

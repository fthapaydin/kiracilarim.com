// Runs after the two Vite builds: turns the public pages into static HTML files.
//   index.html, kira-artisi-hesaplama/, kira-makbuzu/  → full text, title, description
//   app.html                                           → empty shell for the panel (noindex)
//   sitemap.xml, robots.txt
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const flag = process.argv.indexOf('--outDir');
const out = flag > 0 ? process.argv[flag + 1] : 'dist';

// The app code reads browser storage while it loads; give it an empty one.
const storage = { getItem: () => null, setItem() {}, removeItem() {} };
for (const name of ['localStorage', 'sessionStorage']) {
  Object.defineProperty(globalThis, name, { value: storage, configurable: true });
}

const { render, seoPages, SITE_URL } = await import(pathToFileURL(resolve('node_modules/.prerender/prerender.js')).href);

const template = readFileSync(join(out, 'index.html'), 'utf8');
const ROOT = '<div id="root"></div>';
const HEAD = '<!--seo-->';
for (const mark of [ROOT, HEAD]) {
  if (template.split(mark).length !== 2) throw new Error(`index.html must contain ${mark} exactly once`);
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const fill = (mark, text) => (html) => html.replace(mark, () => text);

writeFileSync(join(out, 'app.html'), fill(HEAD, '<title>Kiranet</title>\n  <meta name="robots" content="noindex">')(template));

for (const page of seoPages) {
  const url = SITE_URL + page.path;
  const head = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}">`,
    `<link rel="canonical" href="${url}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Kiranet">',
    '<meta property="og:locale" content="tr_TR">',
    `<meta property="og:title" content="${esc(page.title)}">`,
    `<meta property="og:description" content="${esc(page.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${SITE_URL}/og-image.png">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    ...page.jsonLd.map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`),
  ].join('\n  ');
  const body = render(page.path);
  if (!body.includes('<h1')) throw new Error(`${page.path}: no heading was rendered`);
  const dir = join(out, page.path);
  mkdirSync(dir, { recursive: true });
  const html = fill(ROOT, `<div id="static-page">${body}</div>\n  ${ROOT}`)(fill(HEAD, head)(template));
  writeFileSync(join(dir, 'index.html'), html);
}

const urls = [...seoPages.map((p) => p.path), '/gizlilik-politikasi/'];
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`Prerendered ${seoPages.length} pages into ${out}/`);

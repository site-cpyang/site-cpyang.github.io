/* Builds the site from content.js: every page as plain HTML at the repo root, small redirect pages for
   addresses of the old Hugo site, 404.html, sitemap.xml and robots.txt.
   Usage: npm run build   (or: node src/build.js) */
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import S from './content.js';
import { render, PAGES, fmt } from './render.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const MANIFEST = join(ROOT, 'src', 'generated.json');      // what the last build wrote, so stale files can go
const now = new Date();
const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

// A fingerprint of the stylesheet and scripts (cat.js takes the same one, from site.js), added as ?v= so browsers fetch them again when they change
const hash = createHash('sha1');
for (const f of ['assets/style.css', 'assets/site.js', 'assets/cat.js']) hash.update(await readFile(join(ROOT, f)));
const v = hash.digest('hex').slice(0, 8);

const { pages, notFound } = render(S, { updated: fmt(month), year: now.getFullYear(), v });

// Links are written from the site root: make them relative to each page (or absolute, for 404.html, which
// GitHub Pages serves at any missing address), and open other sites in a new tab.
const finalize = (html, prefix) => html
  .replace(/\s(href|src)="([^"]*)"/g, (m, attr, url) =>
    /^([a-z][a-z0-9+.-]*:|#|\/|\.\.?\/)/i.test(url) ? m : ` ${attr}="${url === '' ? prefix || './' : prefix + url}"`)
  .replace(/<a\b[^>]*>/g, tag => /\shref="https?:/.test(tag) && !/\starget=/.test(tag) ? tag.replace(/>$/, ' target="_blank" rel="noopener">') : tag);
const up = path => '../'.repeat(path.split('/').filter(Boolean).length);

const files = {};
for (const p of pages) files[p.path + 'index.html'] = finalize(p.html, up(p.path));
files['404.html'] = finalize(notFound, '/');

for (const [from, to] of Object.entries(S.redirects)) {
  const rel = up(from) + to;
  files[from + 'index.html'] = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved · ${S.name}</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${S.url}${to}">
<meta http-equiv="refresh" content="0; url=${rel}">
</head>
<body>
<p>This page has moved to <a href="${rel}">${S.url}${to}</a>.</p>
</body>
</html>
`;
}

files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(p => `  <url><loc>${S.url}${p.path}</loc><lastmod>${now.toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}
</urlset>
`;
files['robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${S.url}sitemap.xml\n`;

let previous = [];
try { previous = JSON.parse(await readFile(MANIFEST, 'utf8')); } catch { /* first build */ }
for (const f of previous) if (!(f in files)) await rm(join(ROOT, f), { force: true });

for (const [f, text] of Object.entries(files)) {
  await mkdir(dirname(join(ROOT, f)), { recursive: true });
  await writeFile(join(ROOT, f), text);
}
await writeFile(MANIFEST, JSON.stringify(Object.keys(files).sort(), null, 1) + '\n');
console.log(`Built ${Object.keys(files).length} files: ${pages.length} pages, 404.html, ${Object.keys(S.redirects).length} redirects, sitemap.xml, robots.txt (assets v=${v}, updated ${fmt(month)}).`);

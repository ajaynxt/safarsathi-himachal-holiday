// Writes every page as complete static HTML, so content and links work without JavaScript.
import fs from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { llms, render, ROUTES } from '../.ssr/server.js';
import { changedOn, LEDGER, readPages, sitemap } from './sitemap.mjs';
const dates = JSON.parse(await fs.readFile(LEDGER, 'utf8').catch(() => '{}'));
const manifest = JSON.parse(await fs.readFile('dist/.vite/manifest.json', 'utf8'));
const entry = manifest['src/client.tsx'];
const photos = 'dist/images/optimized/manifest.json';
const images = existsSync(photos) ? JSON.parse(await fs.readFile(photos, 'utf8')) : {};
const fonts = readdirSync('dist/assets').filter(f => /^(manrope-latin-wght|cormorant-garamond-latin-600)-normal.*\.woff2$/.test(f));
const head = [...fonts.map(f => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin>`), ...entry.css.map(c => `<link rel="stylesheet" href="/${c}">`), `<script type="module" src="/${entry.file}"></script>`].join('');
for (const route of ROUTES) {
  const file = path.join('dist', route.endsWith('.html') ? route : path.join(route, 'index.html'));
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, render(route, { head, images, date: changedOn(route, render(route, { head, images }), dates) }));
}
const pages = readPages(); await fs.writeFile('dist/sitemap.xml', sitemap(pages)); await fs.writeFile('dist/llms.txt', llms());
await fs.rm('dist/.vite', { recursive: true, force: true });
console.log(`Rendered ${ROUTES.length} pages, ${pages.filter(p => !p.out).length} in the sitemap`);

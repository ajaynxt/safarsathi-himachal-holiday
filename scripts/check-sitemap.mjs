// Stops a build whose sitemap is wrong or incomplete. Run after a build: node scripts/check-sitemap.mjs
import { existsSync, readFileSync } from 'node:fs';
import { counts, inspect, parse, readPages } from './sitemap.mjs';
const xml = readFileSync('dist/sitemap.xml', 'utf8'), pages = readPages(), problems = inspect({ xml, pages, robots: readFileSync('dist/robots.txt', 'utf8'), exists: x => existsSync('dist' + (x.endsWith('/') ? x + 'index.html' : x)) });
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
const list = parse(xml); console.log(`Sitemap checked: ${list.length} pages. ` + counts(list).map(([n, c]) => `${n} ${c}`).join(', '));
for (const p of pages.filter(p => p.out)) console.log(`Left out (${p.out}): ${p.route}`);
for (const p of pages.filter(p => !p.out && !p.date)) console.log(`::warning::No date for ${p.route}: its text changed. Run "npm run build && npm run dates" and commit src/data/page-dates.json`);

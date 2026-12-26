// Run after a build when page text really changed: npm run dates
// Gives today's date to pages whose title, description or visible text differ from the last record. Other pages keep their date.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fingerprint, LEDGER, readPages } from './sitemap.mjs';
const old = existsSync(LEDGER) ? JSON.parse(readFileSync(LEDGER, 'utf8')) : {}, now = {}, today = new Date(Date.now() + 198e5).toISOString().slice(0, 10);
for (const p of readPages().filter(p => !p.out && !(p.route.startsWith('/blog/') && p.route !== '/blog/' && !p.route.startsWith('/blog/topic/'))).sort((a, b) => a.route < b.route ? -1 : 1)) { const text = fingerprint(p.html), was = old[p.route]; now[p.route] = was?.text === text ? was : { date: today, text }; if (now[p.route] !== was) console.log(was ? 'Changed' : 'New', p.route); }
writeFileSync(LEDGER, `{\n${Object.entries(now).map(([r, v]) => `  ${JSON.stringify(r)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
console.log(`${Object.keys(now).length} pages recorded. Build again to use the dates.`);

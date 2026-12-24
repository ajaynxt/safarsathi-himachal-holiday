// Opens every page of the published website and compares it with this build. Run after publishing: node scripts/check-live.mjs
import { readFileSync } from 'node:fs';
import { counts, inspect, parse, readPages } from './sitemap.mjs';
const SITE = 'https://safarsathi.in', { META } = await import('../.ssr/server.js'), bad = [];
const get = async (u, o = {}) => { for (let i = 0; i < 4; i++) { try { const r = await fetch(u, { redirect: 'manual', headers: { 'cache-control': 'no-cache' }, ...o }); if (r.status < 500) return r; } catch (e) { if (i === 3) throw e; } await new Promise(r => setTimeout(r, 4000)); } throw new Error('No answer from ' + u); };
// The live sitemap must be the same file as this build, be sent as XML and pass the same checks as before publishing.
const sm = await get(SITE + '/sitemap.xml?t=' + Date.now()), xml = await sm.text(), pages = readPages(); if (sm.status !== 200 || !/xml/.test(sm.headers.get('content-type') ?? '')) bad.push('sitemap.xml is not sent as XML');
if (xml !== readFileSync('dist/sitemap.xml', 'utf8')) bad.push('Live sitemap differs from this build');
const robots = await (await get(SITE + '/robots.txt?t=' + Date.now())).text(); bad.push(...inspect({ xml, pages, robots }));
const map = parse(xml).map(x => x.url);
const want = map;
const links = new Set(), files = new Set();
for (const u of want) { const r = await get(u + '?t=' + Date.now()), h = await r.text(), m = META[u.slice(SITE.length)], t = /<title>(.*?)<\/title>/.exec(h)?.[1].replace(/&amp;/g, '&'); console.log(r.status, u); if (r.status !== 200) bad.push(`${r.status} ${u}`); if (t !== m.t) bad.push(`Old or wrong title on ${u}: ${t}`); if (/<link rel="canonical" href="([^"]*)"/.exec(h)?.[1] !== u) bad.push('Canonical address is not its own: ' + u); if (/noindex/i.test(r.headers.get('x-robots-tag') ?? '') || /<meta name="(?:robots|googlebot)" content="[^"]*noindex/i.test(h)) bad.push('Closed to search engines: ' + u); if (!h.includes('8351987587')) bad.push('Booking number missing on ' + u); for (const [, x] of h.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) (/\.\w+$/.test(x) ? files : links).add(x); }
for (const x of [...links, ...files]) { const r = await get(SITE + x, { method: 'HEAD' }); if (r.status !== 200) bad.push(`${r.status} ${x}`); }
const secure = await get('http://safarsathi.in/'); if (!(secure.status >= 300 && (secure.headers.get('location') ?? '').startsWith('https://'))) bad.push('http does not lead to https');
for (const [from, to] of [['https://www.safarsathi.in/', SITE + '/'], [SITE + '/blog', SITE + '/blog/']]) { const r = await get(from), at = new URL(r.headers.get('location') ?? from, from).href; if (!(r.status >= 300 && r.status < 400 && at === to)) bad.push(`${from} does not lead to ${to}: ${r.status} ${at}`); }
const lost = await get(SITE + '/no-such-page-check/'); if (lost.status !== 404 || !(await lost.text()).includes('lost-sign')) bad.push('The 404 page is not ours');
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`Live website: ${want.length} pages, ${links.size} links and ${files.size} files open. https and the 404 page are correct.`);
console.log('Live sitemap: ' + counts(parse(xml)).map(([n, c]) => `${n} ${c}`).join(', '));
for (const x of parse(xml)) console.log(`SITEMAP ${x.url} ${x.date ?? 'no date'} ${x.priority}`);

// Opens every page of the published website and compares it with this build. Run after publishing: node scripts/check-live.mjs
const SITE = 'https://safarsathi.in', { META } = await import('../.ssr/server.js'), bad = [];
const get = async (u, o = {}) => { for (let i = 0; i < 4; i++) { try { const r = await fetch(u, { redirect: 'manual', headers: { 'cache-control': 'no-cache' }, ...o }); if (r.status < 500) return r; } catch (e) { if (i === 3) throw e; } await new Promise(r => setTimeout(r, 4000)); } throw new Error('No answer from ' + u); };
const map = [...(await (await get(SITE + '/sitemap.xml?t=' + Date.now())).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
const want = Object.keys(META).filter(r => !META[r].noindex).map(r => SITE + r); if ([...map].sort().join() !== [...want].sort().join()) bad.push('Live sitemap differs from this build');
const links = new Set(), files = new Set();
for (const u of want) { const r = await get(u + '?t=' + Date.now()), h = await r.text(), m = META[u.slice(SITE.length)], t = /<title>(.*?)<\/title>/.exec(h)?.[1].replace(/&amp;/g, '&'); console.log(r.status, u); if (r.status !== 200) bad.push(`${r.status} ${u}`); if (t !== m.t) bad.push(`Old or wrong title on ${u}: ${t}`); if (!h.includes('8351987587')) bad.push('Booking number missing on ' + u); for (const [, x] of h.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) (/\.\w+$/.test(x) ? files : links).add(x); }
for (const x of [...links, ...files]) { const r = await get(SITE + x, { method: 'HEAD' }); if (r.status !== 200) bad.push(`${r.status} ${x}`); }
const secure = await get('http://safarsathi.in/'); if (!(secure.status >= 300 && (secure.headers.get('location') ?? '').startsWith('https://'))) bad.push('http does not lead to https');
const lost = await get(SITE + '/no-such-page-check/'); if (lost.status !== 404 || !(await lost.text()).includes('wrong turn')) bad.push('The 404 page is not ours');
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`Live website: ${want.length} pages, ${links.size} links and ${files.size} files open. https and the 404 page are correct.`);

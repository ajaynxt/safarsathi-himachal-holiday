// Search checks on the finished pages. Run after a build: node scripts/check-seo.mjs
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const { META } = await import('../.ssr/server.js');
const text = h => h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/\s+/g, ' ');
const flat = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const PHONES = ['918351987587', '917807456070', '919929562585'];
const problems = [], rows = [], seen = { title: new Map(), description: new Map(), h1: new Map(), keyword: new Map() };
const once = (kind, value, page) => { if (seen[kind].has(value)) problems.push(`Same ${kind} on ${page} and ${seen[kind].get(value)}: ${value}`); seen[kind].set(value, page); };
const routes = Object.keys(META).filter(r => !META[r].noindex);
const map = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/safarsathi\.in(.*?)<\/loc>/g)].map(m => m[1]);
assert.deepEqual([...map].sort(), [...routes].sort(), 'Sitemap and pages differ');
const walk = d => readdirSync('dist' + d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${d}${e.name}/`) : e.name === 'index.html' ? [d] : []);
const every = Object.keys(META).filter(r => r !== '/404.html');
assert.deepEqual(walk('/').sort(), [...every].sort(), 'Built pages and search data differ');
// A page that should not be in search says so itself, and stays out of the sitemap.
for (const r of every.filter(r => META[r].noindex)) assert(readFileSync(`dist${r}index.html`, 'utf8').includes('noindex,follow'), 'noindex missing on ' + r);
// Every page needs a link from the text of another page, not only from the menu or footer.
{ const linked = new Set(every.flatMap(r => { const h = readFileSync(`dist${r}index.html`, 'utf8'), m = h.slice(h.indexOf('<main'), h.indexOf('</main>')); return [...m.matchAll(/href="(\/[^"#?]*)/g)].map(x => x[1]).filter(x => x !== r); }));
  const POLICY = ['/', '/terms/', '/privacy/', '/cancellation-policy/', '/refund-policy/', '/contact/', '/about/']; for (const r of routes) if (!linked.has(r) && !POLICY.includes(r)) problems.push('No page text links to ' + r); }
assert(/Sitemap: https:\/\/safarsathi\.in\/sitemap\.xml/.test(readFileSync('dist/robots.txt', 'utf8')));
let calls = 0, chats = 0;
for (const r of routes) {
  const m = META[r], html = readFileSync(`dist${r}index.html`, 'utf8'), main = html.slice(html.indexOf('<main'), html.indexOf('</main>')), body = flat(text(main));
  const h1 = text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)[1]).trim();
  once('title', m.t, r); once('description', m.d, r); once('h1', h1, r); m.k.forEach(k => once('keyword', k, r));
  if (m.t.length > 60 && r !== '/') problems.push(`Title ${m.t.length} characters: ${r}`);
  if (m.d.length > 155) problems.push(`Description ${m.d.length} characters: ${r}`);
  const words = flat(m.k[0] ?? '').split(' ').filter(w => !['in', 'to', 'from', 'with', 'safar', 'sathi'].includes(w)); if (!words.every(w => body.includes(w.replace(/s$/, '')) || flat(m.t).includes(w))) problems.push(`Main keyword missing from the text: ${r}, ${m.k[0]}`);
  for (const tag of ['rel="canonical"', 'property="og:title"', 'property="og:image"', 'name="twitter:card"']) if (!html.includes(tag)) problems.push(`${tag} missing: ${r}`);
  const og = /property="og:image" content="https:\/\/safarsathi\.in([^"]+)"/.exec(html); if (!og || !existsSync('dist' + og[1])) problems.push(`Share picture missing: ${r}`);
  if (/<img(?![^>]*\balt=)/.test(html)) problems.push(`Picture without alt: ${r}`);
  const graph = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(x => JSON.parse(x[1])['@graph']); const all = JSON.stringify(graph);
  if (/aggregateRating|reviewRating|"Review"/.test(all)) problems.push(`Rating in search data: ${r}`);
  if (!graph.some(g => [].concat(g['@type']).includes('TravelAgency'))) problems.push(`TravelAgency missing: ${r}`);
  if (r !== '/' && !(graph.some(g => g['@type'] === 'BreadcrumbList') && main.includes('class="crumbs"'))) problems.push(`Breadcrumb missing: ${r}`);
  const faq = graph.find(g => g['@type'] === 'FAQPage'); for (const q of faq?.mainEntity ?? []) if (!body.includes(flat(q.name)) || !body.includes(flat(q.acceptedAnswer.text))) problems.push(`Question not visible on ${r}: ${q.name}`);
  for (const x of all.matchAll(/"price":(\d+)/g)) if (!html.includes('₹' + Number(x[1]).toLocaleString('en-IN'))) problems.push(`Price ${x[1]} in search data is not on ${r}`);
  if (r.startsWith('/blog/') && r !== '/blog/' && !r.startsWith('/blog/topic/') && !graph.some(g => g['@type'] === 'BlogPosting')) problems.push('BlogPosting missing: ' + r);
  if (r.startsWith('/blog/topic/') && !graph.some(g => g['@type'] === 'CollectionPage')) problems.push('CollectionPage missing: ' + r);
  for (const [, href] of html.matchAll(/href="(tel:[^"]+|https:\/\/wa\.me\/[^"]+)"/g)) { const u = new URL(href.replace(/&amp;/g, '&')); const n = u.pathname.replace(/\D/g, ''); if (u.host === 'wa.me' && !n) continue; if (!PHONES.includes(n)) problems.push(`Wrong number ${n} on ${r}`); if (u.protocol === 'tel:') calls++; else { chats++; if ((u.searchParams.get('text') ?? '').length < 20) problems.push(`Empty WhatsApp text on ${r}`); } }
  for (const [, e] of html.matchAll(/mailto:([^"?]+)/g)) if (e !== 'safarsathi.india@gmail.com') problems.push(`Wrong email ${e} on ${r}`);
  const bar = /class="bar glass"[\s\S]*?wa\.me\/918351987587\?text=([^"]+)/.exec(html); if (!bar || !decodeURIComponent(bar[1]).includes(m.name)) problems.push(`WhatsApp bar does not name the page: ${r}`);
  const links = new Set([...html.matchAll(/href="(\/[^"#?]*)/g)].map(x => x[1]).filter(x => x !== r && !/\.\w+$/.test(x))).size; if (links < 5) problems.push(`Few internal links: ${r}`);
  rows.push({ page: r, title: m.t, titleLength: m.t.length, description: m.d, descriptionLength: m.d.length, h1, keywords: m.k, schema: [...new Set(graph.flatMap(g => g['@type']))], faqs: faq?.mainEntity.length ?? 0, words: body.split(' ').length, links });
}
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(rows, null, 1));
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`Search checks passed on ${routes.length} pages: ${seen.keyword.size} keywords each on one page, ${calls} call links and ${chats} WhatsApp links with correct numbers`);

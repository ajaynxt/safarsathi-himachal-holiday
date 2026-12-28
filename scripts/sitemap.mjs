// Builds sitemap.xml from the finished pages in dist, so nobody keeps a list of addresses by hand.
// A page is listed when search engines may index it and its canonical address is its own. A new page is picked up by the next build.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
export const SITE = 'https://safarsathi.in';
export const LEDGER = 'src/data/page-dates.json';

// Group and priority of a page. Priority is only a hint about our own pages. Google says it ignores it.
const GROUPS = [
  ['Homepage', 1.0, r => r === '/'],
  ['Blog and travel guides', 0.7, r => r.startsWith('/blog/')],
  ['Legal', 0.3, r => /^\/(terms|privacy|[\w-]+-policy)\/$/.test(r)],
  ['Taxi and cab services', 0.9, r => /taxi|cab/.test(r)],
  ['Hotels and homestays', 0.8, r => /hotels?|homestay/.test(r)],
  ['Packages from your city', 0.9, r => /package-from-/.test(r)],
  ['Customized tour planner', 0.9, r => r === '/plan-my-trip/'],
  ['Tour packages', 0.9, r => /package|tour|honeymoon|^\/trips\//.test(r)],
  ['Destinations', 0.8, r => /destination/.test(r)],
  ['Company', 0.5, r => /^\/(about|contact)\/$/.test(r)],
  ['Other', 0.5, () => true],
];
export const group = route => { const [name, priority] = GROUPS.find(g => g[2](route)); return { name, priority }; };

const plain = html => html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&(amp|quot|lt|gt|#x27|nbsp);/g, ' ').replace(/\s+/g, ' ').trim();
/** The text a visitor reads, without the menu, footer and the seasonal strip, which are the same or change by themselves. */
export const words = html => plain((/<main[\s\S]*?<\/main>/.exec(html)?.[0] ?? '').replace(/<aside class="season[\s\S]*?<\/aside>/g, ' '));
export const fingerprint = html => createHash('sha256').update([/<title>(.*?)<\/title>/.exec(html)?.[1], /name="description" content="([^"]*)"/.exec(html)?.[1], words(html)].join('\n')).digest('hex').slice(0, 16);

/** The day a page last really changed, or nothing when that is not known. A new deployment alone never moves a date. */
export function changedOn(route, html, ledger) {
  const article = /"@type":"BlogPosting"[^}]*?"dateModified":"(\d{4}-\d\d-\d\d)"/.exec(html);
  if (article && route !== '/blog/') return article[1];
  const known = ledger[route]; return known?.text === fingerprint(html) ? known.date : undefined;
}

export const addresses = (dist, dir = '/') => readdirSync(dist + dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? addresses(dist, `${dir}${e.name}/`) : e.name === 'index.html' ? [dir] : []);
export function readPages(dist = 'dist') {
  const ledger = existsSync(LEDGER) ? JSON.parse(readFileSync(LEDGER, 'utf8')) : {};
  return addresses(dist).map(route => {
    const html = readFileSync(`${dist}${route}index.html`, 'utf8'), robots = [...html.matchAll(/<meta name="(?:robots|googlebot)" content="([^"]*)"/g)].map(m => m[1]).join(','), canonical = /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1];
    const out = /noindex|none/i.test(robots) ? 'noindex' : /http-equiv="refresh"/i.test(html) ? 'redirect' : !canonical ? 'no canonical address' : canonical !== SITE + route ? `canonical points to ${canonical}` : words(html).split(' ').length < 50 ? 'almost no text' : null;
    return { route, html, canonical, out, date: changedOn(route, html, ledger), ...group(route) };
  });
}
export const sitemap = pages => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(p => !p.out).sort((a, b) => b.priority - a.priority || (a.route < b.route ? -1 : 1)).map(p => `  <url><loc>${SITE}${p.route}</loc>${p.date ? `<lastmod>${p.date}</lastmod>` : ''}<priority>${p.priority.toFixed(1)}</priority></url>`).join('\n')}\n</urlset>\n`;

/** Reads a sitemap strictly. Anything that is not plain, well-formed sitemap XML throws. */
export function parse(xml) {
  const doc = /^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">([\s\S]*)<\/urlset>\s*$/.exec(xml); if (!doc) throw new Error('Not a sitemap: the first or last line is wrong');
  const item = /\s*<url><loc>([^<>&"'\s]+)<\/loc>(?:<lastmod>([^<>]*)<\/lastmod>)?(?:<priority>([^<>]*)<\/priority>)?<\/url>/y, list = []; let at = 0;
  for (let m; (item.lastIndex = at, m = item.exec(doc[1])); at = item.lastIndex) list.push({ url: m[1], date: m[2], priority: m[3] });
  if (doc[1].slice(at).trim()) throw new Error('Invalid XML near: ' + doc[1].slice(at).trim().slice(0, 80));
  return list;
}
const blocked = (robots, path) => { let all = false, open = true; const rules = []; for (const line of robots.split('\n').map(l => l.replace(/#.*/, '').trim())) { const [k, v] = [line.split(':')[0].toLowerCase(), line.slice(line.indexOf(':') + 1).trim()]; if (k === 'user-agent') { all = open ? all || v === '*' || /^googlebot$/i.test(v) : v === '*' || /^googlebot$/i.test(v); open = true; } else { open = false; if (all && /^(dis)?allow$/.test(k) && v) rules.push([k === 'disallow', v]); } }
  const hit = rules.filter(([, v]) => new RegExp('^' + v.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$')).test(path)).sort((a, b) => b[1].length - a[1].length || a[0] - b[0])[0]; return Boolean(hit?.[0]); };
const pieces = html => { const w = words(html).toLowerCase().split(/[^\p{L}\p{N}]+/u), s = new Set(); for (let i = 0; i + 5 <= w.length; i++) s.add(w.slice(i, i + 5).join(' ')); return s; };

/** Every problem found in a sitemap, compared with the finished pages. An empty list means all is well. */
export function inspect({ xml, pages, robots, exists = () => true, today = new Date(Date.now() + 198e5).toISOString().slice(0, 10) }) {
  let list; try { list = parse(xml); } catch (e) { return [`Invalid XML: ${e.message}`]; }
  const bad = [], seen = new Set(), by = new Map(pages.map(p => [SITE + p.route, p]));
  for (const { url, date, priority } of list) {
    if (seen.has(url)) bad.push('Listed twice: ' + url); seen.add(url);
    if (!url.startsWith(SITE + '/')) { bad.push('Wrong domain or not HTTPS: ' + url); continue; }
    if (/[?#]/.test(url)) bad.push('Query or fragment in address: ' + url); else if (!url.endsWith('/') || /[A-Z]|\/\/.*\/\//.test(url)) bad.push('Address must be lower case and end with a slash: ' + url);
    const p = by.get(url); if (!p) { bad.push('No page for ' + url); continue; } if (p.out) bad.push(`Must not be listed (${p.out}): ${url}`);
    if (date !== undefined && (!/^\d{4}-\d\d-\d\d$/.test(date) || Number.isNaN(Date.parse(date)) || date > today)) bad.push(`Wrong date ${date}: ${url}`); if (date !== p.date) bad.push(`Date differs from the page's own record: ${url}`);
    if (priority !== undefined && Number(priority) !== p.priority) bad.push(`Wrong priority ${priority}: ${url}`);
    if (blocked(robots, new URL(url).pathname)) bad.push('robots.txt blocks ' + url);
  }
  for (const p of pages) {
    if (!p.out && !seen.has(SITE + p.route)) bad.push('Missing from the sitemap: ' + SITE + p.route);
    if (p.out && p.out !== 'noindex') bad.push(`Page can not be indexed (${p.out}): ${p.route}`);
    for (const m of p.html.matchAll(/https?:\/\/(?:www\.safarsathi\.in|safarsathi\.(?!in\b)[\w.]+|[\w.-]*github\.io|localhost|127\.0\.0\.1|[\w.-]*staging[\w.-]*)[^"'\s<]*|http:\/\/safarsathi\.in[^"'\s<]*/g)) bad.push(`Wrong domain on ${p.route}: ${m[0]}`);
    const levels = [...p.html.matchAll(/<h([1-6])[ >]/g)].map(m => Number(m[1])); if (levels.filter(l => l === 1).length !== 1) bad.push('One main heading expected on ' + p.route); levels.forEach((l, i) => { if (i && l > levels[i - 1] + 1) bad.push(`Heading jumps from h${levels[i - 1]} to h${l} on ${p.route}`); });
    for (const [, x] of p.html.matchAll(/(?:href|src)="(\/[^"?#]*)/g)) { if (!exists(x)) bad.push(`Broken link on ${p.route}: ${x}`); if (/\.(css|js|webp|jpe?g|png|svg|woff2)$/.test(x) && blocked(robots, x)) bad.push(`robots.txt blocks a file needed by ${p.route}: ${x}`); }
  }
  const open = pages.filter(p => !p.out).map(p => [p.route, pieces(p.html)]);
  for (let i = 0; i < open.length; i++) for (let j = i + 1; j < open.length; j++) { const [a, x] = open[i], [b, y] = open[j]; let same = 0; for (const s of x) if (y.has(s)) same++; const share = same / (x.size + y.size - same); if (share > .6) bad.push(`Almost the same text (${Math.round(share * 100)}%) on ${a} and ${b}`); }
  if (robots.split('\n').filter(l => l.trim() === `Sitemap: ${SITE}/sitemap.xml`).length !== 1) bad.push('robots.txt must name the sitemap once');
  return [...new Set(bad)];
}
export const counts = list => { const c = new Map(); for (const { url } of list) { const g = group(new URL(url).pathname).name; c.set(g, (c.get(g) ?? 0) + 1); } return [...c].sort((a, b) => b[1] - a[1]); };

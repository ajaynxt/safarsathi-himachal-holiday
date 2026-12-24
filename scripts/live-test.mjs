// Opens the published website in Chrome at five sizes and uses it like a visitor. Nothing is sent: WhatsApp windows are caught.
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
const SITE = process.env.SITE ?? 'https://safarsathi.in', PRICE = 'The 5-night, 6-day Shimla Manali honeymoon package is listed at ₹32,500 per couple. Final pricing and availability are confirmed for your travel dates.', SIX = ['/honeymoon-packages/', '/shimla-manali-package-from-mumbai/', '/shimla-manali-package-from-bengaluru/', '/shimla-manali-package-from-ahmedabad/', '/chandigarh-to-shimla-cab/', '/delhi-to-manali-cab/'];
const PAGES = (await (await fetch(SITE + '/sitemap.xml?t=' + Date.now())).text()).match(/<loc>.*?<\/loc>/g).map(x => new URL(x.slice(5, -6)).pathname);
const bad = [], out = 'live-proof'; mkdirSync(out, { recursive: true });
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
let opened = 0, waited = 0, forms = 0;
for (const width of (process.env.WIDTHS ?? "360,390,768,1024,1440").split(",").map(Number)) {
  const phone = width < 800, c = await b.newContext({ viewport: { width, height: phone ? 800 : 900 }, isMobile: phone, hasTouch: phone });
  await c.addInitScript(() => { window.__sent = []; window.open = u => { window.__sent.push(String(u)); return null; }; });
  for (const path of PAGES) {
    const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(SITE)) errs.push(r.status() + ' ' + r.url()); });
    const r = await p.goto(SITE + path, { waitUntil: 'load' }); opened++; if (r.status() !== 200) bad.push(`${r.status()} ${path}`);
    const wide = await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 20)); } return Math.max(document.documentElement.scrollWidth, innerWidth); });
    if (wide > width) bad.push(`Too wide at ${width}: ${path} (${wide})`);
    if (width === 390 || width === 1440) { await p.waitForTimeout(500); const broken = await p.evaluate(() => [...document.images].filter(i => i.complete && !i.naturalWidth && i.getBoundingClientRect().width).map(i => i.currentSrc || i.src)); const big = await p.evaluate(() => [...document.querySelectorAll('svg.ic')].filter(i => i.getBoundingClientRect().width > 70).length); if (big) bad.push(`Oversized icon on ${path} at ${width}`); broken.forEach(x => bad.push(`Broken photo on ${path}: ${x}`)); }
    if (width === 1440 || width === 390) { const n = await p.locator('form[data-wa]').count(); for (let i = 0; i < n; i++) { const [ok, url, to] = await p.evaluate(i => { const f = document.querySelectorAll('form[data-wa]')[i]; f.querySelectorAll('input,select,textarea').forEach(e => { if (e.disabled) return; if (e.tagName === 'SELECT') e.selectedIndex = 1; else if (e.type === 'date') e.value = e.name === 'Check-out' ? '2027-02-06' : '2027-02-04'; else if (e.type === 'month') e.value = '2027-02'; else if (e.type === 'number') e.value = 2; else if (e.type === 'tel') e.value = '9999999999'; else e.value = 'Test'; }); window.__sent = []; const ok = f.checkValidity(); f.requestSubmit(); return [ok, window.__sent[0] ?? '', f.dataset.to || '918351987587']; }, i); forms++; if (!ok || !url.startsWith(`https://wa.me/${to}?text=`) || !decodeURIComponent(url).includes('Page: ' + SITE + path)) bad.push(`Form ${i + 1} on ${path}: ${url.slice(0, 120)}`); } }
    errs.forEach(e => bad.push(`${path} at ${width}: ${e}`)); await p.close();
  }
  // menu, seasonal effects and proof pictures
  const p = await c.newPage(); await p.goto(SITE + '/'); await p.waitForTimeout(3500); await p.evaluate(() => document.querySelector('.safar-privacy')?.setAttribute('hidden', ''));
  if (!await p.locator('.hero-home .fx canvas').count()) bad.push('No seasonal effect on the homepage at ' + width);
  await p.screenshot({ path: `${out}/home-${width}.jpg`, type: 'jpeg', quality: 80 });
  if (width < 1131) { await p.locator('[data-menu-open]').click(); await p.waitForTimeout(500); if (!await p.locator('#menu[open]').count()) bad.push('Menu does not open at ' + width); }
  if (width === 390 || width === 1440) for (const path of [...SIX, '/blog/', '/shimla-hotels/']) { await p.goto(SITE + path); await p.waitForTimeout(2200); await p.evaluate(() => document.querySelector('.safar-privacy')?.setAttribute('hidden', '')); await p.screenshot({ path: `${out}/${path.replaceAll('/', '')}-${width}.jpg`, type: 'jpeg', quality: 78 }); }
  await c.close();
}
{ const c = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }), p = await c.newPage(); await p.goto(SITE + '/'); await p.waitForTimeout(2500); if (await p.locator('.fx,.ring').count()) bad.push('Reduced motion is ignored'); await p.goto(SITE + '/shimla-hotels/'); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('.safar-privacy')?.remove()); await p.locator('.gal-pics a').first().click(); if (!await p.locator('.viewer[open]').count()) bad.push('Hotel gallery does not open'); await p.goto(SITE + '/shimla-manali-tour/'); await p.locator('.rmap button').nth(2).click(); if (await p.locator('.rmap button').nth(2).getAttribute('aria-pressed') !== 'true') bad.push('Route map does not respond');
  await p.goto(SITE + '/blog/'); await p.fill('[data-post-search]', 'permit'); await p.waitForTimeout(300); if (!await p.locator('.posts article:visible').count() || await p.locator('.posts article:visible').count() > 5) bad.push('Blog search does not filter'); await c.close(); }
{ const c = await b.newContext({ javaScriptEnabled: false }), p = await c.newPage(); for (const x of SIX) { await p.goto(SITE + x); const t = await p.innerText('main'); if (t.length < 3000 || !/₹/.test(t)) bad.push('Text needs JavaScript: ' + x); } await c.close(); }
{ const home = await (await fetch(SITE + '/?t=' + Date.now())).text(); if (!home.includes(PRICE)) bad.push('Honeymoon price sentence missing on the homepage'); if (!(await (await fetch(SITE + '/honeymoon-packages/?t=' + Date.now())).text()).includes(PRICE)) bad.push('Honeymoon price sentence missing on the honeymoon page'); for (const x of SIX) if (!home.includes(`href="${x}"`)) bad.push('Homepage does not link ' + x); }
await b.close();
if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exit(1); }
console.log(`Live test passed: ${PAGES.length} pages at 5 sizes (${opened} visits), ${forms} forms, menu, gallery, route map, blog search, reduced motion, no-JavaScript text, honeymoon price and the six homepage links.`);

import { renderToString } from 'react-dom/server';
import heads from './content/heads.json';
import { resolveSeason, SEASON } from './data/season';
import { PAGES } from './pages';
import { ActionBar, Footer, Nav, setImages, Sheet, srcset } from './ui';

export const ROUTES = Object.keys(PAGES);
const SITE = 'https://safarsathi.in';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
// Pages added with the redesign. Existing pages keep their original tags in content/heads.json.
const NEW: Record<string, [string, string, string, string]> = {
  '/plan-my-trip/': ['Plan a Custom Himachal Trip Within Your Budget | Safar Sathi', 'Build your own Himachal trip. Choose destinations, nights, hotels, homestays, cab and budget, then get a day-wise plan and quotation on WhatsApp.', 'Plan my trip', '/images/scenery/key-monastery.jpg'],
  '/honeymoon-packages/': ['Himachal Honeymoon Packages | Shimla & Manali | Safar Sathi', 'Private Shimla and Manali honeymoon trips with your own taxi and optional bonfire, candlelight dinner and room decoration. Compare prices per couple.', 'Honeymoon packages', '/images/scenery/shimla-night.jpg'],
  '/contact/': ['Contact Safar Sathi Tours & Travels, Shimla', 'Call or WhatsApp Safar Sathi in Shimla for taxi bookings, tour planning and travel support. Find phone numbers, email, address and directions.', 'Contact', '/images/scenery/shimla-hills.jpg'],
};
const key = (r: string) => r === '/' ? 'home' : r === '/404.html' ? '404' : r.replace(/\//g, '');
const HOME_FIX = `<script>if(/^\\/(?:index\\.html|home(?:\\.html)?\\/?)$/i.test(location.pathname))history.replaceState(history.state,"","/"+location.search+location.hash)</script>`;

// Chooses the season before the first paint. The settings and the rule both come from data/season.ts.
const BOOT = (() => {
  const c = { enabled: SEASON.enabled, override: SEASON.override, festivals: SEASON.festivals, festivalDates: SEASON.festivalDates, seasons: Object.fromEntries(Object.entries(SEASON.seasons).map(([k, v]) => [k, { months: v.months, title: v.title, text: v.text, cta: v.cta }])) };
  return `<script>(function(){var c=${JSON.stringify(c)},n=(${resolveSeason.toString()})(c,Date.now()),r=document.documentElement;if(!n.on)return;r.dataset.season=n.season;if(n.festival)r.dataset.festival=n.festival;var s=c.seasons[n.season];window.safarSeason={now:n,fill:function(e){var q=function(x){return e.querySelector(x)};q(".greet").textContent=n.greeting;q("h2").textContent=s.title+" "+e.dataset.name;q(".s-text").textContent=s.text;q(".btn").textContent=s.cta}}})()</script>`;
})();
// Fetches a page when a visitor points at its link, so it opens at once. It does not run the page or count a visit.
const PREFETCH = '<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/images/*"}}]},"eagerness":"moderate"}]}</script>';
const splitH1 = (html: string) => html.replace(/(<h1[^>]*>)([^<]+)(<\/h1>)/, (_, a, t, b) => a + t.split(' ').map((w: string, i: number) => `<span class="w"><span style="--w:${i}">${w}</span></span>`).join(' ') + b);

function tags(route: string): string {
  const n = NEW[route];
  if (!n) return (heads as Record<string, string[]>)[key(route)].join('\n').replaceAll('images/destinations/manali.jpg', 'images/scenery/key-monastery.jpg').replaceAll('images/destinations/shimla.jpg', 'images/scenery/shimla-hills.jpg').replaceAll('images/destinations/ladakh.jpg', 'images/scenery/pangong-lake.jpg').replaceAll('images/packages/kerala_5_nights_6_days_package_1.png', 'images/scenery/kerala-houseboat.jpg').replaceAll('Snow-covered Himalayan peaks and valley near Manali', 'Key Monastery in Spiti Valley at sunset');
  const [title, desc, crumb, img] = n, url = SITE + route;
  const ld = { '@context': 'https://schema.org', '@graph': [{ '@type': route === '/contact/' ? 'ContactPage' : 'WebPage', '@id': `${url}#webpage`, url, name: title, description: desc, inLanguage: 'en-IN' }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: crumb, item: url }] }] };
  return `<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="index, follow, max-image-preview:large"><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="Safar Sathi"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}${img}"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${JSON.stringify(ld)}</script>`;
}

export function render(route: string, { head, images }: { head: string; images: Record<string, { src: string; width: number }[]> }): string | null {
  const page = PAGES[route]; if (!page) return null;
  setImages(images);
  const set = page.hero ? srcset(page.hero) : '';
  const Body = page.body;
  const html = splitH1(renderToString(<><Nav /><main id="main"><Body /></main><Footer />{route !== '/404.html' && <><ActionBar plan={page.bar} />{!page.bar && <Sheet />}</>}</>).replaceAll(" srcSet=\"", " srcset=\"").replace(/<h2[^>]*>[^<]*<\/h2>/g, h => h.replace(/\b(\d+|one|day)-(night|day|way|by)\b/g, '<span class="nw">$&</span>')));
  return `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">${route === '/' ? HOME_FIX : ''}
${tags(route)}
<meta name="theme-color" content="#064E35">${BOOT}${PREFETCH}<link rel="icon" type="image/svg+xml" href="/images/logo.svg">${page.hero ? `<link rel="preload" as="image" href="${page.hero}"${set ? ` imagesrcset="${set}" imagesizes="${page.heroSizes ?? '100vw'}"` : ''} fetchpriority="high">` : ''}${head}<link rel="stylesheet" href="/measurement.css"><script src="/measurement.js" defer></script></head><body class="${page.theme ?? ''}">${html}</body></html>`;
}

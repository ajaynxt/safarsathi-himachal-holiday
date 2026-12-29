import { renderToString } from 'react-dom/server';
import { BUSINESS, OFFERS, TAXI } from './data/site';
import { META, PRICE_DATE } from './data/seo';
import { FESTIVALS } from './data/festivals';
import { resolveSeason, SEASON } from './data/season';
import { BLOG_PAGES, POSTS } from './blog';
import { CARDS, TRIP_PAGES, TRIPS, type Trip } from './trips';
import { STATE_GUIDES } from './data/states';
import { HOME_SLIDES } from './home-hero';
import { RAJ_META, rajTripSchema } from './rajasthan';
import { UP_META, upTripSchema } from './uttar-pradesh';
import { COAST_META, coastSchema } from './coastal';
import { RAJ_HOTEL_META, rajHotelSchema } from './rajasthan-hotels';
import { PARTNER_HOTEL_META, partnerHotelSchema } from './partner-hotels';
Object.assign(META, COAST_META, UP_META, RAJ_META, RAJ_HOTEL_META, PARTNER_HOTEL_META);
import { HOW_TO, PAGES as SITE_PAGES } from './pages';
import { ActionBar, Footer, Nav, phoneSizes, setImages, Sheet, shown, srcset } from './ui';

const PAGES = { ...SITE_PAGES, ...BLOG_PAGES, ...TRIP_PAGES } as typeof SITE_PAGES;
export const ROUTES = Object.keys(PAGES);
const SITE = 'https://safarsathi.in';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const HOME_FIX = `<script>if(/^\\/(?:index\\.html|home(?:\\.html)?\\/?)$/i.test(location.pathname))history.replaceState(history.state,"","/"+location.search+location.hash)</script>`;

// Chooses the season before the first paint. The settings and the rule both come from data/season.ts.
const BOOT = (() => {
  const c = { enabled: SEASON.enabled, override: SEASON.override, festivals: SEASON.festivals, festivalDates: SEASON.festivalDates, wishes: FESTIVALS.map(({ id, look, where, wish, dates }) => ({ id, look, where, wish, dates })), seasons: Object.fromEntries(Object.entries(SEASON.seasons).map(([k, v]) => [k, { months: v.months, title: v.title, text: v.text, cta: v.cta }])) };
  return `<script>(function(){var c=${JSON.stringify(c)},n=(${resolveSeason.toString()})(c,Date.now(),Intl.DateTimeFormat().resolvedOptions().timeZone||"",(/[?&]festival=([\\w-]+)/.exec(location.search)||[])[1]||""),r=document.documentElement;if(!n.on)return;r.dataset.season=n.season;if(n.festival){r.dataset.festival=n.festival;r.dataset.look=n.look}var s=c.seasons[n.season];window.safarSeason={now:n,fill:function(e){var q=function(x){return e.querySelector(x)};q(".greet").textContent=n.greeting;q("h2").textContent=s.title+" "+e.dataset.name;q(".s-text").textContent=s.text;q(".btn").textContent=s.cta}}})()</script>`;
})();
// Fetches a page when a visitor points at its link, so it opens at once. It does not run the page or count a visit.
const PREFETCH = '<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/images/*"}}]},"eagerness":"moderate"}]}</script>';
const splitH1 = (html: string) => html.replace(/(<h1[^>]*>)([^<]+)(<\/h1>)/, (_, a, t, b) => a + t.split(' ').map((w: string, i: number) => `<span class="w"><span style="--w:${i}">${w}</span></span>`).join(' ') + b);

const ORG = { '@type': ['TravelAgency', 'LocalBusiness'], '@id': `${SITE}/#travelagency`, name: 'Safar Sathi', legalName: BUSINESS.legalName, alternateName: ['Safar Sathi Shimla', 'Safar Sathi Tours & Travels', 'safarsathi.in'], url: `${SITE}/`, slogan: 'Budget Me Premium', logo: `${SITE}/images/logo.png`, image: `${SITE}/images/scenery/shimla-hills.jpg`, description: 'Safar Sathi is a travel agency in Shimla, Himachal Pradesh. Budget Me Premium: hotel, vehicle, tour and time are customized to each traveller’s budget.', telephone: BUSINESS.phones[0].number, email: BUSINESS.email, currenciesAccepted: 'INR', address: { '@type': 'PostalAddress', streetAddress: 'New Bus Stand, Tutikandi', addressLocality: 'Shimla', addressRegion: 'Himachal Pradesh', postalCode: '171004', addressCountry: 'IN' }, hasMap: BUSINESS.maps, areaServed: ['Himachal Pradesh', 'Shimla', 'Manali', 'Chandigarh', 'Kashmir', 'Ladakh', 'Kerala', 'Amritsar', 'Rajasthan'], contactPoint: BUSINESS.phones.map((p, i) => ({ '@type': 'ContactPoint', telephone: p.number, contactType: ['reservations', 'sales', 'customer support'][i], availableLanguage: ['English', 'Hindi'] })), sameAs: [BUSINESS.instagram, BUSINESS.maps, 'https://share.google/zeNWnmXqyV8vJnVxY'] };
const agency = { '@id': `${SITE}/#travelagency` };
const trip = (o: (typeof OFFERS)[number], url: string) => ({ '@type': 'TouristTrip', name: o.title, description: `${o.duration}, ${o.guests}. ${o.includes.join(', ')}. ${o.pickup}.`, image: SITE + o.image, provider: agency, offers: { '@type': 'Offer', url, description: o.price === null ? 'Custom quotation for your dates and preferences' : 'Shimla-only starting rate for 3 travellers on triple sharing, subject to dates and availability', ...(o.price === null ? {} : { priceSpecification: { '@type': 'PriceSpecification', minPrice: o.price, priceCurrency: 'INR', description: 'Per person, triple sharing (3 people per room); subject to confirmation' } }), seller: agency } });
const ride = (name: string, url: string, fares: [string, number][]) => ({ '@type': 'Service', serviceType: 'Taxi service', name, url, provider: agency, areaServed: ['Shimla', 'Chandigarh', 'Manali'], hasOfferCatalog: { '@type': 'OfferCatalog', name: `${name} fares`, itemListElement: fares.map(([n, p]) => ({ '@type': 'Offer', name: n, price: p, priceCurrency: 'INR', seller: agency })) } });
const tripPage = (t: Trip, url: string) => ({ '@type': 'TouristTrip', '@id': `${url}#trip`, name: t.h1, description: t.description, url, provider: agency, ...(t.image ? { image: SITE + t.image } : {}), touristType: t.moods, itinerary: { '@type': 'ItemList', numberOfItems: t.stops.length, itemListElement: t.stops.map((s, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Place', name: s.name } })) }, ...(t.rate === null ? {} : { offers: { '@type': 'Offer', url, priceSpecification: { '@type': 'PriceSpecification', minPrice: t.rate, priceCurrency: 'INR', description: t.rateNote }, seller: agency } }) });
const tripList = (name: string) => ({ '@type': 'ItemList', name, numberOfItems: CARDS.length, itemListElement: CARDS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.title, url: SITE + t.url })) });
// A state page describes one destination. Trips that have no list of their own on that page are listed here.
function place(route: string, url: string): object[] {
  const g = STATE_GUIDES.find(x => x.url === route && x.faqs.length); if (!g) return [];
  const own = CARDS.filter(t => t.state === g.key && t.url !== route), listed = ['Rajasthan', 'Uttar Pradesh', 'Goa', 'Andaman'].includes(g.key);
  return [{ '@type': 'TouristDestination', '@id': `${url}#destination`, name: g.name, description: g.short, url, includesAttraction: g.places.map(([name]) => ({ '@type': 'TouristAttraction', name })) }, ...(own.length > 1 && !listed ? [{ '@type': 'ItemList', name: `${g.name} trips`, numberOfItems: own.length, itemListElement: own.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.title, url: SITE + t.url })) }] : [])];
}
function extra(route: string, url: string): object[] {
  const partnerStay = partnerHotelSchema(route, SITE); if (partnerStay.length) return partnerStay;
  const stay = rajHotelSchema(route, SITE); if (stay.length) return stay;
  const coast = coastSchema(route, SITE); if (coast.length) return coast;
  const up = upTripSchema(route, SITE); if (up.length) return up;
  const rajasthan = rajTripSchema(route, SITE); if (rajasthan.length) return rajasthan;
  const post = POSTS.find(p => p.url === route), editor = { '@type': 'Organization', '@id': `${SITE}/#travelagency`, name: 'Safar Sathi, Shimla', url: `${SITE}/about/#editorial` };
  if (post) return [{ '@type': 'BlogPosting', '@id': `${url}#article`, headline: post.title, description: post.description, image: SITE + post.image, datePublished: post.published, dateModified: post.updated, author: editor, publisher: agency, mainEntityOfPage: { '@id': `${url}#webpage` }, inLanguage: 'en-IN', articleSection: post.category, keywords: [post.keyword, ...post.secondary].join(', '), wordCount: post.words }];
  if (route === '/blog/') return [{ '@type': 'Blog', '@id': `${url}#blog`, name: 'Safar Sathi India travel blog', url, publisher: agency, blogPost: POSTS.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: SITE + p.url, datePublished: p.published, dateModified: p.updated, image: SITE + p.image, author: editor })) }];
  const own = TRIPS.find(t => t.own && t.url === route); if (own) return [tripPage(own, url)];
  if (route === '/trips/') return [tripList('Trips by Safar Sathi')];
  const priced = OFFERS, by = (...ids: string[]) => priced.filter(o => ids.includes(o.id)).map(o => trip(o, url));
  const cab = (keys: string[]) => keys.flatMap(k => (TAXI.oneWay[k] ?? TAXI.local[k]).map((f, i) => [`${k.replace('-', ' to ')}, ${TAXI.vehicles[i]}`, f] as [string, number]));
  if (route === '/') return [{ '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Safar Sathi', alternateName: 'Safar Sathi Shimla', inLanguage: 'en-IN', publisher: agency }, tripList('Trips by state'), ...by('shimla-group')];
  if (route === '/himachal-tour-packages/') return by('shimla-manali-couple', 'shimla-romantic', 'shimla-solo', 'shimla-group', 'manali-solo');
  if (route === '/shimla-manali-tour/' || route.startsWith('/shimla-manali-package')) return by('shimla-manali-couple');
  if (route === '/honeymoon-packages/') return by('shimla-manali-couple', 'shimla-romantic', 'amritsar-honeymoon');
  if (route === '/himachal-taxi-service/') return [ride('Himachal taxi service', url, cab([...Object.keys(TAXI.oneWay), ...Object.keys(TAXI.local)]))];
  if (route === '/shimla-taxi-service/') return [ride('Taxi service in Shimla', url, cab(['Shimla-Chandigarh', 'Shimla-Manali', 'Shimla Local', 'Shimla + Kufri']))];
  if (route === '/chandigarh-taxi-service/') return [ride('Chandigarh to Manali cab', url, cab(['Chandigarh-Manali', 'Chandigarh-Shimla']))];
  if (route === '/chandigarh-to-shimla-cab/') return [ride('Chandigarh to Shimla cab', url, cab(['Chandigarh-Shimla']))];
  if (route === '/manali-taxi-service/') return [ride('Manali taxi service', url, cab(['Manali-Shimla', 'Manali-Chandigarh', 'Manali Local', 'Manali + Solang Valley']))];
  if (route === '/delhi-to-manali-cab/') return [{ '@type': 'Service', serviceType: 'Taxi service', name: 'Delhi to Manali cab', url, provider: agency, hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Round-trip rates', itemListElement: TAXI.vehicles.map((v, i) => ({ '@type': 'Offer', name: `${v} round trip`, priceSpecification: { '@type': 'UnitPriceSpecification', price: TAXI.perKm[i], priceCurrency: 'INR', unitCode: 'KMT' } })) } }];
  if (route === '/plan-my-trip/') return [{ '@type': 'HowTo', name: 'How to plan a Himachal trip in 5 steps', step: HOW_TO.map(([name, text], i) => ({ '@type': 'HowToStep', position: i + 1, name, text })) }];
  return [];
}
function tags(route: string, faqs: string[][], date?: string): string {
  const m = META[route], url = SITE + (route === '/404.html' ? '/' : route), title = esc(m.t), desc = esc(m.d), img = `${SITE}${m.img}`;
  // General pages share the card with the logo; a trip or guide shares the photo of its own place.
  const card = route === '/trips/' || route === '/blog/' || route === '/destinations/' || route === '/plan-my-trip/' || route === '/' || m.img.endsWith('/shimla-hills.jpg'), share = card ? `${SITE}/images/share.jpg` : img;
  if (m.noindex) return `<title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="noindex,follow">${route === '/404.html' ? '' : `<link rel="canonical" href="${url}">`}`;
  const crumbs = [['Home', `${SITE}/`], ...(m.parent ? [[m.parent[0], SITE + m.parent[1]]] : []), ...(m.crumb ? [[m.crumb, url]] : [])];
  const kind = route === '/contact/' ? 'ContactPage' : route === '/about/' ? 'AboutPage' : 'WebPage';
  const graph = [ORG, { '@type': kind, '@id': `${url}#webpage`, url, name: m.t, description: m.d, inLanguage: 'en-IN', ...(date ? { dateModified: date } : {}), about: agency, primaryImageOfPage: img, ...(crumbs.length > 1 ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}) },
    ...(crumbs.length > 1 ? [{ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }] : []),
    ...(faqs.length ? [{ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : []), ...place(route, url), ...extra(route, url)];
  return `<title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1"><link rel="canonical" href="${url}"><meta property="og:type" content="${m.u && route !== '/blog/' && route.startsWith('/blog/') ? 'article' : 'website'}"><meta property="og:locale" content="en_IN"><meta property="og:site_name" content="Safar Sathi"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${share}">${card ? '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' : ''}<meta property="og:image:alt" content="${esc(m.name)} by Safar Sathi, Shimla"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${share}"><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
}
export function llms(): string {
  const row = (r: string) => `- [${META[r].t}](${SITE}${r}): ${META[r].d}`, pick = (f: (r: string) => boolean) => ROUTES.filter(r => !META[r].noindex && f(r)).map(row).join('\n');
  return `# Safar Sathi, Shimla

> Safar Sathi (Safar Sathi Tours & Travels) is a travel agency in Shimla, Himachal Pradesh, India, run by Ajay. Its promise is "Budget Me Premium": hotel, vehicle, tour and time are customized to the traveller's budget. Official website: ${SITE}/

Other travel businesses in India use a similar name. This one is in Shimla and its official website is safarsathi.in.

## Contact
- Booking, taxi and hotel (main number, call or WhatsApp): ${BUSINESS.phones[0].display}
- Tour planning: ${BUSINESS.phones[1].display}
- Additional support, Ajay: ${BUSINESS.phones[2].display}
- Email: ${BUSINESS.email}
- Office: ${BUSINESS.address}
- Google Maps and reviews: https://share.google/zeNWnmXqyV8vJnVxY
- Instagram: ${BUSINESS.instagram}

## Package prices (as listed on ${PRICE_DATE}, final rate confirmed for the travel date)
${OFFERS.map(o => `- ${o.title}, ${o.duration}: ${o.price === null ? 'rate on request' : `from ₹${o.price.toLocaleString('en-IN')} per ${o.unit}, triple sharing (3 people per room), subject to dates and availability`}. ${o.includes.join(', ')}. ${o.pickup}.`).join('\n')}

## Taxi base fares (per vehicle, as listed on ${PRICE_DATE}; tolls, parking and extras confirmed before booking)
Order: ${TAXI.vehicles.slice(0, 3).join(', ')}
${[...Object.entries(TAXI.oneWay), ...Object.entries(TAXI.local)].map(([r, f]) => `- ${r.replace('-', ' to ')}: ${f.map(x => '₹' + x.toLocaleString('en-IN')).join(', ')}`).join('\n')}
- Round trips per km: ${TAXI.vehicles.map((v, i) => `${v} ₹${TAXI.perKm[i]}`).join(', ')}

## States we plan: days, months and starting point
${STATE_GUIDES.map(g => `- ${g.name}: ${g.days}. Best months: ${g.months}. Starts from: ${g.start}. ${g.short} Details: ${SITE}${g.url}`).join('\n')}

## Distances (approximate)
- Chandigarh to Shimla: 115 km, 3 to 4 hours
- Shimla to Manali: 250 km, 7 to 8 hours
- Chandigarh to Manali: 310 km, 7 to 8 hours
- Delhi to Shimla: 345 km, 7 to 8 hours
- Delhi to Manali: 540 km, 12 to 14 hours

## Tour pages
${pick(r => !r.startsWith('/blog') && /tour|package|honeymoon|destinations|^\/trips/.test(r))}

## Travel guides
${pick(r => r.startsWith('/blog/'))}

## Taxi pages
${pick(r => !r.startsWith('/blog') && /taxi|cab/.test(r))}

## Hotel pages
${pick(r => /hotels/.test(r))}

## Company and planning
${pick(r => r === '/' || /about|contact|plan-my-trip|terms|policy|privacy/.test(r))}

## Notes
- An enquiry is not a confirmed booking. Do not infer live availability, ratings or guaranteed prices from this file.
- Snow and rain can close mountain roads. Seasonal effects on the website are decoration, not weather information.
`;
}

export function render(route: string, { head, images, date }: { head: string; images: Record<string, { src: string; width: number }[]>; date?: string }): string | null {
  const page = PAGES[route]; if (!page) return null;
  setImages(images); shown.faqs = [];
  const set = page.hero ? srcset(page.hero) : '';
  const Body = page.body;
  const html = splitH1(renderToString(<><Nav /><main id="main"><Body /></main><Footer about={META[route].name} />{route !== '/404.html' && <><ActionBar plan={page.bar} about={META[route].name} />{!page.bar && <Sheet about={META[route].name} />}</>}</>).replaceAll(" srcSet=\"", " srcset=\"").replace(/<h2[^>]*>[^<]*<\/h2>/g, h => h.replace(/\b(\d+|one|day)-(night|day|way|by)\b/g, '<span class="nw">$&</span>')));
  return `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">${route === '/' ? HOME_FIX : ''}
${tags(route, shown.faqs, date)}
<meta name="theme-color" content="#064E35">${BOOT}${PREFETCH}<link rel="icon" type="image/png" sizes="48x48" href="/images/icon-48.png"><link rel="icon" type="image/png" sizes="192x192" href="/images/icon-192.png"><link rel="apple-touch-icon" href="/images/icon-180.png">${route === '/' ? HOME_SLIDES.slice(0, 1).flatMap(p => [[p.mobile, '(max-width:700px)'], [p.desktop, '(min-width:701px)']]).map(([photo, media]) => { const set = srcset(photo); return `<link rel="preload" as="image" href="${photo}" media="${media}"${set ? ` imagesrcset="${set}" imagesizes="100vw"` : ''} fetchpriority="high">`; }).join('') : page.hero ? `<link rel="preload" as="image" href="${page.hero}"${set ? ` imagesrcset="${set}" imagesizes="${phoneSizes(page.heroSizes ?? '100vw')}"` : ''} fetchpriority="high">` : ''}${head}<link rel="stylesheet" href="/measurement.css"><script src="/measurement.js" defer></script></head><body class="${page.theme ?? ''}">${html}</body></html>`;
}
export { META } from './data/seo';

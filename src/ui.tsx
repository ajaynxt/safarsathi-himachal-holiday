import type { ReactNode, CSSProperties } from 'react';
import { Brand } from './brand';
export { Brand };
import { SEASON } from './data/season';
import { BUSINESS, FLEET, wa } from './data/site';

type Variants = Record<string, { src: string; width: number; tiny?: string }[]>;
let images: Variants = {};
export const setImages = (v: Variants) => { images = v; };
export const srcset = (src: string) => (images[src.replace(/^\//, '')] ?? []).map(v => `${v.src} ${v.width}w`).join(', ');

// Phones have very sharp screens. Asking for a slightly smaller picture there looks the same and loads much sooner.
export const phoneSizes = (sizes: string) => sizes.includes('max-width:700px') ? sizes : `(max-width:700px) ${Math.round(Number(/([\d.]+)vw/.exec(sizes)?.[1] ?? 100) * .8)}vw, ${sizes}`;
export function Img({ src, alt, sizes = '100vw', eager, className, style }: { src: string; alt: string; sizes?: string; eager?: boolean; className?: string; style?: CSSProperties }) {
  const v = images[src.replace(/^\//, '')];
  const small = v?.find(x => x.width >= 640) ?? v?.at(-1);
  // A tiny blurred copy sits behind each photo, so its place is never empty.
  const tiny = v?.[0].tiny ? { backgroundImage: `url(${v[0].tiny})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined;
  return <img src={small?.src ?? src} srcSet={v ? srcset(src) : undefined} sizes={v ? phoneSizes(sizes) : undefined} alt={alt} className={className} style={tiny || style ? { ...tiny, ...style } : undefined}
    loading={eager ? 'eager' : 'lazy'} {...{ fetchpriority: eager ? 'high' : undefined }} decoding="async" referrerPolicy={src.startsWith('http') ? 'no-referrer' : undefined} />;
}
const paths: Record<string, string> = {
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  chat: 'M4 20l1.4-4.2A8 8 0 1 1 8.500 18.800z', route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h7a3.500 3.500 0 0 0 0-7H9a3 3 0 0 1 0-6h7',
  moon: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z', car: 'M4 16v-3.500l1.800-5A2 2 0 0 1 7.700 6h8.600a2 2 0 0 1 1.900 1.500l1.800 5V16M4 16h16M4 16v2.500M20 16v2.500M7.500 13h.01M16.500 13h.01', arrow: 'M5 12h14M13 6l6 6-6 6',
  menu: 'M4 7h16M4 12h16M4 17h10', pin: 'M12 21s7-6.500 7-11.500a7 7 0 1 0-14 0C5 14.500 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', star: 'M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.800z',
};
export const Icon = ({ n }: { n: string }) => <svg className="ic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[n]} /></svg>;

export const WA = ({ msg, children, className = 'btn btn-green' }: { msg: string; children: ReactNode; className?: string }) => <a className={className} href={wa(msg)} target="_blank" rel="noopener noreferrer"><Brand n="whatsapp" />{children}</a>;
export const Call = ({ i = 0, className = 'btn btn-glass', children }: { i?: number; className?: string; children?: ReactNode }) => <a className={className} href={`tel:${BUSINESS.phones[i].number}`}><Icon n="phone" />{children ?? BUSINESS.phones[i].display}</a>;

// Public destination pages only; never link to private supplier rates.
const STATE_NAV: [string, string, string][] = [
  ['/himachal-tour-packages/', 'Himachal Pradesh', 'Shimla, Manali, Spiti and more'],
  ['/rajasthan-tour-packages/', 'Rajasthan', 'Jaipur, Udaipur and desert tours'],
  ['/uttar-pradesh-tour-packages/', 'Uttar Pradesh', 'Varanasi, Ayodhya and Agra'],
  ['/goa-tour-packages/', 'Goa', 'Beach holidays and couple trips'],
  ['/andaman-tour-packages/', 'Andaman & Nicobar Islands', 'Port Blair, Havelock and Neil Island'],
  ['/kashmir-tour-packages/', 'Jammu & Kashmir', 'Srinagar, Pahalgam and Gulmarg'],
  ['/ladakh-tour-packages/', 'Ladakh', 'Leh, Nubra and Pangong'],
  ['/kerala-tour-packages/', 'Kerala', 'Munnar and backwaters'],
  ['/uttarakhand-tour-packages/', 'Uttarakhand', 'Rishikesh, Nainital and Char Dham'],
  ['/trips/darjeeling-gangtok/', 'Sikkim & Darjeeling', 'Tea hills and Tsomgo Lake'],
  ['/trips/coorg-mysore/', 'Karnataka', 'Coorg and Mysore'],
  ['/trips/ooty-coonoor/', 'Tamil Nadu', 'Ooty and Coonoor'],
  ['/trips/dwarka-somnath-gir/', 'Gujarat', 'Dwarka, Somnath and Gir'],
  ['/trips/ujjain-omkareshwar-indore/', 'Madhya Pradesh', 'Ujjain and Omkareshwar'],
  ['/trips/meghalaya-shillong-cherrapunji/', 'Meghalaya', 'Shillong and Cherrapunji'],
  ['/odisha-tour-packages/', 'Odisha', 'Puri and Konark — custom quote'],
  ['/trips/amritsar-golden-temple/', 'Punjab', 'Amritsar and the Golden Temple'],
];
export function StateLinks({ hero = false }: { hero?: boolean }) {
  return <nav className={`state-links${hero ? ' state-links-hero' : ''}`} aria-label="Explore tours by state and union territory">
    <div className={hero ? 'state-links-inner' : 'wrap state-links-inner'}>
      <div className="state-links-head"><h2>Explore tours by state &amp; union territory</h2><a href="/destinations/">All destinations <span aria-hidden="true">→</span></a></div>
      <ul>{STATE_NAV.map(([href, name, desc]) => <li key={href}><a href={href} aria-label={`${name}: ${desc}`}>{name}{name === 'Odisha' && <small>Custom quote</small>}</a></li>)}</ul>
    </div>
  </nav>;
}

const NAV: [string, [string, string, string][]][] = [
  ['Tours', [['/trips/', 'All trips', 'By state, mood and map'], ['/shimla-manali-tour/', 'Shimla and Manali', 'The classic 6-day road trip'], ['/spiti-valley-tour/', 'Spiti Valley', 'High villages and monasteries'], ['/himachal-tour-packages/', 'All Himachal tours', 'Routes across the state'], ['/kashmir-tour-packages/', 'Kashmir', 'Couple, group and houseboat plans'], ['/ladakh-tour-packages/', 'Ladakh', 'Leh, Nubra and Pangong'], ['/kerala-tour-packages/', 'Kerala', 'Tea hills and backwaters'], ['/rajasthan-tour-packages/', 'Rajasthan', 'Palaces, desert circuits and honeymoons'], ['/uttar-pradesh-tour-packages/', 'Uttar Pradesh', 'Kashi, Ayodhya and Prayagraj'], ['/uttarakhand-tour-packages/', 'Uttarakhand', 'Rishikesh, Nainital, Char Dham'], ['/goa-tour-packages/', 'Goa', 'Beaches and heritage'], ['/andaman-tour-packages/', 'Andaman', 'Havelock, Neil and island tours'], ['/odisha-tour-packages/', 'Odisha', 'Puri, Konark and Chilika'], ['/honeymoon-packages/', 'Honeymoon', 'Private trips for two'], ['/india-tour-packages/', 'All India tours', 'Beyond the Himalaya']]],
  ['Hotels', [['/shimla-hotels/', 'Shimla', 'Near Mall Road and Kufri'], ['/manali-hotels/', 'Manali', 'Riverside and valley views'], ['/amritsar-hotels/', 'Amritsar', 'Close to the Golden Temple'], ['/srinagar-hotels/', 'Srinagar', 'Hotels and houseboats'], ['/hotels/rajasthan/', 'Rajasthan', 'Heritage and luxury stays'], ['/hotels/jaisalmer/', 'Jaisalmer', 'Compare heritage and luxury options'], ['/hotels/jodhpur/', 'Jodhpur', 'Palatial hotel enquiries'], ['/hotels/bikaner/', 'Bikaner', 'Premium hotel enquiries'], ['/hotels/', 'All hotels', 'Compare every city']]],
  ['Taxi', [['/shimla-taxi-service/', 'Shimla taxi', 'Kufri, Manali, Chandigarh'], ['/chandigarh-to-shimla-cab/', 'Chandigarh to Shimla cab', 'From ₹2,800 one way'], ['/chandigarh-taxi-service/', 'Chandigarh to Manali cab', 'From ₹5,000 one way'], ['/delhi-to-manali-cab/', 'Delhi to Manali cab', 'From ₹18 per km'], ['/manali-taxi-service/', 'Manali taxi', 'Solang and transfers'], ['/himachal-taxi-service/', 'All fares', 'Every route and vehicle']]],
  ['Destinations', [...STATE_NAV, ['/destinations/', 'All destinations', 'Explore more regions and custom trips']]],
];

export function Nav() {
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="nav"><div className="nav-in glass">
      <a className="logo" href="/" aria-label="Safar Sathi home"><img src="/images/logo.png" srcSet={srcset('/images/logo.png') || undefined} sizes="120px" alt="Safar Sathi" width="120" height="60" /></a>
      <nav aria-label="Main">{NAV.map(([t, items]) => <details key={t}><summary>{t}</summary><div className="mega"><ul>{items.map(([h, n, d]) => <li key={h}><a href={h}><b>{n}</b><span>{d}</span></a></li>)}</ul></div></details>)}
        <a href="/blog/">Blog</a><a href="/about/">About</a><a href="/contact/">Contact</a></nav>
      <a className="nav-call" href={`tel:${BUSINESS.phones[0].number}`} aria-label={`Call ${BUSINESS.phones[0].display}`}><Icon n="phone" /><span>{BUSINESS.phones[0].display}</span></a>
      <a className="btn btn-main nav-cta" href="/plan-my-trip/">Plan my trip</a>
      <button className="nav-menu" type="button" data-menu-open aria-label="Open menu" aria-haspopup="dialog"><Icon n="menu" /></button>
    </div></header>
    <dialog id="menu" className="drawer" aria-label="Menu">
      <div className="drawer-in"><button className="drawer-x" type="button" data-close aria-label="Close menu">×</button>
        <a className="drawer-home" href="/">Home</a>
        {NAV.map(([t, items]) => <details key={t}><summary>{t}</summary><ul>{items.map(([h, n]) => <li key={h}><a href={h}>{n}</a></li>)}</ul></details>)}
        <a href="/blog/">Blog</a><a href="/about/">About us</a><a href="/contact/">Contact</a>
        <a className="btn btn-main" href="/plan-my-trip/">Plan my trip</a><Call className="btn btn-line" />
      </div></dialog>
  </>;
}

const MORE: [string, string][] = [['/shimla-manali-package-from-mumbai/', 'Shimla Manali from Mumbai'], ['/shimla-manali-package-from-bengaluru/', 'Shimla Manali from Bengaluru'], ['/shimla-manali-package-from-ahmedabad/', 'Shimla Manali from Ahmedabad'], ['/blog/', 'Travel blog'], ['/plan-my-trip/', 'Plan my trip'], ['/about/', 'About us'], ['/contact/', 'Contact']];
const POLICY: [string, string][] = [['/terms/', 'Booking terms'], ['/cancellation-policy/', 'Cancellation'], ['/refund-policy/', 'Refunds'], ['/privacy/', 'Privacy']];
export function Footer({ about }: { about: string }) {
  const [main, ...rest] = BUSINESS.phones;
  return <footer className="foot"><div className="wrap">
    <div className="foot-call"><div><p className="foot-tag">Budget Me Premium. Jo Aayega, Ghum Ke Jayega.</p><a className="foot-main" href={`tel:${main.number}`}>{main.display}</a><p>Call or WhatsApp for hotel, taxi and tour booking</p></div>
      <div className="foot-act"><WA msg={`Hello Safar Sathi, I would like to enquire about: ${about}.`}>WhatsApp</WA><Call className="btn btn-main">Call now</Call><a className="btn btn-glass" href={BUSINESS.directions} target="_blank" rel="noopener noreferrer"><Brand n="maps" />Get directions</a><a className="btn btn-glass" href={BUSINESS.maps} target="_blank" rel="noopener noreferrer"><Brand n="google" />Read Google reviews</a><a className="btn btn-glass" href={BUSINESS.writeReview} target="_blank" rel="noopener noreferrer"><Brand n="google" />Write a review</a></div></div>
    <div className="foot-top">
      <div><a className="foot-logo" href="/"><img src="/images/logo.png" srcSet={srcset('/images/logo.png') || undefined} sizes="150px" alt="Safar Sathi" width="150" height="75" loading="lazy" /></a>
        <p>Safar Sathi, Shimla (safarsathi.in) is a travel agency run by Ajay. Budget Me Premium: customized accommodation, transport, itineraries and dates.</p>
        <p className="foot-addr"><Icon n="pin" />{BUSINESS.address}</p></div>
      {NAV.map(([t, items]) => <nav key={t} aria-label={`${t} pages`}><h2>{t}</h2><ul>{items.map(([h, n]) => <li key={h}><a href={h}>{n}</a></li>)}</ul></nav>)}
      <nav aria-label="More pages"><h2>More</h2><ul>{MORE.map(([h, n]) => <li key={h}><a href={h}>{n}</a></li>)}</ul></nav>
    </div>
    <ul className="foot-phones">{rest.map(p => <li key={p.number}><a href={`tel:${p.number}`}>{p.display}</a><span>{p.role}</span></li>)}<li><a href={`mailto:${BUSINESS.email}`}><Brand n="gmail" />{BUSINESS.email}</a><span>Email</span></li><li><a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer"><Brand n="instagram" />{BUSINESS.instagramHandle}</a><span>Instagram</span></li></ul>
    <details className="credits"><summary>Photo credits</summary><ul><li><a href="/media-licenses.html">Media licenses</a></li></ul></details>
    <button type="button" className="season-toggle" data-season-toggle aria-pressed="true" hidden><span>Seasonal effects: on</span></button><div className="foot-end"><p>© 2026 Safar Sathi, Shimla. All rights reserved.</p><p className="foot-pol">{POLICY.map(([h, n]) => <a key={h} href={h}>{n}</a>)}</p><p>Website by <a href="https://ajaynxt.com" target="_blank" rel="noopener noreferrer">AJAYNXT</a></p></div>
  </div></footer>;
}
export const ActionBar = ({ plan = '/plan-my-trip/', about }: { plan?: string; about: string }) => <div className="bar glass"><a href={`tel:${BUSINESS.phones[0].number}`}><Icon n="phone" />Call</a><a href={wa(`Hello Safar Sathi, I would like to enquire about: ${about}.`)} target="_blank" rel="noopener noreferrer"><Brand n="whatsapp" />WhatsApp</a><a className="bar-main" href={plan} data-sheet={plan === '/plan-my-trip/' ? '' : undefined}><Icon n="route" />Enquire</a></div>;

// Quick enquiry that slides up on phones. Without JavaScript the button still opens the planner page.
export const Sheet = ({ about }: { about: string }) => <dialog id="enquire" className="sheet" aria-label="Quick enquiry"><div className="sheet-in"><div className="sheet-top"><p className="sheet-title">Tell us your plan</p><button type="button" data-close aria-label="Close enquiry">×</button></div><EnquiryForm about={about} /><p className="sheet-more"><a href="/plan-my-trip/">Build a detailed plan instead</a></p></div></dialog>;
export const EnquiryForm = ({ about = '' }: { about?: string }) => <form className="panel-form" data-wa={`Hello Safar Sathi, I have a travel enquiry${about ? ` about ${about}` : ''}.`}><label className="f">Your name<input name="Name" required autoComplete="name" /></label><label className="f">Phone number<input name="Phone" type="tel" required autoComplete="tel" pattern="[0-9+\s\-]{8,16}" title="Enter a valid phone number" /></label><label className="f">Travel date<input name="Travel date" type="date" /></label><label className="f">Travellers<input name="Travellers" type="number" min="1" max="60" defaultValue="2" /></label><label className="f wide">Where do you want to go?<input name="Destination" placeholder="Shimla, Manali, Spiti…" /></label><button className="btn btn-main wide" type="submit"><Brand n="whatsapp" />Send on WhatsApp</button><p className="hint wide" data-status role="status">Opens WhatsApp with your message. An enquiry is not a booking.</p></form>;

export const Crumbs = ({ items }: { items: [string, string?][] }) => <nav className="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>{items.map(([n, h]) => <li key={n}>{h ? <a href={h}>{n}</a> : <span aria-current="page">{n}</span>}</li>)}</ol></nav>;

// Questions shown on a page are collected here, so the search data always matches the visible text.
export const shown: { faqs: string[][] } = { faqs: [] };
export function Faqs({ items, open }: { items: string[][]; open?: boolean }) {
  shown.faqs.push(...items);
  return <div className="faqs">{items.map(([q, a], i) => <details key={q} open={open && i === 0}><summary><h3>{q}</h3></summary><p>{a}</p></details>)}</div>;
}
// Moving Himalayan winter scene in four drawn layers. The snow comes from the seasonal engine and always falls here.
export const SnowScene = () => <div className="snow-scene" data-place="himachal" data-kind="snow" aria-hidden="true">{['peaks-far', 'peaks', 'forest', 'village'].map((n, i) => <img key={n} className={`sc-${i}`} src={`/images/scene/${n}.svg`} alt="" width="1600" height="900" loading="lazy" decoding="async" />)}<i className="sc-mist" /></div>;
export function Cta({ title, text, msg, image, label = 'Get a travel quote', place }: { place?: string; title: string; text: string; msg: string; image?: string; label?: string }) {
  return <section className="cta" data-place={image ? place : undefined}>{image ? <Img src={image} alt="" sizes="100vw" /> : <SnowScene />}<div className="wrap"><div className="cta-in glass-dark"><h2>{title}</h2><p>{text}</p><div className="actions"><WA msg={msg} className="btn btn-main">{label}</WA><a className="btn btn-glass" href="/plan-my-trip/">Build my own plan</a></div></div></div></section>;
}

// The date sits under every price. Change it in data/seo.ts whenever rates are checked again.
export const RateNote = ({ className = 'fine' }: { className?: string }) => <p className={`rate-note ${className}`}>Advertised starting rates are indicative. Your final rate is confirmed for your dates and requirements. <b>Share your budget for a personalized quotation.</b></p>;
// A tappable outline of the route, drawn from real coordinates. Google Maps opens the live road map.
export function RouteMap({ stops, title }: { stops: [string, number, number, string][]; title: string }) {
  const la = stops.map(x => x[1]), lo = stops.map(x => x[2]), k = Math.cos((Math.max(...la) + Math.min(...la)) / 2 * Math.PI / 180);
  const w = (Math.max(...lo) - Math.min(...lo)) * k || .1, h = Math.max(...la) - Math.min(...la) || .1, z = Math.min(300 / w, 320 / h), W = 480, H = 420;
  const at = stops.map(([, a, o]) => [W / 2 + ((o - (Math.max(...lo) + Math.min(...lo)) / 2) * k) * z, H / 2 - (a - (Math.max(...la) + Math.min(...la)) / 2) * z]);
  const d = at.map(([x, y], i) => { if (!i) return `M${x.toFixed(1)} ${y.toFixed(1)}`; const [px, py] = at[i - 1], bend = i % 2 ? 22 : -22; return `Q${((px + x) / 2 + bend).toFixed(1)} ${((py + y) / 2).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`; }).join('');
  const enc = encodeURIComponent, g = `https://www.google.com/maps/dir/?api=1&origin=${enc(stops[0][0])}&destination=${enc(stops.at(-1)![0])}${stops.length > 2 ? `&waypoints=${enc(stops.slice(1, -1).map(x => x[0]).join('|'))}` : ''}`;
  return <div className="rmap" data-map><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${stops.map(x => x[0]).join(', ')}`}><path className="r-hill" d="M0 360L90 250l60 60 90-150 80 110 60-70 100 160v60H0Z" /><path className="r-line" d={d} pathLength={1} />{at.map(([x, y], i) => <g key={i} data-stop={i} className={i ? '' : 'on'}><circle cx={x} cy={y} r="22" className="r-hit" /><circle cx={x} cy={y} r="8" className="r-dot" /><text x={x + 16} y={y + 5}>{stops[i][0]}</text></g>)}</svg>
    <div><h3>{title}</h3><ol>{stops.map(([n, , , t], i) => <li key={i}><button type="button" data-stop={i} aria-pressed={i === 0}><b>{n}</b><span>{t}</span></button></li>)}</ol><a className="btn btn-line" href={g} target="_blank" rel="noopener noreferrer"><Brand n="maps" />Open live map in Google Maps</a></div></div>;
}

// The seasonal booking banner. A few lines in the page head choose the words before the first paint, so nothing jumps.
export const Season = ({ place, plan = '/plan-my-trip/' }: { place: string; plan?: string }) => <aside className="season" data-place={place} data-fx="0.55" aria-label="Seasonal travel" data-name={SEASON.places[place].name} data-tone={['amritsar', 'chandigarh', 'kerala'].includes(place) ? 'warm' : undefined}><div className="wrap"><div><p className="greet" /><h2 /><p className="s-text" /></div><div className="season-act"><a className="btn btn-main" href={plan}>Plan my trip</a><button type="button" className="season-toggle" data-season-toggle aria-pressed="true" hidden><span>Seasonal effects: on</span></button></div></div><script dangerouslySetInnerHTML={{ __html: 'window.safarSeason&&safarSeason.fill(document.currentScript.parentNode)' }} /></aside>;

// The altitude of the road, stop by stop: the one drawing every route page shares.
export function Profile({ points, label }: { points: [string, number][]; label: string }) {
  const W = 1000, H = 300, L = 60, R = 60, T = 62, B = 46;
  const max = Math.max(...points.map(p => p[1])), min = Math.min(...points.map(p => p[1])), span = Math.max(300, max - min);
  const xy = points.map(([, m], i) => [L + (W - L - R) * (points.length > 1 ? i / (points.length - 1) : .5), T + (H - T - B) * (1 - (m - min) / span)]);
  const line = xy.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [px, py] = xy[i - 1], c = (x - px) / 2; return `C${px + c} ${py} ${x - c} ${y} ${x} ${y}`; }).join('');
  return <figure className="profile" tabIndex={0} aria-label={`${label}. Scroll sideways on small screens.`}><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label}: ${points.map(([n, m]) => `${n} ${m} metres`).join(', ')}`}>
    <path className="p-area" d={`${line}L${xy.at(-1)![0]} ${H - B + 22}L${xy[0][0]} ${H - B + 22}Z`} /><path className="p-line" pathLength={1} d={line} />
    {xy.map(([x, y], i) => <g key={i}><line x1={x} x2={x} y1={y + 8} y2={H - B + 22} className="p-drop" /><circle cx={x} cy={y} r="6" /><text x={x} y={y - 32} className="p-name">{points[i][0]}</text><text x={x} y={y - 15} className="p-alt">{points[i][1].toLocaleString('en-IN')} m</text></g>)}
  </svg><figcaption>{label}. Altitudes are approximate.</figcaption></figure>;
}
export const Days = ({ items, className = '' }: { items: string[]; className?: string }) => <ol className={`days ${className}`}>{items.map((x, i) => { const m = /^Day (\d+):\s*(.*)$/.exec(x); return <li key={i}><span className="day">{m ? `Day ${m[1]}` : `Step ${i + 1}`}</span><p>{(t => t[0].toUpperCase() + t.slice(1))(m ? m[2] : x)}</p></li>; })}</ol>;
export const Gallery = ({ photos, set, className = '' }: { photos: string[]; set: string; className?: string }) => <div className={`gallery ${className}`}>{photos.map((p, i) => <a key={p} href={p} data-photo={`${set} stay photo ${i + 1}`} data-set={set}><Img src={p} alt={`${set} hotel booking photo ${i + 1}`} sizes="(max-width:700px) 36vw, 25vw" /></a>)}</div>;
const VEHICLE: Record<string, [string, number, number]> = { Hatchback: ['M4 15v-3l5-1 4-4h8l5 5v3h-1M4 15h2m7 0h6', 9, 22], Sedan: ['M2 15v-3l6-1 5-4h9l6 4 6 1v3h-3M2 15h4m7 0h11', 9, 27], 'SUV / MUV': ['M2 15v-4l6-1 4-5h17l3 5v5h-2M2 15h4m7 0h10M20 5v5', 9, 26], Group: ['M3 15V5q0-2 2-2h26l4 6v6h-3M3 15h3m7 0h12M3 9h31M12 3v6M21 3v6', 9, 28] };
const VehicleIcon = ({ t }: { t: string }) => { const [d, a, b] = VEHICLE[t]; return <svg className="v-ic" viewBox="0 0 38 19" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /><circle cx={a} cy="15" r="3" /><circle cx={b} cy="15" r="3" /></svg>; };
export const Fleet = ({ items = FLEET }: { items?: typeof FLEET }) => <div className="fleet">{items.map(v => <article key={v.name}><Img src={`/images/fleet/${v.image}`} alt={`${v.name}, example vehicle`} sizes="(max-width:700px) 60vw, 300px" /><div><h3>{v.name}<VehicleIcon t={v.type} /></h3><p>{v.use}</p><dl><div><dt>Seats</dt><dd>{v.seats}</dd></div><div><dt>Luggage</dt><dd>{v.bags}</dd></div></dl><p className="fleet-foot">{v.rate ? <strong>₹{v.rate}/km <small>round trip</small></strong> : <strong>Get a quote</strong>}<a href={wa(`Hello Safar Sathi, I would like to enquire about the ${v.name} for my trip.${v.rate ? ` Displayed round-trip rate: ₹${v.rate}/km. Please confirm final fare.` : ''}`)} target="_blank" rel="noopener noreferrer" aria-label={`Enquire about ${v.name} on WhatsApp`}>Enquire</a></p></div></article>)}</div>;

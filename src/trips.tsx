import { marked } from 'marked';
import rajasthan from './content/rajasthan.json';
import { GEO, HOMES, roadKm } from './data/geo';
import { EXTRA_MAP_TRIPS, type MapTrip } from './data/map-catalog';
import { META, type Meta } from './data/seo';
import { BUSINESS, inr, wa } from './data/site';
import { Brand, Call, Crumbs, Cta, Days, Faqs, Icon, Img, StateLinks, WA } from './ui';

// Every .md file in content/trips is a trip. Saving a new file there is enough: its page, the cards on the home page, the moods,
// the map, the list of all trips, search data and sitemap all read this list. A file with "page:" is only a card for a page that already exists.
export interface Stop { name: string; nights: number; km: number }
export interface Trip { slug: string; url: string; own: boolean; title: string; card: string; metaTitle: string; h1: string; description: string; keyword: string; state: string; moods: string[]; order: number; days: number; nights: number; stops: Stop[]; km: number; rate: number | null; rateUnit: string; rateNote: string; best: string; image: string; alt: string; updated: string; answer: string; plan: string[]; html: string; faqs: [string, string][] }
const files = import.meta.glob('../content/trips/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const STATES = ['Himachal', 'Kashmir', 'Ladakh', 'Uttarakhand', 'Rajasthan', 'Goa', 'Kerala'];
function read(path: string, raw: string): Trip {
  const slug = path.split('/').pop()!.replace('.md', ''), m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(raw); if (!m) throw new Error(`Trip ${slug}: the details between --- lines are missing`);
  const f = Object.fromEntries(m[1].split('\n').filter(Boolean).map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })) as Record<string, string>, own = !f.page;
  for (const k of ['title', 'card', 'state', 'moods', 'days', 'route', 'best', ...(own ? ['metaTitle', 'h1', 'description', 'keyword', 'updated'] : [])]) if (!f[k]) throw new Error(`Trip ${slug}: "${k}" is missing`);
  // "Chandigarh > 115 Shimla (2) > 16 Kufri": kilometres from the stop before, then the place, then the nights there.
  const stops = f.route.split('>').map(x => { const [, km, name, n] = /^\s*(\d+\s+)?(.*?)\s*(?:\((\d+)\))?\s*$/.exec(x)!; if (!GEO[name]) throw new Error(`Trip ${slug}: add "${name}" to src/data/geo.ts`); return { name, km: Number(km ?? 0), nights: Number(n ?? 0) }; });
  const days = Number(f.days), nights = stops.reduce((a, s) => a + s.nights, 0); if (nights !== days - 1) throw new Error(`Trip ${slug}: ${days} days need ${days - 1} nights, the route has ${nights}`);
  const [main, qs = ''] = m[2].split(/^## Questions\n/m), plan = [...main.matchAll(/^- (Day \d+: .*)$/gm)].map(x => x[1]), [answer, ...rest] = main.replace(/^## Day by day\n[\s\S]*?(?=^## )/m, '').trim().split('\n\n');
  if (own && plan.length !== days) throw new Error(`Trip ${slug}: ${days} days, but ${plan.length} in the day plan`);
  return { slug, own, url: f.page ?? `/trips/${slug}/`, title: f.title, card: f.card, metaTitle: f.metaTitle, h1: f.h1, description: f.description, keyword: f.keyword, state: f.state, moods: f.moods.split(',').map(x => x.trim()), order: Number(f.order ?? 99), days, nights, stops, km: stops.reduce((a, s) => a + s.km, 0), rate: f.rate ? Number(f.rate) : null, rateUnit: f.rateUnit ?? 'per person', rateNote: f.rateNote ?? 'per person', best: f.best, image: f.image, alt: f.alt, updated: f.updated, answer, plan,
    html: (marked.parse(rest.join('\n\n'), { async: false }) as string), faqs: qs.split(/^### /m).slice(1).map(x => { const i = x.indexOf('\n'); return [x.slice(0, i).trim(), x.slice(i).trim().replace(/\s+/g, ' ')] as [string, string]; }) };
}
const rank = (s: string) => STATES.includes(s) ? STATES.indexOf(s) : 99;
// Rajasthan tours keep their own pages and rates in content/rajasthan.json. The ones named here also join the cards, moods and map.
const RAJ: [string, string][] = [['SH-01', 'Heritage, Weekend, Family'], ['SH-02', 'Slow, Weekend, Honeymoon'], ['SH-03', 'Pilgrimage, Heritage, Family'], ['SH-08', 'Adventure, Friends, Heritage'], ['SH-12', 'Heritage, Family'], ['SH-14', 'Heritage, Adventure'], ['HM-02', 'Honeymoon, Slow'], ['HM-03', 'Honeymoon, Heritage'], ['SH-06', 'Heritage, Slow'], ['SH-05', 'Adventure, Family'], ['SH-10', 'Heritage, Family'], ['SH-17', 'Heritage, Friends']];
const rajTrips = (): Trip[] => RAJ.map(([id, moods], i) => { const p = rajasthan.tours.find(x => x.id === id); if (!p?.days) throw new Error(`Rajasthan tour ${id} is missing or has no day count`); const names = p.route.map(x => [x.destination, x.nights] as [string, number]); if (p.drop !== names.at(-1)![0]) names.push([p.drop, 0]); const stops = names.map(([name, nights], j) => ({ name, nights, km: j ? roadKm(names[j - 1][0], name) : 0 }));
  return { slug: p.slug, own: false, url: `/rajasthan-tour-packages/${p.slug}/`, title: p.title, card: p.summary, metaTitle: '', h1: '', description: '', keyword: '', state: 'Rajasthan', moods: moods.split(', '), order: i, days: p.days, nights: p.nights, stops, km: stops.reduce((a, s) => a + s.km, 0), rate: p.start, rateUnit: p.honeymoon ? 'per couple' : 'per person, group of 6', rateNote: '', best: 'October to March', image: p.photo, alt: `${p.title}: ${p.route.map(x => x.destination).join(', ')}`, updated: '', answer: '', plan: [], html: '', faqs: [] }; });
export const TRIPS: Trip[] = [...Object.entries(files).map(([p, r]) => read(p, r)), ...rajTrips()].sort((a, b) => rank(a.state) - rank(b.state) || a.order - b.order || a.slug.localeCompare(b.slug));
const states = [...new Set(TRIPS.map(t => t.state))];
const MAP_IMG = '/images/map/himalaya.webp', ALL: [string, string] = ['All trips', '/trips/'];
export const TRIP_META: Record<string, Meta> = {
  '/trips/': { t: 'Trip Packages in India by State and Mood | Safar Sathi', d: 'Explore India tour packages by state and mood, including Himachal, Rajasthan, Goa, Uttar Pradesh and Andaman. Compare itineraries and request a quote.', k: ['trip packages in india'], crumb: 'All trips', img: '/images/scenery/solang-camera.jpg', name: 'trip' },
  ...Object.fromEntries(TRIPS.filter(t => t.own).map(t => [t.url, { t: t.metaTitle, d: t.description, k: [t.keyword], crumb: t.title, parent: ALL, img: t.image || MAP_IMG, name: t.title }])),
};
Object.assign(META, TRIP_META);

const long = (t: Trip) => t.nights ? `${t.nights} nights, ${t.days} days` : `${t.days} days`;
const nightStops = (t: Trip) => t.stops.filter(s => s.nights).map(s => s.name).filter((x, i, a) => a.indexOf(x) === i);
const Rate = ({ t }: { t: Trip }) => t.rate === null ? <span className="t-rate">Rate for your dates</span> : <span className="t-rate"><b>From {inr(t.rate)}</b> {t.rateUnit}</span>;
const lon = (x: number) => (x - 72.5) / 9 * 1800, lat = (y: number) => (36 - y) / 7.5 * 1500;
// A trip without its own photo shows its piece of our map with the route on it. A photo of another place is never used.
function RoutePic({ t }: { t: Trip }) {
  const p = t.stops.map(s => [lon(GEO[s.name][1]), lat(GEO[s.name][0])]), xs = p.map(a => a[0]), ys = p.map(a => a[1]), w = Math.max((Math.max(...xs) - Math.min(...xs)) * 1.9 + 90, (Math.max(...ys) - Math.min(...ys) + 70) * 4 / 3), h = w * 3 / 4, x = (Math.max(...xs) + Math.min(...xs)) / 2 - w / 2, y = (Math.max(...ys) + Math.min(...ys)) / 2 - h / 2, u = w / 100;
  const d = p.map(([X, Y], i) => { if (!i) return `M${X.toFixed(1)} ${Y.toFixed(1)}`; const [a, b] = p[i - 1]; return `Q${((a + X) / 2 + (b - Y) * .16).toFixed(1)} ${((b + Y) / 2 + (X - a) * .16).toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)}`; }).join(''), first = (i: number) => t.stops.findIndex(s => s.name === t.stops[i].name) === i, named: number[][] = [];
  return <svg className="t-route" viewBox={`${x.toFixed(0)} ${y.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}`} role="img" aria-label={`Route map: ${t.stops.map(s => s.name).join(', ')}`} preserveAspectRatio="xMidYMid slice"><image href={MAP_IMG} width="1800" height="1500" /><path d={d} fill="none" stroke="#fff" strokeWidth={u * 2} strokeLinejoin="round" /><path d={d} fill="none" stroke="#ff8a1c" strokeWidth={u * 1.1} strokeLinejoin="round" />
    {t.stops.map((s, i) => { if (!first(i) || !(s.nights || i === 0)) return null; const [X, Y] = p[i], left = X > x + w * .62 || p.some(([a, b], j) => j !== i && first(j) && t.stops[j].nights && a > X && a - X < u * 30 && Math.abs(b - Y) < u * 7), show = named.every(([a, b]) => Math.abs(b - Y) > u * 6.5 || Math.abs(a - X) > u * 34); if (show) named.push([X, Y]); return <g key={i}><circle cx={X} cy={Y} r={u * 2} fill={s.nights ? '#fff' : '#ff8a1c'} stroke="#064e35" strokeWidth={u * .9} />{show && <text x={X + (left ? -u * 4 : u * 4)} y={Y + u * 1.7} textAnchor={left ? 'end' : 'start'} fontSize={u * 5} fontWeight="750" fill="#fff" stroke="#053c2b" strokeWidth={u * 1.3} paintOrder="stroke" strokeLinejoin="round">{s.name}</text>}</g>; })}</svg>;
}
const Pic = ({ t, sizes, eager }: { t: Trip; sizes: string; eager?: boolean }) => t.image ? <Img src={t.image} alt={t.alt} sizes={sizes} eager={eager} /> : <RoutePic t={t} />;
const Card = ({ t, group, H = 'h3' }: { t: Trip; group?: boolean; H?: 'h2' | 'h3' }) => <article className="t-card" data-state={t.state} {...(group ? { 'data-group': 'trips', 'data-tags': [t.state, ...t.moods].join(',') } : {})}>
  <div className="t-pic"><Pic t={t} sizes="(max-width:700px) 62vw, 280px" /></div><H><a href={t.url}>{t.title}</a></H><p className="t-len">{long(t)}</p><p className="t-via">{nightStops(t).join(', ')}</p><Rate t={t} /></article>;

/** Home page: one line of small cards. A state button brings its trips into view, and the line moves on by itself until someone touches it. */
export const StateTrips = () => <section className="sec ivory" id="trips"><div className="wrap"><div className="head"><h2>Choose a state, see its trips</h2><p>Pick a state or drag the cards. Each trip opens on its own page with the day plan, route and details.</p></div>
  <div className="t-bar"><div className="filter" role="group" aria-label="Go to a state" data-states>{states.map((s, i) => <button type="button" key={s} data-value={s} aria-pressed={i === 0}>{s}</button>)}</div><button type="button" className="t-play" data-roll hidden aria-pressed="true"><span>Pause</span></button></div>
  <div className="t-rail" tabIndex={0} role="region" aria-label="Trips by state, scroll sideways">{states.flatMap(s => TRIPS.filter(t => t.state === s).slice(0, 8)).map(t => <Card key={t.slug} t={t} />)}</div>
  <div className="actions"><a className="btn btn-green" href="/trips/">See all {TRIPS.length} trips</a><WA className="btn btn-line" msg="Hello Safar Sathi, I would like a trip that is not on your website. Please help me plan it.">Ask for another place</WA></div><p className="fine">Not sure where to go? <a href="/destinations/">Read short notes on ten regions of India</a>.</p></div></section>;

const S = '/images/scenery/', T = '/images/travel-hero/';
const MOODS: [string, string, string, string, string][] = [
  ['Snow', 'Snow on the ground', 'December to February is the best chance. Nobody can promise a date, so we keep the plan flexible.', T + 'snow-trekking.webp', 'Trekkers walking through fresh snow in the mountains'],
  ['Honeymoon', 'Just the two of us', 'A private cab, fewer hotel changes and evenings with nothing planned.', T + 'kashmir-shikara.webp', 'Shikara boat on a lake in Kashmir'],
  ['Family', 'Everyone together', 'Short drives, rooms close to each other and something for every age.', S + 'shimla-ridge.jpg', 'Evening on the Ridge in Shimla'],
  ['Friends', 'A loud car full of friends', 'Shared rooms, long evenings and a budget that everybody can manage.', S + 'goa-camera.jpg', 'Sunset over the sea at Colva Beach in Goa'],
  ['Adventure', 'Something harder', 'High roads, thin air and villages at the end of them. Best with a few spare days.', S + 'key-monastery.jpg', 'Key Monastery against the mountains of Spiti Valley'],
  ['Slow', 'Nowhere to be', 'Forest walks, river sounds and two nights where others stay one.', S + 'sangla-snow.jpg', 'Snow on the mountains above Sangla in Kinnaur'],
  ['Pilgrimage', 'A journey for darshan', 'Unhurried temple visits, with the quieter hours kept for elders.', '/images/rajasthan/pushkar.webp', 'Pushkar lake and its ghats in Rajasthan'],
  ['Heritage', 'Forts and old cities', 'Palaces in the morning, bazaars in the evening. Cooler months are far more comfortable.', '/images/rajasthan/jodhpur.webp', 'Jodhpur in Rajasthan'],
  ['Weekend', 'A short escape from routine', 'Close to Chandigarh, with more time out of the car than in it.', S + 'shimla-hills.jpg', 'Shimla town on forested hills'],
];
/** Home page: the mood is the button, and one picture with its trips answers it. */
export const MoodTrips = () => <section className="sec mood" id="mood"><div className="wrap"><div className="head"><h2>What do you feel like?</h2></div><div className="mood-in">
  <div className="mood-list" role="group" aria-label="Choose a mood">{MOODS.map(([k, n], i) => <button type="button" key={k} data-mood={k} aria-pressed={i === 0} aria-controls={`mood-${k.toLowerCase()}`}>{n}</button>)}</div>
  <div className="mood-out">{MOODS.map(([k, n, text, img, alt], i) => <div key={k} id={`mood-${k.toLowerCase()}`} data-mood-panel={k} hidden={i > 0}><div className="mood-pic"><Img src={img} alt={alt} sizes="(max-width:900px) 100vw, 640px" /></div><p>{text}</p><ul aria-label={`Trips for: ${n}`}>{TRIPS.filter(t => t.moods.includes(k)).sort((a, b) => a.moods.indexOf(k) - b.moods.indexOf(k)).slice(0, 3).map(t => <li key={t.slug}><a href={t.url}><b>{t.title}</b><span>{long(t)}</span></a></li>)}</ul></div>)}</div></div></div></section>;

// Reuse existing road-distance routes; add every newly published itinerary to the same 2D/3D map.
const MAP_TRIPS: MapTrip[] = [...TRIPS, ...EXTRA_MAP_TRIPS.filter(t => !TRIPS.some(x => x.slug === t.slug))];
const mapLength = (t: MapTrip) => t.label ?? (t.days ? (t.nights ? `${t.nights} nights, ${t.days} days` : `${t.days} days`) : 'Custom duration');
const mapData = (list: MapTrip[]) => ({ homes: HOMES.map(n => [n, GEO[n][0], GEO[n][1]]), trips: list.map(t => ({ id: t.slug, title: t.title, url: t.url, state: t.state, len: mapLength(t), km: t.km, keywords: t.keywords, note: t.note, stops: t.stops.map(s => [s.name, GEO[s.name][0], GEO[s.name][1], s.nights, s.km, s.transfer ?? null]) })) });
const Legs = ({ t }: { t: MapTrip }) => <ol className="m-legs" data-legs>{t.stops.map((s, i) => <li key={i}><button type="button" data-leg={i}><b>{s.name}</b><span>{[i ? (s.transfer ?? (s.km !== null ? `${s.km} km` : '')) : 'Start', s.nights ? `${s.nights} ${s.nights > 1 ? 'nights' : 'night'}` : s.nights === null ? 'Stay to confirm' : i && i < t.stops.length - 1 ? 'visit' : i ? 'trip ends' : ''].filter(Boolean).join(', ')}</span></button></li>)}</ol>;
export const TripMap = ({ list, page }: { list: MapTrip[]; page?: boolean }) => <div className="tmap" data-trip-map>
  <div className="m-side"><div className="m-pick">{!page && <label className="f">Search a city or trip<input type="search" data-map-search list="map-search-cities" placeholder="Jaipur, Goa, Port Blair…" autoComplete="off" /><datalist id="map-search-cities">{[...new Set([...list.map(t => t.state), ...HOMES])].sort((a,b)=>a.localeCompare(b)).map(n=><option key={n} value={n}/>)}</datalist><span className="m-search-count" data-map-count role="status">{list.length} routes</span></label>}{!page && <label className="f">Trip<select data-map-trip>{[...new Set(list.map(t => t.state))].map(s => <optgroup key={s} label={s}>{list.filter(t => t.state === s).map(t => <option key={t.slug} value={t.slug}>{t.title}</option>)}</optgroup>)}</select></label>}
    <label className="f">Coming from<input data-map-home list="map-origin-cities" placeholder="Search your city" autoComplete="off" /><datalist id="map-origin-cities">{HOMES.map(n => <option key={n} value={n}/>)}</datalist></label></div>
    <p className="m-sum" data-map-sum aria-live="polite"><b>{mapLength(list[0])}</b>{list[0].km !== null ? `, about ${list[0].km.toLocaleString('en-IN')} km by road` : ' · exact distance on request'}</p><p className="m-home" data-map-note hidden={!list[0].note}>{list[0].note}</p><p className="m-home" data-map-from hidden /><Legs t={list[0]} />
    {!page && <a className="btn btn-green" data-map-open href={list[0].url}>Open this trip</a>}</div>
  <div className="m-stage" data-stage><p className="m-wait" data-map-wait>The map opens here.</p>
    <div className="m-tools" hidden data-map-tools><div className="m-mode" role="group" aria-label="Map view"><button type="button" data-view="2" aria-pressed="false">2D</button><button type="button" data-view="3" aria-pressed="true">3D</button></div>
      <div className="m-zoom" role="group" aria-label="Move the map">{[['in', 'Zoom in', 'M10 4v12M4 10h12'], ['out', 'Zoom out', 'M4 10h12'], ['turn', 'Turn the map', 'M15.500 10a5.500 5.500 0 1 1-2-4.200M13.800 2.500v3.600h-3.600'], ['fit', 'Show the whole route', 'M4 8V4h4M12 4h4v4M16 12v4h-4M8 16H4v-4'], ['full', 'Full screen', 'M8 12l-4 4M4 12v4h4M12 8l4-4M12 4h4v4']].map(([k, n, d]) => <button type="button" key={k} data-do={k} aria-label={n} title={n}><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg></button>)}</div></div>
    <div className="m-card" data-map-card hidden /><p className="m-hint" data-map-hint aria-hidden="true" /></div>
  <script type="application/json" dangerouslySetInnerHTML={{ __html: JSON.stringify(mapData(list)).replace(/</g, '\\u003c') }} /></div>;
export const HomeMap = () => <section className="sec pine" id="map"><div className="wrap"><div className="head"><h2>See the whole route before you go</h2><p>Choose a trip and your city. Drag and zoom like any map, tap a stop to go there, and switch between 2D and 3D.</p></div><TripMap list={MAP_TRIPS} /><p className="fine">Drawn by us to show the order of stops. Road distances are approximate where available. Island lines show transfers by ferry or boat, not roads. All lines are illustrative.</p></div></section>;

export function RegionMap({ state }: { state: string }) {
  const routes = MAP_TRIPS.filter(t => t.state === state);
  return routes.length ? <section className="sec pine" id="route-map"><div className="wrap"><div className="head"><h2>Explore {state} in 2D or 3D</h2><p>Search a city or select a route to see the stops and transfer ideas.</p></div><TripMap list={routes} /></div></section> : null;
}
export function PackageMap({ slug }: { slug: string }) {
  const t = MAP_TRIPS.find(x => x.slug === slug);
  return t ? <section className="sec pine" id="route-map"><div className="wrap"><div className="head"><h2>Explore this route in 2D or 3D</h2><p>Tap a stop to explore the location. This is an illustrative route, not live navigation.</p></div><TripMap list={[t]} page /></div></section> : null;
}
const CHAT: [0 | 1, string, number][] = [[1, 'Hi, 4 of us from Pune, 12 to 17 March. Shimla and Manali, with my parents.', 0], [0, 'Namaste! What budget are you comfortable with? And do your parents have trouble with stairs?', 0], [1, 'Mid range. Yes, ground floor if possible.', 0], [0, 'Here is your 6-day plan with photos of both hotels, and the full rate in writing.', 1], [1, 'Lovely. Can we stay one more night in Manali instead of Shimla?', 2], [0, 'Changed. The new plan and rate are below. Take your time.', 2]];
/** Home page: how planning works, next to a sample chat. The chat is marked as a sample. */
export const ChatPlan = () => <section className="sec chat-sec" id="how"><div className="wrap chat-in"><div><h2>A person in Shimla plans it with you, on WhatsApp</h2><p className="lead">No account and no bot. Change the plan as many times as you like before you pay.</p>
  <ol className="chat-steps">{[['Tell us the basics', 'Your city, dates, who is coming and what you want to spend.'], ['Get a plan with photos', 'A day plan, photos of the hotels and the rate in writing.'], ['Change it, then book', 'When everything is right, a 30% advance confirms the trip.']].map(([a, b], i) => <li key={a} data-step={i}><b>{a}</b><span>{b}</span></li>)}</ol>
  <div className="actions"><WA className="btn btn-green" msg="Hello Safar Sathi, I want to plan a trip. My city, dates, number of people and budget are:">Start on WhatsApp</WA><Call className="btn btn-line" i={1}>Call a planner</Call></div></div>
  <figure className="phone" data-chat><div className="phone-top"><Brand n="whatsapp" /><b>Safar Sathi</b><span>Shimla</span></div><ul>{CHAT.map(([me, x, s], i) => <li key={i} className={me ? 'me' : ''} data-step={s}>{s === 1 && !me && <span className="phone-pics">{['/images/hotels/shimla/shimla_09.jpeg', '/images/hotels/manali/manali_resort_05.jpeg'].map(p => <Img key={p} src={p} alt="" sizes="120px" />)}</span>}{x}</li>)}</ul><figcaption>Sample chat, to show how planning works</figcaption></figure></div></section>;

export const TripsHub = () => { const moods = MOODS.map(m => m[0]); return <><section className="hero-blog"><div className="wrap"><Crumbs items={[['All trips']]} /><h1>Trip Packages in India, by State and Mood</h1><p className="lead">{TRIPS.length} routes with a day plan, a map and honest distances. Every one can be changed: more nights, another hotel, a different start. New to these places? <a href="/destinations/">Read the notes on each region</a>.</p></div></section>
  <StateLinks />
  <section className="sec ivory t-hub"><div className="wrap"><div className="filter" data-filter="trips" role="group" aria-label="Show trips by state or mood">{['All', ...states, ...moods].map((x, i) => <button type="button" key={x} data-value={x} aria-pressed={i === 0}>{x}</button>)}</div><div className="t-grid">{TRIPS.map(t => <Card key={t.slug} t={t} group H="h2" />)}</div></div></section>
  <section className="sec pine"><div className="wrap"><div className="head"><h2>All trips on one map</h2><p>Choose a trip to see its stops in order.</p></div><TripMap list={MAP_TRIPS} /></div></section>
  <Cta title="Your place is not here?" text="We also plan routes that are not listed. Tell us the place, dates and budget." msg="Hello Safar Sathi, I would like a trip that is not on your website. Please help me plan it." /></>; };

export function TripPage({ t }: { t: Trip }) {
  const msg = `Hello Safar Sathi, I am interested in: ${t.title}, ${long(t)}. Please share a plan and quotation for my dates.`, near = [...TRIPS.filter(x => x.state === t.state), ...TRIPS.filter(x => x.moods.some(m => t.moods.includes(m)))].filter((x, i, a) => x !== t && a.indexOf(x) === i).sort((a, b) => b.moods.filter(m => t.moods.includes(m)).length - a.moods.filter(m => t.moods.includes(m)).length).slice(0, 4);
  const enc = encodeURIComponent, g = `https://www.google.com/maps/dir/?api=1&origin=${enc(t.stops[0].name + ', India')}&destination=${enc(t.stops.at(-1)!.name + ', India')}&waypoints=${enc(t.stops.slice(1, -1).map(s => s.name + ', India').join('|'))}`;
  return <><section className="t-hero"><div className="wrap"><div><Crumbs items={[ALL, [t.title]]} /><h1>{t.h1}</h1><dl className="t-facts"><div><dt>Rate</dt><dd>{t.rate === null ? 'For your dates' : <>From {inr(t.rate)} <small>{t.rateNote}</small></>}</dd></div><div><dt>Length</dt><dd>{long(t)}</dd></div><div><dt>Road</dt><dd>About {t.km} km</dd></div><div><dt>Starts from</dt><dd>{t.stops[0].name}</dd></div><div className="wide"><dt>Best time</dt><dd>{t.best}</dd></div></dl>
    <div className="actions"><WA msg={msg} className="btn btn-main">Ask for this trip</WA><a className="btn btn-line" href={`/plan-my-trip/?about=${enc(t.title)}&place=${enc(nightStops(t).join(','))}`}>Change this plan</a></div></div><div className="t-hero-pic"><Pic t={t} eager sizes="(max-width:900px) 100vw, 45vw" /></div></div></section>
    <section className="answer"><div className="wrap"><p>{t.answer}</p></div></section>
    <section className="sec ivory"><div className="wrap"><div className="head"><h2>Day by day</h2></div><Days items={t.plan} className={t.plan.length > 4 ? 'days-2' : ''} /></div></section>
    <section className="sec pine"><div className="wrap"><div className="head"><h2>The route on the map</h2></div><TripMap list={[t]} page /><p className="fine">Distances are approximate road kilometres and the line is not the exact road. <a href={g} target="_blank" rel="noopener noreferrer">Open the live road map in Google Maps</a>.</p></div></section>
    <section className="sec ivory"><div className="wrap t-more"><div className="prose" dangerouslySetInnerHTML={{ __html: t.html }} /><aside><h2>In your quotation</h2><ul className="yes"><li>Hotel names and room type for each night</li><li>Private vehicle, driver charges, tolls and parking</li><li>Meals you asked for</li><li>What is not included, in writing</li></ul><p>A 30% advance confirms the booking. <a href="/terms/">Read the booking terms</a>.</p><a className="btn btn-green" href={wa(msg)} target="_blank" rel="noopener noreferrer"><Brand n="whatsapp" />Get a quotation</a><a className="btn btn-line" href={`tel:${BUSINESS.phones[1].number}`}><Icon n="phone" />Call a planner</a></aside></div></section>
    <section className="sec mint"><div className="wrap faq-split"><div className="head"><h2>Questions</h2></div><Faqs items={t.faqs} open /></div></section>
    <section className="sec ivory"><div className="wrap"><div className="head"><h2>Trips like this one</h2></div><div className="t-grid">{near.map(x => <Card key={x.slug} t={x} />)}</div><div className="actions"><a className="btn btn-line" href="/trips/">See all trips</a></div></div></section></>;
}
export const TRIP_PAGES: Record<string, { body: () => JSX.Element; theme?: string; hero?: string; heroSizes?: string }> = {
  '/trips/': { body: TripsHub, theme: 't-blog' },
  ...Object.fromEntries(TRIPS.filter(t => t.own).map(t => [t.url, { body: () => <TripPage t={t} />, theme: 't-trip', hero: t.image || undefined, heroSizes: '(max-width:900px) 100vw, 45vw' }])),
};

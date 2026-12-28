import { marked } from 'marked';
import { META, type Meta } from './data/seo';
import { BUSINESS, wa } from './data/site';
import { Brand, Crumbs, Faqs, Icon, Img, WA } from './ui';

// Every .md file in content/blog is an article. Saving a new file there is enough: the blog, its topic page, related links,
// search data, sitemap and llms.txt all read this list.
export interface Post { slug: string; url: string; title: string; metaTitle: string; description: string; keyword: string; secondary: string[]; category: string; image: string; alt: string; published: string; updated: string; related: string[]; tours: string[]; taxis: string[]; html: string; toc: [string, string][]; faqs: [string, string][]; minutes: number; words: number }
const files = import.meta.glob('../content/blog/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const id = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const NEED = ['title', 'metaTitle', 'description', 'keyword', 'category', 'image', 'alt', 'published', 'updated'];
function read(path: string, raw: string): Post {
  const slug = path.split('/').pop()!.replace('.md', ''), m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw); if (!m) throw new Error(`${slug}: the details between --- lines are missing`);
  const f = Object.fromEntries(m[1].split('\n').filter(Boolean).map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })) as Record<string, string>;
  for (const k of NEED) if (!f[k]) throw new Error(`${slug}: "${k}" is missing`);
  const list = (k: string) => (f[k] ?? '').split(',').map(x => x.trim()).filter(Boolean);
  const [main, rest = ''] = m[2].split(/^## Questions\n/m), [qs, sources = ''] = rest.split(/^## Sources\n/m);
  const faqs = qs.split(/^### /m).slice(1).map(x => { const i = x.indexOf('\n'); return [x.slice(0, i).trim(), x.slice(i).trim().replace(/\s+/g, ' ')] as [string, string]; });
  const toc: [string, string][] = [];
  const html = (marked.parse(main + (sources ? `\n## Sources\n${sources}` : ''), { async: false }) as string)
    .replace(/<h2>(.*?)<\/h2>/g, (_, t) => { const plain = t.replace(/<[^>]+>/g, ''); toc.push([id(plain), plain]); return `<h2 id="${id(plain)}">${t}</h2>`; })
    .replace(/<table>/g, '<div class="tscroll" tabindex="0" role="region" aria-label="Table, scroll sideways on small screens"><table>').replace(/<\/table>/g, '</table></div>').replace(/<th><\/th>/g, '<td></td>')
    .replace(/<a href="(https?:[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener noreferrer"');
  const words = m[2].replace(/[#*|\-\[\]()]/g, ' ').split(/\s+/).filter(Boolean).length;
  return { slug, url: `/blog/${slug}/`, title: f.title, metaTitle: f.metaTitle, description: f.description, keyword: f.keyword, secondary: list('secondary'), category: f.category, image: f.image, alt: f.alt, published: f.published, updated: f.updated, related: list('related'), tours: list('tours'), taxis: list('taxis'), html, toc, faqs, minutes: Math.max(2, Math.round(words / 200)), words };
}
const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
export const POSTS: Post[] = Object.entries(files).map(([p, r]) => read(p, r)).filter(p => p.published <= today).sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));
const FEATURED = 'kashmir-7-day-custom-tour';
export const TOPICS = [...new Set(POSTS.map(p => p.category))].sort();
const topicUrl = (c: string) => `/blog/topic/${id(c)}/`;
const day = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const latest = POSTS.reduce((a, p) => p.updated > a ? p.updated : a, '');
const TOPIC_TEXT: Record<string, string> = { 'Coastal holidays': 'Beach, island, ferry, temple and heritage journeys across Goa, Andaman and Odisha.', 'Uttar Pradesh': 'Kashi, Ayodhya, Prayagraj and Buddhist heritage pilgrimage routes.', Rajasthan: 'Rajasthan palace cities, desert routes, budgets and honeymoons.', Seasons: 'When to go, what the weather does and what to pack.', 'Roads and transport': 'Distances, trains, passes and permits, explained simply.', Planning: 'Budgets, day plans and the choices that shape a trip.', Kashmir: 'Lake stays, mountain drives and flexible Kashmir itineraries.', 'Mountain escapes': 'Seasonal scenery, cultural stops and gentle mountain getaways.', Trekking: 'Practical ways to choose an outdoor experience that suits your group.' };

// Search data for the blog. A topic page is offered to Google only when it has at least five articles, so it is never a thin page.
export const BLOG_META: Record<string, Meta> = {
  '/blog/': { t: 'India Travel Blog: Himachal, Rajasthan & Beyond', d: `${POSTS.length} practical guides on Himachal, Spiti, Kashmir and Rajasthan: routes, seasons, stays, packing and customizable holidays.`, k: ['himalayan travel blog'], crumb: 'Blog', img: '/images/travel-hero/kashmir-shikara.webp', name: 'Himalayan trip advice', u: latest },
  ...Object.fromEntries(TOPICS.map(c => [topicUrl(c), { t: `${c}: Travel Guides | Safar Sathi`, d: `Travel guides on ${c.toLowerCase()}. ${TOPIC_TEXT[c] ?? ''}`.trim(), k: [], crumb: c, parent: ['Blog', '/blog/'] as [string, string], img: POSTS.find(p => p.category === c)!.image, name: 'Himachal trip advice', noindex: POSTS.filter(p => p.category === c).length < 5, u: latest }])),
  ...Object.fromEntries(POSTS.map(p => [p.url, { t: p.metaTitle, d: p.description, k: [p.keyword], crumb: p.title, parent: ['Blog', '/blog/'] as [string, string], img: p.image, name: p.title, u: p.updated }])),
};
Object.assign(META, BLOG_META);

const Card = ({ p, big, top }: { p: Post; big?: boolean; /** The card sits right under the page heading. */ top?: boolean }) => { const H = big || top ? 'h2' : 'h3'; return <article className={big ? 'post post-big' : 'post'} data-group="posts" data-tags={p.category} data-text={`${p.title} ${p.description} ${p.keyword} ${p.secondary.join(' ')}`.toLowerCase()}>
  <a href={p.url} aria-hidden="true" tabIndex={-1} className="post-pic"><Img src={p.image} alt="" eager={big} sizes={big ? '(max-width:900px) 100vw, 56vw' : '(max-width:700px) 80vw, 400px'} /></a>
  <div><p className="post-kind">{p.category}, {p.minutes} min read</p><H><a href={p.url}>{p.title}</a></H><p>{p.description}</p></div></article>; };

export function BlogHome() {
  const top = POSTS.find(p => p.slug === FEATURED) ?? POSTS[0];
  return <><section className="hero-blog"><div className="wrap"><Crumbs items={[['Blog']]} /><h1>India Travel Blog</h1><p className="lead">Straight answers before you travel: which month, which road, how much money and what to carry.</p></div>
    <div className="wrap"><Card p={top} big /></div></section>
    <section className="sec ivory"><div className="wrap"><div className="head head-row"><div><h2>All guides</h2></div><div className="post-find"><label className="f">Search the guides<input type="search" data-post-search placeholder="Snow, permit, budget…" /></label><div className="filter" data-filter="posts" role="group" aria-label="Filter by topic">{['All', ...TOPICS].map((x, i) => <button type="button" key={x} data-value={x} aria-pressed={i === 0}>{x}</button>)}</div></div></div>
      <p className="hint" role="status" data-post-count /><div className="posts">{POSTS.filter(p => p !== top).map(p => <Card key={p.slug} p={p} />)}</div></div></section>
    <section className="sec mint"><div className="wrap"><div className="head"><h2>Browse by topic</h2></div><ul className="combo-list">{TOPICS.map(c => <li key={c}><a href={topicUrl(c)}><b>{c}</b><span>{POSTS.filter(p => p.category === c).length} guides</span></a></li>)}</ul></div></section>
    <section className="sec pine"><div className="wrap split-text"><div><h2>Ready to turn it into a trip?</h2><p>Send your dates and budget. We reply with a day-wise plan and a written quotation.</p></div><div className="actions"><WA msg="Hello Safar Sathi, I read your blog and want to plan a customised trip." className="btn btn-main">Ask on WhatsApp</WA><a className="btn btn-glass" href="/plan-my-trip/">Use the trip planner</a></div></div></section></>;
}
/** Home page: four guides that answer what people ask before they book. */
export const GuideShelf = () => <section className="sec ivory" id="guides"><div className="wrap"><div className="head head-row"><div><h2>Read this before you book</h2><p>Seasons, permits, darshan bookings and routes, explained simply.</p></div><a className="btn btn-line" href="/blog/">All guides</a></div><div className="posts posts-4">{['popular-places-to-visit-india-2027', 'best-time-to-visit-shimla-manali', 'char-dham-yatra-registration-dates', 'coorg-or-ooty-which-hill-station'].map(s => POSTS.find(p => p.slug === s)).filter((p): p is Post => !!p).map(p => <Card key={p.slug} p={p} />)}</div></div></section>;
export const Topic = ({ c }: { c: string }) => <><section className="hero-blog hero-topic"><div className="wrap"><Crumbs items={[['Blog', '/blog/'], [c]]} /><h1>{c}: Travel Guides</h1><p className="lead">{TOPIC_TEXT[c]}</p></div></section><section className="sec ivory"><div className="wrap"><div className="posts">{POSTS.filter(p => p.category === c).map(p => <Card top key={p.slug} p={p} />)}</div><div className="actions"><a className="btn btn-line" href="/blog/">See all guides</a></div></div></section></>;

export function Article({ p }: { p: Post }) {
  const link = 'https://safarsathi.in' + p.url, e = encodeURIComponent; const names = (u: string) => META[u]?.crumb ?? META[u]?.name ?? u;
  const near = [...p.related.map(s => POSTS.find(x => x.slug === s)).filter((x): x is Post => !!x), ...POSTS.filter(x => x.category === p.category)].filter((x, i, a) => x !== p && a.indexOf(x) === i).slice(0, 3);
  return <><section className="hero-article"><Img src={p.image} alt={p.alt} eager className="hero-bg" /><div className="wrap"><Crumbs items={[['Blog', '/blog/'], [p.title]]} /><h1>{p.title}</h1>
    <p className="byline"><a href="/about/#editorial" rel="author">Safar Sathi, Shimla</a><span>Published <time dateTime={p.published}>{day(p.published)}</time></span><span>Updated <time dateTime={p.updated}>{day(p.updated)}</time></span><span>{p.minutes} min read</span></p></div></section>
    <section className="article"><div className="wrap article-in"><aside className="toc"><details open><summary>On this page</summary><ol>{p.toc.map(([i, t]) => <li key={i}><a href={`#${i}`}>{t}</a></li>)}{p.faqs.length > 0 && <li><a href="#questions">Questions</a></li>}</ol></details></aside>
      <div><div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
        <div className="share"><b>Share this guide</b><a className="btn btn-line" href={`https://wa.me/?text=${e(`${p.title}\n${link}`)}`} target="_blank" rel="noopener noreferrer" data-quiet=""><Brand n="whatsapp" />WhatsApp</a><a className="btn btn-line" href={`https://www.facebook.com/sharer/sharer.php?u=${e(link)}`} target="_blank" rel="noopener noreferrer">Facebook</a><button type="button" className="btn btn-line" data-copy={link}>Copy link</button></div></div>
      <aside className="book"><div><h2>Plan this trip</h2><ul>{[...p.tours, ...p.taxis].map(u => <li key={u}><a href={u}>{names(u)}</a></li>)}</ul><a className="btn btn-green" href={wa(`Hello Safar Sathi, I read "${p.title}" and want to plan a trip. Please help.`)} target="_blank" rel="noopener noreferrer"><Brand n="whatsapp" />Ask us</a><a className="btn btn-line" href={`tel:${BUSINESS.phones[0].number}`}><Icon n="phone" />Call</a><p className="hint">Share your budget for a personalized travel plan.</p></div></aside></div></section>
    {p.faqs.length > 0 && <section className="sec mint" id="questions"><div className="wrap faq-split"><div className="head"><h2>Questions</h2></div><Faqs items={p.faqs} open /></div></section>}
    <section className="sec ivory"><div className="wrap"><div className="head"><h2>Read next</h2></div><div className="posts">{near.map(x => <Card key={x.slug} p={x} />)}</div></div></section></>;
}
export const BLOG_PAGES: Record<string, { body: () => JSX.Element; theme?: string; hero?: string }> = {
  '/blog/': { body: BlogHome, theme: 't-blog', hero: (POSTS.find(p => p.slug === FEATURED) ?? POSTS[0]).image },
  ...Object.fromEntries(TOPICS.map(c => [topicUrl(c), { body: () => <Topic c={c} />, theme: 't-blog' }])),
  ...Object.fromEntries(POSTS.map(p => [p.url, { body: () => <Article p={p} />, theme: 'over t-article', hero: p.image }])),
};

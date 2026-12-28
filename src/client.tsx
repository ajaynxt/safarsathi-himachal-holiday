import '@fontsource-variable/manrope';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import './styles.css';
import './motion.css';
import './season.css';
import './seo.css';
import './blog.css';
import './rajasthan.css';
import './rajasthan-hotels.css';
import { HOTEL_RATES, indiaDay, isHotelQuoteValid } from './data/hotel-rates';
import { UP_RATES, validUpRate } from './data/up-rates';
import { COAST_RATES, coastRateValid } from './data/coastal-rates';
import './trips.css';
import type { Now } from './data/season';

const $$ = <T extends Element>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const lead = (m: string, line?: string) => (window as unknown as { safarLeadIntent?: (m: string, line?: string) => void }).safarLeadIntent?.(m, line);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

// React runs only where a page has an interactive planner or fare finder.
const start = async (el: HTMLElement) => {
  if (el.dataset.ready) return; el.dataset.ready = '1';
  const [{ hydrateRoot }, { createElement }] = await Promise.all([import('react-dom/client'), import('react')]);
  if (el.dataset.island === 'planner') hydrateRoot(el, createElement((await import('./islands/Planner')).Planner));
  else hydrateRoot(el, createElement((await import('./islands/FareFinder')).FareFinder, JSON.parse(el.dataset.props || '{}')));
};
const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); void start(e.target as HTMLElement); } }), { rootMargin: '500px' });
$$<HTMLElement>('[data-island]').forEach(el => near.observe(el));

// Header
const header = document.querySelector<HTMLElement>('.nav');
const onScroll = () => header?.classList.toggle('scrolled', scrollY > 30);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const menu = document.querySelector<HTMLDialogElement>('#menu');
document.querySelector('[data-menu-open]')?.addEventListener('click', () => menu?.showModal());
menu?.addEventListener('click', e => { if (e.target === menu || (e.target as Element).closest('a,[data-close]')) menu.close(); });
$$<HTMLDetailsElement>('.nav details').forEach((d, _, all) => {
  d.addEventListener('toggle', () => { if (d.open) all.forEach(o => { if (o !== d) o.open = false; }); });
});
document.addEventListener('click', e => $$<HTMLDetailsElement>('.nav details[open]').forEach(d => { if (!d.contains(e.target as Node)) d.open = false; }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') $$<HTMLDetailsElement>('.nav details[open]').forEach(d => { d.open = false; d.querySelector('summary')?.focus(); }); });

// Links and quick forms that open the planner on the same page
const plan = document.querySelector<HTMLElement>('#plan [data-island]');
const openPlan = async (query: string) => { if (!plan) return; await start(plan); setTimeout(() => dispatchEvent(new CustomEvent('safar:plan', { detail: query })), 60); document.querySelector('#plan')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); };
document.addEventListener('click', e => { const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="/plan-my-trip/?"]'); if (a && plan && !e.ctrlKey && !e.metaKey) { e.preventDefault(); void openPlan(a.search); } });

// Quote visibility is checked in India time; safe fallback is request-only, including without JS.
const refreshHotelRates = () => {
  const form = document.querySelector<HTMLFormElement>('form[data-hotel-booking]');
  const ci = (form?.elements.namedItem('Check-in') as HTMLInputElement | null)?.value || '';
  const co = (form?.elements.namedItem('Check-out') as HTMLInputElement | null)?.value || '';
  const day = indiaDay();
  const valid = isHotelQuoteValid(day, ci, co);
  $$<HTMLElement>('[data-hotel-rate]').forEach(el => {
    const amount = HOTEL_RATES[el.dataset.hotelRate || ''];
    el.textContent = valid && typeof amount === 'number' ? (el.dataset.rateFrom ? 'From ' : '') + '₹' + amount.toLocaleString('en-IN') + (el.dataset.rateFrom ? ' / room / night + taxes' : '') : 'Price on request';
  });
  $$<HTMLElement>('[data-hotel-period]').forEach(el => { el.hidden = !isHotelQuoteValid(day); });
  const note = document.querySelector<HTMLElement>('[data-hotel-date-note]');
  if (note) note.textContent = valid ? 'Indicative rates apply only to eligible non-festival stays; final price and availability will be confirmed.' : 'Selected dates are outside the current tariff or the tariff has expired. Ask for a fresh quote.';
};
if (document.querySelector('[data-hotel-rate]')) {
  refreshHotelRates();
  document.addEventListener('change', e => { if ((e.target as Element).closest('form[data-hotel-booking]')) refreshHotelRates(); });
  document.addEventListener('visibilitychange', refreshHotelRates);
  setInterval(refreshHotelRates, 30_000);
}

// Expiring Uttar Pradesh public tariff; all static page fallbacks are request-only.
const refreshUpRates = () => {
 const start = document.querySelector<HTMLInputElement>('[data-up-start]')?.value || '';
 const day = indiaDay();
 $$<HTMLElement>('[data-up-rate]').forEach(el=>{
  const n=UP_RATES[el.dataset.upRate || ''];
  el.textContent=validUpRate(day,Number(el.dataset.upDays),start)&&typeof n==='number'?(el.dataset.upFrom?'From ':'')+'₹'+n.toLocaleString('en-IN')+(el.dataset.upFrom?' / adult':''):'Price on request';
 });
 const note=document.querySelector<HTMLElement>('[data-up-date-note]');
 const row=document.querySelector<HTMLElement>('[data-up-rate]');
 if(note&&row)note.textContent=validUpRate(day,Number(row.dataset.upDays),start)?'Eligible travel dates: 5 January–31 March 2027. Entire itinerary must fall within the tariff period. Peak and festival dates require confirmation.':'Selected dates are outside the tariff period or rates have expired. Please request a fresh quotation.';
};
if(document.querySelector('[data-up-rate]')){
 refreshUpRates();
 document.addEventListener('change',e=>{
  const target=e.target as HTMLInputElement;
  if(target.matches('[data-up-start],[data-up-enquiry-date]')){
   const a=document.querySelector<HTMLInputElement>('[data-up-start]'),b=document.querySelector<HTMLInputElement>('[data-up-enquiry-date]');
   if(a&&b){if(target===a)b.value=a.value;else a.value=b.value;}
   refreshUpRates();
  }
 });
 document.addEventListener('visibilitychange',refreshUpRates);
 setInterval(refreshUpRates,30_000);
}
 
// Time-limited coast and island tour tariffs. Static HTML never discloses an expired rate.
function refreshCoastRates(){
 const date=document.querySelector<HTMLInputElement>('[data-coast-start]')?.value||'';
 const day=indiaDay();
 $$<HTMLElement>('[data-coast-rate]').forEach(el=>{
  const n=COAST_RATES[el.dataset.coastRate||''];
  const valid=coastRateValid(el.dataset.coastRegion||'',day,Number(el.dataset.coastDays),date);
  el.textContent=valid&&typeof n==='number'?(el.dataset.coastFrom?'From ':'')+'₹'+n.toLocaleString('en-IN')+(el.dataset.coastFrom?(el.dataset.coastCouple?' / couple':' / adult'):''):'Price on request';
 });
 const note=document.querySelector<HTMLElement>('[data-coast-note]'), row=document.querySelector<HTMLElement>('[data-coast-rate]');
 if(note&&row){
  const r=row.dataset.coastRegion||'',ok=coastRateValid(r,day,Number(row.dataset.coastDays),date);
  note.textContent=ok?(r==='goa'?'Regular tariff: 6 Jan–31 May and 1 Oct–19 Dec 2027. Peak dates, 11–14 Feb, monsoon and year-end on request; weekend surcharges may apply.':'Valid for complete trips 16 Jan–30 Apr 2027, subject to ferry and hotel availability.'):'Selected dates are outside the current tariff period, or rates have expired. Ask for a fresh quotation.';
 }
}
if(document.querySelector('[data-coast-rate]')){
 refreshCoastRates();
 document.addEventListener('change',e=>{
  const el=e.target as HTMLInputElement;
  if(el.matches('[data-coast-start],[data-coast-enquiry-date]')){
   const a=document.querySelector<HTMLInputElement>('[data-coast-start]'),b=document.querySelector<HTMLInputElement>('[data-coast-enquiry-date]');
   if(a&&b){if(el===a)b.value=a.value;else a.value=b.value;}
   refreshCoastRates();
  }
 });
 document.addEventListener('visibilitychange',refreshCoastRates);
 setInterval(refreshCoastRates,30_000);
}
// Simple enquiry forms: every labelled field becomes one line of the WhatsApp message
const today = new Date(); const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
$$<HTMLInputElement>('form[data-wa] input[type=date]').forEach(i => { i.min = iso(today); });
$$<HTMLFormElement>('form[data-wa]').forEach(f => {
  const a = f.elements.namedItem('Check-in') as HTMLInputElement | null, b = f.elements.namedItem('Check-out') as HTMLInputElement | null;
  a?.addEventListener('change', () => { if (!b || !a.value) return; const d = new Date(a.value + 'T12:00'); d.setDate(d.getDate() + 1); b.min = iso(d); if (b.value && b.value < b.min) b.value = b.min; });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const lines = [f.dataset.wa!, ...Array.from(new FormData(f), ([k, v]) => String(v).trim() ? `${k}: ${String(v).trim()}` : '').filter(Boolean), `Page: ${location.origin}${location.pathname}`];
    const url = `https://wa.me/${f.dataset.to || '918351987587'}?text=${encodeURIComponent(lines.join('\n'))}`;
    lead('whatsapp_form', f.dataset.to ? 'tour' : 'booking'); open(url, '_blank', 'noopener');
    const s = f.querySelector('[data-status]'); if (s) { const a = Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noopener noreferrer', textContent: 'Open WhatsApp again' }); a.dataset.quiet = ''; s.replaceChildren('Your enquiry is ready in WhatsApp. Press send there to reach us. ', a); }
  });
});

// "Another place" and "My own amount" open a box to type in
$$<HTMLSelectElement>('select[data-other]').forEach(s => s.addEventListener('change', () => { const i = s.nextElementSibling as HTMLInputElement, on = s.value === 'other'; i.hidden = i.disabled = !on; i.required = on; s.name = on ? '' : i.name; if (on) i.focus(); }));
// A name made only of spaces is not a name
$$<HTMLInputElement>('form[data-wa] input[required]:not([type=date],[type=number])').forEach(i => i.addEventListener('input', () => i.setCustomValidity(i.value && !i.value.trim() ? 'Please fill in this field.' : '')));

// Filters
$$<HTMLElement>('[data-filter]').forEach(g => g.addEventListener('click', e => {
  const b = (e.target as Element).closest<HTMLButtonElement>('button[data-value]'); if (!b) return;
  $$('button', g).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  $$<HTMLElement>(`[data-group="${g.dataset.filter}"]`).forEach(c => { c.hidden = b.dataset.value !== 'All' && !c.dataset.tags!.split(',').includes(b.dataset.value!); });
}));

// Blog search works together with the topic buttons
const find = document.querySelector<HTMLInputElement>('[data-post-search]');
if (find) { const run = () => { const q = find.value.trim().toLowerCase().split(/\s+/).filter(Boolean), topic = document.querySelector('[data-filter=posts] [aria-pressed=true]')?.getAttribute('data-value') ?? 'All'; let n = 0; const all = $$<HTMLElement>('.posts [data-group=posts]'); all.forEach(c => { const ok = (topic === 'All' || c.dataset.tags === topic) && q.every(w => c.dataset.text!.includes(w)); c.hidden = !ok; if (ok) n++; }); document.querySelector('[data-post-count]')!.textContent = q.length || topic !== 'All' ? (n ? `${n} guide${n > 1 ? 's' : ''} found` : 'No guide found. Try a shorter word, or ask us on WhatsApp.') : ''; };
  find.addEventListener('input', run); document.querySelector('[data-filter=posts]')?.addEventListener('click', () => setTimeout(run)); }
document.addEventListener('click', e => { const b = (e.target as Element).closest<HTMLButtonElement>('[data-copy]'); if (b) void navigator.clipboard.writeText(b.dataset.copy!).then(() => { b.textContent = 'Link copied'; setTimeout(() => { b.textContent = 'Copy link'; }, 2000); }, () => { b.textContent = 'Copy did not work'; }); });
if (matchMedia('(max-width:1100px)').matches) document.querySelector('.toc details')?.removeAttribute('open');

// Add-on total on package cards
$$<HTMLInputElement>('input[data-addon]').forEach(i => i.addEventListener('change', () => {
  const card = i.closest('article')!, link = card.querySelector<HTMLAnchorElement>('a[data-msg]')!, total = card.querySelector('[data-total]')!;
  total.textContent = i.checked ? `Estimated total from ₹${(Number(i.dataset.base) + Number(i.dataset.addon)).toLocaleString('en-IN')} per couple` : '';
  link.href = 'https://wa.me/918351987587?text=' + encodeURIComponent(link.dataset.msg! + (i.checked ? `\n${i.dataset.label}: requested (from ₹${Number(i.dataset.addon).toLocaleString('en-IN')} extra)` : ''));
}));

// Route outline: a tap on a stop, in the drawing or the list, marks both
$$<HTMLElement>('[data-map]').forEach(m => m.addEventListener('click', e => { const t = (e.target as Element).closest('[data-stop]'); if (!t) return; const i = t.getAttribute('data-stop'); $$('g[data-stop]', m).forEach(g => g.classList.toggle('on', g.getAttribute('data-stop') === i)); $$('button[data-stop]', m).forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-stop') === i))); }));

// Trip map: the code and land pictures load only when the map is close
{ const maps = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; maps.unobserve(e.target); void import('./trip-map').then(m => m.tripMap(e.target as HTMLElement)); }), { rootMargin: '300px' }); $$<HTMLElement>('[data-trip-map]').forEach(m => maps.observe(m)); }

// Trips by state: a button brings its cards into view. The line moves by itself until someone uses it.
const states = document.querySelector<HTMLElement>('[data-states]'), rail = document.querySelector<HTMLElement>('.t-rail');
if (states && rail) {
  const cards = $$<HTMLElement>('.t-card', rail), guides = $$<HTMLElement>('[data-state-guide]'), roll = document.querySelector<HTMLButtonElement>('[data-roll]')!, left = (c: HTMLElement) => c.offsetLeft - cards[0].offsetLeft, how: ScrollBehavior = calm ? 'auto' : 'smooth'; let run = !calm, seen = false, held = false, now = cards[0].dataset.state!, hand = false; // hand: the last move of the rail was made by a person
  const pick = (name: string) => { if (name === now) return; now = name; $$<HTMLElement>('button', states).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.value === name))); guides.forEach(g => g.classList.toggle('on', g.dataset.stateGuide === name)); const b = states.querySelector<HTMLElement>('[aria-pressed=true]')!; states.scrollTo({ left: b.offsetLeft - states.offsetLeft - 20, behavior: how }); };
  const stop = () => { run = false; roll.setAttribute('aria-pressed', 'false'); roll.textContent = 'Play'; };
  const go = (x: number) => { hand = false; rail.scrollTo({ left: x, behavior: how }); };
  rail.addEventListener('scroll', () => { if (!hand) return; const end = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 4, c = cards.find(x => left(x) >= rail.scrollLeft - 20); if (c && !end) pick(c.dataset.state!); }, { passive: true });
  states.addEventListener('click', e => { const b = (e.target as Element).closest<HTMLElement>('button'); if (!b) return; stop(); pick(b.dataset.value!); go(left(cards.find(c => c.dataset.state === now)!)); });
  roll.hidden = calm; roll.addEventListener('click', () => { if (run) stop(); else { run = true; roll.setAttribute('aria-pressed', 'true'); roll.textContent = 'Pause'; } });
  for (const t of ['pointerdown', 'wheel', 'touchstart', 'keydown']) rail.addEventListener(t, () => { stop(); hand = true; }, { passive: true });
  rail.addEventListener('pointerenter', () => { held = true; }); rail.addEventListener('pointerleave', () => { held = false; }); rail.addEventListener('focusin', () => { held = true; }); rail.addEventListener('focusout', () => { held = false; });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .4 }).observe(rail);
  if (!calm) setInterval(() => { if (!run || !seen || held || document.hidden) return; const own = cards.filter(c => c.dataset.state === now), next = own.find(c => left(c) > rail.scrollLeft + 20), last = own.at(-1)!, all = left(last) + last.offsetWidth <= rail.scrollLeft + rail.clientWidth - 40; go(next && !all ? left(next) : left(own[0])); }, 3200);
}
// Moods
document.querySelector('.mood-list')?.addEventListener('click', e => { const b = (e.target as Element).closest<HTMLElement>('[data-mood]'); if (!b) return; $$('[data-mood]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $$<HTMLElement>('[data-mood-panel]').forEach(p => { p.hidden = p.dataset.moodPanel !== b.dataset.mood; }); });
// The sample chat writes itself once, and the matching step lights up. Without motion the whole chat is simply there.
const chat = document.querySelector<HTMLElement>('[data-chat]');
if (chat && !calm) { const said = $$<HTMLElement>('li', chat), steps = $$<HTMLElement>('.chat-steps li'); chat.classList.add('play'); said.forEach(l => l.classList.add('wait'));
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); said.forEach((l, i) => setTimeout(() => { l.classList.remove('wait'); l.classList.add('say'); steps.forEach(s => s.classList.toggle('on', s.dataset.step === l.dataset.step)); }, 300 + i * 1300)); }, { threshold: .35 }).observe(chat); }

// Quick enquiry sheet on phones
const sheet = document.querySelector<HTMLDialogElement>('#enquire');
if (sheet) { document.querySelector('[data-sheet]')?.addEventListener('click', e => { e.preventDefault(); sheet.showModal(); }); sheet.addEventListener('click', e => { if (e.target === sheet || (e.target as Element).closest('[data-close]')) sheet.close(); }); }

// "2 of 5" under swipeable photo strips
$$<HTMLElement>('[data-count]').forEach(g => { const n = g.children.length, c = document.createElement('p'); c.className = 'count'; c.textContent = `1 of ${n}`; g.after(c); g.addEventListener('scroll', () => { c.textContent = `${Math.min(n, Math.round(g.scrollLeft / Math.max(1, g.scrollWidth - g.clientWidth) * (n - 1)) + 1)} of ${n}`; }, { passive: true }); });

// Photo viewer
const shots = $$<HTMLAnchorElement>('a[data-photo]');
if (shots.length) {
  const box = document.createElement('dialog'); box.className = 'viewer'; box.setAttribute('aria-label', 'Photo viewer');
  box.innerHTML = '<button class="v-close" data-close aria-label="Close photo viewer">×</button><button class="v-prev" aria-label="Previous photo">‹</button><figure><img alt=""><figcaption aria-live="polite"></figcaption><div class="thumbs"></div></figure><button class="v-next" aria-label="Next photo">›</button>';
  document.body.append(box);
  const img = box.querySelector('img')!, cap = box.querySelector('figcaption')!; let set: HTMLAnchorElement[] = [], at = 0, x0 = 0, dir = 1; const strip = box.querySelector<HTMLElement>('.thumbs')!;
  const show = (n: number) => { dir = n < at ? -1 : 1; at = (n + set.length) % set.length; img.src = set[at].href; img.alt = set[at].dataset.photo!; cap.textContent = `${set[at].dataset.photo}, ${at + 1} of ${set.length}`; Array.from(strip.children).forEach((b, i) => b.setAttribute('aria-current', String(i === at))); const b = strip.children[at] as HTMLElement | undefined; if (b) strip.scrollTo({ left: b.offsetLeft - strip.clientWidth / 2 + 36, behavior: calm ? 'auto' : 'smooth' }); if (!calm) img.animate([{ opacity: .15, clipPath: dir > 0 ? 'inset(0 0 0 14%)' : 'inset(0 14% 0 0)', transform: `translateX(${dir * 28}px)` }, { opacity: 1, clipPath: 'inset(0)', transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  shots.forEach(a => a.addEventListener('click', e => { e.preventDefault(); set = shots.filter(s => s.dataset.set === a.dataset.set); strip.replaceChildren(...set.map((s, i) => { const b = document.createElement('button'), m = s.querySelector('img')!, t = new Image(); t.loading = 'lazy'; t.alt = ''; t.src = m.srcset ? m.srcset.split(' ')[0] : m.src; b.type = 'button'; b.setAttribute('aria-label', `Photo ${i + 1}`); b.append(t); b.addEventListener('click', () => show(i)); return b; })); at = 0; box.showModal(); show(set.indexOf(a)); }));
  box.addEventListener('click', e => { const t = e.target as Element; if (t.closest('.v-prev')) show(at - 1); else if (t.closest('.v-next')) show(at + 1); else if (t.closest('.v-close') || t === box) box.close(); });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  box.addEventListener('pointerdown', e => { x0 = (e.target as Element).closest('.thumbs') ? NaN : e.clientX; }); box.addEventListener('pointerup', e => { const d = e.clientX - x0; if (Math.abs(d) > 45) show(at + (d < 0 ? 1 : -1)); });
}

// The route line draws itself once, when it is first seen
if (!calm) { const draw = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('drawn'); draw.unobserve(e.target); } }), { threshold: .3 }); $$('.profile').forEach(p => { p.classList.add('will-draw'); draw.observe(p); }); }

// Page change: the line at the top moves while a slow page is loading
document.addEventListener('click', e => { const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="/"]'); if (a && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !a.target && !a.dataset.photo) setTimeout(() => document.documentElement.classList.add('leaving'), 250); });
addEventListener('pageshow', () => document.documentElement.classList.remove('leaving'));

// Once the first screen is ready, photos start loading about four screens before they are reached
const early = () => { const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection; if (c?.saveData) return;
  const soon = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { (e.target as HTMLImageElement).loading = 'eager'; soon.unobserve(e.target); } }), { rootMargin: '3200px 1200px' });
  $$<HTMLImageElement>('img[loading=lazy]').forEach(i => soon.observe(i)); };
if (document.readyState === 'complete') early(); else addEventListener('load', early);

// Motion and seasonal effects load after the page is ready, so they never delay it
const later = (f: () => void) => 'requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 300);
const ready = () => later(() => {
  if (!calm) void import('./motion').then(m => { m.startReveals(); m.startScroll(); m.startPointer(); m.startDrag(); });
  const now = (window as unknown as { safarSeason?: { now: Now } }).safarSeason?.now; if (now?.on) void import('./season').then(m => m.startSeason(now));
  const stage = document.querySelector<HTMLElement>('.hero-home'); if (stage && now?.on && now.festival) void import('./festive').then(m => m.dress(stage, now));
});
if (document.readyState === 'complete') ready(); else addEventListener('load', ready);

// Rotate only homepage background photos; the next slide downloads on demand.
const photoStage = document.querySelector<HTMLElement>('[data-home-photos]');
const photoToggle = document.querySelector<HTMLButtonElement>('[data-hero-toggle]');
const savePhotos = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
if (photoStage && photoToggle && !calm && !savePhotos) {
  type PhotoSlide = { desktop: string; mobile: string; position: string; desktopSet: string; mobileSet: string };
  const slides: PhotoSlide[] = JSON.parse(photoStage.dataset.homePhotos || '[]');
  let current = 0, timer = 0, paused = false, inView = true, busy = false;
  const schedule = () => {
    window.clearTimeout(timer);
    if (!paused && inView && !document.hidden && !busy && slides.length > 1) timer = window.setTimeout(advance, 6500);
  };
  async function advance() {
    if (paused || !inView || document.hidden || busy || !photoStage) return;
    busy = true;
    const next = (current + 1) % slides.length, slide = slides[next];
    const picture = document.createElement('picture'), source = document.createElement('source'), img = new Image();
    picture.className = 'hero-photo';
    source.media = '(max-width: 700px)'; source.srcset = slide.mobileSet; source.sizes = '100vw';
    img.alt = ''; img.decoding = 'async'; img.sizes = '100vw';
    img.style.objectPosition = slide.position; picture.append(source, img); photoStage.append(picture);
    img.srcset = slide.desktopSet; img.src = slide.desktop;
    try { await img.decode(); } catch { /* keep the existing photo if the next image cannot load */ }
    if (img.naturalWidth && !paused && inView && !document.hidden) {
      const old = photoStage.querySelector('.is-current');
      requestAnimationFrame(() => { picture.classList.add('is-current'); window.setTimeout(() => old?.remove(), 950); });
      current = next;
    } else { picture.remove(); }
    busy = false; schedule();
  }
  const sync = () => {
    photoToggle.textContent = paused ? '▶' : 'Ⅱ';
    const label = paused ? 'Play background slideshow' : 'Pause background slideshow';
    photoToggle.setAttribute('aria-label', label); photoToggle.title = label; schedule();
  };
  photoToggle.hidden = false; photoToggle.addEventListener('click', () => { paused = !paused; sync(); });
  new IntersectionObserver(entries => { inView = entries.some(e => e.isIntersecting); schedule(); }).observe(photoStage);
  document.addEventListener('visibilitychange', schedule); sync();
}

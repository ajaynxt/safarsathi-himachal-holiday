import '@fontsource-variable/manrope';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import './styles.css';

const $$ = <T extends Element>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const lead = (m: string) => (window as unknown as { safarLeadIntent?: (m: string) => void }).safarLeadIntent?.(m);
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
$$<HTMLFormElement>('form[data-quick]').forEach(f => f.addEventListener('submit', e => { if (plan) { e.preventDefault(); void openPlan(new URLSearchParams(new FormData(f) as unknown as Record<string, string>).toString()); } }));

// Simple enquiry forms: every labelled field becomes one line of the WhatsApp message
const today = new Date(); const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
$$<HTMLInputElement>('form[data-wa] input[type=date]').forEach(i => { i.min = iso(today); });
$$<HTMLFormElement>('form[data-wa]').forEach(f => {
  const a = f.elements.namedItem('Check-in') as HTMLInputElement | null, b = f.elements.namedItem('Check-out') as HTMLInputElement | null;
  a?.addEventListener('change', () => { if (!b || !a.value) return; const d = new Date(a.value + 'T12:00'); d.setDate(d.getDate() + 1); b.min = iso(d); if (b.value && b.value < b.min) b.value = b.min; });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const lines = [f.dataset.wa!, ...Array.from(new FormData(f), ([k, v]) => String(v).trim() ? `${k}: ${v}` : '').filter(Boolean)];
    lead('whatsapp_form');
    open('https://wa.me/918351987587?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    const s = f.querySelector('[data-status]'); if (s) s.textContent = 'Your enquiry is ready in WhatsApp. Press send there to reach us.';
  });
});

// Filters
$$<HTMLElement>('[data-filter]').forEach(g => g.addEventListener('click', e => {
  const b = (e.target as Element).closest<HTMLButtonElement>('button[data-value]'); if (!b) return;
  $$('button', g).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  $$<HTMLElement>(`[data-group="${g.dataset.filter}"]`).forEach(c => { c.hidden = b.dataset.value !== 'All' && !c.dataset.tags!.split(',').includes(b.dataset.value!); });
}));

// Add-on total on package cards
$$<HTMLInputElement>('input[data-addon]').forEach(i => i.addEventListener('change', () => {
  const card = i.closest('article')!, link = card.querySelector<HTMLAnchorElement>('a[data-msg]')!, total = card.querySelector('[data-total]')!;
  total.textContent = i.checked ? `Estimated total from ₹${(Number(i.dataset.base) + Number(i.dataset.addon)).toLocaleString('en-IN')} per couple` : '';
  link.href = 'https://wa.me/918351987587?text=' + encodeURIComponent(link.dataset.msg! + (i.checked ? `\n${i.dataset.label}: requested (from ₹${Number(i.dataset.addon).toLocaleString('en-IN')} extra)` : ''));
}));

// Photo viewer
const shots = $$<HTMLAnchorElement>('a[data-photo]');
if (shots.length) {
  const box = document.createElement('dialog'); box.className = 'viewer'; box.setAttribute('aria-label', 'Photo viewer');
  box.innerHTML = '<button class="v-close" data-close aria-label="Close photo viewer">×</button><button class="v-prev" aria-label="Previous photo">‹</button><figure><img alt=""><figcaption aria-live="polite"></figcaption></figure><button class="v-next" aria-label="Next photo">›</button>';
  document.body.append(box);
  const img = box.querySelector('img')!, cap = box.querySelector('figcaption')!; let set: HTMLAnchorElement[] = [], at = 0, x0 = 0;
  const show = (n: number) => { at = (n + set.length) % set.length; img.src = set[at].href; img.alt = set[at].dataset.photo!; cap.textContent = `${set[at].dataset.photo}, ${at + 1} of ${set.length}`; if (!calm) img.animate([{ opacity: .2, transform: 'scale(1.02)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); };
  shots.forEach(a => a.addEventListener('click', e => { e.preventDefault(); set = shots.filter(s => s.dataset.set === a.dataset.set); box.showModal(); show(set.indexOf(a)); }));
  box.addEventListener('click', e => { const t = e.target as Element; if (t.closest('.v-prev')) show(at - 1); else if (t.closest('.v-next')) show(at + 1); else if (t.closest('.v-close') || t === box) box.close(); });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  box.addEventListener('pointerdown', e => { x0 = e.clientX; }); box.addEventListener('pointerup', e => { const d = e.clientX - x0; if (Math.abs(d) > 45) show(at + (d < 0 ? 1 : -1)); });
}

// The route line draws itself once, when it is first seen
if (!calm) { const draw = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('drawn'); draw.unobserve(e.target); } }), { threshold: .3 }); $$('.profile').forEach(p => { p.classList.add('will-draw'); draw.observe(p); }); }

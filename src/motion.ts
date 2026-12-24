// Framing, cursor and scroll motion. Uses only browser features, no animation library.
const $$ = <T extends HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

// Each kind of picture opens in its own way. Only things below the first screen are hidden, so nothing waits to load.
const REVEALS: [string, string][] = [
  ['.mosaic a', 'round'], ['.bento a', 'round'], ['.offer-pic', 'curtain'], ['.doors a', 'up'], ['.duo-pic', 'up'], ['.stagger a', 'split'],
  ['.photo-band', 'split'], ['.mag-pic', 'side'], ['.inset-frame', 'side'], ['.gallery.g-c a,.gallery.g-d a', 'curtain'], ['.gallery.g-a a,.gallery.g-b a', 'round'],
  ['.fleet article', 'rise'], ['.pack', 'rise'], ['.tickets article', 'rise'], ['.plan', 'rise'], ['.lines li', 'line'], ['.days li', 'line'], ['.combo-list li', 'line'], ['.cta-in', 'rise'], ['.perkm li', 'rise'],
];
const PHOTO = new Set(['round', 'curtain', 'up', 'split', 'side']);
export function startReveals() {
  // Positions are read directly: a fully masked picture has no visible area, so an IntersectionObserver would never report it.
  let wait: HTMLElement[] = [], on = false;
  const open = (el: HTMLElement, i: number) => { el.style.setProperty('--i', String(Math.min(i, 5))); el.classList.add('in'); if (el.dataset.rv) setTimeout(() => el.classList.remove('rv', 'in', `rv-${el.dataset.rv}`), 2400); };
  const check = () => { on = false; const line = innerHeight * .94, due = wait.filter(el => { const r = el.getBoundingClientRect(); return r.top < line + (PHOTO.has(el.dataset.rv!) ? 90 : 0) || !r.width; }); if (!due.length) return; wait = wait.filter(el => !due.includes(el)); due.forEach((el, i) => open(el, i)); if (!wait.length) removeEventListener('scroll', ask); };
  const ask = () => { if (!on) { on = true; requestAnimationFrame(check); } };
  const below = (el: HTMLElement) => el.getBoundingClientRect().top > innerHeight;
  const phone = matchMedia('(max-width:760px)').matches;
  const todo = REVEALS.filter(([, k]) => !phone || !PHOTO.has(k)).flatMap(([s, k]) => $$(s).filter(below).map(el => [el, k] as const)), heads = $$('.sec h2:not(.ticket h2,.post h2),.cta h2,.mag h2').filter(below);
  todo.forEach(([el, k]) => { el.dataset.rv = k; el.classList.add('rv', `rv-${k}`); wait.push(el); });
  heads.forEach(h => {
    $$('.nw', h).forEach(n => n.replaceWith(n.textContent!)); h.normalize();
    let i = 0; const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodes: Text[] = []; while (walk.nextNode()) nodes.push(walk.currentNode as Text);
    nodes.forEach(t => t.replaceWith(...t.data.split(/(\s+)/).filter(Boolean).map(w => { if (!w.trim()) return document.createTextNode(w); const o = document.createElement('span'), s = document.createElement('span'); o.className = 'w'; s.textContent = w; s.style.setProperty('--w', String(Math.min(i++, 12))); o.append(s); return o; })));
    h.classList.add('words'); wait.push(h);
  });
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); ask();
}

// One scroll reader for the progress line, photo depth and the moving line of names.
export function startScroll() {
  const bar = document.createElement('i'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true'); document.body.append(bar);
  const seen = new Set<HTMLElement>(), deep = $$('.hero-bg,.cta>img,.photo-band img,.contact-sec>img,.drift,.days-road,.snow-scene');
  const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target as HTMLElement) : seen.delete(e.target as HTMLElement)); tick(); }, { rootMargin: '10%' });
  deep.forEach(d => io.observe(d)); let on = false;
  const run = () => {
    on = false; const max = document.documentElement.scrollHeight - innerHeight, vh = innerHeight;
    const boxes = [...seen].map(el => [el, (el.matches('img') ? el.parentElement! : el).getBoundingClientRect()] as const);
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    boxes.forEach(([el, b]) => {
      const mid = (b.top + b.height / 2 - vh / 2) / (vh / 2 + b.height / 2);
      if (el.classList.contains('snow-scene')) el.style.setProperty('--d', mid.toFixed(3));
      else if (el.classList.contains('hero-bg')) el.style.translate = `0 ${Math.max(0, -b.top) * .16}px`;
      else if (el.classList.contains('drift')) el.style.setProperty('--x', `${(mid * 14).toFixed(2)}%`);
      else if (el.classList.contains('days-road')) el.style.setProperty('--p', String(Math.max(0, Math.min(1, (vh * .62 - b.top) / b.height)).toFixed(3)));
      else el.style.translate = `0 ${(mid * -5).toFixed(2)}%`;
    });
  };
  const tick = () => { if (!on) { on = true; requestAnimationFrame(run); } };
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); run();
}

// A ring that trails the normal pointer and says what a photo will do. The real cursor always stays.
const HINTS: [string, string][] = [['.doors a', 'View gallery'], ['a[data-photo]', 'View photo'], ['.combo-list a[href*="combo="],.bento a[href*="combo="]', 'View route'], ['.mosaic a,.stagger a,.bento a', 'Explore'], ['.rail,.fleet,.gallery.g-d', 'Drag']];
export function startPointer() {
  if (!fine) return;
  const ring = document.createElement('div'); ring.className = 'ring'; ring.setAttribute('aria-hidden', 'true'); ring.innerHTML = '<i></i><span></span>'; document.body.append(ring);
  const text = ring.querySelector('span')!; let x = 0, y = 0, rx = 0, ry = 0, raf = 0, last: Element | null = null, near: HTMLElement | null = null, card: HTMLElement | null = null;
  const paint = () => {
    rx += (x - rx) * .2; ry += (y - ry) * .2; ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    if (near) { const b = near.getBoundingClientRect(), k = b.width > 260 ? .05 : .1; near.style.setProperty('--gx', `${x - b.left}px`); near.style.setProperty('--gy', `${y - b.top}px`); near.style.translate = `${((x - b.left - b.width / 2) * k).toFixed(1)}px ${((y - b.top - b.height / 2) * .14).toFixed(1)}px`; }
    if (card) { const b = card.getBoundingClientRect(), px = (x - b.left) / b.width, py = (y - b.top) / b.height; card.style.setProperty('--gx', `${px * 100}%`); card.style.setProperty('--gy', `${py * 100}%`); if (card.matches('.tilt')) card.style.transform = `perspective(1100px) rotateX(${((.5 - py) * 2.4).toFixed(2)}deg) rotateY(${((px - .5) * 2.8).toFixed(2)}deg)`; }
    raf = Math.abs(x - rx) + Math.abs(y - ry) > .3 ? requestAnimationFrame(paint) : 0;
  };
  const inside = (t: Element) => {
    const hide = t.closest('input,select,textarea,label,dialog,.safar-privacy,.planner,.fare,p,h1,li>p'); const btn = t.closest<HTMLElement>('.btn'); const hit = btn ? undefined : HINTS.find(([s]) => t.closest(s));
    const label = hit && !(hit[1] === 'Drag' && t.closest('a,button,summary')) ? hit[1] : ''; if (label) text.textContent = label;
    ring.classList.toggle('say', !!label); ring.classList.toggle('gone', !label && !!(hide || btn)); ring.classList.toggle('link', !label && !!t.closest('a,button,summary'));
    if (near !== btn) { if (near) near.style.translate = ''; near = btn; }
    const c = t.closest<HTMLElement>('.tilt,.glass,.glass-dark,.ticket'); if (c !== card) { if (card) card.style.transform = ''; card = c; }
  };
  $$('.offer,.pack,.tickets article,.cta-in').forEach(c => c.classList.add('tilt'));
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (!ring.classList.contains('ready')) { rx = e.clientX; ry = e.clientY; ring.classList.add('ready'); } x = e.clientX; y = e.clientY; const t = e.target as Element; if (t !== last && t instanceof Element) { last = t; inside(t); } if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { ring.classList.remove('ready'); if (near) near.style.translate = ''; if (card) card.style.transform = ''; near = card = null; last = null; });
}

// Sideways galleries can be dragged with a mouse. Touch keeps the phone's own scrolling.
export function startDrag() {
  if (!fine) return;
  $$('.rail,.fleet,.gallery.g-d').forEach(r => {
    let down = false, sx = 0, sl = 0, moved = false;
    r.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button || (e.target as Element).closest('button,summary,ol,.btn')) return; down = true; moved = false; sx = e.clientX; sl = r.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - sx; if (!moved && Math.abs(d) > 6) { moved = true; r.classList.add('dragging'); } if (moved) r.scrollLeft = sl - d; }, { passive: true });
    addEventListener('pointerup', () => { if (!down) return; down = false; if (moved) setTimeout(() => { r.classList.remove('dragging'); moved = false; }); });
    r.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true); r.addEventListener('dragstart', e => e.preventDefault());
  });
}

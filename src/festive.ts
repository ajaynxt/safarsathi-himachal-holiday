import './festive.css';
import type { Now } from './data/season';
// Dresses the homepage hero for Christmas and New Year: a pine frame with lights, a hanging greeting, Santa in the sky and snow on the enquiry card.
// Decoration only. It never takes a click and is hidden from screen readers. The greeting is repeated as text just below the hero.
const make = (tag: string, cls: string, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const LIGHTS = '<i class="a"></i><i class="b"></i>';

export async function dress(hero: HTMLElement, now: Now) {
  const christmas = now.festival === 'christmas', files = ['swag', 'swag-a', 'swag-b', 'corner', 'corner-a', 'corner-b', ...(christmas ? ['sleigh'] : [])];
  // Everything appears together, once it has arrived.
  await Promise.all(files.map(f => { const i = new Image(); i.src = `/images/festival/${f}.webp`; return i.decode().catch(() => undefined); }));
  const orn = [[85.4, 134, 1], [88.8, 196, 2], [92, 142, 3]].map(([x, drop, n], i) => `<div class="f-hang f-orn" style="left:${x}%;--drop:${drop}px;--n:${n};animation-delay:-${i * 1.7}s"><span></span></div>`).join('');
  const frame = make('div', 'festive', `<i class="f-swag">${LIGHTS}</i>${orn}<i class="f-side">${LIGHTS}</i><i class="f-side f-r">${LIGHTS}</i><i class="f-corner">${LIGHTS}</i><i class="f-corner f-r">${LIGHTS}</i><div class="f-hang f-board"><b>${christmas ? 'Happy Christmas' : 'Happy New Year'}</b></div>`);
  frame.setAttribute('aria-hidden', 'true'); const parts: Element[] = [frame];
  if (christmas) { const sky = make('div', 'festive festive-sky', '<div class="f-fly"><span></span></div>'); sky.setAttribute('aria-hidden', 'true'); hero.append(sky); parts.push(sky); }
  hero.append(frame);

  // Snow that has settled along the top of the card, drawn to its real width.
  const card = hero.querySelector<HTMLElement>('.hero-form');
  if (card) {
    const snow = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); snow.setAttribute('class', 'f-snow'); snow.setAttribute('aria-hidden', 'true');
    const heights = Array.from({ length: 60 }, (_, i) => 5.5 + 3.4 * Math.sin(i * 1.7) + 2.6 * Math.sin(i * .63 + 2)); let width = 0;
    const lane = () => hero.style.setProperty('--lane', `${card.offsetTop - 52}px`);
    const draw = () => { lane(); const w = card.clientWidth; if (!w || w === width) return; width = w; const step = 46, n = Math.max(4, Math.round((w - 28) / step)), at = (i: number) => 14 + (w - 28) * i / n, top = (i: number) => i === 0 || i === n ? 19 : 14 - heights[i % 60], low = (i: number) => i === 0 || i === n ? 19 : 17 + heights[(i * 7 + 3) % 60] * .55;
      const wave = (y: (i: number) => number, back: boolean) => Array.from({ length: n }, (_, k) => { const a = back ? n - k : k, b = back ? a - 1 : a + 1, m = (at(a) + at(b)) / 2; return `C${m} ${y(a)} ${m} ${y(b)} ${at(b)} ${y(b)}`; }).join('');
      snow.setAttribute('viewBox', `0 0 ${w} 34`); snow.innerHTML = `<defs><linearGradient id="f-s" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#d3e4ee"/></linearGradient></defs><path fill="url(#f-s)" d="M${at(0)} 19${wave(top, false)}${wave(low, true)}Z"/>`; };
    draw(); card.append(snow); parts.push(snow); new ResizeObserver(draw).observe(card);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => parts.forEach(p => p.classList.add('in'))));

  // The ornaments and the board swing when the pointer passes them.
  if (matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const hung = [...frame.querySelectorAll<HTMLElement>('.f-hang')].map(el => ({ el, over: false }));
    hero.addEventListener('pointermove', e => { if (e.clientY > 320) return; for (const h of hung) { const r = h.el.lastElementChild!.getBoundingClientRect(), over = e.clientX > r.left - 6 && e.clientX < r.right + 6 && e.clientY > r.top - 6 && e.clientY < r.bottom + 6;
      if (over && !h.over) { const k = (e.movementX < 0 ? 1 : -1) * (h.el.classList.contains('f-board') ? 5 : 15); h.el.animate([0, k, -k * .7, k * .45, -k * .25, k * .1, 0].map(d => ({ transform: `rotate(${d}deg)` })), { duration: 2600, easing: 'ease-in-out' }); } h.over = over; } }, { passive: true });
  }
  // Nothing moves while the hero is off screen.
  new IntersectionObserver(([e]) => parts.forEach(p => p.classList.toggle('rest', !e.isIntersecting))).observe(hero);
}

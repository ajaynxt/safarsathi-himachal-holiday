import './festive.css';
import { FESTIVALS } from './data/festivals';
import type { Now } from './data/season';
// Dresses the homepage hero. Christmas: a pine frame with lights, a hanging greeting and Santa in the sky.
// New Year: strings of lights, gold balloon numbers where the old year floats away, a countdown, and fireworks. Both: snow on the enquiry card.
// Every other festival: a hanging sign with the wish, and a decoration chosen by its look. Colours are in season.css.
// Decoration only. It never takes a click and is hidden from screen readers. The greeting is repeated as text just below the hero.
const make = (tag: string, cls: string, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const LIGHTS = '<i class="a"></i><i class="b"></i>';

const load = (files: string[]) => Promise.all(files.map(f => { const i = new Image(); i.src = `/images/festival/${f}.webp`; return i.decode().then(() => true, () => false); }));

async function christmas(hero: HTMLElement) {
  await load(['swag', 'swag-a', 'swag-b', 'corner', 'corner-a', 'corner-b', 'sleigh']);
  const orn = [[85.4, 134, 1], [88.8, 196, 2], [92, 142, 3]].map(([x, drop, n], i) => `<div class="f-hang f-orn" style="left:${x}%;--drop:${drop}px;--n:${n};animation-delay:-${i * 1.7}s"><span></span></div>`).join('');
  const frame = make('div', 'festive', `<i class="f-swag">${LIGHTS}</i>${orn}<i class="f-side">${LIGHTS}</i><i class="f-side f-r">${LIGHTS}</i><i class="f-corner">${LIGHTS}</i><i class="f-corner f-r">${LIGHTS}</i><div class="f-hang f-board"><b>Happy Christmas</b></div>`);
  const sky = make('div', 'festive festive-sky', '<div class="f-fly"><span></span></div>'); hero.append(sky, frame); return [frame, sky];
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
async function newYear(hero: HTMLElement) {
  const ist = (t: number) => new Date(t + 198e5), today = ist(Date.now()), year = today.getUTCFullYear() + (today.getUTCMonth() === 11 ? 1 : 0), midnight = Date.UTC(year, 0, 1) - 198e5, old = String(year - 1);
  const digits = [...String(year)], ok = await load([...new Set([...digits, ...old])].map(d => 'gold-' + d)); await load(['wire', 'wire-a', 'wire-b', 'hang-gold']);
  const pic = (d: string | number, cls = '') => `<img src="/images/festival/gold-${d}.webp" alt="" class="${cls}">`;
  // A new digit needs its own gold-N.webp. Until it is there, the words and the countdown stand alone.
  const numbers = ok.every(Boolean) ? `<div class="ny-year">${digits.map((d, i) => `<span>${old[i] !== d ? pic(old[i], 'old') : ''}${pic(d)}</span>`).join('')}</div>` : '';
  const frame = make('div', 'festive', `<i class="ny-wire">${LIGHTS}</i><div class="ny"><i class="ny-stars"></i>${numbers}<div class="ny-words"><strong></strong><p></p><div class="ny-left"><span><b></b>days</span><span><b></b>hours</span><span><b></b>min</span><span><b></b>sec</span></div></div></div>`);
  const [title, line] = [frame.querySelector('strong')!, frame.querySelector('.ny-words p')!], cells = [...frame.querySelectorAll('b')]; let arrived = false, clock = 0;
  const tick = () => { const s = Math.floor((midnight - Date.now()) / 1000); arrived = s < 0; frame.classList.toggle('here', arrived);
    title.textContent = arrived ? `Happy New Year ${year}` : 'Happy New Year'; line.textContent = arrived ? 'Start it in the mountains.' : `Goodbye ${year - 1}. ${year} is coming soon.`;
    if (arrived) return clearInterval(clock); [s / 86400, s % 86400 / 3600, s % 3600 / 60, s % 60].forEach((v, i) => { const t = String(Math.floor(v)).padStart(2, '0'); if (cells[i].textContent !== t) cells[i].textContent = t; }); };
  clock = window.setInterval(tick, 1000); tick();
  const sky = make('div', 'festive festive-sky', '<canvas></canvas>'); hero.append(sky, frame); if (!still()) fireworks(hero, sky, () => arrived); return [frame, sky];
}

// The decoration of each look: a picture, a row of pennants across the hero, or leaves on strings.
const ART: Record<string, string> = { diwali: 'hang-diyas', kites: 'hang-kites', lunar: 'hang-lunar', marigold: 'hang-toran', love: 'hang-hearts', eid: 'hang-eid', easter: 'hang-eggs', gold: 'hang-gold', halloween: 'hang-pumpkins' };
const PENNANTS: Record<string, string[]> = { tricolour: ['#ff9933', '#ffffff', '#138808'], holi: ['#e5177b', '#f5b700', '#0ea5e9', '#22b455', '#8b4bd8'], 'flag-canada': ['#d52b1e', '#ffffff'], 'flag-usa': ['#c8303f', '#ffffff', '#2c4489'], 'flag-singapore': ['#e0243f', '#ffffff'], 'flag-germany': ['#1c1c1c', '#dd2222', '#ffce00'], 'flag-uae': ['#e11b22', '#ffffff', '#0b8f45', '#1c1c1c'] };
const LEAVES: Record<string, string[]> = { leaf: ['#7fce7a', '#3f9d57', '#cfe58a'], autumn: ['#f2a73b', '#d9571e', '#ffd487'] };
const LIT = ['diwali', 'eid', 'gold', 'lunar', 'love'];

/** Pennants on a sagging string. One tile, repeated across the hero. */
function pennants(colours: string[]) {
  const n = colours.length * Math.ceil(9 / colours.length), W = n * 42, y = (x: number) => 6 + 34 * Math.sin(Math.PI * x / W);
  const flags = Array.from({ length: n }, (_, i) => { const a = i * 42 + 4, b = a + 34, m = (a + b) / 2; return `<path d="M${a} ${y(a)}L${b} ${y(b)}L${m} ${y(m) + 44}Z" fill="${colours[i % colours.length]}"/><path d="M${m} ${y(m)}L${b} ${y(b)}L${m} ${y(m) + 44}Z" fill="#000" opacity=".12"/>`; }).join('');
  return { W, url: `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 96" width="${W}" height="96">${flags}<path d="M0 6Q${W / 2} 74 ${W} 6" fill="none" stroke="#f3e3c0" stroke-width="2"/></svg>`)}")` };
}
/** Leaves on strings, in the same arch as the pictures. */
const leaves = (colours: string[]) => `<svg class="f-art" viewBox="0 0 600 248">${[[34, 160, 1.1], [62, 104, 1.5], [94, 132, .8], [126, 74, 1.3], [164, 90, .8], [212, 48, .7], [270, 32, .5], [330, 34, .5], [388, 46, .7], [436, 92, .8], [474, 70, 1.3], [506, 136, .8], [538, 102, 1.6], [566, 164, 1.1]].map(([x, y, k], i) => `<path d="M${x} 0V${y}" stroke="#e9dcb8" stroke-opacity=".7"/><g transform="translate(${x} ${y}) rotate(${i % 2 ? 14 : -12}) scale(${k})"><path d="M0 0C17 9 18 29 0 46C-18 29 -17 9 0 0Z" fill="${colours[i % 3]}"/><path d="M0 0C17 9 18 29 0 46Z" fill="#000" opacity=".12"/><path d="M0 2V42M0 16L8 10M0 16L-8 10M0 27L9 20M0 27L-9 20" stroke="#fff" stroke-opacity=".45" fill="none"/></g>`).join('')}</svg>`;

async function wish(hero: HTMLElement, now: Now) {
  const f = FESTIVALS.find(x => x.id === now.festival); if (!f) return [];
  const art = ART[f.look], flags = PENNANTS[f.look], lit = LIT.includes(f.look);
  await load([...(art ? [art] : []), ...(lit ? ['wire', 'wire-a', 'wire-b'] : [])]);
  const frame = make('div', `festive f-day${flags ? ' f-row' : ''}`, `${lit ? `<i class="ny-wire">${LIGHTS}</i>` : ''}${flags ? '<i class="f-flags"></i>' : ''}<div class="f-place">${art ? `<img class="f-art" src="/images/festival/${art}.webp" alt="">` : LEAVES[f.look] ? leaves(LEAVES[f.look]) : ''}<div class="f-hang f-board"><b><span></span><small></small></b></div></div>`);
  frame.querySelector('b span')!.textContent = f.wish; frame.querySelector('small')!.textContent = f.line;
  if (flags) { const p = pennants(flags), row = frame.querySelector<HTMLElement>('.f-flags')!; row.style.backgroundImage = p.url; row.style.setProperty('--w', p.W + 'px'); }
  hero.append(frame); return [frame];
}

/** Bursts over the peaks: one now and then before midnight, many after it. */
function fireworks(hero: HTMLElement, sky: HTMLElement, party: () => boolean) {
  const cv = sky.querySelector('canvas')!, g = cv.getContext('2d')!, small = innerWidth < 900, R = Math.min(devicePixelRatio || 1, small ? 1 : 1.5), rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const COLORS = ['#ffd27a', '#ffe9b8', '#f0b04a']; let W = 0, H = 0, last = 0, wait = .6, shots: number[][] = [], sparks: number[][] = [], flash: number[][] = [];
  const fit = () => { W = hero.clientWidth; H = hero.clientHeight; cv.width = W * R; cv.height = H * R; }; fit(); new ResizeObserver(fit).observe(hero);
  const burst = (x: number, y: number) => { const n = small ? 40 : 78, c = Math.random() * COLORS.length | 0, c2 = Math.random() * COLORS.length | 0, v = rnd(230, 340) * (small ? .6 : 1); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(-.05, .05), s = v * (i % 3 ? rnd(.82, 1) : rnd(.35, .6)); sparks.push([x, y, Math.cos(a) * s, Math.sin(a) * s, 0, rnd(1.3, 2.3), i % 3 ? c : c2]); } flash.push([x, y, 1]); };
  const step = (t: number) => { requestAnimationFrame(step); const gap = t - last; if (gap < (small ? 32 : 15)) return; last = t; if (document.hidden || sky.classList.contains('rest') || document.documentElement.classList.contains('season-off')) return; const d = Math.min(.05, gap / 1000);
    if ((wait -= d) < 0 && shots.length < 3) { wait = party() ? rnd(.5, 1.2) : rnd(2.4, 4.2); const x = W * (small ? rnd(.12, .88) : Math.random() < .5 ? rnd(.5, .62) : rnd(.87, .98)); // clear of the numbers and the countdown
      shots.push([x + rnd(-40, 40), H * .74, x, small ? H * rnd(.2, .4) : H * rnd(.3, .54), 0]); }
    g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
    shots = shots.filter(s => { s[4] += d / .85; const e = 1 - (1 - Math.min(1, s[4])) ** 2, x = s[0] + (s[2] - s[0]) * e, y = s[1] + (s[3] - s[1]) * e; if (s[4] >= 1) { burst(s[2], s[3]); return false; } g.globalAlpha = .8 * (1 - e * .6); g.strokeStyle = '#ffe2a0'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - (s[2] - s[0]) * .05, y + 26 * (1 - e) + 5); g.stroke(); return true; });
    flash = flash.filter(f => (f[2] -= d * 2.6) > 0); for (const [x, y, k] of flash) { const q = small ? 90 : 170, l = g.createRadialGradient(x, y, 0, x, y, q); l.addColorStop(0, `rgba(255,240,205,${k * .4})`); l.addColorStop(1, 'rgba(255,200,120,0)'); g.globalAlpha = 1; g.fillStyle = l; g.fillRect(x - q, y - q, q * 2, q * 2); }
    sparks = sparks.filter(p => (p[4] += d) < p[5]); for (const p of sparks) { const drag = 1 - 1.9 * d; p[0] += p[2] * d; p[1] += p[3] * d; p[2] *= drag; p[3] = p[3] * drag + 52 * d; const k = 1 - p[4] / p[5]; g.globalAlpha = k * (k < .45 ? rnd(.5, 1) : 1); g.strokeStyle = COLORS[p[6]]; g.lineWidth = 1.2 + k * 1.8; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] - p[2] * .13, p[1] - p[3] * .13); g.stroke(); if (k > .3) { g.fillStyle = '#fffdf5'; g.fillRect(p[0] - 1, p[1] - 1, 2, 2); } }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
  requestAnimationFrame(step);
}

export async function dress(hero: HTMLElement, now: Now) {
  const parts: Element[] = await (now.festival === 'christmas' ? christmas(hero) : now.festival === 'newyear' ? newYear(hero) : wish(hero, now)), frame = parts[0]; if (!frame) return; parts.forEach(p => p.setAttribute('aria-hidden', 'true'));

  // Snow that has settled along the top of the card, drawn to its real width.
  const card = hero.querySelector<HTMLElement>('.hero-form');
  if (card && (now.festival === 'christmas' || now.festival === 'newyear')) {
    const snow = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); snow.setAttribute('class', 'f-snow'); snow.setAttribute('aria-hidden', 'true');
    const heights = Array.from({ length: 60 }, (_, i) => 5.5 + 3.4 * Math.sin(i * 1.7) + 2.6 * Math.sin(i * .63 + 2)); let width = 0;
    const lane = () => { hero.style.setProperty('--lane', `${card.offsetTop - 52}px`); hero.style.setProperty('--card', `${card.offsetTop}px`); };
    const draw = () => { lane(); const w = card.clientWidth; if (!w || w === width) return; width = w; const step = 46, n = Math.max(4, Math.round((w - 28) / step)), at = (i: number) => 14 + (w - 28) * i / n, top = (i: number) => i === 0 || i === n ? 19 : 14 - heights[i % 60], low = (i: number) => i === 0 || i === n ? 19 : 17 + heights[(i * 7 + 3) % 60] * .55;
      const wave = (y: (i: number) => number, back: boolean) => Array.from({ length: n }, (_, k) => { const a = back ? n - k : k, b = back ? a - 1 : a + 1, m = (at(a) + at(b)) / 2; return `C${m} ${y(a)} ${m} ${y(b)} ${at(b)} ${y(b)}`; }).join('');
      snow.setAttribute('viewBox', `0 0 ${w} 34`); snow.innerHTML = `<defs><linearGradient id="f-s" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#d3e4ee"/></linearGradient></defs><path fill="url(#f-s)" d="M${at(0)} 19${wave(top, false)}${wave(low, true)}Z"/>`; };
    draw(); card.append(snow); parts.push(snow); new ResizeObserver(draw).observe(card);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => parts.forEach(p => p.classList.add('in'))));

  // The ornaments and the board swing when the pointer passes them.
  if (matchMedia('(pointer:fine)').matches && !still()) {
    const hung = [...frame.querySelectorAll<HTMLElement>('.f-hang')].map(el => ({ el, over: false }));
    hero.addEventListener('pointermove', e => { if (e.clientY > 320) return; for (const h of hung) { const r = h.el.lastElementChild!.getBoundingClientRect(), over = e.clientX > r.left - 6 && e.clientX < r.right + 6 && e.clientY > r.top - 6 && e.clientY < r.bottom + 6;
      if (over && !h.over) { const k = (e.movementX < 0 ? 1 : -1) * (h.el.classList.contains('f-board') ? 5 : 15); h.el.animate([0, k, -k * .7, k * .45, -k * .25, k * .1, 0].map(d => ({ transform: `rotate(${d}deg)` })), { duration: 2600, easing: 'ease-in-out' }); } h.over = over; } }, { passive: true });
  }
  // Nothing moves while the hero is off screen.
  new IntersectionObserver(([e]) => parts.forEach(p => p.classList.toggle('rest', !e.isIntersecting))).observe(hero);
}

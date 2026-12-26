import { SEASON, type Now, type Particle } from './data/season';

// One loop draws every seasonal scene. A scene only runs while it is on screen, the tab is open and the visitor has it switched on.
const small = matchMedia('(max-width:760px),(pointer:coarse)').matches;
const set = small ? SEASON.mobile : SEASON.desktop;
const DPR = Math.min(devicePixelRatio || 1, set.sharpness);
type P = { x: number; y: number; z: number; v: number; s: number; r: number; w: number; px: number; c: number };
type Scene = { host: HTMLElement; cv: HTMLCanvasElement; g: CanvasRenderingContext2D; w: number; h: number; ps: P[]; level: number; wind: number; live: boolean; kind: Particle; art: HTMLCanvasElement[][] };
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const sprite = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!); return c; };

// These festivals drop petals in every season.
const PETALS: Record<string, string[]> = { holi: ['#f39ac0', '#f7c948', '#7cc6a4', '#8fb6ee'], love: ['#d9657c', '#eaa0ac'], marigold: ['#f7a823', '#e8641b', '#ffd766'] };

// Particles are drawn once, sharp to soft, and then only copied.
function sprites(kind: Particle, look: string): HTMLCanvasElement[][] {
  const dot = (soft: number, rgb: string) => sprite(64, 64, g => { const a = g.createRadialGradient(32, 32, 0, 32, 32, 31); a.addColorStop(0, `rgba(${rgb},1)`); a.addColorStop(1 - soft, `rgba(${rgb},.85)`); a.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = a; g.fillRect(0, 0, 64, 64); });
  const shape = (rgb: string[], path: string, blur: number) => rgb.map(f => sprite(64, 64, g => { if (blur) g.filter = `blur(${blur}px)`; g.fillStyle = f; g.fill(new Path2D(path)); }));
  const petal = 'M32 8C48 18 52 38 32 56C12 38 16 18 32 8Z', leaf = 'M32 5C50 16 54 36 34 53L32 60L30 53C10 36 14 16 32 5Z';
  if (kind === 'snow') { const gold = /^(newyear|christmas|diwali|gold|eid)$/.test(look); return [.75, .5, .9].map((s, i) => [dot(s, '255,255,255'), dot(s, i === 1 && gold ? '255,221,160' : '238,246,255')]); }
  if (kind === 'mote') return [.8, .6, .95].map(s => [dot(s, '255,236,190'), dot(s, '255,214,140')]);
  if (kind === 'petal') { const c = PETALS[look] ?? ['#fbd3dc', '#fff1f0']; return [1, 0, 5].map(b => shape(c, petal, b)); }
  if (kind === 'leaf') return [1, 0, 5].map(b => shape(['#d98a2b', '#b9551f', '#e2b13c'], leaf, b));
  return [.35, .5, .22].map(a => [sprite(4, 64, g => { const l = g.createLinearGradient(0, 0, 0, 64); l.addColorStop(0, 'rgba(220,235,245,0)'); l.addColorStop(1, `rgba(220,235,245,${a})`); g.fillStyle = l; g.fillRect(1, 0, 1.5, 64); })]);
}

const KEY = 'safar_season_off';
const saved = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

export function startSeason(now: Now) {
  const def = SEASON.seasons[now.season], kind = PETALS[now.look] ? 'petal' : def.particle, art = sprites(kind, now.look);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const save = (navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number });
  const weak = !!save.connection?.saveData || (save.deviceMemory ?? 8) <= 2;
  const scenes: Scene[] = []; let on = !saved(), raf = 0, last = 0, cut = 1, slow = 0, seen = 0, sy = scrollY;
  const mouse = { x: -1, y: -1 };

  const fill = (s: Scene) => { const { kind } = s;
    s.w = s.host.clientWidth; s.h = s.host.clientHeight; s.cv.width = s.w * DPR; s.cv.height = s.h * DPR;
    const n = Math.round(Math.min(set.max, s.w * s.h / (small ? 7500 : 7200)) * s.level * SEASON.intensity * cut * (kind === 'snow' || kind === 'rain' ? 1 : kind === 'mote' ? .45 : .2));
    // z is depth: most particles are far away, a few pass close to the lens.
    s.ps = Array.from({ length: n }, (_, i) => { const z = i % 14 === 0 ? 2 : i % 3 === 0 ? 1 : 0; return { x: rnd(0, s.w), y: rnd(-20, s.h), z, v: [rnd(16, 30), rnd(34, 58), rnd(75, 110)][z], s: [rnd(2, 3.6), rnd(4, 6.5), rnd(13, 24)][z], r: rnd(0, 6.28), w: rnd(.4, 1.3), px: 0, c: Math.random() * 9 | 0 }; });
  };
  const draw = (s: Scene, t: number, dt: number, dy: number, box: DOMRect) => { const { kind, art } = s;
    const { g } = s; g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, s.w, s.h);
    const gust = (Math.sin(t / 5200) * .6 + Math.sin(t / 1900) * .25 + .55) * s.wind * SEASON.windSpeed;
    const mx = mouse.x - box.left, my = mouse.y - box.top;
    for (const p of s.ps) {
      const depth = [.35, .7, 1.3][p.z]; let vy = p.v, vx = gust * 26 * depth + Math.sin(t / 1000 * p.w + p.r) * 9 * depth, size = p.s;
      if (kind === 'rain') { vy *= 9; vx = gust * 60; size = 1; } else if (kind === 'mote') { vy = -p.v * .25; }
      if (mouse.x >= 0 && kind !== 'rain') { const dx = p.x - mx, d2 = dx * dx + (p.y - my) ** 2; if (d2 < 19600) p.px += (dx > 0 ? 1 : -1) * (1 - d2 / 19600) * 120 * depth * dt; }
      p.px *= 1 - 1.6 * dt; p.x += (vx + p.px) * dt; p.y += vy * dt - dy * depth * .12;
      if (p.y > s.h + 30) { p.y = -30; p.x = rnd(-.2 * s.w, s.w); } else if (p.y < -40) p.y = s.h + 20;
      if (p.x > s.w + 30) p.x = -28; else if (p.x < -32) p.x = s.w + 26;
      const im = art[p.z][p.c % art[p.z].length];
      g.globalAlpha = kind === 'rain' ? 1 : kind === 'snow' ? [.7, .9, .3][p.z] : [.55, .85, .35][p.z];
      if (kind === 'rain') { g.setTransform(DPR, 0, -gust * .1 * DPR, DPR, p.x * DPR, p.y * DPR); g.drawImage(im, 0, 0, 3, [22, 34, 60][p.z]); }
      else if (kind === 'petal' || kind === 'leaf') { const k = size * 2.6 * DPR, a = p.r + t / 1400 * p.w, f = Math.cos(t / 900 * p.w + p.r); g.setTransform(Math.cos(a) * f, Math.sin(a) * f, -Math.sin(a), Math.cos(a), p.x * DPR, p.y * DPR); g.drawImage(im, -k / 2, -k / 2, k, k); }
      else g.drawImage(im, p.x, p.y, size, size);
    }
    g.globalAlpha = 1;
  };
  const loop = (t: number) => {
    raf = 0; const live = scenes.filter(s => s.live); if (!on || !live.length || document.hidden) return;
    raf = requestAnimationFrame(loop); const gap = t - last; if (gap < 1000 / set.fps - 3) return;
    last = t; const dy = Math.max(-60, Math.min(60, scrollY - sy)); sy = scrollY;
    if (gap < 400) { const t0 = performance.now(), boxes = live.map(s => s.host.getBoundingClientRect()); live.forEach((s, i) => draw(s, t, Math.min(gap, 50) / 1000, dy, boxes[i]));
      // If this device cannot keep up, show fewer particles, then none.
      if (++seen > 20) { slow = slow * .95 + (performance.now() - t0 > 9 || gap > (small ? 70 : 45) ? .05 : 0); if (slow > .5) { slow = 0; seen = 0; cut *= .5; if (cut < .2) stop(); else scenes.forEach(fill); } } }
  };
  const go = () => { if (!raf && on) { last = performance.now(); sy = scrollY; raf = requestAnimationFrame(loop); } };
  const stop = () => { on = false; if (raf) cancelAnimationFrame(raf); raf = 0; label(); };
  const io = new IntersectionObserver(es => { es.forEach(e => { const s = scenes.find(x => x.host === e.target); if (s) { s.live = e.isIntersecting; if (s.live && s.host.clientWidth !== s.w) fill(s); } }); go(); });

  const name = kind === 'snow' ? 'Snowfall' : 'Seasonal effects';
  const label = () => { document.documentElement.classList.toggle('season-off', !on); document.querySelectorAll('[data-season-toggle]').forEach(b => { (b as HTMLElement).hidden = false; b.setAttribute('aria-pressed', String(on)); b.querySelector('span')!.textContent = `${name}: ${on ? 'on' : 'off'}`; }); };

  // Visitors who ask for less motion get the colours, never the movement.
  if (reduced || weak || !set.enabled) return;
  document.querySelectorAll<HTMLElement>('[data-place]').forEach(host => {
    const rule = SEASON.places[host.dataset.place!]; const own = host.dataset.kind as Particle | undefined; const level = (own ? 1 : rule?.level[now.season] ?? 0) * Number(host.dataset.fx || 1); if (!level) return;
    const cv = document.createElement('canvas'), g = cv.getContext('2d'); if (!g) return;
    const fx = document.createElement('div'); fx.className = 'fx'; fx.setAttribute('aria-hidden', 'true'); fx.append(cv);
    if (!own && (now.season === 'winter' || now.season === 'monsoon')) fx.append(Object.assign(document.createElement('i'), { className: 'mist' }));
    host.append(fx); const s: Scene = { host, cv, g, w: 0, h: 0, ps: [], level, wind: def.wind * (rule.wind ?? 1), live: false, kind: own ?? kind, art: own ? sprites(own, '') : art }; fill(s); scenes.push(s); io.observe(host);
  });
  if (!scenes.length) return;
  label();
  document.addEventListener('click', e => { if (!(e.target as Element).closest('[data-season-toggle]')) return; on = !on; try { on ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, '1'); } catch { /* the choice lasts for this page */ } if (on) { cut = Math.max(cut, .5); seen = 0; } else if (raf) { cancelAnimationFrame(raf); raf = 0; } label(); go(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
  if (!small) addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = window.setTimeout(() => scenes.forEach(s => { if (s.host.clientWidth !== s.w) fill(s); }), 200); });
}

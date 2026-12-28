// The trip map: a flat map (2D) and the same land with mountains (3D). Written for this site, without a map library or outside servers.
// Land: public/images/map, drawn by scripts/draw-relief.py. Loaded only when a map comes near the screen.
import { GEO } from './data/geo';
type Stop = [string, number, number, number | null, number | null, (string | null)?];
interface Trip { id: string; title: string; url: string; state: string; len: string; km: number | null; keywords?: string; note?: string; stops: Stop[] }
type City = [string, number, number];
interface Data { trips: Trip[] }
// Every city and place the map knows, for the search box and the starting city.
const CITIES: City[] = Object.entries(GEO).map(([n, g]): City => [n, g[0], g[1]]).sort((a, b) => a[0].localeCompare(b[0]));
type P = [number, number];
const R = Math.PI / 180, mer = (lat: number) => Math.log(Math.tan(Math.PI / 4 + lat * R / 2)) / R, unmer = (y: number) => (2 * Math.atan(Math.exp(y * R)) - Math.PI / 2) / R;
const at = (lat: number, lon: number): P => [lon, mer(lat)], clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n)), mix = (a: number, b: number, t: number) => a + (b - a) * t, ease = (t: number) => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
const FAR = [65, 99, 5, 38], NEAR = [72.5, 81.5, 28.5, 36], FOV = 34 * R, RISE = .30, TILT = 54 * R, GRID = 230;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const VERT = `#version 300 es
precision highp float;in vec2 a;uniform vec2 o;uniform float cell,rise,close;uniform mat4 m;uniform sampler2D hf,hn;out vec2 g;out float dist;out float side;
float unmer(float y){return degrees(2.*atan(exp(radians(y)))-1.57079632679);}
float near(vec2 p){vec2 u=(p-vec2(72.5,28.5))/vec2(9.,7.5);vec2 e=smoothstep(vec2(0.),vec2(.07),u)*smoothstep(vec2(0.),vec2(.07),1.-u);return e.x*e.y;}
void main(){vec2 p=o+a*cell;g=vec2(p.x,unmer(p.y));vec2 f=(g-vec2(65.,5.))/vec2(34.,33.);vec2 n=(g-vec2(72.5,28.5))/vec2(9.,7.5);
float h=mix(texture(hf,vec2(f.x,1.-f.y)).r*step(0.,f.x)*step(f.x,1.)*step(0.,f.y)*step(f.y,1.),texture(hn,vec2(n.x,1.-n.y)).r,near(g)*close);gl_Position=m*vec4(p,h*rise,1.);dist=gl_Position.w;side=h;}`;
const FRAG = `#version 300 es
precision highp float;in vec2 g;in float dist;in float side;uniform sampler2D cf,cn;uniform float haze,ready,close;uniform vec3 sky;out vec4 c;
float near(vec2 p){vec2 u=(p-vec2(72.5,28.5))/vec2(9.,7.5);vec2 e=smoothstep(vec2(0.),vec2(.07),u)*smoothstep(vec2(0.),vec2(.07),1.-u);return e.x*e.y;}
void main(){vec2 f=(g-vec2(65.,5.))/vec2(34.,33.);vec2 n=(g-vec2(72.5,28.5))/vec2(9.,7.5);float w=near(g)*ready*close;vec3 k=texture(cf,vec2(f.x,1.-f.y)).rgb;if(w>0.)k=mix(k,texture(cn,vec2(n.x,1.-n.y)).rgb,w);
vec2 e=min(f,1.-f);float edge=smoothstep(0.,.1,min(e.x,e.y));float z=max(1.-edge,smoothstep(haze,haze*2.6,dist));c=vec4(mix(k,sky,z),1.);}`;

type M = Float32Array;
const mul = (a: M, b: M): M => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
let art: Promise<HTMLImageElement[]> | undefined;
const load = (u: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
const near = () => load('/images/map/himalaya.webp');
function heights(i: HTMLImageElement) { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; return (u: number, v: number) => { if (u < 0 || v < 0 || u > 1 || v > 1) return 0; const X = clamp(u * c.width - .5, 0, c.width - 1.001), Y = clamp(v * c.height - .5, 0, c.height - 1.001), x0 = X | 0, y0 = Y | 0, q = (a: number, b: number) => d[(Math.min(b, c.height - 1) * c.width + Math.min(a, c.width - 1)) * 4] / 255; return mix(mix(q(x0, y0), q(x0 + 1, y0), X - x0), mix(q(x0, y0 + 1), q(x0 + 1, y0 + 1), X - x0), Y - y0); }; }

export async function tripMap(root: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!, stage = $('[data-stage]'), wait = $('[data-map-wait]'), data = JSON.parse($('script[type="application/json"]').textContent!) as Data;
  let land = document.createElement('canvas'); const ink = document.createElement('canvas'), gl = land.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  root.querySelectorAll('[data-map-cities]').forEach(l => l.append(...CITIES.map(c => { const o = document.createElement('option'); o.value = c[0]; return o; })));
  let trip = data.trips[0], home: City | undefined, on = -1;
  const list = () => {
    const ol = $('[data-legs]'); $('[data-map-sum]').innerHTML = ''; const b = document.createElement('b'); b.textContent = trip.len; $('[data-map-sum]').append(b, trip.km !== null ? `, about ${trip.km.toLocaleString('en-IN')} km by road` : ' · exact distance on request'); const note = $('[data-map-note]'); note.textContent = trip.note ?? ''; note.hidden = !trip.note;
    ol.replaceChildren(...trip.stops.map((s, i) => { const li = document.createElement('li'), bt = document.createElement('button'), n = document.createElement('b'), t = document.createElement('span'); bt.type = 'button'; bt.dataset.leg = String(i); n.textContent = s[0]; t.textContent = [i ? (s[5] ?? (s[4] !== null ? `${s[4]} km` : '')) : 'Start', s[3] ? `${s[3]} ${s[3] > 1 ? 'nights' : 'night'}` : s[3] === null ? 'Stay to confirm' : i && i < trip.stops.length - 1 ? 'visit' : i ? 'trip ends' : ''].filter(Boolean).join(', '); bt.append(n, t); li.append(bt); return li; }));
    const a = root.querySelector<HTMLAnchorElement>('[data-map-open]'); if (a) a.href = trip.url;
    const f = $('[data-map-from]'); f.hidden = !home; if (home) { const [, la, lo] = home, s = trip.stops[0], h = Math.sin((s[1] - la) * R / 2) ** 2 + Math.cos(la * R) * Math.cos(s[1] * R) * Math.sin((s[2] - lo) * R / 2) ** 2, km = 12742 * Math.asin(Math.sqrt(h)); f.textContent = `${home[0]} to ${s[0]} is about ${(Math.round(km / 10) * 10).toLocaleString('en-IN')} km in a straight line. The flight, train or road part is planned with you.`; }
  };
  const pick = $<HTMLSelectElement>('[data-map-trip]'), from = $<HTMLInputElement>('[data-map-home]');
  if (pick) { pick.value = trip.id; }
  let refit = () => {}, goTo: (i: number) => void = () => {}, goCity: (name: string, latitude: number, longitude: number) => void = () => {};
  const choose = () => { trip = data.trips.find(t => t.id === pick?.value) ?? data.trips[0]; home = CITIES.find(h => h[0].toLowerCase() === from.value.trim().toLowerCase()); on = -1; list(); refit(); };
  pick?.addEventListener('change', choose); from.addEventListener('change', choose); if (pick || from.value) choose();
  // The quick buttons above the home map do the same as the two fields
  const chips = root.parentElement!.querySelector<HTMLElement>('.m-chips');
  if (chips && pick) { const mark = () => chips.querySelectorAll<HTMLElement>('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.chipTrip ? b.dataset.chipTrip === pick.value : b.dataset.chipHome === from.value))); chips.addEventListener('click', e => { const b = (e.target as Element).closest<HTMLElement>('button'); if (!b) return; if (b.dataset.chipHome) from.value = from.value === b.dataset.chipHome ? '' : b.dataset.chipHome; else pick.value = b.dataset.chipTrip!; choose(); mark(); }); pick.addEventListener('change', mark); from.addEventListener('change', mark); mark(); }
  const search = root.querySelector<HTMLInputElement>('[data-map-search]');
  if (search && pick) {
    const aliases: Record<string, string> = { varanasi: 'Kashi Banaras Benares', prayagraj: 'Allahabad', panaji: 'Panjim', bodhgaya: 'Bodh Gaya', alleppey: 'Alappuzha', 'chilika lake (satapada)': 'Satpada', 'port blair (sri vijaya puram)': 'Port Blair Sri Vijaya Puram', 'neil island (shaheed dweep)': 'Neil Shaheed Dweep', 'havelock (swaraj dweep)': 'Havelock Swaraj Dweep' };
    const normalize = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const text = (t: Trip) => normalize([t.title, t.state, t.state === 'Himachal' ? 'Himachal Pradesh' : t.state === 'Kashmir' ? 'Jammu and Kashmir' : '', t.keywords ?? '', ...t.stops.flatMap(s => [s[0], aliases[s[0].toLowerCase()] ?? ''])].join(' '));
    const filter = () => {
      const q = normalize(search.value).split(' ').filter(Boolean);
      const matches = data.trips.filter(t => q.every(w => text(t).includes(w)));
      const count = $('[data-map-count]'); count.textContent = matches.length ? `${matches.length} route${matches.length === 1 ? '' : 's'} found` : 'No listed route matches. Try another city or use the custom trip planner.';
      if (!matches.length) {
        pick.disabled = true;
        const city = CITIES.find(h => normalize(h[0]) === normalize(search.value));
        if (city) { count.textContent = city[0] + ' found on the map. No listed package matches; previous route remains selected.'; goCity(...city); }
        return;
      }
      const wasDisabled = pick.disabled; pick.disabled = false;
      const current = pick.value;
      pick.replaceChildren(...[...new Set(matches.map(t => t.state))].map(state => {
        const g = document.createElement('optgroup'); g.label = state;
        for (const t of matches.filter(t => t.state === state)) { const o = document.createElement('option'); o.value = t.id; o.textContent = t.title; g.append(o); }
        return g;
      }));
      pick.value = matches.some(t => t.id === current) ? current : matches[0].id;
      if (pick.value !== current || wasDisabled) choose();
    };
    search.addEventListener('input', filter);
    search.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); filter(); pick.focus(); } });
  }
  $('[data-legs]').addEventListener('click', e => { const b = (e.target as Element).closest<HTMLElement>('[data-leg]'); if (b) goTo(Number(b.dataset.leg)); });

  wait.textContent = 'Opening the map…';
  const [far, farH, nearH] = await (art ??= Promise.all(['india.webp', 'india-height.png', 'himalaya-height.png'].map(f => load('/images/map/' + f)))).catch(e => { art = undefined; wait.textContent = 'The map did not load. Check your connection and open the page again.'; throw e; });
  const upF = heights(farH), upN = heights(nearH);
  const high = (lon: number, y: number) => { const la = unmer(y), s = (t: number) => { const k = clamp(t / .07, 0, 1); return k * k * (3 - 2 * k); }, u = (lon - NEAR[0]) / 9, v = (la - NEAR[2]) / 7.5, w = s(u) * s(v) * s(1 - u) * s(1 - v) * close(); return mix(upF((lon - FAR[0]) / 34, 1 - (la - FAR[2]) / 33), w ? upN(u, 1 - v) : 0, w); };
  // from far away the whole of India is one picture; the finer mountains come in when the map is close
  const soft = (a: number, b: number) => { const k = clamp((cam.span - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }, close = () => 1 - soft(8.5, 13);
  let detail: (i: HTMLImageElement) => void = () => {}, draw: (d: number, m: M) => void = () => {};
  if (gl) {
    const shader = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? 'shader'); return x; };
    const pr = gl.createProgram()!; gl.attachShader(pr, shader(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, FRAG)); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
    const U = Object.fromEntries(['o', 'cell', 'rise', 'm', 'hf', 'hn', 'cf', 'cn', 'haze', 'ready', 'sky', 'close'].map(n => [n, gl.getUniformLocation(pr, n)]));
    const tex = (unit: number, img: TexImageSource | null, mip: boolean) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip && img ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip && img) { gl.generateMipmap(gl.TEXTURE_2D); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); } };
    tex(0, far, true); tex(1, farH, false); tex(2, nearH, false); tex(3, null, false); gl.uniform1i(U.cf, 0); gl.uniform1i(U.hf, 1); gl.uniform1i(U.hn, 2); gl.uniform1i(U.cn, 3); gl.uniform1f(U.ready, 0);
    // a square net of points that always lies under the camera
    const V = new Float32Array((GRID + 1) ** 2 * 2), I = new Uint16Array(GRID * GRID * 6); for (let y = 0, i = 0; y <= GRID; y++) for (let x = 0; x <= GRID; x++) { V[i++] = x - GRID / 2; V[i++] = y - GRID / 2; } for (let y = 0, i = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) { const a = y * (GRID + 1) + x, b = a + GRID + 1; I.set([a, a + 1, b, b, a + 1, b + 1], i); i += 6; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); gl.enable(gl.DEPTH_TEST);
    detail = i => { gl.activeTexture(gl.TEXTURE3); tex(3, i, true); gl.uniform1f(U.ready, 1); };
    draw = (d, m) => { const cell = cam.span * (cam.tilt > .02 ? 4.2 : 1.35 * Math.max(1, W / H)) / GRID, fw = cam.tilt * cam.span * 1.15, ox = cam.x - Math.sin(cam.turn) * fw, oy = cam.y + Math.cos(cam.turn) * fw; gl.viewport(0, 0, land.width, land.height); const sky = [[.024, .8], [.188, .885], [.169, .88]].map(([a, b]) => mix(a, b, cam.tilt)); gl.clearColor(sky[0], sky[1], sky[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform2f(U.o, Math.round(ox / cell) * cell, Math.round(oy / cell) * cell); gl.uniform1f(U.cell, cell); gl.uniform1f(U.rise, rise()); gl.uniform1f(U.close, close()); gl.uniformMatrix4fv(U.m, false, m); gl.uniform1f(U.haze, mix(99, 1.45, Math.sqrt(cam.tilt)) * d); gl.uniform3f(U.sky, sky[0], sky[1], sky[2]); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0); };
  } else {
    // An old phone or browser without 3D graphics still gets the whole flat map, drawn row by row.
    land = document.createElement('canvas'); const x = land.getContext('2d')!; let fine: HTMLImageElement | null = null; detail = i => { fine = i; };
    const lay = (img: HTMLImageElement, [w, e, s, n]: number[]) => { const N = 64; for (let k = 0; k < N; k++) { const a = n - (n - s) * k / N, b = n - (n - s) * (k + 1) / N, p = put(w, mer(a)), q = put(e, mer(b)); if (q[1] < 0 || p[1] > H) continue; x.drawImage(img, 0, img.naturalHeight * k / N, img.naturalWidth, img.naturalHeight / N, p[0], p[1], q[0] - p[0], q[1] - p[1] + .8); } };
    draw = () => { x.setTransform(land.width / W, 0, 0, land.height / H, 0, 0); x.fillStyle = '#06302b'; x.fillRect(0, 0, W, H); lay(far, FAR); if (fine && close() > .02) { x.globalAlpha = close(); lay(fine, NEAR); x.globalAlpha = 1; } };
  }
  const pins = document.createElement('div'); pins.className = 'm-pins'; land.className = 'm-land'; ink.className = 'm-ink'; land.tabIndex = 0; land.setAttribute('role', 'application'); land.setAttribute('aria-label', 'Trip map. Arrow keys move it, plus and minus zoom.');
  stage.prepend(land, ink, pins); wait.hidden = true; $('[data-map-tools]').hidden = false; if (!gl) $('.m-mode').hidden = $('[data-do=turn]').hidden = true; stage.classList.add('live');
  const card = $('[data-map-card]'), hint = $('[data-map-hint]'), x2 = ink.getContext('2d')!;
  // span is how many degrees of longitude fit across the shorter side; tilt 0 is 2D, 1 is 3D
  const cam = { x: 77, y: mer(31.5), span: 5, tilt: 1, turn: 0 }; let W = 1, H = 1, D = 1, mat: M = new Float32Array(16);
  const matrix = () => {
    const p = lean(), d = cam.span / 2 / Math.tan(FOV / 2) * (W < H ? 1 : 1), f = 1 / Math.tan(FOV / 2), asp = W / H, n = d * .03, z = d * 14, k = W < H ? asp : 1;
    const proj = new Float32Array([f * k / asp, 0, 0, 0, 0, f * k, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]);
    const ct = Math.cos(cam.turn), st = Math.sin(cam.turn), cp = Math.cos(p), sp = Math.sin(p), r: [number, number, number] = [ct, st, 0], u = [-st * cp, ct * cp, sp], b = [st * sp, -ct * sp, cp], g = [cam.x, cam.y, ground()], dot = (a: number[]) => a[0] * g[0] + a[1] * g[1] + a[2] * g[2];
    return { d, m: mul(proj, new Float32Array([r[0], u[0], b[0], 0, r[1], u[1], b[1], 0, r[2], u[2], b[2], 0, -dot(r), -dot(u), -dot(b) - d, 1])) };
  };
  const lean = () => cam.tilt * TILT * (1 - .42 * soft(9, 22));
  const rise = () => RISE * cam.tilt, ground = () => high(cam.x, cam.y) * rise() * .6;
  const put = (x: number, y: number, up = 0): [number, number, number] => { const z = high(x, y) * rise() + up, w = mat[3] * x + mat[7] * y + mat[11] * z + mat[15]; return [((mat[0] * x + mat[4] * y + mat[8] * z + mat[12]) / w * .5 + .5) * W, (.5 - (mat[1] * x + mat[5] * y + mat[9] * z + mat[13]) / w * .5) * H, w]; };
  // where a finger or pointer touches the ground
  const under = (sx: number, sy: number): P => { const m = matrix().m, z = ground(), X = sx / W * 2 - 1, Y = 1 - Math.max(sy, H * .12) / H * 2, a = m[0] - X * m[3], b = m[4] - X * m[7], c = m[1] - Y * m[3], d = m[5] - Y * m[7], e = X * (m[11] * z + m[15]) - m[8] * z - m[12], f = Y * (m[11] * z + m[15]) - m[9] * z - m[13], k = a * d - b * c; return [(e * d - b * f) / k, (a * f - e * c) / k]; };
  const limit = () => { if (!gl) cam.tilt = cam.turn = 0; cam.span = clamp(cam.span, 1.1, 30); cam.x = clamp(cam.x, FAR[0] + 3, FAR[1] - 3); cam.y = clamp(cam.y, mer(7), mer(36.5)); };

  // the road: a soft line through the stops, and an arc from the traveller's city
  let road: P[] = [], marks: number[] = [], arc: [number, number, number][] = [];
  const build = () => {
    const s = trip.stops.map(q => at(q[1], q[2])); road = []; marks = [0];
    for (let i = 1; i < s.length; i++) { const [a, b] = [s[i - 1], s[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || .001, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, n = Math.max(12, Math.ceil(l * 40)); for (let j = i > 1 ? 1 : 0; j <= n; j++) { const t = j / n, w = (Math.sin(t * Math.PI) * .10 + Math.sin(t * Math.PI * 3) * .022 + Math.sin(t * Math.PI * 7) * .008) * l; road.push([mix(a[0], b[0], t) + nx * w, mix(a[1], b[1], t) + ny * w]); } marks.push(road.length - 1); }
    arc = []; if (home) { const a = at(home[1], home[2]), b = s[0], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let i = 0; i <= 60; i++) { const t = i / 60, w = Math.sin(t * Math.PI) * l; arc.push([mix(a[0], b[0], t) - w * .07 * Math.sign(b[1] - a[1]), mix(a[1], b[1], t), w * .13]); } }
    const seen: Record<string, HTMLButtonElement> = {}; let nth = 0; pins.replaceChildren(...[...(home ? [[home[0], home[1], home[2], 0, 0] as Stop] : []), ...trip.stops].flatMap((q, i) => { const n = i - (home ? 1 : 0); if (seen[q[0]]) return []; const b = document.createElement('button'), d = document.createElement('i'), t = document.createElement('span'); b.type = 'button'; b.tabIndex = -1; d.textContent = n >= 0 && q[3] ? String(++nth) : ''; t.textContent = q[0]; b.setAttribute('aria-label', q[0]); b.append(d, t); b.className = n < 0 ? 'from' : q[3] ? 'stay' : 'visit'; if (n >= 0) b.dataset.leg = String(n); b.dataset.x = String(q[2]); b.dataset.y = String(mer(q[1])); seen[q[0]] = b; return [b]; }));
  };
  pins.addEventListener('click', e => { const b = (e.target as Element).closest<HTMLElement>('[data-leg]'); if (b && moved < 6) goTo(Number(b.dataset.leg)); });

  let moved = 0, dash = 0; const start = performance.now();
  const line = (pts: [number, number, number][], w: number, c: string, d?: number[], off = 0) => { x2.beginPath(); let up = true; for (const p of pts) { if (p[2] <= 0) { up = true; continue; } if (up) x2.moveTo(p[0], p[1]); else x2.lineTo(p[0], p[1]); up = false; } x2.lineWidth = w; x2.strokeStyle = c; x2.setLineDash(d ?? []); x2.lineDashOffset = off; x2.stroke(); };
  const paint = (now: number) => {
    x2.setTransform(D, 0, 0, D, 0, 0); x2.clearRect(0, 0, W, H); x2.lineCap = x2.lineJoin = 'round';
    const pr = road.map(q => put(q[0], q[1], cam.span * .002)), t = calm ? 1 : clamp((now - drawnAt) / 1600, 0, 1), upto = Math.max(2, Math.round(ease(t) * pr.length));
    if (arc.length) { const q = arc.map(a => put(a[0], a[1], a[2] * (.15 + .85 * cam.tilt))); line(q, 5, '#062b2280'); line(q, 2.6, '#fff', [2, 8], calm ? 0 : -now / 60); }
    line(pr, 8, '#062b2299'); line(pr, 6, '#ffffffd9'); line(pr.slice(0, upto), 4, '#ff8a1c');
    // names of other places, as on any map; route names win
    const boxes: [number, number, number, number][] = [[0, 0, 128, 66], [W - 66, 0, W, 246]]; const free = (b: [number, number, number, number]) => boxes.every(o => b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3]);
    const spots = ([...pins.childNodes] as HTMLElement[]).map(b => { const p = put(Number(b.dataset.x), Number(b.dataset.y)); b.hidden = p[2] <= 0 || p[0] < 6 || p[0] > W - 6 || p[1] < 14 || p[1] > H - 4; if (!b.hidden) b.dataset.w ??= String((b.lastChild as HTMLElement).offsetWidth); return { b, p, w: Number(b.dataset.w ?? 0), r: b.className.includes('visit') ? 7 : 11, hot: b.dataset.leg === String(on) }; }).filter(q => !q.b.hidden);
    const pinBoxes = spots.map(q => ({ q, box: [q.p[0] - q.r, q.p[1] - q.r, q.p[0] + q.r, q.p[1] + q.r] as [number, number, number, number] }));
    for (const s of [...spots].sort((m, n) => Number(n.hot) - Number(m.hot) || n.r - m.r)) { const { b, p, w } = s, ok = (x: [number, number, number, number]) => x[0] > 4 && x[2] < W - 4 && free(x) && pinBoxes.every(({ q, box: o }) => q === s || x[2] < o[0] || x[0] > o[2] || x[3] < o[1] || x[1] > o[3]), right: [number, number, number, number] = [p[0] + 14, p[1] - 13, p[0] + 16 + w, p[1] + 13], left: [number, number, number, number] = [p[0] - 16 - w, p[1] - 13, p[0] - 14, p[1] + 13], side = ok(right) ? 'r' : ok(left) ? 'l' : s.hot ? 'r' : 'n'; b.dataset.side = side; if (side !== 'n') boxes.push(side === 'r' ? right : left); b.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`; b.style.zIndex = s.hot ? '9' : s.r > 7 ? '2' : '1'; }
    boxes.push(...pinBoxes.map(x => x.box));
    const level = cam.span > 16 ? 1 : cam.span > 7 ? 2 : cam.span > 3.4 ? 3 : 4; x2.font = '600 12px "Manrope Variable",Manrope,system-ui,sans-serif'; x2.setLineDash([]); x2.textBaseline = 'middle';
    for (const [n, g] of Object.entries(GEO)) { if ((g[2] ?? 3) > level || trip.stops.some(s => s[0] === n) || home?.[0] === n) continue; const q = at(g[0], g[1]), p = put(q[0], q[1]); if (p[2] <= 0 || p[2] > cam.span * 4.5 || p[0] < 8 || p[0] > W - 8 || p[1] < 12 || p[1] > H - 10) continue; const w = x2.measureText(n).width, b: [number, number, number, number] = [p[0] - 5, p[1] - 9, p[0] + 11 + w, p[1] + 9]; if (b[2] > W - 4 || !free(b)) continue; boxes.push(b); x2.beginPath(); x2.arc(p[0], p[1], 2.6, 0, 7); x2.fillStyle = '#fff'; x2.fill(); x2.lineWidth = 3.5; x2.strokeStyle = '#062b22b3'; x2.strokeText(n, p[0] + 8, p[1]); x2.fillText(n, p[0] + 8, p[1]); }
    // a small car runs along the road
    if (!calm && t >= 1 && pr.length > 3) { const f = ((now - drawnAt - 1600) / 14000 % 1) * (pr.length - 1), i = f | 0, a = pr[i], b = pr[Math.min(i + 1, pr.length - 1)], X = mix(a[0], b[0], f - i), Y = mix(a[1], b[1], f - i); if (a[2] > 0) { x2.beginPath(); x2.arc(X, Y, 7, 0, 7); x2.fillStyle = '#062b22'; x2.fill(); x2.beginPath(); x2.arc(X, Y, 4, 0, 7); x2.fillStyle = '#ffd08f'; x2.fill(); } }
  };
  let drawnAt = start, dirty = true, live = false, raf = 0, fly: ((now: number) => boolean) | null = null;
  const render = () => { const { d, m } = matrix(); mat = m; draw(d, m); };
  const frame = (now: number) => { raf = 0; if (fly) { dirty = true; if (!fly(now)) fly = null; limit(); } if (dirty) { render(); dirty = false; } paint(now); if (live && (!calm || fly)) raf = requestAnimationFrame(frame); };
  const wake = () => { dirty = true; if (!raf) raf = requestAnimationFrame(frame); };
  const size = () => { W = stage.clientWidth; H = stage.clientHeight; D = Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.6); const g = Math.min(D, 1.6); land.width = W * g; land.height = H * g; ink.width = W * D; ink.height = H * D; pins.childNodes.forEach(n => { delete (n as HTMLElement).dataset.w; }); wake(); };

  const move = (to: Partial<typeof cam>, ms = 1100) => { const a = { ...cam }, b = { ...cam, ...to }, t0 = performance.now(), far = Math.hypot(b.x - a.x, b.y - a.y), hop = far > Math.max(a.span, b.span) ? far * .7 : 0; if (calm || !live) { Object.assign(cam, b); limit(); wake(); return; } fly = now => { const t = clamp((now - t0) / ms, 0, 1), k = ease(t); cam.x = mix(a.x, b.x, k); cam.y = mix(a.y, b.y, k); cam.tilt = mix(a.tilt, b.tilt, k); cam.turn = mix(a.turn, b.turn, k); cam.span = Math.exp(mix(Math.log(a.span), Math.log(b.span), k)) + Math.sin(k * Math.PI) * hop; return t < 1; }; wake(); };
  const show = (i: number) => { on = i; root.querySelectorAll<HTMLElement>('[data-leg]').forEach(b => { const y = b.dataset.leg === String(i); b.classList.toggle('on', y); if (b.closest('[data-legs]')) b.setAttribute('aria-pressed', String(y)); }); card.hidden = i < 0; if (i < 0) return; const s = trip.stops[i], h = document.createElement('b'), p = document.createElement('span'), a = document.createElement('a'), x = document.createElement('button'); h.textContent = s[0]; p.textContent = [i ? (s[5] ?? (s[4] !== null ? `${s[4]} km from ${trip.stops[i - 1][0]}` : 'Transfer to confirm')) : 'The trip starts here', s[3] ? `${s[3]} ${s[3] > 1 ? 'nights' : 'night'} here` : i && i < trip.stops.length - 1 ? 'a stop on the way' : ''].filter(Boolean).join(', '); a.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s[0] + ', India')}`; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Open in Google Maps'; x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.textContent = '×'; x.onclick = () => { show(-1); wake(); }; card.replaceChildren(h, p, a, x); };
  goTo = i => { const s = trip.stops[i], q = at(s[1], s[2]); show(i); move({ x: q[0], y: q[1], span: Math.min(cam.span, 1.9) }); };
  goCity = (name, latitude, longitude) => {
    show(-1);
    const q = at(latitude, longitude), h = document.createElement('b'), p = document.createElement('span'), a = document.createElement('a'), x = document.createElement('button');
    h.textContent = name; p.textContent = 'City location · request a custom itinerary';
    a.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name + ', India')}`; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Open in Google Maps';
    x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.textContent = '×'; x.onclick = () => { card.hidden = true; wake(); };
    card.replaceChildren(h, p, a, x); card.hidden = false; move({ x: q[0], y: q[1], span: 1.5, turn: 0 });
  };
  const whole = () => { const q = [...trip.stops.map(s => at(s[1], s[2])), ...(home ? [at(home[1], home[2])] : [])], xs = q.map(a => a[0]), ys = q.map(a => a[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), short = Math.min(W, H), pad = 1.42; return { x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 - (cam.tilt > .5 ? h * .04 : 0), span: clamp(Math.max(w * short / W, h * short / H, .55) * pad + .25, 1.3, 30), turn: 0 }; };
  refit = () => { build(); show(-1); drawnAt = performance.now() + (calm ? 0 : 700); move(whole(), 1500); };
  const view = (v: string) => { root.querySelectorAll<HTMLElement>('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === v))); const turn = $<HTMLButtonElement>('[data-do=turn]'); turn.disabled = v === '2'; move({ tilt: v === '3' ? 1 : 0, turn: 0 }, 900); };
  const zoom = (k: number, sx = W / 2, sy = H / 2, ms = 260) => { const a = under(sx, sy), s = clamp(cam.span * k, 1.1, 30), r = s / cam.span; move({ span: s, x: a[0] + (cam.x - a[0]) * r, y: a[1] + (cam.y - a[1]) * r }, ms); };
  const full = () => { const dl = document.fullscreenElement; if (dl) void document.exitFullscreen(); else if (stage.requestFullscreen) void stage.requestFullscreen().catch(() => stage.classList.toggle('big')); else { stage.classList.toggle('big'); document.documentElement.classList.toggle('m-lock', stage.classList.contains('big')); } };
  $('[data-map-tools]').addEventListener('click', e => { const b = (e.target as Element).closest<HTMLElement>('button'); if (!b) return; if (b.dataset.view) return view(b.dataset.view); switch (b.dataset.do) { case 'in': return zoom(.62); case 'out': return zoom(1.6); case 'turn': return move({ turn: Math.round((cam.turn + Math.PI / 4) / (Math.PI / 4)) * Math.PI / 4 }, 700); case 'fit': show(-1); return move(whole()); case 'full': return full(); } });

  // fingers and mouse. On a phone an up-down swipe still scrolls the page; in full screen every gesture moves the map.
  const down = new Map<number, P>(); let was: { mid: P; gap: number; ang: number } | null = null, spin = false, vel: P = [0, 0], last = 0;
  const say = (t: string) => { hint.textContent = t; hint.classList.add('on'); clearTimeout(dash); dash = window.setTimeout(() => hint.classList.remove('on'), 1600); };
  const spot = (e: { clientX: number; clientY: number }): P => { const b = stage.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const pan = (a: P, b: P) => { const p = under(...a), q = under(...b); const lim = cam.span * .5; cam.x += clamp(p[0] - q[0], -lim, lim); cam.y += clamp(p[1] - q[1], -lim, lim); limit(); wake(); };
  const pair = () => { const [a, b] = [...down.values()]; return { mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as P, gap: Math.hypot(a[0] - b[0], a[1] - b[1]), ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
  for (const el of [land, pins] as HTMLElement[]) el.addEventListener('pointerdown', e => { down.set(e.pointerId, spot(e)); fly = null; moved = 0; vel = [0, 0]; spin = e.button === 2 || e.shiftKey; was = down.size === 2 ? pair() : null; });
  addEventListener('pointermove', e => { const a = down.get(e.pointerId); if (!a) return; const b = spot(e); down.set(e.pointerId, b); moved += Math.hypot(b[0] - a[0], b[1] - a[1]); if (down.size === 2 && was) { const n = pair(); pan(was.mid, n.mid); const k = was.gap / Math.max(20, n.gap), g = under(...n.mid), s = clamp(cam.span * k, 1.1, 30), r = s / cam.span; cam.span = s; cam.x = g[0] + (cam.x - g[0]) * r; cam.y = g[1] + (cam.y - g[1]) * r; if (cam.tilt > .5) cam.turn += Math.atan2(Math.sin(n.ang - was.ang), Math.cos(n.ang - was.ang)); was = n; limit(); wake(); return; } if (down.size > 1) return; if (spin) { if (cam.tilt > .5) { cam.turn -= (b[0] - a[0]) * .008; wake(); } return; } pan(a, b); const dt = Math.max(8, e.timeStamp - last); last = e.timeStamp; vel = [(b[0] - a[0]) / dt, (b[1] - a[1]) / dt]; });
  const lift = (e: PointerEvent) => { if (!down.delete(e.pointerId)) return; was = null; if (down.size || calm || spin || e.type === 'pointercancel' || e.timeStamp - last > 60 || Math.hypot(...vel) < .15) return; let v: P = [clamp(vel[0], -2, 2), clamp(vel[1], -2, 2)], t = performance.now(); fly = now => { const dt = Math.min(40, now - t); t = now; pan([W / 2, H / 2], [W / 2 + v[0] * dt, H / 2 + v[1] * dt]); const k = Math.exp(-dt / 220); v = [v[0] * k, v[1] * k]; return Math.hypot(...v) > .02; }; wake(); };
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift); land.addEventListener('contextmenu', e => e.preventDefault());
  land.addEventListener('dblclick', e => zoom(.55, ...spot(e), 320));
  stage.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey && !document.fullscreenElement && !stage.classList.contains('big')) { say('Hold Ctrl and scroll to zoom'); return; } e.preventDefault(); const p = spot(e), g = under(...p), s = clamp(cam.span * Math.exp(clamp(e.deltaY, -120, 120) * (e.ctrlKey && Math.abs(e.deltaY) < 30 ? .012 : .0022)), 1.1, 30), r = s / cam.span; fly = null; cam.span = s; cam.x = g[0] + (cam.x - g[0]) * r; cam.y = g[1] + (cam.y - g[1]) * r; limit(); wake(); }, { passive: false });
  land.addEventListener('keydown', e => { const k = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (k) { e.preventDefault(); fly = null; pan([W / 2, H / 2], [W / 2 + k[0], H / 2 + k[1]]); } else if (e.key === '+' || e.key === '=') zoom(.7); else if (e.key === '-') zoom(1.4); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && stage.classList.contains('big')) full(); });
  land.addEventListener('webglcontextlost', e => { e.preventDefault(); live = false; stage.classList.remove('live'); wait.hidden = false; wait.textContent = 'The map stopped. Open the page again to see it.'; });

  size(); build(); Object.assign(cam, whole(), { span: whole().span * (calm ? 1 : 2.1), tilt: calm ? 1 : 0 }); limit(); list(); if (home) refit();
  new ResizeObserver(size).observe(stage);
  let first = true; new IntersectionObserver(([e]) => { live = e.isIntersecting; if (!live) return; if (first) { first = false; drawnAt = performance.now() + 1500; const w = whole(); cam.tilt = 1; const to = whole(); cam.tilt = calm ? 1 : 0; Object.assign(w, to); move({ ...w, tilt: 1 }, 2200); } wake(); }, { threshold: .15 }).observe(stage);
  void near().then(i => { detail(i); wake(); });
  if (import.meta.env.DEV || location.search.includes('mapcheck')) Object.assign(root, { cam, wake, put, under, move });
}

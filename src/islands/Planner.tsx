import { useEffect, useMemo, useRef, useState } from 'react';
import { COMBOS, PLACES, REGION_OF } from '../data/places';
import { inr, OFFERS, wa } from '../data/site';
import { buildMessage, emptyPlan, has, needsRoute, Plan, PRESETS, PRIORITIES, problems, SEATS, Service, SERVICES, STAYS, TYPES, VEHICLES } from './plan';

const KEY = 'safar-plan-v1';
const lead = (m: string) => (window as unknown as { safarLeadIntent?: (m: string) => void }).safarLeadIntent?.(m);

function Stepper({ label, value, min = 0, max = 60, onChange }: { label: string; value: number; min?: number; max?: number; onChange: (n: number) => void }) {
  return <div className="stepper" role="group" aria-label={label}>
    <button type="button" aria-label={`Fewer: ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
    <output>{value}</output>
    <button type="button" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
  </div>;
}

export function Planner() {
  const [p, setP] = useState<Plan>(emptyPlan);
  const [query, setQuery] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState('');
  const [perStop, setPerStop] = useState(false);
  const [minDate, setMinDate] = useState<string | undefined>();
  const [ready, setReady] = useState(false);
  const errorBox = useRef<HTMLDivElement>(null);
  const set = (c: Partial<Plan>) => { setSent(false); setP(o => ({ ...o, ...c })); };

  useEffect(() => {
    const d = new Date();
    setMinDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
    const apply = (q: URLSearchParams) => {
      const next: Partial<Plan> = {};
      const offer = OFFERS.find(o => o.id === q.get('package'));
      const combo = COMBOS.find(c => c.id === q.get('combo'));
      const stops = offer?.stops ?? combo?.stops;
      if (stops) next.stops = stops.map(([place, nights]) => ({ place, nights, stay: '' }));
      if (offer) { next.packageName = offer.title; next.adults = offer.kind === 'Group' ? 3 : offer.unit === 'person' ? 1 : 2; next.type = offer.kind === 'Group' ? 'Friends or group' : offer.kind === 'Solo' ? 'Solo' : 'Honeymoon'; }
      if (combo) next.packageName = combo.name;
      const place = q.get('place');
      if (place) next.stops = place.split(',').map(x => ({ place: x.trim(), nights: 2, stay: '' })).filter(x => x.place);
      const about = q.get('about'); if (about) next.packageName = about.slice(0, 90);
      if (Number(q.get('budget')) > 0) next.budget = String(Number(q.get('budget')));
      if (Number(q.get('adults')) > 0) next.adults = Math.min(60, Number(q.get('adults')));
      if (Object.keys(next).length) setP(o => ({ ...o, ...next }));
      return Object.keys(next).length > 0;
    };
    if (!apply(new URLSearchParams(location.search))) {
      try { const s = localStorage.getItem(KEY); if (s) setP({ ...emptyPlan, ...JSON.parse(s) }); } catch { /* storage unavailable */ }
    }
    const onPrefill = (e: Event) => { apply(new URLSearchParams((e as CustomEvent<string>).detail)); };
    window.addEventListener('safar:plan', onPrefill);
    setReady(true);
    return () => window.removeEventListener('safar:plan', onPrefill);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage unavailable */ } }, [p, ready]);

  const nights = p.stops.reduce((a, s) => a + s.nights, 0);
  const people = p.adults + p.children;
  const found = useMemo(() => {
    const q = query.trim().toLowerCase(); if (q.length < 2) return [];
    return Object.entries(PLACES).flatMap(([r, l]) => l.filter(x => x.toLowerCase().includes(q) || r.toLowerCase().includes(q)).map(x => [x, r])).filter(([x]) => !p.stops.some(s => s.place === x)).sort(([a], [b]) => Number(b.toLowerCase().startsWith(q)) - Number(a.toLowerCase().startsWith(q)) || Number(b.toLowerCase().includes(q)) - Number(a.toLowerCase().includes(q))).slice(0, 12);
  }, [query, p.stops]);
  const add = (place: string) => { const v = place.trim().slice(0, 60); if (v && !p.stops.some(s => s.place.toLowerCase() === v.toLowerCase())) set({ stops: [...p.stops, { place: v, nights: 1, stay: '' }] }); setQuery(''); };
  const move = (i: number, d: number) => { const a = [...p.stops]; const [x] = a.splice(i, 1); a.splice(i + d, 0, x); set({ stops: a }); };
  const edit = (i: number, c: Partial<Plan['stops'][number]>) => set({ stops: p.stops.map((s, k) => k === i ? { ...s, ...c } : s) });
  const toggle = (s: Service) => set({ services: has(p, s) ? p.services.filter(x => x !== s) : [...p.services, s] });
  const seats = SEATS[p.vehicle];
  const seasonal = p.stops.some(s => /Spiti|Kinnaur|Ladakh/.test(REGION_OF[s.place] ?? '') || ['Sach Pass', 'Jalori Pass', 'Chanshal Pass', 'Solang Valley', 'Pangi Valley', 'Manimahesh'].includes(s.place));
  const fits = OFFERS.filter(o => o.kind === 'Group' && o.price !== null && people === 3 && p.type === 'Friends or group' && o.price * people <= Number(p.budget));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const bad = problems(p); setErrors(bad);
    if (bad.length) { setTimeout(() => errorBox.current?.focus(), 0); return; }
    if (sent) return;
    lead('whatsapp_form');
    window.open(wa(buildMessage(p)), '_blank', 'noopener');
    setSent(true);
  };
  const copy = async () => { try { await navigator.clipboard.writeText(buildMessage(p)); setCopied('Message copied'); } catch { setCopied('Copy did not work. Please use the WhatsApp button.'); } };

  return <form className="planner" onSubmit={submit} noValidate>
    <div className="planner-main">
      <fieldset>
        <legend>What do you need?</legend>
        <p className="hint">Start with a trip type, then add or remove anything.</p>
        <div className="presets">{Object.entries(PRESETS).map(([n, s]) => <button type="button" key={n} aria-pressed={s.length === p.services.length && s.every(x => has(p, x))} onClick={() => set({ services: [...s] })}>{n}</button>)}</div>
        <div className="chips">{SERVICES.map(([id, n]) => <label key={id} className="chip"><input type="checkbox" checked={has(p, id)} onChange={() => toggle(id)} /><span>{n}</span></label>)}</div>
        {has(p, 'other') && <label className="f">Describe the service<input value={p.otherService} maxLength={120} onChange={e => set({ otherService: e.target.value })} /></label>}
      </fieldset>

      <fieldset>
        <legend>Where do you want to go?</legend>
        <div className="route-pick">
          <div className="combo">
            <label className="f" htmlFor="place-search">Search a place or district
              <input id="place-search" value={query} autoComplete="off" placeholder="Try Jaipur, Ayodhya, Goa or Port Blair" onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (query.trim()) add(found[0]?.[0] ?? query); } }} /></label>
            {query.trim().length > 1 && <ul className="found">
              {found.map(([x, r]) => <li key={x}><button type="button" onClick={() => add(x)}><b>{x}</b><small>{r}</small></button></li>)}
              {!found.some(([x]) => x.toLowerCase() === query.trim().toLowerCase()) && <li><button type="button" onClick={() => add(query)}><b>Add “{query.trim()}”</b><small>Your own place</small></button></li>}
            </ul>}
          </div>
          <label className="f">Or start from a route
            <select value="" onChange={e => { const c = COMBOS.find(x => x.id === e.target.value); if (c) set({ stops: c.stops.map(([place, n]) => ({ place, nights: n, stay: '' })), packageName: c.name }); }}>
              <option value="">Choose a route</option>
              {(['Short', 'Medium', 'Long'] as const).map(l => <optgroup key={l} label={`${l} trips`}>{COMBOS.filter(c => c.length === l).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>)}
            </select></label>
        </div>
        {p.stops.length > 0 && <ol className="stops">{p.stops.map((s, i) => <li key={s.place}>
          <div className="stop-name"><b>{s.place}</b><small>{REGION_OF[s.place] ?? 'Your own place'}</small></div>
          <div className="stop-nights"><Stepper label={`nights in ${s.place}`} value={s.nights} max={20} onChange={n => edit(i, { nights: n })} /><small>{s.nights === 0 ? 'day visit' : s.nights === 1 ? 'night' : 'nights'}</small></div>
          <div className="stop-tools">
            <button type="button" aria-label={`Move ${s.place} up`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
            <button type="button" aria-label={`Move ${s.place} down`} disabled={i === p.stops.length - 1} onClick={() => move(i, 1)}>↓</button>
            <button type="button" aria-label={`Remove ${s.place}`} onClick={() => set({ stops: p.stops.filter((_, k) => k !== i) })}>×</button>
          </div>
          {has(p, 'stay') && perStop && s.nights > 0 && <label className="f stop-stay">Stay in {s.place}<select value={s.stay || p.stay} onChange={e => edit(i, { stay: e.target.value })}>{STAYS.map(x => <option key={x}>{x}</option>)}</select></label>}
        </li>)}</ol>}
        {seasonal && <p className="notice">Part of this route depends on the season. Our team confirms road status before you book.</p>}
        {needsRoute(p) && <div className="row2"><label className="f">Pickup city<input value={p.pickup} maxLength={60} placeholder="Delhi, Chandigarh…" onChange={e => set({ pickup: e.target.value })} /></label><label className="f">Drop city<input value={p.drop} maxLength={60} placeholder="Same as pickup" onChange={e => set({ drop: e.target.value })} /></label></div>}
      </fieldset>

      <fieldset>
        <legend>Who is travelling, and when?</legend>
        <div className="row2">
          <div><label className="f">Travel date<input type="date" min={minDate} value={p.date} onChange={e => set({ date: e.target.value })} /></label><label className="check"><input type="checkbox" checked={p.flexible} onChange={e => set({ flexible: e.target.checked })} />My dates are flexible</label></div>
          <label className="f">Travel type<select value={p.type} onChange={e => set({ type: e.target.value })}>{TYPES.map(x => <option key={x}>{x}</option>)}</select></label>
        </div>
        <div className="counts"><div><span>Adults</span><Stepper label="adults" min={1} value={p.adults} onChange={n => set({ adults: n })} /></div><div><span>Children</span><Stepper label="children" value={p.children} onChange={n => set({ children: n })} /></div>
          {has(p, 'stay') && <div><span>Rooms</span><Stepper label="rooms" min={1} max={30} value={p.rooms} onChange={n => set({ rooms: n })} /></div>}</div>
      </fieldset>

      {(has(p, 'stay') || has(p, 'cab') || has(p, 'meals')) && <fieldset>
        <legend>How do you like to travel?</legend>
        <div className="row2">
          {has(p, 'stay') && <div><label className="f">Stay<select value={p.stay} onChange={e => set({ stay: e.target.value })}>{STAYS.map(x => <option key={x}>{x}</option>)}</select></label>
            <label className="check"><input type="checkbox" checked={perStop} onChange={e => { setPerStop(e.target.checked); if (!e.target.checked) set({ stops: p.stops.map(s => ({ ...s, stay: '' })) }); }} />Choose a different stay for each destination</label></div>}
          {has(p, 'cab') && <label className="f">Vehicle<select value={p.vehicle} onChange={e => set({ vehicle: e.target.value })}>{VEHICLES.map(x => <option key={x}>{x}</option>)}</select></label>}
          {has(p, 'meals') && <label className="f">Meals<select value={p.meals} onChange={e => set({ meals: e.target.value })}>{['Breakfast only', 'Breakfast and dinner', 'All meals', 'Vegetarian, all meals', 'Discuss with me'].map(x => <option key={x}>{x}</option>)}</select></label>}
        </div>
        {has(p, 'stay') && (p.stay === 'Other' || p.stops.some(s => s.stay === 'Other')) && <label className="f">Describe the other stay<input value={p.otherStay} maxLength={80} onChange={e => set({ otherStay: e.target.value })} /></label>}
        {has(p, 'cab') && p.vehicle === 'Other' && <label className="f">Name the other vehicle<input value={p.otherVehicle} maxLength={60} onChange={e => set({ otherVehicle: e.target.value })} /></label>}
        {has(p, 'cab') && seats && people > seats ? <p className="notice">This vehicle usually seats {seats}. For {people} people, choose a larger one or ask for two.</p> : null}
      </fieldset>}

      <fieldset>
        <legend>What is your total budget?</legend>
        <p className="hint">For the whole trip and everyone travelling, not per person.</p>
        <div className="budget"><input type="range" aria-label="Total trip budget" min={5000} max={200000} step={1000} value={Math.min(200000, Math.max(5000, Number(p.budget) || 5000))} onChange={e => set({ budget: e.target.value })} />
          <label className="rupee"><span>₹</span><input inputMode="numeric" aria-label="Type your total budget" value={p.budget} onChange={e => set({ budget: e.target.value.replace(/\D/g, '').slice(0, 9) })} /></label></div>
        <label className="f">What matters most?<select value={p.priority} onChange={e => set({ priority: e.target.value })}>{PRIORITIES.map(x => <option key={x}>{x}</option>)}</select></label>
        {fits.length > 0 && <div className="fits"><p>Indicative group options for your total budget of {inr(Number(p.budget))}</p>{fits.map(o => <button type="button" key={o.id} onClick={() => set({ packageName: o.title, stops: o.stops.map(([place, n]) => ({ place, nights: n, stay: '' })) })}><b>{o.title}</b><span>From {inr(o.price!)} per {o.unit} (3-person triple sharing; confirm availability)</span></button>)}</div>}
      </fieldset>
    </div>

    <aside className="ticket" aria-label="Your trip summary">
      <h2>Your trip</h2>
      {p.packageName && <p className="ticket-pkg">Based on {p.packageName} <button type="button" onClick={() => set({ packageName: '' })}>Clear</button></p>}
      {p.stops.length ? <ol className="ticket-route">{p.stops.map(s => <li key={s.place}>{s.place}<span>{s.nights ? `${s.nights}N` : 'visit'}</span></li>)}</ol> : <p className="ticket-empty">Add a destination to see your route here.</p>}
      <dl>
        <div><dt>Length</dt><dd>{nights ? `${nights} nights / ${nights + 1} days` : p.stops.length ? 'Day trip' : 'Not set'}</dd></div>
        <div><dt>Travellers</dt><dd>{people}</dd></div>
        <div><dt>Budget</dt><dd>{inr(Number(p.budget) || 0)}</dd></div>
        <div><dt>Price</dt><dd>Quotation required</dd></div>
      </dl>
      <p className="ticket-services"><b>Included:</b> {SERVICES.filter(s => has(p, s[0])).map(s => s[1]).join(', ') || 'nothing yet'}</p>
      <label className="f">Your name<input value={p.name} maxLength={60} autoComplete="name" onChange={e => set({ name: e.target.value })} /></label>
      <label className="f">Anything else we should know?<textarea rows={2} maxLength={400} value={p.notes} onChange={e => set({ notes: e.target.value })} /></label>
      {errors.length > 0 && problems(p).length > 0 && <div className="errors" role="alert" tabIndex={-1} ref={errorBox}><b>Before you send:</b><ul>{problems(p).map(x => <li key={x}>{x}</li>)}</ul></div>}
      <button className="btn btn-main" type="submit">Plan My Trip Within My Budget</button>
      {sent && <p className="sent" role="status">Your enquiry is ready in WhatsApp. Press send there to reach us. This is not a booking yet.</p>}
      <div className="ticket-links"><button type="button" onClick={copy}>Copy message</button><button type="button" onClick={() => { setP(emptyPlan); setErrors([]); setPerStop(false); setSent(false); }}>Start again</button></div>
      <p className="hint" role="status">{copied || 'Opens WhatsApp. Your draft stays on this device.'}</p>
    </aside>
  </form>;
}

import { Brand } from '../brand';
import { useEffect, useState } from 'react';
import { inr, TAXI, wa } from '../data/site';

export function FareFinder({ city = 'Shimla' }: { city?: string }) {
  const [from, setFrom] = useState(city);
  const [to, setTo] = useState(city === 'Chandigarh' ? 'Shimla' : 'Chandigarh');
  const [trip, setTrip] = useState('One way');
  const [v, setV] = useState(0);
  const [tour, setTour] = useState('');
  const [km, setKm] = useState('');
  const [date, setDate] = useState('');
  const [back, setBack] = useState('');
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [min, setMin] = useState<string | undefined>();
  useEffect(() => { const d = new Date(); setMin(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`); }, []);
  const tours = Object.keys(TAXI.local).filter(k => k.startsWith(from));
  const local = tours.includes(tour) ? tour : tours[0];
  const other = (x: string) => TAXI.cities.find(c => c !== x)!;
  const fixed = trip === 'One way' ? TAXI.oneWay[`${from}-${to}`]?.[v] : trip === 'Local sightseeing' && local ? TAXI.local[local][v] : undefined;
  const byKm = trip === 'Round trip' && Number(km) > 0 ? Math.round(Number(km) * TAXI.perKm[v]) : undefined;
  const fare = fixed ?? byKm;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = ['Hello Safar Sathi, I need a taxi quotation.', `Trip: ${trip}`, trip === 'Local sightseeing' ? `Sightseeing: ${local ?? `${from} local`}` : `Route: ${from} to ${to}`, `Vehicle: ${TAXI.vehicles[v]}`, `Date: ${date}`,
      ...(trip === 'Round trip' ? [`Return: ${back || 'To confirm'}`, `Per-km rate shown: ${inr(TAXI.perKm[v])}`, ...(km ? [`Estimated total km: ${km}`] : [])] : []),
      ...(fare ? [`Base fare shown: ${inr(fare)}`] : []), `Pickup point: ${pickup || 'To confirm'}`, `Drop point: ${drop || 'To confirm'}`, 'Please confirm the total fare, tolls, parking, taxes and driver charges.'];
    (window as unknown as { safarLeadIntent?: (m: string) => void }).safarLeadIntent?.('whatsapp_form');
    window.open(wa(lines.join('\n')), '_blank', 'noopener');
  };
  return <form className="fare" onSubmit={submit}>
    <div className="seg" role="group" aria-label="Trip type">{['One way', 'Round trip', 'Local sightseeing'].map(x => <button type="button" key={x} aria-pressed={trip === x} onClick={() => { setTrip(x); if (from === to) setTo(other(from)); }}>{x}</button>)}</div>
    <div className="fare-grid">
      <label className="f">Pickup city<select value={from} onChange={e => { setFrom(e.target.value); if (e.target.value === to) setTo(other(e.target.value)); }}>{TAXI.cities.map(c => <option key={c}>{c}</option>)}</select></label>
      {trip === 'Local sightseeing' ? tours.length > 0 && <label className="f">Sightseeing<select value={local} onChange={e => setTour(e.target.value)}>{tours.map(c => <option key={c}>{c}</option>)}</select></label>
        : <label className="f">Drop city<select value={to} onChange={e => setTo(e.target.value)}>{TAXI.cities.filter(c => c !== from).map(c => <option key={c}>{c}</option>)}</select></label>}
      <label className="f">Vehicle<select value={v} onChange={e => setV(Number(e.target.value))}>{TAXI.vehicles.map((x, i) => <option key={x} value={i}>{x}</option>)}</select></label>
      <label className="f">Travel date<input type="date" required min={min} value={date} onChange={e => setDate(e.target.value)} /></label>
      {trip === 'Round trip' && <><label className="f">Return date<input type="date" required min={date || min} value={back} onChange={e => setBack(e.target.value)} /></label><label className="f">Total round-trip km<input type="number" min="1" inputMode="numeric" value={km} placeholder="If you know it" onChange={e => setKm(e.target.value)} /></label></>}
      <label className="f">Pickup point<input value={pickup} maxLength={100} placeholder="Station, ISBT, hotel" onChange={e => setPickup(e.target.value)} /></label>
      <label className="f">Drop point<input value={drop} maxLength={100} placeholder="Hotel, bus stand, airport" onChange={e => setDrop(e.target.value)} /></label>
    </div>
    <div className="fare-foot"><div aria-live="polite"><strong className="roll" key={fare ?? trip}>{fare ? inr(fare) : trip === 'Round trip' ? `${inr(TAXI.perKm[v])}/km` : 'Fare on request'}</strong><span>{fare ? 'Indicative base fare per vehicle' : trip === 'Round trip' ? 'Round-trip rate. Add the km for an estimate' : 'We confirm this fare for your date'}</span></div>
      <button className="btn btn-main" type="submit"><Brand n="whatsapp" />Get fare on WhatsApp</button></div>
    <p className="hint">Tolls, parking, taxes, driver charges and minimum km are confirmed before booking.</p>
  </form>;
}

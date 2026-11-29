import React, { useState } from 'react';
import { Car, MessageCircle } from 'lucide-react';
import { COMPANY_INFO } from '../data/travelData';

const cities = ['Shimla', 'Chandigarh', 'Manali'];
const routes = cities.flatMap(from => cities.filter(to => to !== from).map(to => ({from, to})));
const vehicles = ['Dzire / Etios (Sedan)', 'Maruti Ertiga', 'Toyota Innova Crysta', 'Tempo Traveller'];
const kmRates = [18,20,28,32];
const routeRates: Record<string, number[]> = {
  'Shimla-Chandigarh': [2500,3500,5000],
  'Chandigarh-Shimla': [2800,3800,5500],
  'Shimla-Manali': [4500,6000,8000],
  'Manali-Shimla': [4500,6000,8000],
  'Chandigarh-Manali': [5000,6500,8500],
  'Manali-Chandigarh': [5000,6500,8500],
};
const localRates: Record<string, number[]> = {
  'Shimla Local': [1800,2500,3500],
  'Shimla + Kufri': [2500,3200,4500],
  'Manali Local': [2000,2500,3500],
  'Manali + Solang Valley': [2800,3500,4500],
};
const money = (n: number) => '₹' + n.toLocaleString('en-IN');
interface PopularRoutesProps { onBookRoute: (routeName: string) => void; }

export const PopularRoutes: React.FC<PopularRoutesProps> = ({ onBookRoute }) => {
  const [from, setFrom] = useState('Shimla');
  const [to, setTo] = useState('Chandigarh');
  const [trip, setTrip] = useState('One way');
  const [vehicle, setVehicle] = useState(vehicles[0]);
  const [localTour, setLocalTour] = useState('Shimla Local');
  const [distance, setDistance] = useState('');
  const [date, setDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const now = new Date();
  const minDate = now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  const field = 'mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500';
  const vehicleIndex = vehicles.indexOf(vehicle);
  const perKm = kmRates[vehicleIndex] ?? 0;
  const localOptions = Object.keys(localRates).filter(key => key.startsWith(from));
  const selectedLocal = localOptions.includes(localTour) ? localTour : localOptions[0];
  const fixedFare = trip === 'One way' ? routeRates[from+'-'+to]?.[vehicleIndex] : trip === 'Local sightseeing' && selectedLocal ? localRates[selectedLocal]?.[vehicleIndex] : undefined;
  const kmEstimate = trip === 'Round trip' && Number(distance) > 0 && perKm ? Math.round(Number(distance)*perKm) : undefined;
  const estimate = fixedFare ?? kmEstimate;
  const detail = [trip, ...(trip === 'Local sightseeing' && selectedLocal ? [selectedLocal] : []), ...(trip === 'Round trip' ? ['Indicative per-km rate: '+money(perKm), ...(distance?['Total estimated km: '+distance]:[])] : []), ...(estimate !== undefined ? ['Indicative base fare: '+money(estimate)] : []), from+' to '+to, vehicle, 'Date: '+(date||'To confirm'), ...(trip==='Round trip'?['Return: '+(returnDate||'To confirm')]:[]), 'Pickup: '+(pickup||'To confirm'), 'Drop: '+(drop||'To confirm')].join(' | ');
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    (window as Window & {safarLeadIntent?: (method: string)=>void}).safarLeadIntent?.('whatsapp_form');
    window.open(COMPANY_INFO.whatsappUrl('Hello Safar Sathi, I need a taxi booking quotation.\n'+detail+'\nPlease confirm the total fare, tolls, parking, taxes and driver charges before booking.'),'_blank','noopener,noreferrer');
  };
  return (
    <div id="routes" className="mb-10 scroll-mt-32 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-orange"><Car className="h-5 w-5"/> Taxi booking</p>
      <h3 className="mt-2 text-2xl font-extrabold text-brand-navy sm:text-3xl">Find your taxi fare</h3>
      <p className="mt-2 text-sm text-slate-600">Shimla, Chandigarh and Manali only. One-way transfers, round trips and local sightseeing.</p>
      <form onSubmit={submit} className="mt-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-semibold text-slate-700">Trip type<select className={field} value={trip} onChange={e=>{const v=e.target.value;setTrip(v);if(v==='Local sightseeing')setTo(from);else if(to===from)setTo(cities.find(x=>x!==from)||'Chandigarh');setDrop('');}}>{['One way','Round trip','Local sightseeing'].map(x=><option key={x}>{x}</option>)}</select></label>
          <label className="text-sm font-semibold text-slate-700">Pickup city<select className={field} value={from} onChange={e=>{const v=e.target.value;setFrom(v);setPickup('');setDrop('');if(trip==='Local sightseeing')setTo(v);else if(v===to)setTo(cities.find(x=>x!==v)||'Chandigarh');}}>{cities.map(x=><option key={x}>{x}</option>)}</select></label>
          <label className="text-sm font-semibold text-slate-700">Drop city<select className={field} value={to} disabled={trip==='Local sightseeing'} onChange={e=>{setTo(e.target.value);setDrop('');}}>{cities.filter(x=>trip==='Local sightseeing'?x===from:x!==from).map(x=><option key={x}>{x}</option>)}</select></label>
          <label className="text-sm font-semibold text-slate-700">Vehicle<select className={field} value={vehicle} onChange={e=>setVehicle(e.target.value)}>{vehicles.map(x=><option key={x}>{x}</option>)}</select></label>
          {trip==='Local sightseeing' && localOptions.length>0 && <label className="text-sm font-semibold text-slate-700">Sightseeing tour<select className={field} value={selectedLocal} onChange={e=>setLocalTour(e.target.value)}>{localOptions.map(x=><option key={x}>{x}</option>)}</select></label>}
          {trip==='Round trip' && <label className="text-sm font-semibold text-slate-700">Estimated total round-trip km<input type="number" min="1" step="1" className={field} value={distance} onChange={e=>setDistance(e.target.value)} placeholder="Enter total chargeable km" /></label>}
          <label className="text-sm font-semibold text-slate-700">Travel date<input type="date" required min={minDate} className={field} value={date} onChange={e=>{setDate(e.target.value);if(returnDate<e.target.value)setReturnDate('');}}/></label>
          {trip==='Round trip' && <label className="text-sm font-semibold text-slate-700">Return date<input type="date" required min={date||minDate} className={field} value={returnDate} onChange={e=>setReturnDate(e.target.value)}/></label>}
          <label className="text-sm font-semibold text-slate-700">Pickup point<input className={field} value={pickup} onChange={e=>setPickup(e.target.value)} placeholder="Railway station, ISBT, hotel..." /></label>
          <label className="text-sm font-semibold text-slate-700">Drop point<input className={field} value={drop} onChange={e=>setDrop(e.target.value)} placeholder="Hotel, bus stand, airport..." /></label>
        </div>
        <div className="mt-6 flex flex-col gap-4 rounded-xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Booking price</p><p className="text-xl font-extrabold text-brand-navy" aria-live="polite">{estimate !== undefined ? money(estimate)+' estimated' : trip === 'Round trip' ? money(perKm)+'/km indicative' : 'Request fare'}</p><p className="text-xs text-slate-600">Indicative base fare only. Confirm total, tolls, parking, taxes, driver charges and minimum chargeable km before booking.</p></div>
          <button type="submit" className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800"><MessageCircle className="h-4 w-4"/> Get price on WhatsApp</button>
        </div>
      </form>
      <h4 className="mt-7 text-sm font-bold text-brand-navy">Popular one-way routes</h4>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {routes.map(r=><button key={r.from+r.to} type="button" className="rounded-xl border border-slate-200 px-3 py-3 text-left text-sm font-semibold text-brand-navy hover:border-amber-500" onClick={()=>{setFrom(r.from);setTo(r.to);setTrip('One way');setPickup('');setDrop('');document.getElementById('routes')?.scrollIntoView({block:'start'});}}>{r.from} → {r.to}<span className="block mt-1 text-xs font-normal text-slate-500">{routeRates[r.from+'-'+r.to]?.[vehicleIndex] !== undefined ? 'Indicative '+money(routeRates[r.from+'-'+r.to][vehicleIndex]) : 'Select route · Get fare'}</span></button>)}
      </div>
      <div className="mt-8 rounded-2xl bg-slate-50 p-4 sm:p-6">
        <h4 className="text-lg font-extrabold text-brand-navy">Taxi rate card</h4>
        <p className="mt-1 text-xs text-slate-600">Indicative round-trip per-km rates. Fixed route fares are listed separately.</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {vehicles.map((name,i)=><div key={name} className="rounded-xl border border-slate-200 bg-white p-3"><p className="text-xs font-bold text-slate-700">{name}</p><p className="mt-2 text-xl font-extrabold text-emerald-700">{money(kmRates[i])}<span className="text-xs font-semibold"> / km</span></p></div>)}
        </div>
        {([{title:'One-way route fares', rows:routeRates},{title:'Local sightseeing fares',rows:localRates}]).map(group=><div key={group.title} className="mt-6"><h5 className="mb-3 text-sm font-bold text-brand-navy">{group.title}</h5><div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="w-full text-left text-xs sm:text-sm"><thead className="bg-slate-100"><tr>{['Route / tour','Dzire','Ertiga','Crysta'].map(h=><th key={h} scope="col" className="px-2 py-3 sm:px-4">{h}</th>)}</tr></thead><tbody>{Object.entries(group.rows).map(([name,rates])=><tr key={name} className="border-t border-slate-100"><th scope="row" className="px-2 py-3 font-medium sm:px-4">{name.replace('-', ' → ')}</th>{rates.map((rate,i)=><td key={i} className="whitespace-nowrap px-2 py-3 font-semibold text-brand-navy sm:px-4">{money(rate)}</td>)}</tr>)}</tbody></table></div></div>)}
        <p className="mt-4 text-xs leading-5 text-slate-600">All prices are indicative and subject to availability, dates, applicable tariffs and final quotation. Tempo fixed-route and other local fares on request. Per-km rates apply to total chargeable round-trip distance, not fixed one-way fares. Confirm minimum km, tolls, taxes, parking and driver charges.</p>
      </div>
      <button type="button" className="mt-4 text-sm font-semibold underline text-brand-navy" onClick={()=>onBookRoute(detail)}>Prefer the enquiry form?</button>
    </div>
  );
};

import React, { useState } from 'react';
import { Car, MessageCircle } from 'lucide-react';
import { COMPANY_INFO } from '../data/travelData';

const cities = ['Shimla', 'Chandigarh', 'Manali'];
const routes = cities.flatMap(from => cities.filter(to => to !== from).map(to => ({from, to})));
const vehicles = ['Dzire / Etios (Sedan)', 'Maruti Ertiga', 'Toyota Innova Crysta', 'Tempo Traveller'];
interface PopularRoutesProps { onBookRoute: (routeName: string) => void; }

export const PopularRoutes: React.FC<PopularRoutesProps> = ({ onBookRoute }) => {
  const [from, setFrom] = useState('Shimla');
  const [to, setTo] = useState('Chandigarh');
  const [trip, setTrip] = useState('One way');
  const [vehicle, setVehicle] = useState(vehicles[0]);
  const [date, setDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const now = new Date();
  const minDate = now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  const field = 'mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500';
  const detail = [trip, from+' to '+to, vehicle, 'Date: '+(date||'To confirm'), ...(trip==='Round trip'?['Return: '+(returnDate||'To confirm')]:[]), 'Pickup: '+(pickup||'To confirm'), 'Drop: '+(drop||'To confirm')].join(' | ');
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
          <label className="text-sm font-semibold text-slate-700">Travel date<input type="date" required min={minDate} className={field} value={date} onChange={e=>{setDate(e.target.value);if(returnDate<e.target.value)setReturnDate('');}}/></label>
          {trip==='Round trip' && <label className="text-sm font-semibold text-slate-700">Return date<input type="date" required min={date||minDate} className={field} value={returnDate} onChange={e=>setReturnDate(e.target.value)}/></label>}
          <label className="text-sm font-semibold text-slate-700">Pickup point<input className={field} value={pickup} onChange={e=>setPickup(e.target.value)} placeholder="Railway station, ISBT, hotel..." /></label>
          <label className="text-sm font-semibold text-slate-700">Drop point<input className={field} value={drop} onChange={e=>setDrop(e.target.value)} placeholder="Hotel, bus stand, airport..." /></label>
        </div>
        <div className="mt-6 flex flex-col gap-4 rounded-xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Booking price</p><p className="text-xl font-extrabold text-brand-navy">Request fare</p><p className="text-xs text-slate-600">Final fare confirmed by the team before booking.</p></div>
          <button type="submit" className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800"><MessageCircle className="h-4 w-4"/> Get price on WhatsApp</button>
        </div>
      </form>
      <h4 className="mt-7 text-sm font-bold text-brand-navy">Popular one-way routes</h4>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {routes.map(r=><button key={r.from+r.to} type="button" className="rounded-xl border border-slate-200 px-3 py-3 text-left text-sm font-semibold text-brand-navy hover:border-amber-500" onClick={()=>{setFrom(r.from);setTo(r.to);setTrip('One way');setPickup('');setDrop('');document.getElementById('routes')?.scrollIntoView({block:'start'});}}>{r.from} → {r.to}<span className="block mt-1 text-xs font-normal text-slate-500">Select route · Get fare</span></button>)}
      </div>
      <button type="button" className="mt-4 text-sm font-semibold underline text-brand-navy" onClick={()=>onBookRoute(detail)}>Prefer the enquiry form?</button>
    </div>
  );
};

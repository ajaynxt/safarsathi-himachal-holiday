// Additional maps use public itinerary stops only. Unknown distances are deliberately omitted.
import raj from '../content/rajasthan.json';
import up from '../content/uttar-pradesh.json';
import coast from '../content/coastal-tours.json';
import { GEO } from './geo';

export type MapStop = { name: string; nights: number | null; km: number | null; transfer?: string };
export type MapTrip = { slug: string; url: string; title: string; state: string; days: number; nights: number; stops: MapStop[]; km: number | null; label?: string; keywords?: string; note?: string };
type StopSpec = [string, number | null, string?];
const make = (slug: string, url: string, title: string, state: string, days: number, nights: number, spec: StopSpec[], extra: Partial<MapTrip> = {}): MapTrip => ({
  slug, url, title, state, days, nights, km: null, stops: spec.map(([name, nights, transfer], i) => {
    if (!GEO[name]) throw new Error(`Map ${slug}: missing coordinate for ${name}`);
    return { name, nights, km: i ? null : 0, transfer };
  }), ...extra
});
const P = 'Port Blair (Sri Vijaya Puram)', H = 'Havelock (Swaraj Dweep)', N = 'Neil Island (Shaheed Dweep)', R = 'Ross Island (Netaji Subhas Chandra Bose Dweep)';
const upStops: Record<string, StopSpec[]> = {
  'varanasi-3-days': [['Varanasi',2],['Sarnath',0],['Varanasi',0]],
  'ayodhya-3-days': [['Ayodhya',2]],
  'varanasi-ayodhya-prayagraj-3-days': [['Varanasi',1],['Ayodhya',1],['Prayagraj',0]],
  'varanasi-ayodhya-prayagraj-4-days': [['Varanasi',2],['Sarnath',0],['Ayodhya',1],['Prayagraj',0]],
  'buddhist-circuit-7-days': [['Varanasi',2],['Sarnath',0],['Bodhgaya',2],['Rajgir',0],['Nalanda',0],['Patna',1],['Kushinagar',1],['Varanasi',0]],
  'varanasi-bodhgaya-patna': [['Varanasi',null],['Sarnath',0],['Bodhgaya',null],['Rajgir',0],['Nalanda',0],['Patna',null],['Varanasi',0]],
  'varanasi-ayodhya-custom': [['Varanasi',null],['Sarnath',0],['Ayodhya',null]],
};
const goaStops = (days: number): StopSpec[] => [
  ['North Goa', days-1], ['Calangute',0], ['Baga',0], ['Anjuna',0], ['Vagator',0], ['Old Goa',0], ['Panaji',0], ['South Goa',0],
  ...(days >= 5 ? [['Dudhsagar',0] as StopSpec] : []), ...(days >= 6 ? [['Grand Island',0,'Boat excursion'] as StopSpec] : []), ['North Goa',0]
];
const islandStops = (days: number): StopSpec[] => [[P,1],[H,2,'Scheduled ferry'], ...(days >= 6 ? [[N,1,'Scheduled ferry'] as StopSpec] : []), [P,days===7?2:1,'Scheduled ferry'], ...(days===7 ? [[R,0,'Boat excursion'],['North Bay',0,'Boat excursion'],[P,0,'Boat return']] as StopSpec[] : [])];
export const EXTRA_MAP_TRIPS: MapTrip[] = [
  ...raj.tours.map(p => {
    const stops: StopSpec[] = p.route.map(x => [x.destination,x.nights]);
    if (p.pickup !== stops[0][0]) stops.unshift([p.pickup,0]);
    if (p.drop !== stops.at(-1)![0]) stops.push([p.drop,0]);
    return make(p.slug,`/rajasthan-tour-packages/${p.slug}/`,p.title,'Rajasthan',p.days ?? 0,p.nights,stops,{label:p.days?undefined:`${p.nights} nights · duration on request`});
  }),
  ...up.map(p=>make(p.slug,`/uttar-pradesh-tour-packages/${p.slug}/`,p.title,'Uttar Pradesh',p.days,p.days ? p.days-1 : 0,upStops[p.slug],{label:p.days?undefined:'Custom duration',keywords:p.slug.includes('buddhist')||p.slug.includes('bodhgaya')?'Buddhist Bihar':undefined,note:'Illustrative route; exact transfer distances and timings are confirmed with your quotation.'})),
  ...coast.map(p=>make(p.slug,`/${p.region}-tour-packages/${p.slug}/`,p.title,p.region==='goa'?'Goa':'Andaman & Nicobar Islands',p.days,p.days-1,p.region==='goa'?goaStops(p.days):islandStops(p.days),p.region==='goa'?{keywords:'Panjim Panaji airport Dabolim Mopa Madgaon Thivim Candolim',note:'Illustrative sightseeing circuit; pickup and drop depend on your agreed airport or station.'}:{keywords:'Andaman Port Blair Havelock Neil Swaraj Dweep Shaheed Dweep island',note:'Island transfers are by scheduled ferry or boat, not by road. Routes and sailing schedules are confirmed for your dates.'})),
  make('odisha-custom','/odisha-tour-packages/','Odisha heritage & coast — custom route','Odisha',0,0,[['Bhubaneswar',null],['Konark',0],['Puri',null],['Chilika Lake (Satapada)',0],['Gopalpur',null]],{label:'Custom duration · enquiry only',keywords:'Orissa Satpada',note:'Suggested places for a custom Odisha holiday; no fixed itinerary or price is promised.'}),
  make('amritsar-stays','/amritsar-hotels/','Amritsar hotel enquiries','Punjab',0,0,[['Amritsar',null]],{label:'Hotel enquiry only',note:'Hotel enquiry; this is not a fixed tour package.'}),
];

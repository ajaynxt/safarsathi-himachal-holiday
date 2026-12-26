// Pure trip-planner logic: no DOM, so it can be tested on its own.
export const SERVICES = [
  ['stay', 'Hotel or homestay'], ['cab', 'Private cab'], ['local', 'Local transport'], ['airport', 'Airport transfer'],
  ['station', 'Railway station transfer'], ['sightseeing', 'Sightseeing'], ['meals', 'Meals'], ['guide', 'Tour guide'],
  ['adventure', 'Adventure activities'], ['camping', 'Camping'], ['tickets', 'Bus, train or flight tickets'], ['other', 'Something else'],
] as const;
export type Service = typeof SERVICES[number][0];
export const PRESETS: Record<string, Service[]> = {
  'Complete tour': ['stay', 'cab', 'sightseeing', 'meals'], 'Hotel only': ['stay'], 'Cab only': ['cab'],
  'Hotel + cab': ['stay', 'cab'], 'Own vehicle': ['stay', 'sightseeing', 'meals'], 'Sightseeing only': ['local', 'sightseeing'],
};
export const STAYS = ['Budget hotel', 'Homestay', '2-star hotel', '3-star hotel', '4-star hotel', '5-star hotel', 'Luxury resort', 'Cottage', 'Villa', 'Riverside stay', 'Mountain view stay', 'Camp or glamping', 'Other'];
export const VEHICLES = ['Suggest the best vehicle within budget', 'Hatchback', 'Sedan', 'SUV', 'Ertiga', 'Innova', 'Innova Crysta', 'Tempo Traveller', 'Volvo bus', 'Other'];
export const SEATS: Record<string, number> = { Hatchback: 4, Sedan: 4, SUV: 6, Ertiga: 6, Innova: 7, 'Innova Crysta': 7, 'Tempo Traveller': 17 };
export const PRIORITIES = ['Balanced trip', 'Lowest cost', 'Better stay', 'More comfortable transport', 'Maximum sightseeing', 'Luxury'];
export const TYPES = ['Family', 'Couple', 'Honeymoon', 'Solo', 'Friends or group', 'Corporate'];
export interface Stop { place: string; nights: number; stay: string }
export interface Plan {
  services: Service[]; stops: Stop[]; pickup: string; drop: string; date: string; flexible: boolean; adults: number; children: number;
  type: string; stay: string; otherStay: string; rooms: number; meals: string; vehicle: string; otherVehicle: string; budget: string; priority: string;
  otherService: string; name: string; notes: string; packageName: string;
}
export const emptyPlan: Plan = {
  services: PRESETS['Complete tour'], stops: [], pickup: '', drop: '', date: '', flexible: false, adults: 2, children: 0, type: 'Family', stay: '3-star hotel', otherStay: '',
  rooms: 1, meals: 'Breakfast and dinner', vehicle: VEHICLES[0], otherVehicle: '', budget: '35000', priority: PRIORITIES[0], otherService: '', name: '', notes: '', packageName: '',
};
export const has = (p: Plan, s: Service) => p.services.includes(s);
export const needsRoute = (p: Plan) => (['cab', 'airport', 'station', 'tickets'] as Service[]).some(s => has(p, s));
const stayName = (p: Plan, stay: string) => stay === 'Other' ? p.otherStay.trim() || 'Other stay' : stay;

export function problems(p: Plan): string[] {
  const e: string[] = [];
  if (!p.services.length) e.push('Choose at least one service.');
  if (!p.stops.length) e.push('Add at least one destination.');
  if (needsRoute(p) && !p.pickup.trim()) e.push('Enter your pickup city.');
  if (!p.date && !p.flexible) e.push('Choose a travel date, or mark your dates as flexible.');
  if (!(Number(p.budget) > 0)) e.push('Enter your total budget.');
  if (has(p, 'stay') && !p.otherStay.trim() && (p.stay === 'Other' || p.stops.some(s => s.stay === 'Other'))) e.push('Describe the other stay you want.');
  if (has(p, 'cab') && p.vehicle === 'Other' && !p.otherVehicle.trim()) e.push('Name the other vehicle you want.');
  if (has(p, 'other') && !p.otherService.trim()) e.push('Describe the other service you need.');
  if (!p.name.trim()) e.push('Enter your name.');
  return e;
}
export function buildMessage(p: Plan): string {
  const label = (s: Service) => s === 'other' && p.otherService.trim() ? p.otherService.trim() : SERVICES.find(x => x[0] === s)![1];
  const nights = p.stops.reduce((a, s) => a + s.nights, 0);
  const row = (k: string, v: string | number | false) => v === false || v === '' ? [] : [`${k}: ${v}`];
  return [
    'Hello Safar Sathi Tours & Travels!', '', 'I would like a customized travel plan.', '',
    ...row('Customer name', p.name.trim()),
    ...row('Included services', SERVICES.filter(s => has(p, s[0])).map(s => label(s[0])).join(', ')),
    ...row('Not needed', SERVICES.filter(s => !has(p, s[0]) && s[0] !== 'other').map(s => s[1]).join(', ')),
    ...row('Selected package', p.packageName),
    ...(needsRoute(p) ? [...row('Pickup', p.pickup.trim()), ...row('Drop', p.drop.trim() || 'Same as pickup')] : []),
    'Destination route:',
    ...p.stops.map((s, i) => `${i + 1}. ${s.place}` + (s.nights ? ` - ${s.nights} night${s.nights > 1 ? 's' : ''}` + (has(p, 'stay') ? ` - ${stayName(p, s.stay || p.stay)}` : '') : ' - visit')),
    ...row('Travel date', (p.date || 'To be decided') + (p.flexible ? ' (flexible)' : '')),
    ...row('Duration', nights ? `${nights} night${nights > 1 ? 's' : ''} / ${nights + 1} days` : 'Day trip'),
    ...row('Adults', p.adults), ...row('Children', p.children || false), ...row('Travel type', p.type),
    ...(has(p, 'stay') ? row('Rooms', p.rooms) : []),
    ...(has(p, 'meals') ? row('Meals', p.meals) : []),
    ...(has(p, 'cab') ? row('Vehicle', p.vehicle === 'Other' ? p.otherVehicle.trim() : p.vehicle) : []),
    ...row('Total budget', '₹' + Number(p.budget || 0).toLocaleString('en-IN')),
    ...row('Budget priority', p.priority),
    ...row('Additional requirements', p.notes.trim()),
    '', 'Please share a personalized day-wise itinerary and quotation.',
  ].join('\n');
}

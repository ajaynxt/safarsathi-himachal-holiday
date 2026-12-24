// Checks the trip planner's message for every on/off combination of services.
import assert from 'node:assert/strict';
import { buildMessage, emptyPlan, problems, SERVICES, type Plan, type Service } from '../src/islands/plan.ts';
const base: Plan = { ...emptyPlan, pickup: 'Delhi', date: '2027-03-01', name: 'Asha', otherService: 'Pony ride', stops: [{ place: 'Shimla', nights: 2, stay: '3-star hotel' }, { place: 'Jibhi', nights: 1, stay: 'Homestay' }, { place: 'Tosh', nights: 0, stay: '' }] };
let n = 0;
for (let bits = 0; bits < 1 << SERVICES.length; bits++) {
  const services = SERVICES.filter((_, i) => bits >> i & 1).map(s => s[0]) as Service[];
  const p = { ...base, services }; n++;
  if (!services.length) { assert(problems(p).length); continue; }
  assert.deepEqual(problems(p), []);
  const m = buildMessage(p), line = (k: string) => m.split('\n').find(l => l.startsWith(k + ':')) ?? '';
  for (const [id, label] of SERVICES) if (id !== 'other') { const on = services.includes(id); assert.equal(line('Included services').includes(label), on); assert.equal(line('Not needed').includes(label), !on); }
  assert.equal(line('Included services').includes('Pony ride'), services.includes('other'));
  assert.equal(!!line('Vehicle'), services.includes('cab')); assert.equal(!!line('Meals'), services.includes('meals'));
  assert.equal(!!line('Rooms'), services.includes('stay')); assert.equal(m.includes('Homestay'), services.includes('stay'));
  assert.equal(!!line('Pickup'), ['cab', 'airport', 'station', 'tickets'].some(s => services.includes(s as Service)));
}
const hindi = buildMessage({ ...base, name: 'आशा & Co #1', notes: 'दो कमरे\nऔर शाकाहारी खाना' });
assert.equal(decodeURIComponent(encodeURIComponent(hindi)), hindi);
assert(encodeURIComponent(buildMessage({ ...base, stops: Array.from({ length: 10 }, (_, i) => ({ place: `Stop number ${i}`, nights: 2, stay: 'Mountain view stay' })) })).length < 4000);
console.log(`Trip planner: ${n} service combinations passed`);

// Run: node --experimental-strip-types scripts/test-festivals.ts
// Walks every day from 2026-12-20 to 2030-01-10, in India and abroad, and checks what the website shows.
import { FESTIVALS } from '../src/data/festivals.ts';
import { resolveSeason, SEASON } from '../src/data/season.ts';
const rules = { ...SEASON, wishes: FESTIVALS }, seen = new Map<string, number>(), bad: string[] = [];
const two = (n: number) => String(n).padStart(2, '0');
for (const zone of ['Asia/Kolkata', 'America/New_York']) {
  process.env.TZ = zone;
  for (let d = new Date(2026, 11, 20, 12); d < new Date(2030, 0, 11); d.setDate(d.getDate() + 1)) {
    const day = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, md = day.slice(5), now = resolveSeason(rules, +d, zone, ''), due = FESTIVALS.filter(f => f.dates.split(' ').includes(day));
    const want = md >= '12-20' && md <= '12-25' ? ['christmas'] : md >= '12-26' || md <= '01-05' ? ['newyear'] : due.map(f => f.id);
    if (want.length ? !want.includes(now.festival) : now.festival) bad.push(`${zone} ${day}: ${now.festival || 'nothing'}, expected ${want.join(' or ') || 'nothing'}`);
    if (now.festival && (!now.look || !now.greeting)) bad.push(`${day}: no look or greeting`);
    seen.set(now.festival, (seen.get(now.festival) ?? 0) + 1);
    if (due.length > 1 && zone === 'Asia/Kolkata' && now.festival !== 'christmas' && due.some(f => f.where !== 'world') && due.find(f => f.id === now.festival)?.where === 'world') bad.push(`${day}: visitors in India see ${now.festival}`);
  }
}
for (const f of FESTIVALS) {
  const years = new Set(f.dates.split(' ').map(x => x.slice(0, 4))); if (years.size !== 3) bad.push(`${f.id}: needs dates for 2027, 2028 and 2029`);
  if (resolveSeason(rules, 0, '', f.id).festival !== f.id) bad.push(`${f.id}: preview does not open`);
  if (!seen.has(f.id)) console.log(`${f.id} always shares its day with another festival`);
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`${FESTIVALS.length} festivals, Christmas and New Year: every day from 2026 to 2030 is right.`);

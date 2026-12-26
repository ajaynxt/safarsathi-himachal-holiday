// Seasonal look of the whole website. Festival dates and wishes are in festivals.ts.
// Dates are read in Indian Standard Time in the visitor's browser, so nothing needs publishing when a season changes.
// These effects are decoration. They never describe today's weather.

import type { Festival } from './festivals';

export type SeasonName = 'winter' | 'spring' | 'summer' | 'monsoon' | 'autumn';
export type Particle = 'snow' | 'petal' | 'mote' | 'rain' | 'leaf';
type Place = { name: string; level: Partial<Record<SeasonName, number>>; wind?: number };

export const SEASON = {
  /** false switches every seasonal effect off. */
  enabled: true,
  /** null follows the calendar. Write 'winter', 'spring', 'summer', 'monsoon' or 'autumn' to hold one season. */
  override: null as SeasonName | null,
  /** Set to false to ignore every festival. */
  festivals: true,

  /** 1 is normal. 0.5 is half, 1.5 is stronger. */
  intensity: 1,
  windSpeed: 1,
  /** Most particles in one photograph, frames per second, and how sharp the canvas is. */
  desktop: { enabled: true, max: 150, fps: 60, sharpness: 1.5 },
  mobile: { enabled: true, max: 42, fps: 30, sharpness: 1 },

  seasons: {
    winter: { months: [12, 1, 2], particle: 'snow', wind: 1, title: 'Winter in', text: 'Snow can close hill roads at short notice. Send your dates and we will check the route and stay before you book.', cta: 'Plan a winter trip' },
    spring: { months: [3, 4], particle: 'petal', wind: .8, title: 'Spring in', text: 'Tell us how many days you have and we will suggest a route that fits them.', cta: 'Plan a spring trip' },
    summer: { months: [5, 6], particle: 'mote', wind: .35, title: 'Summer in', text: 'Hill towns are busiest in the holidays. Share your dates early so we can check rooms and cabs.', cta: 'Plan a summer trip' },
    monsoon: { months: [7, 8, 9], particle: 'rain', wind: .6, title: 'The monsoon in', text: 'Rain can slow mountain roads. We will talk through the route and a backup plan before you book.', cta: 'Plan a monsoon trip' },
    autumn: { months: [10, 11], particle: 'leaf', wind: .8, title: 'Autumn in', text: 'Share your dates and group size and we will plan the route, stay and cab around them.', cta: 'Plan an autumn trip' },
  } as Record<SeasonName, { months: number[]; particle: Particle; wind: number; title: string; text: string; cta: string }>,

  /** These repeat every year, read in Indian time. Every other festival, with its yearly dates, is in festivals.ts. */
  festivalDates: [
    { id: 'christmas', from: '12-20', to: '12-25', greeting: 'Merry Christmas from Shimla' },
    { id: 'newyear', from: '12-26', to: '12-31', greeting: 'The new year is coming soon. Where will you start it?' },
    { id: 'newyear', from: '01-01', to: '01-05', greeting: 'Happy New Year from the hills' },
  ],

  /** Strength of the effect at each place, by season. A season that is left out shows no particles there. */
  places: {
    himachal: { name: 'Himachal', level: { winter: 1, spring: .7, summer: .8, monsoon: .8, autumn: .7 } },
    shimla: { name: 'Shimla', level: { winter: 1, spring: .8, summer: .7, monsoon: 1, autumn: .7 } },
    manali: { name: 'Manali', level: { winter: 1, spring: .8, summer: .8, monsoon: .8, autumn: .8 } },
    'shimla-manali': { name: 'Shimla and Manali', level: { winter: 1, spring: .8, summer: .8, monsoon: .8, autumn: .8 } },
    dharamshala: { name: 'Dharamshala and Dalhousie', level: { winter: .5, spring: .8, summer: .6, monsoon: 1, autumn: 1 } },
    spiti: { name: 'Spiti Valley', level: { winter: .5, summer: .5, autumn: .3 }, wind: 2.6 },
    kashmir: { name: 'Kashmir', level: { winter: 1, spring: 1, summer: .6, autumn: 1 } },
    ladakh: { name: 'Ladakh', level: { winter: .4, summer: .5 }, wind: 2.2 },
    amritsar: { name: 'Amritsar', level: { spring: .4, summer: .5, monsoon: .5 } },
    chandigarh: { name: 'Chandigarh', level: { spring: .4, monsoon: .6 } },
    kerala: { name: 'Kerala', level: { summer: .5, monsoon: 1 } },
    india: { name: 'India', level: {} },
  } as Record<string, Place>,
};

export interface Now { on: boolean; season: SeasonName; festival: string; look: string; greeting: string }
type Rules = Pick<typeof SEASON, 'enabled' | 'override' | 'festivals' | 'festivalDates'> & { seasons: Record<string, { months: number[] }>; wishes: Pick<Festival, 'id' | 'look' | 'where' | 'wish' | 'dates'>[] };
/** Works out the season and festival. want is a festival id to preview. It must stay self-contained: the build also copies it into the page head. */
export function resolveSeason(c: Rules, at: number, zone: string, want: string): Now {
  const two = (n: number) => String(n).padStart(2, '0'), d = new Date(at + 19800000), m = d.getUTCMonth() + 1, md = two(m) + '-' + two(d.getUTCDate());
  let season = c.override as string | null;
  if (!season) for (const k in c.seasons) if (c.seasons[k].months.indexOf(m) > -1) season = k;
  const now: Now = { on: c.enabled, season: season as SeasonName, festival: '', look: '', greeting: '' };
  if (!c.festivals) return now;
  const set = (id: string, look: string, greeting: string) => { now.festival = id; now.look = look; now.greeting = greeting; return now; };
  const wish = (w: Rules['wishes'][0]) => set(w.id, w.look, w.wish + (w.wish.indexOf(',') > -1 ? '' : ' from Shimla'));
  if (want) { const w = c.wishes.filter(x => x.id === want)[0], f = c.festivalDates.filter(x => x.id === want)[0]; if (w) return wish(w); if (f) return set(f.id, f.id, f.greeting); }
  const f = c.festivalDates.filter(x => md >= x.from && md <= x.to)[0]; if (f) return set(f.id, f.id, f.greeting);
  // The visitor's own calendar day, so a guest abroad gets the wish on their day.
  const l = new Date(at), day = l.getFullYear() + '-' + two(l.getMonth() + 1) + '-' + two(l.getDate()), today = c.wishes.filter(x => x.dates.indexOf(day) > -1);
  const other = /^Asia\/(Kolkata|Calcutta)$/.test(zone) ? 'world' : 'india', w = today.filter(x => x.where !== other)[0] || today[0];
  return w ? wish(w) : now;
}

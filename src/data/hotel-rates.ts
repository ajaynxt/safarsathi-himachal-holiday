// Public Safar Sathi selling quotes only. No supplier costs or contacts.
export const STAY_FIRST = '2027-01-02';
export const STAY_LAST = '2027-03-31';
export const STAY_CHECKOUT_LAST = '2027-04-01';
export const HOTEL_RATES: Record<string, number> = {
  'royal-ep': 4199, 'royal-cp': 4699, 'royal-map': 6199,
  'royal-view-ep': 5199, 'royal-view-cp': 5699, 'royal-view-map': 7199,
  'heritage-ep': 4699, 'heritage-cp': 5199, 'heritage-map': 6699,
  'heritage-view-ep': 5699, 'heritage-view-cp': 6699, 'heritage-view-map': 7699,
};
export function indiaDay(now = Date.now()): string {
  return new Date(now + 19_800_000).toISOString().slice(0, 10);
}
export function isHotelQuoteValid(day: string, checkIn = '', checkOut = ''): boolean {
  return day <= STAY_LAST &&
    (!checkIn || (checkIn >= STAY_FIRST && checkIn >= day && checkIn <= STAY_LAST)) &&
    (!checkOut || (checkOut > STAY_FIRST && checkOut <= STAY_CHECKOUT_LAST && checkOut > day)) &&
    (!checkIn || !checkOut || checkOut > checkIn);
}

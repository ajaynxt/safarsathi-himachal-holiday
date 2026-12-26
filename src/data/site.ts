// Single source of truth for business facts, prices and rates. Change them here only.
export const BUSINESS = {
  name: 'Safar Sathi',
  legalName: 'Safar Sathi Tours & Travels',
  tagline: 'Your journey, our responsibility',
  phones: [
    { number: '+918351987587', display: '+91 83519 87587', role: 'Cab, taxi and tour booking' },
    { number: '+917807456070', display: '+91 78074 56070', role: 'Tour planning, packages and consultation' },
    { number: '+919929562585', display: '+91 99295 62585', role: 'Additional support, Ajay' },
  ],
  email: 'safarsathi.india@gmail.com',
  instagram: 'https://www.instagram.com/safar_sathiindia/',
  instagramHandle: '@safar_sathiindia',
  address: 'New Bus Stand, Tutikandi, Shimla, Himachal Pradesh 171004',
  maps: 'https://maps.google.com/maps?cid=13594533913684591463',
  writeReview: 'https://search.google.com/local/writereview?placeid=ChIJYdzIW5l5BTkRZ8MrTJF8qbw',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=Safar+Sathi+Tours+%26+Travels&destination_place_id=ChIJYdzIW5l5BTkRZ8MrTJF8qbw',
};
export const wa = (message: string) => `https://wa.me/918351987587?text=${encodeURIComponent(message)}`;
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN');

export interface Offer {
  id: string; title: string; kind: 'Couple' | 'Honeymoon' | 'Solo'; duration: string; guests: string;
  price: number | null; unit: 'couple' | 'person'; pickup: string; image: string; alt: string;
  includes: string[]; addOn?: { label: string; price: number }; stops: [string, number][];
}
export const OFFERS: Offer[] = [
  { id: 'shimla-manali-couple', title: 'Shimla Manali Couple Tour', kind: 'Couple', duration: '5 nights / 6 days', guests: '2 adults', price: 32500, unit: 'couple', pickup: 'Chandigarh pickup and drop', image: '/images/hotels/manali/manali_resort_13.jpeg', alt: 'Green valley and snow peaks near Manali', includes: ['5 nights hotel accommodation', 'Taxi service', 'Breakfast and dinner', 'One candlelight dinner', 'One bonfire evening', 'Complimentary cake', 'Welcome drink'], addOn: { label: 'Room decoration for 1 day', price: 2000 }, stops: [['Shimla', 2], ['Manali', 3]] },
  { id: 'manali-shimla-honeymoon', title: 'Manali & Shimla Honeymoon', kind: 'Honeymoon', duration: '5 nights / 6 days', guests: '2 adults', price: null, unit: 'couple', pickup: 'Pickup confirmed with your quote', image: '/images/hotels/manali/manali_resort_05.jpeg', alt: 'Mountain view from a balcony in Manali', includes: ['4 nights Manali and 1 night Shimla', 'Ask for confirmed hotel and honeymoon inclusions'], stops: [['Manali', 4], ['Shimla', 1]] },
  { id: 'amritsar-honeymoon', title: 'Amritsar Honeymoon Escape', kind: 'Honeymoon', duration: '1 day', guests: '2 adults', price: 12000, unit: 'couple', pickup: 'Pickup from Amritsar', image: '/images/scenery/golden-temple.jpg', alt: 'Golden Temple reflected in the water in Amritsar', includes: ['Golden Temple, Attari Border and Jallianwala Bagh', 'Hotel, breakfast and dinner'], stops: [['Amritsar', 1]] },
  { id: 'shimla-romantic', title: 'Shimla Romantic Getaway', kind: 'Honeymoon', duration: '2 nights / 3 days', guests: '2 adults', price: 9500, unit: 'couple', pickup: 'Shimla Railway Station, ISBT or MC Parking', image: '/images/scenery/shimla-night.jpg', alt: 'Shimla town lights at dusk', includes: ['Breakfast, dinner and taxi', 'Pickup and drop in Shimla'], stops: [['Shimla', 2]] },
  { id: 'shimla-solo', title: 'Shimla Solo Escape', kind: 'Solo', duration: '2 nights / 3 days', guests: '1 adult', price: 6000, unit: 'person', pickup: 'Shimla Railway Station or ISBT', image: '/images/scenery/shimla-ridge.jpg', alt: 'Evening on the Ridge in Shimla', includes: ['Sharing-basis hotel and taxi', 'Breakfast, dinner and local sightseeing'], stops: [['Shimla', 2]] },
  { id: 'manali-solo', title: 'Manali Solo Adventure', kind: 'Solo', duration: '3 nights / 4 days', guests: '1 adult', price: 9500, unit: 'person', pickup: 'Manali Bus Stand', image: '/images/hotels/manali/manali_resort_12.jpeg', alt: 'Garden with a mountain view in Manali', includes: ['Sharing-basis hotel and taxi', 'Breakfast, dinner and local sightseeing'], stops: [['Manali', 3]] },
];

export const TAXI = {
  cities: ['Shimla', 'Chandigarh', 'Manali'],
  vehicles: ['Dzire / Etios', 'Ertiga', 'Innova Crysta', 'Tempo Traveller'],
  perKm: [18, 20, 28, 32],
  oneWay: {
    'Shimla-Chandigarh': [2500, 3500, 5000], 'Shimla-Manali': [4500, 6000, 8000],
    'Chandigarh-Shimla': [2800, 3800, 5500], 'Chandigarh-Manali': [5000, 6500, 8500],
    'Manali-Shimla': [4500, 6000, 8000], 'Manali-Chandigarh': [5000, 6500, 8500],
  } as Record<string, number[]>,
  local: {
    'Shimla Local': [1800, 2500, 3500], 'Shimla + Kufri': [2500, 3200, 4500],
    'Manali Local': [2000, 2500, 3500], 'Manali + Solang Valley': [2800, 3500, 4500],
  } as Record<string, number[]>,
};

export const FLEET = [
  { name: 'Maruti Dzire', type: 'Sedan', seats: '4 passengers', bags: '2 large and 2 small bags', rate: 18, image: 'dzire.jpeg', use: 'Couples, small families and local tours' },
  { name: 'Toyota Etios', type: 'Sedan', seats: '4 passengers', bags: '3 large bags', rate: 18, image: 'etios.jpeg', use: 'Chandigarh, Shimla and Manali transfers' },
  { name: 'Maruti Ertiga', type: 'SUV / MUV', seats: '6 passengers', bags: '3 large and 2 small bags', rate: 20, image: 'ertiga.jpeg', use: 'Families and groups of 4 to 6' },
  { name: 'Toyota Innova Crysta', type: 'SUV / MUV', seats: '6 to 7 passengers', bags: '4 large and 3 small bags', rate: 28, image: 'innova_crysta.jpeg', use: 'Long mountain routes with more comfort' },
  { name: 'Force Tempo Traveller', type: 'Group', seats: '9 to 17 seats', bags: 'Large boot and roof carrier', rate: 32, image: 'tempo_traveller.jpeg', use: 'Extended families and groups' },
  { name: 'Honda City', type: 'Sedan', seats: '4 passengers', bags: '3 large bags', rate: null, image: 'honda_city.jpeg', use: 'Couples and business travel' },
  { name: 'Toyota Glanza', type: 'Hatchback', seats: '4 passengers', bags: '2 large bags', rate: null, image: 'glanza.jpeg', use: 'Budget trips for two' },
  { name: 'Volvo bus', type: 'Group', seats: '45 seats', bags: 'Under-deck luggage bay', rate: null, image: 'volvo_bus.jpeg', use: 'Group travel, routes confirmed separately' },
];

const nums = (n: number) => Array.from({ length: n }, (_, i) => String(i + 1).padStart(2, '0'));
// manali_03 is a phone screenshot, manali_05, amritsar_13 and amritsar_14 repeat other photos.
export const HOTELS = {
  shimla: { city: 'Shimla', photos: nums(39).map(n => `/images/hotels/shimla/shimla_${n}.jpeg`), lead: ['09', '06', '03', '12', '17'].map(n => `/images/hotels/shimla/shimla_${n}.jpeg`), tip: 'Compare stays near your planned Mall Road, Ridge or Kufri sightseeing. Ask about road access, parking, heating and hot water before confirming.' },
  manali: { city: 'Manali', photos: [...['01', '02', '04', '06', '07', '08', '09'].map(n => `/images/hotels/manali/manali_${n}.jpeg`), ...nums(13).map(n => `/images/hotels/manali/manali_resort_${n}.jpeg`)], lead: ['resort_05', 'resort_04', 'resort_12', 'resort_03', 'resort_13'].map(n => `/images/hotels/manali/manali_${n}.jpeg`), tip: 'Choose a stay based on your Old Manali, riverside, Solang Valley or town itinerary. Check approach roads, heating and meal arrangements.' },
  amritsar: { city: 'Amritsar', photos: nums(12).map(n => `/images/hotels/amritsar/amritsar_${n}.jpeg`), lead: ['12', '08', '10', '01', '03'].map(n => `/images/hotels/amritsar/amritsar_${n}.jpeg`), tip: 'Plan a stay around Golden Temple visits, railway station transfers or a Wagah Border excursion. Ask about walking distance and check-in timing.' },
  srinagar: { city: 'Srinagar', photos: nums(16).map(n => `/images/hotels/srinagar/srinagar_${n}.jpeg`), lead: ['16', '08', '02', '03', '06'].map(n => `/images/hotels/srinagar/srinagar_${n}.jpeg`), tip: 'Discuss hotel or houseboat options for Dal Lake, Mughal Gardens and onward Gulmarg or Pahalgam trips. Confirm transfers and winter heating.' },
};
export type HotelKey = keyof typeof HOTELS;

export const PHOTO_CREDITS = [
  ['Key Monastery, Spiti', 'Rajarshi Mitra', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Sunset_and_the_Key_Monastery_(48314649526).jpg'],
  ['Dhankar, Spiti', 'Deepank Ranka', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Dhankar_Gompa,_Spiti.jpg'],
  ['Snow in Sangla', 'UnpetitproleX', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Snowy_morning_in_Sangla,_Himachal_Pradesh,_India.jpg'],
  ['Shimla hills', 'Vyacheslav Argenberg', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Shimla,_India,_Panoramic_view_of_Shimla_hills.jpg'],
  ['Dal Lake', 'Pradeepkjoshi', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Sunset_at_Dal_Lake,_Srinagar.jpg'],
  ['Gulmarg', 'Debapriya Hore', 'CC0', 'https://commons.wikimedia.org/wiki/File:Lush_green_meadows_of_Gulmarg,_J%26K,_India.jpg'],
  ['Pangong Lake', 'Harry 27', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Pangong_lake_scenic.jpg'],
  ['Golden Temple', 'Bernard Gagnon', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Golden_Temple,_Amritsar_01.jpg'],
  ['Kerala houseboats', 'Vyacheslav Argenberg', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Kerala_backwaters,_Houseboats,_India.jpg'],
  ["Solang Valley, Manali", "TulikaPriyadarshini", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Solang_valley_in_manali.jpg"],
  ["Munnar tea plantations", "© 2011 Jee & Rani Nature Photography", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:View_of_tea_plantations_in_Munnar.jpg"],
  ["Nubra Valley, Ladakh", "Raghavan V", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Nubra_Sand_Dunes.jpg"],
  ["Aru Valley, Pahalgam", "Harshruti", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Aru_Valley1.jpg"],
  ["Golden Temple sunrise, Amritsar", "Maharajaking84", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Shri_Harmandir_Sahib_,_Golden_Temple._Amritsar_,_Punjab_,_India.jpg"],
  ["Traditional shikara, Dal Lake", "Jyoti Chiring", "CC0", "https://commons.wikimedia.org/wiki/File:Traditional_shikara_on_Dal_lake_in_Srinagar,_Jammu_and_Kashmir,_India.jpg"],
  ["Houseboats at Nigeen Lake", "Doniv79", "CC BY-SA 2.5", "https://commons.wikimedia.org/wiki/File:Kashmir_houseboats.jpg"],
];

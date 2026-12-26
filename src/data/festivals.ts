// Festival wishes, India and world, 2027 to 2029. The dates are the same list that ajaynxt.com uses.
// Each wish shows by itself on its dates. Nothing needs publishing on the day.
// Christmas and New Year repeat every year and are set in season.ts.
// Eid and a few Hindu festivals can move by a day. Check the ones with a note close to the date.
// To see one early, add ?festival= and its id to any address, for example safarsathi.in/?festival=diwali

/** where: when two festivals share a day, visitors in India see the Indian one and everyone else the world one. look: colours and decoration, in festive.ts and season.css. */
export interface Festival { id: string; look: string; where: 'india' | 'world' | 'both'; wish: string; line: string; dates: string }

export const FESTIVALS: Festival[] = [
  { id: "lohri", look: "kites", where: "india", wish: "Happy Lohri", line: "A warm fire, good company and the hills nearby.", dates: "2027-01-14 2028-01-14 2029-01-13" },  // Celebrated on 13 January in some places
  { id: "sankranti", look: "kites", where: "india", wish: "Happy Makar Sankranti and Pongal", line: "May your plans fly high this season.", dates: "2027-01-15 2028-01-15 2029-01-14" },
  { id: "republic", look: "tricolour", where: "india", wish: "Happy Republic Day", line: "One country, and so many roads to see it by.", dates: "2027-01-26 2028-01-26 2029-01-26" },
  { id: "lunar", look: "lunar", where: "world", wish: "Happy Lunar New Year", line: "Good fortune and safe journeys in the year ahead.", dates: "2027-02-06 2028-01-26 2029-02-13" },
  { id: "panchami", look: "marigold", where: "india", wish: "Happy Vasant Panchami", line: "Yellow fields, clear skies and a fresh start.", dates: "2027-02-11 2028-01-31 2029-01-19" },
  { id: "valentine", look: "love", where: "world", wish: "Happy Valentine’s Day", line: "Take the one you love to the mountains.", dates: "2027-02-14 2028-02-14 2029-02-14" },
  { id: "shivratri", look: "diwali", where: "india", wish: "Happy Maha Shivaratri", line: "Peace and strength from the land of Shiva.", dates: "2027-03-06 2028-02-23 2029-02-11" },
  { id: "women", look: "love", where: "world", wish: "Happy International Women’s Day", line: "To the women who lead the way.", dates: "2027-03-08 2028-03-08 2029-03-08" },
  { id: "eidfitr", look: "eid", where: "both", wish: "Eid Mubarak", line: "Peace, joy and togetherness to your family.", dates: "2027-03-10 2028-02-27 2029-02-15" },  // Moon sighting can move it by a day
  { id: "patrick", look: "leaf", where: "world", wish: "Happy St Patrick’s Day", line: "A little luck for the road ahead.", dates: "2027-03-17 2028-03-17 2029-03-17" },
  { id: "holi", look: "holi", where: "india", wish: "Happy Holi", line: "May your year be full of colour.", dates: "2027-03-22 2028-03-11 2029-03-01" },  // 2027: some calendars show 23 March
  { id: "easter", look: "easter", where: "world", wish: "Happy Easter", line: "A bright, fresh start to you and your family.", dates: "2027-03-28 2028-04-16 2029-04-01" },
  { id: "ugadi", look: "marigold", where: "india", wish: "Happy Ugadi, Gudi Padwa and Navratri", line: "New year, new energy, new places.", dates: "2027-04-07 2028-03-27 2029-04-14" },
  { id: "baisakhi", look: "marigold", where: "india", wish: "Happy Baisakhi", line: "Good harvests, good food and good company.", dates: "2027-04-14 2028-04-13 2029-04-14" },  // 2029: same day as Ugadi
  { id: "ramnavami", look: "marigold", where: "india", wish: "Happy Ram Navami", line: "Truth, courage and goodness on every road.", dates: "2027-04-15 2028-04-04 2029-04-23" },  // 2028: some calendars show 3 April; 2029: some show 22 April
  { id: "mahavir", look: "marigold", where: "india", wish: "Happy Mahavir Jayanti", line: "Kindness to every living being.", dates: "2027-04-19 2028-04-07 2029-04-26" },
  { id: "earth", look: "leaf", where: "world", wish: "Happy Earth Day", line: "Travel gently. Leave the hills as you found them.", dates: "2027-04-22 2028-04-22 2029-04-22" },
  { id: "mother", look: "love", where: "world", wish: "Happy Mother’s Day", line: "Give her a holiday this year.", dates: "2027-05-09 2028-05-14 2029-05-13" },
  { id: "eidadha", look: "eid", where: "both", wish: "Eid al-Adha Mubarak", line: "Peace and blessings to you and your family.", dates: "2027-05-17 2028-05-06 2029-04-25" },  // Moon sighting can move it by a day
  { id: "buddha", look: "diwali", where: "india", wish: "Happy Buddha Purnima", line: "Peace of mind, as quiet as the hills.", dates: "2027-05-20 2028-05-08 2029-05-27" },
  { id: "father", look: "gold", where: "world", wish: "Happy Father’s Day", line: "For the one who drove us everywhere.", dates: "2027-06-20 2028-06-18 2029-06-17" },
  { id: "yoga", look: "leaf", where: "both", wish: "Happy International Yoga Day", line: "Breathe in the mountain air. Begin well.", dates: "2027-06-21 2028-06-21 2029-06-21" },
  { id: "canada", look: "flag-canada", where: "world", wish: "Happy Canada Day", line: "Warm wishes to our guests from Canada.", dates: "2027-07-01 2028-07-01 2029-07-01" },
  { id: "usa", look: "flag-usa", where: "world", wish: "Happy Fourth of July", line: "Warm wishes to our guests from the USA.", dates: "2027-07-04 2028-07-04 2029-07-04" },
  { id: "guru", look: "marigold", where: "india", wish: "Happy Guru Purnima", line: "Thank you to everyone who showed us the way.", dates: "2027-07-18 2028-07-06 2029-07-25" },
  { id: "friend", look: "love", where: "both", wish: "Happy Friendship Day", line: "The best trips are the ones with friends.", dates: "2027-08-01 2028-08-06 2029-08-05" },
  { id: "teej", look: "leaf", where: "india", wish: "Happy Hariyali Teej", line: "Joy, colour and green hills to you.", dates: "2027-08-04 2028-07-24 2029-08-12" },
  { id: "singapore", look: "flag-singapore", where: "world", wish: "Happy National Day, Singapore", line: "Warm wishes to our guests from Singapore.", dates: "2027-08-09 2028-08-09 2029-08-09" },
  { id: "independence", look: "tricolour", where: "india", wish: "Happy Independence Day", line: "Free to roam, from the Himalaya to the sea.", dates: "2027-08-15 2028-08-15 2029-08-15" },
  { id: "rakhi", look: "marigold", where: "india", wish: "Happy Raksha Bandhan", line: "To the bond that travels with you.", dates: "2027-08-17 2028-08-05 2029-08-23" },
  { id: "janmashtami", look: "diwali", where: "india", wish: "Happy Janmashtami", line: "Joy, music and love to your home.", dates: "2027-08-25 2028-08-13 2029-09-01" },  // Some temples celebrate a day apart
  { id: "ganesh", look: "marigold", where: "india", wish: "Happy Ganesh Chaturthi", line: "May every journey begin without obstacles.", dates: "2027-09-04 2028-08-23 2029-09-11" },
  { id: "teacher", look: "gold", where: "india", wish: "Happy Teachers’ Day", line: "Thank you for every lesson.", dates: "2027-09-05 2028-09-05 2029-09-05" },
  { id: "onam", look: "marigold", where: "india", wish: "Happy Onam", line: "Prosperity and happiness to every home.", dates: "2027-09-12 2028-09-01 2029-08-22" },
  { id: "navratri", look: "marigold", where: "india", wish: "Happy Navratri", line: "Nine nights of strength, colour and joy.", dates: "2027-09-30 2028-09-19 2029-10-08" },  // 2027: starts 1 October in some places
  { id: "gandhi", look: "tricolour", where: "india", wish: "Happy Gandhi Jayanti", line: "Simple living. Honest work.", dates: "2027-10-02 2028-10-02 2029-10-02" },
  { id: "germany", look: "flag-germany", where: "world", wish: "Happy German Unity Day", line: "Warm wishes to our guests from Germany.", dates: "2027-10-03 2028-10-03 2029-10-03" },
  { id: "dussehra", look: "marigold", where: "india", wish: "Happy Dussehra", line: "May good always win.", dates: "2027-10-09 2028-09-27 2029-10-16" },
  { id: "karwa", look: "diwali", where: "india", wish: "Happy Karwa Chauth", line: "Love, faith and many journeys together.", dates: "2027-10-18 2028-10-07 2029-10-26" },
  { id: "dhanteras", look: "diwali", where: "india", wish: "Happy Dhanteras", line: "Health, wealth and happiness to your home.", dates: "2027-10-27 2028-10-15 2029-11-04" },
  { id: "diwali", look: "diwali", where: "both", wish: "Happy Diwali", line: "May your home be full of light.", dates: "2027-10-28 2027-10-29 2028-10-16 2028-10-17 2029-11-05" },  // Main day is the last date shown
  { id: "govardhan", look: "diwali", where: "india", wish: "Happy Govardhan Puja", line: "Plenty, gratitude and good food to all.", dates: "2027-10-30 2028-10-18 2029-11-06" },
  { id: "bhaidooj", look: "diwali", where: "india", wish: "Happy Bhai Dooj", line: "To brothers, sisters and shared holidays.", dates: "2027-10-31 2028-10-19 2029-11-07" },
  { id: "halloween", look: "halloween", where: "world", wish: "Happy Halloween", line: "All treats, no tricks.", dates: "2027-10-31 2028-10-31 2029-10-31" },
  { id: "chhath", look: "marigold", where: "india", wish: "Happy Chhath Puja", line: "Light, health and gratitude to your family.", dates: "2027-11-04 2028-10-23 2029-11-11" },
  { id: "nanak", look: "marigold", where: "india", wish: "Happy Guru Nanak Jayanti", line: "Equality, service and an open door.", dates: "2027-11-14 2028-11-02 2029-11-21" },
  { id: "children", look: "holi", where: "india", wish: "Happy Children’s Day", line: "Stay curious. See the world.", dates: "2027-11-14 2028-11-14 2029-11-14" },
  { id: "thanks", look: "autumn", where: "world", wish: "Happy Thanksgiving", line: "Grateful for every guest and every journey.", dates: "2027-11-25 2028-11-23 2029-11-22" },
  { id: "uae", look: "flag-uae", where: "world", wish: "Happy UAE National Day", line: "Warm wishes to our guests from the UAE.", dates: "2027-12-02 2028-12-02 2029-12-02" },
  { id: "hanukkah", look: "gold", where: "world", wish: "Happy Hanukkah", line: "Light and warmth to you and your family.", dates: "2027-12-24 2028-12-12 2029-12-01" },  // Begins at sunset
];

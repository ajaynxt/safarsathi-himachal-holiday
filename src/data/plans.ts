export interface TripPlan { id: string; name: string; region: string; duration: string; route: string; note: string; days: string[][] }
export const plans: TripPlan[] = [
  {
    id: 'shimla-manali',
    name: 'Shimla & Manali Escape',
    region: 'Himachal Pradesh',
    duration: '6 days / 5 nights',
    route: 'Chandigarh · Shimla · Manali · Chandigarh',
    note: 'A relaxed first-time Himachal route with hill-town sightseeing and a day around Solang Valley.',
    days: [
      ['Day 1', 'Chandigarh to Shimla', 'Drive to Shimla, settle in and explore the Ridge and Mall Road if time permits.'],
      ['Day 2', 'Shimla and Kufri', 'Explore Kufri, viewpoints and central Shimla. Sightseeing depends on weather and local access.'],
      ['Day 3', 'Shimla to Manali', 'Travel through the Kullu valley with scenic stops along the way.'],
      ['Day 4', 'Solang Valley', 'Keep the day for Solang Valley; optional activities are chosen and paid for separately.'],
      ['Day 5', 'Manali local', 'Visit Hadimba Temple, Old Manali and Vashisht, subject to your interests.'],
      ['Day 6', 'Departure', 'Return transfer towards Chandigarh.']
    ]
  },
  {
    id: 'himachal-grand',
    name: 'Himachal Grand Circuit',
    region: 'Himachal Pradesh',
    duration: '9 days / 8 nights',
    route: 'Shimla · Manali · Dharamshala · Dalhousie',
    note: 'A longer overland route linking four well-known Himachal destinations.',
    days: [
      ['Day 1', 'Arrive in Shimla', 'Transfer to Shimla and enjoy a relaxed evening.'],
      ['Day 2', 'Shimla and Kufri', 'Explore Shimla town, Kufri and nearby viewpoints.'],
      ['Day 3', 'Shimla to Manali', 'Drive via the Kullu valley; allow most of the day for the journey.'],
      ['Day 4', 'Manali and Solang', 'Explore the Manali area and visit Solang Valley when accessible.'],
      ['Day 5', 'Manali to Dharamshala', 'Travel to Dharamshala with suitable rest stops.'],
      ['Day 6', 'Dharamshala and McLeodganj', 'Explore the town, monastery area and Bhagsu surroundings.'],
      ['Day 7', 'Dharamshala to Dalhousie', 'Transfer to Dalhousie and enjoy the hill-station views.'],
      ['Day 8', 'Khajjiar excursion', 'Visit Khajjiar and nearby places depending on road and weather conditions.'],
      ['Day 9', 'Departure', 'Transfer to the agreed drop-off point.']
    ]
  },
  {
    id: 'spiti',
    name: 'Spiti Valley Road Journey',
    region: 'Himachal Pradesh',
    duration: '8 days / 7 nights',
    route: 'Shimla · Kalpa · Tabo · Kaza · Manali',
    note: 'A high-altitude journey. Route direction, road status and acclimatisation days must be confirmed before booking.',
    days: [
      ['Day 1', 'Shimla to Kalpa', 'Drive into Kinnaur and rest after the long mountain journey.'],
      ['Day 2', 'Kalpa to Tabo', 'Continue through Nako towards Tabo, with stops as road conditions allow.'],
      ['Day 3', 'Tabo to Kaza', 'Visit Tabo and Dhankar areas before reaching Kaza.'],
      ['Day 4', 'Kaza local', 'Explore Key Monastery and nearby villages at a comfortable pace.'],
      ['Day 5', 'Hikkim, Komic and Langza', 'Visit the high villages if weather, road and health conditions permit.'],
      ['Day 6', 'Kaza to Chandratal area', 'Travel towards the lake only when the seasonal road is officially open; otherwise use a safer alternate night stop.'],
      ['Day 7', 'Towards Manali', 'Cross the high mountain route only after current road-status confirmation.'],
      ['Day 8', 'Departure', 'Continue to the agreed drop-off point.']
    ]
  },
  {
    id: 'kashmir',
    name: 'Kashmir Valley Highlights',
    region: 'Jammu & Kashmir',
    duration: '7 days / 6 nights',
    route: 'Srinagar · Gulmarg · Pahalgam · Sonamarg',
    note: 'A flexible valley itinerary; local union-taxi rules, weather and access restrictions can affect excursions.',
    days: [
      ['Day 1', 'Arrive in Srinagar', 'Arrival transfer and time around Dal Lake.'],
      ['Day 2', 'Srinagar local', 'Explore the Mughal Gardens and nearby city sights.'],
      ['Day 3', 'Gulmarg excursion', 'Spend the day in Gulmarg; cable-car tickets and activities are subject to availability.'],
      ['Day 4', 'Srinagar to Pahalgam', 'Travel via the valley and check in around Pahalgam.'],
      ['Day 5', 'Pahalgam sightseeing', 'Explore local valleys with transport arranged as per local rules.'],
      ['Day 6', 'Return to Srinagar', 'Return to Srinagar with time for shopping or a lake visit.'],
      ['Day 7', 'Departure', 'Transfer to Srinagar Airport.']
    ]
  },
  {
    id: 'kerala',
    name: 'Kerala Hills & Backwaters',
    region: 'Kerala',
    duration: '6 days / 5 nights',
    route: 'Kochi · Munnar · Thekkady · Alleppey',
    note: 'A sample route combining hill scenery, spice-country experiences and the backwaters.',
    days: [
      ['Day 1', 'Arrive in Kochi', 'Arrival and transfer towards Munnar, with waterfall stops if time allows.'],
      ['Day 2', 'Munnar', 'Explore tea-country viewpoints and selected local attractions.'],
      ['Day 3', 'Munnar to Thekkady', 'Drive to Thekkady and explore the spice-growing region.'],
      ['Day 4', 'Thekkady to Alleppey', 'Travel to Alleppey and board a houseboat only if separately confirmed.'],
      ['Day 5', 'Alleppey to Kochi', 'Enjoy the backwater area before returning towards Kochi.'],
      ['Day 6', 'Departure', 'Transfer to the airport or railway station.']
    ]
  },
  {
    id: 'uttarakhand',
    name: 'Uttarakhand Mountain Break',
    region: 'Uttarakhand',
    duration: '6 days / 5 nights',
    route: 'Dehradun · Mussoorie · Rishikesh · Haridwar',
    note: 'A mix of hill views and riverside towns; can be adjusted for a quieter or more activity-focused holiday.',
    days: [
      ['Day 1', 'Arrive in Dehradun', 'Meet and transfer to Mussoorie.'],
      ['Day 2', 'Mussoorie', 'Explore the town, viewpoints and nearby waterfalls where accessible.'],
      ['Day 3', 'Mussoorie to Rishikesh', 'Drive to Rishikesh and explore the riverside area.'],
      ['Day 4', 'Rishikesh', 'Choose local sightseeing or pre-booked activities with licensed operators.'],
      ['Day 5', 'Haridwar', 'Visit Haridwar and attend the Ganga Aarti if timings permit.'],
      ['Day 6', 'Departure', 'Transfer to Dehradun or the agreed drop-off point.']
    ]
  },
  {
    id: 'rajasthan',
    name: 'Rajasthan Heritage Trail',
    region: 'Rajasthan',
    duration: '5 days / 4 nights',
    route: 'Jaipur · Ajmer · Pushkar',
    note: 'A short heritage-focused trip with forts, old-city landmarks and the Pushkar area.',
    days: [
      ['Day 1', 'Jaipur arrival', 'Explore the old city and Hawa Mahal area.'],
      ['Day 2', 'Jaipur heritage', 'Visit Amber Fort, City Palace and Jantar Mantar, subject to opening hours.'],
      ['Day 3', 'Jaipur to Ajmer and Pushkar', 'Travel to Ajmer and continue to Pushkar.'],
      ['Day 4', 'Pushkar', 'Explore Pushkar Lake, the market and nearby sights.'],
      ['Day 5', 'Departure', 'Return to Jaipur for onward travel.']
    ]
  },
  {
    id: 'goa',
    name: 'Goa Coastal Getaway',
    region: 'Goa',
    duration: '4 days / 3 nights',
    route: 'North Goa · Panaji · South Goa',
    note: 'A relaxed coastal outline that can be tailored around beaches, heritage or family time.',
    days: [
      ['Day 1', 'Arrive in Goa', 'Transfer to your selected stay area and enjoy the nearby beach.'],
      ['Day 2', 'North Goa', 'Explore selected beaches, Fort Aguada area and local markets.'],
      ['Day 3', 'Panaji and South Goa', 'Explore Panaji and choose a South Goa beach or heritage stop.'],
      ['Day 4', 'Departure', 'Transfer to the airport or railway station.']
    ]
  }
];


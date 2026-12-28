// Destination directory used by the trip planner. Add a place by adding its name to a list.
export const PLACES: Record<string, string[]> = {
  'Shimla district': ['Shimla', 'Kufri', 'Fagu', 'Mashobra', 'Naldehra', 'Narkanda', 'Theog', 'Kotkhai', 'Rohru', 'Chanshal Pass', 'Rampur', 'Sarahan', 'Jubbal', 'Hatkoti'],
  'Kullu district': ['Manali', 'Old Manali', 'Kullu', 'Naggar', 'Solang Valley', 'Vashisht', 'Bhuntar', 'Kasol', 'Tosh', 'Chalal', 'Manikaran', 'Kheerganga', 'Malana', 'Jibhi', 'Banjar', 'Tirthan Valley', 'Shoja', 'Jalori Pass', 'Sainj'],
  'Kinnaur district': ['Kalpa', 'Reckong Peo', 'Sangla', 'Chitkul', 'Rakchham', 'Nako', 'Pooh'],
  'Lahaul and Spiti district': ['Kaza', 'Tabo', 'Dhankar', 'Key Monastery', 'Langza', 'Hikkim', 'Komic', 'Kibber', 'Chicham Bridge', 'Pin Valley', 'Mudh Village', 'Chandratal', 'Sissu', 'Keylong', 'Jispa', 'Udaipur (Lahaul)', 'Trilokinath'],
  'Kangra district': ['Dharamshala', 'McLeod Ganj', 'Dharamkot', 'Bhagsu Nag', 'Naddi', 'Triund', 'Palampur', 'Bir', 'Billing', 'Baijnath', 'Andretta', 'Kangra', 'Masroor', 'Jwala Ji', 'Chamunda Devi'],
  'Chamba district': ['Dalhousie', 'Khajjiar', 'Chamba', 'Kalatop', 'Dainkund', 'Bharmour', 'Pangi Valley', 'Sach Pass', 'Manimahesh'],
  'Mandi district': ['Mandi', 'Rewalsar', 'Prashar Lake', 'Barot', 'Jogindernagar', 'Janjehli', 'Shikari Devi', 'Karsog', 'Tattapani'],
  'Solan district': ['Solan', 'Kasauli', 'Chail', 'Barog', 'Dagshai', 'Parwanoo', 'Arki'],
  'Sirmaur district': ['Nahan', 'Renuka Ji', 'Paonta Sahib', 'Haripurdhar', 'Churdhar', 'Rajgarh'],
  'Bilaspur, Hamirpur and Una': ['Bilaspur', 'Naina Devi', 'Sujanpur Tira', 'Nadaun', 'Deotsidh', 'Chintpurni'],
  'Jammu, Kashmir and Ladakh': ['Srinagar', 'Gulmarg', 'Pahalgam', 'Sonamarg', 'Leh', 'Nubra Valley', 'Pangong Lake', 'Kargil'],
  'Punjab, Chandigarh and Delhi NCR': ['Amritsar', 'Ludhiana', 'Jalandhar', 'Patiala', 'Bathinda', 'Chandigarh', 'Delhi', 'Gurugram', 'Noida', 'Ghaziabad', 'Faridabad', 'Ambala'],
  'Uttarakhand': ['Mussoorie', 'Rishikesh', 'Haridwar', 'Nainital', 'Auli', 'Dehradun'],
  'Rajasthan': ['Jaipur', 'Udaipur', 'Jodhpur', 'Jaisalmer', 'Bikaner', 'Chittorgarh', 'Pushkar', 'Ajmer', 'Mount Abu', 'Abu Road', 'Kumbhalgarh', 'Ranthambore', 'Sam Sand Dunes'],
  'Kerala': ['Kochi', 'Munnar', 'Thekkady', 'Alleppey', 'Thiruvananthapuram'],
  'Goa': ['Goa', 'North Goa', 'South Goa', 'Panaji', 'Calangute', 'Candolim', 'Baga', 'Anjuna', 'Vagator', 'Old Goa', 'Dudhsagar', 'Grand Island', 'Dabolim', 'Mopa', 'Madgaon', 'Thivim'],
  'Uttar Pradesh': ['Varanasi', 'Sarnath', 'Ayodhya', 'Prayagraj', 'Agra', 'Kushinagar', 'Lucknow', 'Kanpur', 'Mathura', 'Vrindavan', 'Gorakhpur'],
  'Bihar': ['Bodhgaya', 'Patna', 'Rajgir', 'Nalanda'],
  'Andaman & Nicobar Islands': ['Port Blair (Sri Vijaya Puram)', 'Havelock (Swaraj Dweep)', 'Neil Island (Shaheed Dweep)', 'Ross Island (Netaji Subhas Chandra Bose Dweep)', 'North Bay'],
  'Odisha': ['Bhubaneswar', 'Puri', 'Konark', 'Chilika Lake (Satapada)', 'Gopalpur'],
  'Other major Indian cities': ['Mumbai', 'Pune', 'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bengaluru', 'Mysuru', 'Hyderabad', 'Chennai', 'Coimbatore', 'Madurai', 'Kolkata', 'Guwahati', 'Siliguri', 'Indore', 'Bhopal', 'Nagpur', 'Nashik', 'Raipur', 'Ranchi', 'Visakhapatnam'],
};
export const DESTINATION_NAMES = [...new Set(Object.values(PLACES).flat())].sort((a, b) => a.localeCompare(b));
export const REGION_OF: Record<string, string> = Object.fromEntries(Object.entries(PLACES).flatMap(([r, l]) => l.map(p => [p, r])));

export const COMBOS: { id: string; name: string; length: 'Short' | 'Medium' | 'Long'; stops: [string, number][]; seasonal?: boolean }[] = [
  { id: 'shimla-kufri', name: 'Shimla, Kufri and Fagu', length: 'Short', stops: [['Shimla', 2], ['Kufri', 0], ['Fagu', 0]] },
  { id: 'shimla-chail', name: 'Shimla, Chail and Kufri', length: 'Short', stops: [['Shimla', 1], ['Chail', 1], ['Kufri', 0]] },
  { id: 'manali-sissu', name: 'Manali, Solang Valley and Sissu', length: 'Short', stops: [['Manali', 2], ['Solang Valley', 0], ['Sissu', 0]], seasonal: true },
  { id: 'kasol-tosh', name: 'Kasol, Manikaran and Tosh', length: 'Short', stops: [['Kasol', 2], ['Manikaran', 0], ['Tosh', 0]] },
  { id: 'dharamshala', name: 'Dharamshala, McLeod Ganj and Bhagsu', length: 'Short', stops: [['Dharamshala', 1], ['McLeod Ganj', 1], ['Bhagsu Nag', 0]] },
  { id: 'dalhousie', name: 'Dalhousie, Kalatop and Khajjiar', length: 'Short', stops: [['Dalhousie', 2], ['Kalatop', 0], ['Khajjiar', 0]] },
  { id: 'jibhi', name: 'Jibhi, Shoja and Jalori Pass', length: 'Short', stops: [['Jibhi', 2], ['Shoja', 0], ['Jalori Pass', 0]], seasonal: true },
  { id: 'shimla-manali', name: 'Shimla, Kullu and Manali', length: 'Medium', stops: [['Shimla', 2], ['Kullu', 0], ['Manali', 3], ['Solang Valley', 0]] },
  { id: 'shimla-tirthan', name: 'Shimla, Narkanda, Jibhi and Tirthan', length: 'Medium', stops: [['Shimla', 2], ['Narkanda', 1], ['Jibhi', 1], ['Tirthan Valley', 1]] },
  { id: 'kinnaur', name: 'Kinnaur: Sarahan, Sangla, Chitkul and Kalpa', length: 'Medium', stops: [['Shimla', 1], ['Sarahan', 1], ['Sangla', 2], ['Chitkul', 0], ['Kalpa', 1]], seasonal: true },
  { id: 'kangra-chamba', name: 'Amritsar, Dalhousie and Dharamshala', length: 'Medium', stops: [['Amritsar', 1], ['Dalhousie', 2], ['Khajjiar', 0], ['Dharamshala', 2]] },
  { id: 'devi', name: 'Devi Darshan: Naina Devi to Chamunda', length: 'Medium', stops: [['Naina Devi', 1], ['Chintpurni', 1], ['Jwala Ji', 1], ['Chamunda Devi', 1]] },
  { id: 'spiti', name: 'Spiti Valley circuit', length: 'Long', stops: [['Kalpa', 1], ['Tabo', 1], ['Kaza', 3], ['Chandratal', 1], ['Manali', 1]], seasonal: true },
  { id: 'grand-himachal', name: 'Himachal grand circuit', length: 'Long', stops: [['Shimla', 2], ['Manali', 2], ['Dharamshala', 2], ['Dalhousie', 2]] },
];

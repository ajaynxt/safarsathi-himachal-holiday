// Where each place is: latitude, longitude, and how close the map must be before its name shows (1 is always, 4 is close up).
// To use a new place in a trip, add one line here.
export const GEO: Record<string, [number, number, number?]> = {
  Delhi: [28.61, 77.21, 1], Mumbai: [19.08, 72.88, 1], Ahmedabad: [23.02, 72.57, 1], Bengaluru: [12.97, 77.59, 1], Pune: [18.52, 73.86, 2], Hyderabad: [17.39, 78.49, 1], Chennai: [13.08, 80.27, 1], Kolkata: [22.57, 88.36, 1], Lucknow: [26.85, 80.95, 1], Chandigarh: [30.73, 76.78, 2],
  Shimla: [31.10, 77.17, 2], Kufri: [31.10, 77.27, 4], Chail: [30.97, 77.20, 4], Narkanda: [31.26, 77.45, 4], Manali: [32.24, 77.19, 2], 'Solang Valley': [32.32, 77.16, 4], Kullu: [31.96, 77.11, 4], Mandi: [31.71, 76.93, 3],
  Kasol: [32.01, 77.31, 3], Manikaran: [32.03, 77.35, 4], Tosh: [32.01, 77.45, 4], Jibhi: [31.60, 77.35, 4], 'Tirthan Valley': [31.64, 77.45, 4],
  Dharamshala: [32.22, 76.32, 3], 'McLeod Ganj': [32.25, 76.33, 4], Dalhousie: [32.54, 75.97, 3], Khajjiar: [32.55, 76.06, 4], Kangra: [32.10, 76.27, 4], 'Chamunda Devi': [32.15, 76.42, 4], 'Jwala Ji': [31.88, 76.32, 4], Chintpurni: [31.81, 76.08, 4], 'Naina Devi': [31.31, 76.54, 4],
  Sarahan: [31.51, 77.79, 4], Sangla: [31.42, 78.26, 3], Chitkul: [31.35, 78.44, 4], Kalpa: [31.54, 78.26, 4], Tabo: [32.09, 78.38, 4], Kaza: [32.23, 78.07, 3], Chandratal: [32.48, 77.62, 4],
  Srinagar: [34.08, 74.80, 2], Gulmarg: [34.05, 74.38, 4], Pahalgam: [34.01, 75.32, 4], Leh: [34.16, 77.58, 2], 'Nubra Valley': [34.60, 77.60, 4], 'Pangong Lake': [33.90, 78.45, 3], Kargil: [34.56, 76.13, 3], Jammu: [32.73, 74.86, 2], Amritsar: [31.63, 74.87, 2],
  Dehradun: [30.32, 78.03, 2], Mussoorie: [30.46, 78.07, 4], Rishikesh: [30.09, 78.27, 4], Haridwar: [29.95, 78.16, 3], Nainital: [29.38, 79.46, 3],
  Jaipur: [26.91, 75.79, 1], Ajmer: [26.45, 74.64, 3], Pushkar: [26.49, 74.55, 4], Jodhpur: [26.24, 73.02, 2], Udaipur: [24.58, 73.71, 2], Jaisalmer: [26.91, 70.91, 2], 'Sam Sand Dunes': [26.83, 70.51, 4], Bikaner: [28.02, 73.31, 2], 'Mount Abu': [24.59, 72.71, 3], Chittorgarh: [24.88, 74.63, 3], Ranthambore: [26.02, 76.46, 3], Kumbhalgarh: [25.15, 73.58, 4],
  'North Goa': [15.55, 73.77, 4], Panaji: [15.49, 73.83, 2], 'South Goa': [15.27, 73.93, 4], Kochi: [9.97, 76.28, 2], Munnar: [10.09, 77.06, 3], Thekkady: [9.60, 77.16, 4], Alleppey: [9.50, 76.34, 4], Varanasi: [25.32, 82.97, 2], Agra: [27.18, 78.01, 3], Guwahati: [26.14, 91.74, 2],
  // Approximate destination centres, not GPS navigation or exact pickup points.
  Ayodhya: [26.80, 82.20, 2], Prayagraj: [25.44, 81.85, 2], Sarnath: [25.38, 83.02, 4], Kushinagar: [26.74, 83.89, 3],
  Bodhgaya: [24.70, 84.99, 3], Patna: [25.61, 85.14, 2], Rajgir: [25.03, 85.42, 3], Nalanda: [25.14, 85.44, 4],
  'Abu Road': [24.48, 72.78, 3], 'Old Goa': [15.50, 73.91, 4], Calangute: [15.55, 73.76, 4], Dabolim: [15.38, 73.83, 4], Mopa: [15.74, 73.86, 4],
  Madgaon: [15.27, 73.96, 3], Thivim: [15.61, 73.88, 4], Dudhsagar: [15.31, 74.31, 4], 'Grand Island': [15.35, 73.78, 4],
  Candolim: [15.52, 73.77, 4], Baga: [15.56, 73.75, 4], Anjuna: [15.58, 73.75, 4], Vagator: [15.60, 73.74, 4],
  'Port Blair (Sri Vijaya Puram)': [11.67, 92.75, 2], 'Havelock (Swaraj Dweep)': [12.03, 92.99, 3], 'Neil Island (Shaheed Dweep)': [11.83, 93.04, 3],
  'Ross Island (Netaji Subhas Chandra Bose Dweep)': [11.68, 92.76, 4], 'North Bay': [11.71, 92.75, 4],
  Bhubaneswar: [20.30, 85.82, 2], Puri: [19.81, 85.83, 3], Konark: [19.89, 86.09, 4], 'Chilika Lake (Satapada)': [19.67, 85.44, 3], Gopalpur: [19.26, 84.90, 3],
  Ludhiana: [30.90, 75.86, 2], Jalandhar: [31.33, 75.58, 2], Patiala: [30.34, 76.39, 3], Bathinda: [30.21, 74.95, 3], Ambala: [30.38, 76.78, 3],
  Gurugram: [28.46, 77.03, 3], Noida: [28.57, 77.32, 3], Ghaziabad: [28.67, 77.45, 3], Faridabad: [28.41, 77.31, 3],
  Kanpur: [26.45, 80.32, 2], Mathura: [27.49, 77.67, 3], Vrindavan: [27.58, 77.70, 4], Gorakhpur: [26.76, 83.37, 2],
  Surat: [21.17, 72.83, 2], Vadodara: [22.31, 73.18, 2], Rajkot: [22.30, 70.80, 2], Indore: [22.72, 75.86, 2], Bhopal: [23.26, 77.41, 2],
  Nagpur: [21.15, 79.08, 2], Nashik: [20.00, 73.79, 2], Raipur: [21.25, 81.63, 2], Ranchi: [23.34, 85.31, 2], Siliguri: [26.71, 88.43, 2],
  Mysuru: [12.30, 76.64, 2], Coimbatore: [11.02, 76.96, 2], Madurai: [9.93, 78.12, 2], Thiruvananthapuram: [8.52, 76.94, 2], Visakhapatnam: [17.72, 83.30, 2],

};
export const HOMES = Object.keys(GEO).sort((a, b) => a.localeCompare(b));
// Road kilometres between two stops of a Rajasthan tour, approximate.
const LEGS: [string, string, number][] = [['Jaipur', 'Pushkar', 145], ['Jaipur', 'Ranthambore', 160], ['Jaipur', 'Agra', 240], ['Delhi', 'Agra', 230], ['Jaipur', 'Jodhpur', 340], ['Jaipur', 'Bikaner', 335], ['Jaipur', 'Udaipur', 395], ['Bikaner', 'Jaisalmer', 330], ['Jodhpur', 'Jaisalmer', 285], ['Jaisalmer', 'Sam Sand Dunes', 42], ['Jodhpur', 'Sam Sand Dunes', 325], ['Jodhpur', 'Udaipur', 250], ['Jodhpur', 'Mount Abu', 265], ['Udaipur', 'Mount Abu', 165], ['Udaipur', 'Chittorgarh', 115], ['Udaipur', 'Pushkar', 280], ['Pushkar', 'Jodhpur', 185], ['Pushkar', 'Ranthambore', 290], ['Udaipur', 'Kumbhalgarh', 85]];
export const roadKm = (a: string, b: string) => { const l = LEGS.find(([x, y]) => (x === a && y === b) || (x === b && y === a)); if (!l) throw new Error(`Add the road distance from ${a} to ${b} in src/data/geo.ts`); return l[2]; };

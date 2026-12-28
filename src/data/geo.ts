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
  Jaipur: [26.91, 75.79, 1], Ajmer: [26.45, 74.64, 3], Pushkar: [26.49, 74.55, 4], Jodhpur: [26.24, 73.02, 2], Udaipur: [24.58, 73.71, 2], Jaisalmer: [26.91, 70.91, 2],
  'North Goa': [15.55, 73.77, 4], Panaji: [15.49, 73.83, 2], 'South Goa': [15.27, 73.93, 4], Kochi: [9.97, 76.28, 2], Munnar: [10.09, 77.06, 3], Thekkady: [9.60, 77.16, 4], Alleppey: [9.50, 76.34, 4], Varanasi: [25.32, 82.97, 2], Agra: [27.18, 78.01, 3], Guwahati: [26.14, 91.74, 2],
};
export const HOMES = ['Delhi', 'Mumbai', 'Ahmedabad', 'Bengaluru', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata', 'Lucknow'];

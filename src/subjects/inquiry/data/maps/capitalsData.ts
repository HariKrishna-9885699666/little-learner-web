export interface IndiaRegionInfo {
  id: string;
  name: string;
  capital: string;
  region: 'North' | 'South' | 'East' | 'West' | 'Central' | 'Northeast' | 'UT';
  kind: 'State' | 'UT';
  fact: string;
}

export interface WorldCountryInfo {
  id: string;
  name: string;
  capital: string;
  continent: 'Asia' | 'Europe' | 'North America' | 'South America' | 'Africa' | 'Oceania';
}

/**
 * All 28 Indian States + Union Territories mapped to SVG path IDs in `indiaPaths.json`.
 */
export const INDIA_REGIONS: Record<string, IndiaRegionInfo> = {
  ap: { id: 'ap', name: 'Andhra Pradesh', capital: 'Amaravati', region: 'South', kind: 'State', fact: 'Known as the "Rice Bowl of India" along the Bay of Bengal coast.' },
  ar: { id: 'ar', name: 'Arunachal Pradesh', capital: 'Itanagar', region: 'Northeast', kind: 'State', fact: 'Called the "Land of the Rising Sun" — the sun rises here first in India!' },
  as: { id: 'as', name: 'Assam', capital: 'Dispur', region: 'Northeast', kind: 'State', fact: 'Famous for Assam tea gardens and one-horned rhinoceroses in Kaziranga.' },
  br: { id: 'br', name: 'Bihar', capital: 'Patna', region: 'East', kind: 'State', fact: 'Home to ancient Nalanda University and Bodh Gaya.' },
  ct: { id: 'ct', name: 'Chhattisgarh', capital: 'Raipur', region: 'Central', kind: 'State', fact: 'Rich in forests, waterfalls like Chitrakote, and minerals.' },
  ga: { id: 'ga', name: 'Goa', capital: 'Panaji', region: 'West', kind: 'State', fact: 'India’s smallest state by area, famous for sunny beaches on the Arabian Sea.' },
  gj: { id: 'gj', name: 'Gujarat', capital: 'Gandhinagar', region: 'West', kind: 'State', fact: 'Home to Asiatic lions in Gir Forest and the Statue of Unity.' },
  hr: { id: 'hr', name: 'Haryana', capital: 'Chandigarh', region: 'North', kind: 'State', fact: 'Shares its planned capital Chandigarh with Punjab.' },
  hp: { id: 'hp', name: 'Himachal Pradesh', capital: 'Shimla', region: 'North', kind: 'State', fact: 'A Himalayan mountain state famous for apple orchards and snow peaks.' },
  jh: { id: 'jh', name: 'Jharkhand', capital: 'Ranchi', region: 'East', kind: 'State', fact: 'Called the "Land of Forests" and rich in coal and iron ore.' },
  ka: { id: 'ka', name: 'Karnataka', capital: 'Bengaluru', region: 'South', kind: 'State', fact: 'Bengaluru is India’s Garden City and technology capital.' },
  kl: { id: 'kl', name: 'Kerala', capital: 'Thiruvananthapuram', region: 'South', kind: 'State', fact: 'Known for serene backwaters, coconut palms, and high literacy.' },
  mp: { id: 'mp', name: 'Madhya Pradesh', capital: 'Bhopal', region: 'Central', kind: 'State', fact: 'Called the "Heart of India" and famous for tiger reserves like Kanha.' },
  mh: { id: 'mh', name: 'Maharashtra', capital: 'Mumbai', region: 'West', kind: 'State', fact: 'Mumbai is India’s financial capital and home to the Gateway of India.' },
  mn: { id: 'mn', name: 'Manipur', capital: 'Imphal', region: 'Northeast', kind: 'State', fact: 'Home to Loktak Lake, the world’s only floating national park!' },
  ml: { id: 'ml', name: 'Meghalaya', capital: 'Shillong', region: 'Northeast', kind: 'State', fact: 'Means "Abode of Clouds" — Mawsynram here is the wettest place on Earth!' },
  mz: { id: 'mz', name: 'Mizoram', capital: 'Aizawl', region: 'Northeast', kind: 'State', fact: 'A scenic hilly state in Northeast India known for bamboo dance (Cheraw).' },
  nl: { id: 'nl', name: 'Nagaland', capital: 'Kohima', region: 'Northeast', kind: 'State', fact: 'Famous for the colourful Hornbill Festival and green mountain hills.' },
  or: { id: 'or', name: 'Odisha', capital: 'Bhubaneswar', region: 'East', kind: 'State', fact: 'Home to the Sun Temple at Konark and Chilika Lake.' },
  pb: { id: 'pb', name: 'Punjab', capital: 'Chandigarh', region: 'North', kind: 'State', fact: 'Means "Land of Five Rivers" and home to the Golden Temple in Amritsar.' },
  rj: { id: 'rj', name: 'Rajasthan', capital: 'Jaipur', region: 'West', kind: 'State', fact: 'India’s largest state by area; Jaipur is famously called the "Pink City".' },
  sk: { id: 'sk', name: 'Sikkim', capital: 'Gangtok', region: 'Northeast', kind: 'State', fact: 'A peaceful Himalayan state home to Mount Kanchenjunga.' },
  tn: { id: 'tn', name: 'Tamil Nadu', capital: 'Chennai', region: 'South', kind: 'State', fact: 'Famous for ancient temples, Bharatanatyam dance, and Marina Beach.' },
  tg: { id: 'tg', name: 'Telangana', capital: 'Hyderabad', region: 'South', kind: 'State', fact: 'Hyderabad is famous for Charminar, Golconda Fort, and pearls.' },
  tr: { id: 'tr', name: 'Tripura', capital: 'Agartala', region: 'Northeast', kind: 'State', fact: 'Known for Ujjayanta Palace, bamboo crafts, and green hills.' },
  up: { id: 'up', name: 'Uttar Pradesh', capital: 'Lucknow', region: 'North', kind: 'State', fact: 'India’s most populous state and home to the Taj Mahal in Agra.' },
  ut: { id: 'ut', name: 'Uttarakhand', capital: 'Dehradun', region: 'North', kind: 'State', fact: 'Where the sacred Ganga and Yamuna rivers begin in the Himalayas.' },
  wb: { id: 'wb', name: 'West Bengal', capital: 'Kolkata', region: 'East', kind: 'State', fact: 'Home to Howrah Bridge, Sundarbans Royal Bengal tigers, and Darjeeling tea.' },
  // Union Territories
  dl: { id: 'dl', name: 'Delhi (NCT)', capital: 'New Delhi', region: 'UT', kind: 'UT', fact: 'New Delhi is the capital of India, home to Parliament and India Gate.' },
  jk: { id: 'jk', name: 'Jammu & Kashmir · Ladakh', capital: 'Srinagar / Jammu · Leh', region: 'UT', kind: 'UT', fact: 'Two Himalayan Union Territories: J&K (Srinagar in summer, Jammu in winter) and Ladakh (Leh).' },
  ch: { id: 'ch', name: 'Chandigarh', capital: 'Chandigarh', region: 'UT', kind: 'UT', fact: 'A well-planned Union Territory that serves as capital for both Punjab and Haryana.' },
  py: { id: 'py', name: 'Puducherry', capital: 'Puducherry', region: 'UT', kind: 'UT', fact: 'A charming coastal Union Territory known for its French Quarter.' },
  an: { id: 'an', name: 'Andaman & Nicobar Islands', capital: 'Sri Vijaya Puram (Port Blair)', region: 'UT', kind: 'UT', fact: 'An archipelago of over 500 tropical islands in the Bay of Bengal.' },
  ld: { id: 'ld', name: 'Lakshadweep', capital: 'Kavaratti', region: 'UT', kind: 'UT', fact: 'India’s smallest Union Territory, made of coral islands in the Arabian Sea.' },
  dn: { id: 'dn', name: 'Dadra & Nagar Haveli and Daman & Diu', capital: 'Daman', region: 'UT', kind: 'UT', fact: 'Coastal Union Territory in western India near Gujarat and Maharashtra.' },
  dd: { id: 'dd', name: 'Daman & Diu (DNHDD)', capital: 'Daman', region: 'UT', kind: 'UT', fact: 'Merged with Dadra & Nagar Haveli into one Union Territory with capital Daman.' },
};

export const INDIA_REGION_LIST: IndiaRegionInfo[] = Object.values(INDIA_REGIONS)
  .filter((r) => r.id !== 'dd') // Merged with dn
  .sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'State' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

/**
 * World sovereign countries & capitals mapped to ISO-2 codes in `worldPaths.json`.
 */
export const WORLD_COUNTRIES: Record<string, WorldCountryInfo> = {
  // Asia
  in: { id: 'in', name: 'India', capital: 'New Delhi', continent: 'Asia' },
  cn: { id: 'cn', name: 'China', capital: 'Beijing', continent: 'Asia' },
  jp: { id: 'jp', name: 'Japan', capital: 'Tokyo', continent: 'Asia' },
  kr: { id: 'kr', name: 'South Korea', capital: 'Seoul', continent: 'Asia' },
  kp: { id: 'kp', name: 'North Korea', capital: 'Pyongyang', continent: 'Asia' },
  np: { id: 'np', name: 'Nepal', capital: 'Kathmandu', continent: 'Asia' },
  bt: { id: 'bt', name: 'Bhutan', capital: 'Thimphu', continent: 'Asia' },
  bd: { id: 'bd', name: 'Bangladesh', capital: 'Dhaka', continent: 'Asia' },
  lk: { id: 'lk', name: 'Sri Lanka', capital: 'Sri Jayawardenepura Kotte', continent: 'Asia' },
  pk: { id: 'pk', name: 'Pakistan', capital: 'Islamabad', continent: 'Asia' },
  af: { id: 'af', name: 'Afghanistan', capital: 'Kabul', continent: 'Asia' },
  mv: { id: 'mv', name: 'Maldives', capital: 'Malé', continent: 'Asia' },
  mm: { id: 'mm', name: 'Myanmar', capital: 'Naypyidaw', continent: 'Asia' },
  th: { id: 'th', name: 'Thailand', capital: 'Bangkok', continent: 'Asia' },
  vn: { id: 'vn', name: 'Vietnam', capital: 'Hanoi', continent: 'Asia' },
  my: { id: 'my', name: 'Malaysia', capital: 'Kuala Lumpur', continent: 'Asia' },
  sg: { id: 'sg', name: 'Singapore', capital: 'Singapore', continent: 'Asia' },
  id: { id: 'id', name: 'Indonesia', capital: 'Jakarta', continent: 'Asia' },
  ph: { id: 'ph', name: 'Philippines', capital: 'Manila', continent: 'Asia' },
  kh: { id: 'kh', name: 'Cambodia', capital: 'Phnom Penh', continent: 'Asia' },
  la: { id: 'la', name: 'Laos', capital: 'Vientiane', continent: 'Asia' },
  mn: { id: 'mn', name: 'Mongolia', capital: 'Ulaanbaatar', continent: 'Asia' },
  kz: { id: 'kz', name: 'Kazakhstan', capital: 'Astana', continent: 'Asia' },
  uz: { id: 'uz', name: 'Uzbekistan', capital: 'Tashkent', continent: 'Asia' },
  sa: { id: 'sa', name: 'Saudi Arabia', capital: 'Riyadh', continent: 'Asia' },
  ae: { id: 'ae', name: 'United Arab Emirates', capital: 'Abu Dhabi', continent: 'Asia' },
  qa: { id: 'qa', name: 'Qatar', capital: 'Doha', continent: 'Asia' },
  om: { id: 'om', name: 'Oman', capital: 'Muscat', continent: 'Asia' },
  kw: { id: 'kw', name: 'Kuwait', capital: 'Kuwait City', continent: 'Asia' },
  ir: { id: 'ir', name: 'Iran', capital: 'Tehran', continent: 'Asia' },
  iq: { id: 'iq', name: 'Iraq', capital: 'Baghdad', continent: 'Asia' },
  il: { id: 'il', name: 'Israel', capital: 'Jerusalem', continent: 'Asia' },
  jo: { id: 'jo', name: 'Jordan', capital: 'Amman', continent: 'Asia' },
  tr: { id: 'tr', name: 'Turkey', capital: 'Ankara', continent: 'Asia' },
  ye: { id: 'ye', name: 'Yemen', capital: "Sana'a", continent: 'Asia' },
  sy: { id: 'sy', name: 'Syria', capital: 'Damascus', continent: 'Asia' },
  // Europe
  gb: { id: 'gb', name: 'United Kingdom', capital: 'London', continent: 'Europe' },
  ie: { id: 'ie', name: 'Ireland', capital: 'Dublin', continent: 'Europe' },
  fr: { id: 'fr', name: 'France', capital: 'Paris', continent: 'Europe' },
  de: { id: 'de', name: 'Germany', capital: 'Berlin', continent: 'Europe' },
  it: { id: 'it', name: 'Italy', capital: 'Rome', continent: 'Europe' },
  es: { id: 'es', name: 'Spain', capital: 'Madrid', continent: 'Europe' },
  pt: { id: 'pt', name: 'Portugal', capital: 'Lisbon', continent: 'Europe' },
  nl: { id: 'nl', name: 'Netherlands', capital: 'Amsterdam', continent: 'Europe' },
  be: { id: 'be', name: 'Belgium', capital: 'Brussels', continent: 'Europe' },
  ch: { id: 'ch', name: 'Switzerland', capital: 'Bern', continent: 'Europe' },
  at: { id: 'at', name: 'Austria', capital: 'Vienna', continent: 'Europe' },
  pl: { id: 'pl', name: 'Poland', capital: 'Warsaw', continent: 'Europe' },
  cz: { id: 'cz', name: 'Czechia', capital: 'Prague', continent: 'Europe' },
  hu: { id: 'hu', name: 'Hungary', capital: 'Budapest', continent: 'Europe' },
  gr: { id: 'gr', name: 'Greece', capital: 'Athens', continent: 'Europe' },
  se: { id: 'se', name: 'Sweden', capital: 'Stockholm', continent: 'Europe' },
  no: { id: 'no', name: 'Norway', capital: 'Oslo', continent: 'Europe' },
  fi: { id: 'fi', name: 'Finland', capital: 'Helsinki', continent: 'Europe' },
  dk: { id: 'dk', name: 'Denmark', capital: 'Copenhagen', continent: 'Europe' },
  is: { id: 'is', name: 'Iceland', capital: 'Reykjavík', continent: 'Europe' },
  ru: { id: 'ru', name: 'Russia', capital: 'Moscow', continent: 'Europe' },
  ua: { id: 'ua', name: 'Ukraine', capital: 'Kyiv', continent: 'Europe' },
  ro: { id: 'ro', name: 'Romania', capital: 'Bucharest', continent: 'Europe' },
  bg: { id: 'bg', name: 'Bulgaria', capital: 'Sofia', continent: 'Europe' },
  hr: { id: 'hr', name: 'Croatia', capital: 'Zagreb', continent: 'Europe' },
  rs: { id: 'rs', name: 'Serbia', capital: 'Belgrade', continent: 'Europe' },
  // North America
  us: { id: 'us', name: 'United States', capital: 'Washington, D.C.', continent: 'North America' },
  ca: { id: 'ca', name: 'Canada', capital: 'Ottawa', continent: 'North America' },
  mx: { id: 'mx', name: 'Mexico', capital: 'Mexico City', continent: 'North America' },
  cu: { id: 'cu', name: 'Cuba', capital: 'Havana', continent: 'North America' },
  jm: { id: 'jm', name: 'Jamaica', capital: 'Kingston', continent: 'North America' },
  cr: { id: 'cr', name: 'Costa Rica', capital: 'San José', continent: 'North America' },
  pa: { id: 'pa', name: 'Panama', capital: 'Panama City', continent: 'North America' },
  gt: { id: 'gt', name: 'Guatemala', capital: 'Guatemala City', continent: 'North America' },
  gl: { id: 'gl', name: 'Greenland', capital: 'Nuuk', continent: 'North America' },
  // South America
  br: { id: 'br', name: 'Brazil', capital: 'Brasília', continent: 'South America' },
  ar: { id: 'ar', name: 'Argentina', capital: 'Buenos Aires', continent: 'South America' },
  cl: { id: 'cl', name: 'Chile', capital: 'Santiago', continent: 'South America' },
  co: { id: 'co', name: 'Colombia', capital: 'Bogotá', continent: 'South America' },
  pe: { id: 'pe', name: 'Peru', capital: 'Lima', continent: 'South America' },
  ve: { id: 've', name: 'Venezuela', capital: 'Caracas', continent: 'South America' },
  ec: { id: 'ec', name: 'Ecuador', capital: 'Quito', continent: 'South America' },
  bo: { id: 'bo', name: 'Bolivia', capital: 'Sucre / La Paz', continent: 'South America' },
  uy: { id: 'uy', name: 'Uruguay', capital: 'Montevideo', continent: 'South America' },
  py: { id: 'py', name: 'Paraguay', capital: 'Asunción', continent: 'South America' },
  // Africa
  eg: { id: 'eg', name: 'Egypt', capital: 'Cairo', continent: 'Africa' },
  za: { id: 'za', name: 'South Africa', capital: 'Pretoria / Cape Town', continent: 'Africa' },
  ke: { id: 'ke', name: 'Kenya', capital: 'Nairobi', continent: 'Africa' },
  ng: { id: 'ng', name: 'Nigeria', capital: 'Abuja', continent: 'Africa' },
  et: { id: 'et', name: 'Ethiopia', capital: 'Addis Ababa', continent: 'Africa' },
  tz: { id: 'tz', name: 'Tanzania', capital: 'Dodoma', continent: 'Africa' },
  ma: { id: 'ma', name: 'Morocco', capital: 'Rabat', continent: 'Africa' },
  dz: { id: 'dz', name: 'Algeria', capital: 'Algiers', continent: 'Africa' },
  tn: { id: 'tn', name: 'Tunisia', capital: 'Tunis', continent: 'Africa' },
  ly: { id: 'ly', name: 'Libya', capital: 'Tripoli', continent: 'Africa' },
  sd: { id: 'sd', name: 'Sudan', capital: 'Khartoum', continent: 'Africa' },
  gh: { id: 'gh', name: 'Ghana', capital: 'Accra', continent: 'Africa' },
  ug: { id: 'ug', name: 'Uganda', capital: 'Kampala', continent: 'Africa' },
  zw: { id: 'zw', name: 'Zimbabwe', capital: 'Harare', continent: 'Africa' },
  zm: { id: 'zm', name: 'Zambia', capital: 'Lusaka', continent: 'Africa' },
  na: { id: 'na', name: 'Namibia', capital: 'Windhoek', continent: 'Africa' },
  bw: { id: 'bw', name: 'Botswana', capital: 'Gaborone', continent: 'Africa' },
  mg: { id: 'mg', name: 'Madagascar', capital: 'Antananarivo', continent: 'Africa' },
  cd: { id: 'cd', name: 'DR Congo', capital: 'Kinshasa', continent: 'Africa' },
  ao: { id: 'ao', name: 'Angola', capital: 'Luanda', continent: 'Africa' },
  mz: { id: 'mz', name: 'Mozambique', capital: 'Maputo', continent: 'Africa' },
  sn: { id: 'sn', name: 'Senegal', capital: 'Dakar', continent: 'Africa' },
  // Oceania
  au: { id: 'au', name: 'Australia', capital: 'Canberra', continent: 'Oceania' },
  nz: { id: 'nz', name: 'New Zealand', capital: 'Wellington', continent: 'Oceania' },
  pg: { id: 'pg', name: 'Papua New Guinea', capital: 'Port Moresby', continent: 'Oceania' },
  fj: { id: 'fj', name: 'Fiji', capital: 'Suva', continent: 'Oceania' },
};

export const WORLD_COUNTRY_LIST: WorldCountryInfo[] = Object.values(WORLD_COUNTRIES).sort((a, b) =>
  a.name.localeCompare(b.name),
);

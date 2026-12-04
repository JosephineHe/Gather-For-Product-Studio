import type { RankingVenue, VenuePhoto } from './venue-data';

type Main = { name: string; price: number };
type PriceEvidence = { source: string; mains: [Main, Main] };
type Evidence = {
  walkSeconds: number;
  price?: PriceEvidence;
  atmosphere: { points: number; reason: string; source: string };
};
type NearbyVenue = Evidence & {
  id: string; name: string; cuisine: string; address: string;
  price: PriceEvidence; highlights: string[];
  photo?: VenuePhoto;
};

const checkedOn = '2026-12-03';
export const sriPraPhaiAddress = 'SriPraPhai, 64-13 39th Ave, Woodside, NY';
export const sriPraPhaiPrice: PriceEvidence = {
  source: 'https://www.ubereats.com/store/sripraphai-thai-restaurant-woodsides/mbrHNfKpUfGEl_hiHFHmDg',
  mains: [{ name: 'Pad Thai', price: 16.75 }, { name: 'Pad See Ew', price: 16.25 }],
};

// Published Uber Eats base prices for two representative single-person mains.
// Routes use NYC address points and the FOSSGIS OpenStreetMap pedestrian router.
export const sriNearbyVenues: NearbyVenue[] = [
  {
    id: 'manaslu-cafe', name: 'Manaslu Cafe', cuisine: 'Nepalese', address: '39-06½ 64th St, Woodside, NY',
    walkSeconds: 72.7,
    price: {
      source: 'https://www.ubereats.com/store/manaslu-cafe-and-restaurant/AYowITq4XQu1pfuP42uKkg?isMatchbox=true',
      mains: [{ name: 'Manaslu Special Smoked C-Momo', price: 15.49 }, { name: 'Chicken Chow Mein', price: 12.49 }],
    },
    highlights: ['Manaslu Special Smoked C-Momo', 'Chicken Chow Mein', 'Tsampa Thukpa'],
    photo: { url: '/images/sripraphai/manaslu-gallery.jpg', alt: 'Window seating inside Manaslu Cafe', credit: 'Manaslu Cafe',
      source: { url: 'https://www.manaslucafe.com/', label: 'Manaslu Cafe gallery', checkedOn } },
    atmosphere: { points: 9, reason: 'Casual neighborhood dining at both venues. Manaslu is a compact café with a more informal setup.', source: 'https://www.manaslucafe.com/' },
  },
  {
    id: 'kathmandu-fusion-kitchen', name: 'Kathmandu Fusion Kitchen', cuisine: 'Nepalese', address: '39-26 61st St, Woodside, NY',
    walkSeconds: 325.5,
    price: {
      source: 'https://www.ubereats.com/store/kathmandu-fusion-kitchen/vl3JKRUOTVylfMkHari0EA?isMatchbox=true',
      mains: [{ name: 'Chicken Fried Thali', price: 17 }, { name: 'Chicken Thali', price: 16 }],
    },
    highlights: ['Chicken Fried Thali', 'Chicken Thali', 'Jhol Momo'],
    photo: { url: '/images/sripraphai/kathmandu-spread.jpg', alt: 'Dishes at Kathmandu Fusion Kitchen',
      credit: 'Kate Previte / The Infatuation', source: { checkedOn, label: 'The Infatuation', url: 'https://www.theinfatuation.com/new-york/reviews/kathmandu-fusion-kitchen' } },
    atmosphere: { points: 12, reason: 'Both offer a casual sit-down dinner. Kathmandu puts more emphasis on individual thali platters.', source: 'https://www.theinfatuation.com/new-york/reviews/kathmandu-fusion-kitchen' },
  },
  {
    id: 'lhasa-snack-cafe', name: 'Lhasa Snack Cafe', cuisine: 'Tibetan', address: '69-11C Roosevelt Ave, Woodside, NY',
    walkSeconds: 324.3,
    price: { source: 'https://www.ubereats.com/store/lhasa-snack-cafe-roosevelt-avens/2TYub90kQXaJ4uRNhxI0Sw',
      mains: [{ name: 'Chicken Jhol Momo', price: 11.99 }, { name: 'Chowmein', price: 12.99 }] },
    highlights: ['Chicken Jhol Momo', 'Chowmein', 'Beef Momo'],
    atmosphere: { points: 8, reason: 'Both are informal neighborhood spots. Lhasa is a small snack café centered on dumplings and noodles.', source: 'https://www.atly.com/location/LhasaSnackCafe' },
  },
  {
    id: 'momo-crave', name: 'Momo Crave', cuisine: 'Nepalese', address: '38-07 69th St, Woodside, NY',
    walkSeconds: 251.8,
    price: { source: 'https://www.ubereats.com/store/momo-crave/eN35S5YDTseu-udVlc37pA',
      mains: [{ name: 'Chilli Momo', price: 13.99 }, { name: 'Tandoori Momo', price: 13.99 }] },
    highlights: ['Chilli Momo', 'Tandoori Momo', 'Taco Momo'],
    photo: {
      url: '/images/sripraphai/momo-crave-room.jpg', alt: 'Dining room at Momo Crave', credit: 'Momo Crave',
      source: { url: 'https://momocrave.com/', label: 'Momo Crave', checkedOn },
    },
    atmosphere: { points: 9, reason: 'Both are casual sit-down options. Momo Crave has a compact dining room with a dumpling-focused menu.', source: 'https://momocrave.com/' },
  },
  {
    id: 'woodside-cafe', name: 'Woodside Cafe', cuisine: 'Irish-American', address: '60-06 Woodside Ave, Woodside, NY',
    walkSeconds: 452.7,
    price: { source: 'https://www.ubereats.com/store/woodside-cafe/tmqBVyPcR3Gz3GIw5_QtMQ',
      mains: [{ name: 'Woodside Burger', price: 18.5 }, { name: 'Shepherd’s Pie', price: 18.5 }] },
    highlights: ['Woodside Burger', 'Shepherd’s Pie', 'Bangers & Mash'],
    atmosphere: { points: 10, reason: 'Both offer sit-down neighborhood dining. Woodside Cafe is a pub-style room with a bar.', source: 'https://www.ubereats.com/store/woodside-cafe/tmqBVyPcR3Gz3GIw5_QtMQ' },
  },
  {
    id: 'tito-rads-grill', name: 'Tito Rad’s Grill', cuisine: 'Filipino', address: '49-10 Queens Blvd, Woodside, NY',
    walkSeconds: 1243,
    price: { source: 'https://apple-maps-app-clip.failover.ubereats.com/store/tito-rads-grill/VSkeeRMMTXKL7OMUPQ7d2g',
      mains: [{ name: 'Tapsilog', price: 15.95 }, { name: 'Longsilog', price: 14.95 }] },
    highlights: ['Tapsilog', 'Longsilog', 'Sizzling Sisig'],
    atmosphere: { points: 13, reason: 'Both are casual, full-service restaurants with comfort food and dishes suited to sharing.', source: 'https://www.titorads.com/' },
  },
  {
    id: 'taqueria-santa-fe-woodside', name: 'Taqueria Santa Fe', cuisine: 'Mexican', address: '47-08 47th Ave, Woodside, NY',
    walkSeconds: 1485.1,
    price: { source: 'https://www.ubereats.com/store/taqueria-santa-fe-woodside/4RyjT0izRC6iSkDMNHoBWw',
      mains: [{ name: 'Carne Asada Burrito', price: 18 }, { name: 'Grilled Chicken Burrito', price: 18 }] },
    highlights: ['Carne Asada Burrito', 'Grilled Chicken Burrito', 'Al Pastor Plato Santa Fe'],
    atmosphere: { points: 9, reason: 'Both offer casual dinner. Santa Fe has a taqueria setup with more individually plated orders.', source: 'https://www.restaurantji.com/ny/queens/taqueria-santa-fe-/' },
  },
  {
    id: 'puebla-restaurant-woodside', name: 'Puebla Restaurant', cuisine: 'Mexican', address: '39-22 61st St, Woodside, NY',
    walkSeconds: 316.9,
    price: { source: 'https://www.ubereats.com/store/puebla-restaurant-woodside/rRMBLkwbXeW23X_UN1F9CA',
      mains: [{ name: 'Carne Asada Burrito', price: 15.5 }, { name: 'Pozole', price: 18 }] },
    highlights: ['Carne Asada Burrito', 'Pozole', 'Quesadilla Al Pastor'],
    photo: { url: '/images/sripraphai/puebla-spread.webp', alt: 'A spread of dishes at Puebla Restaurant', credit: 'Puebla Restaurant on Uber Eats',
      source: { checkedOn, label: 'Uber Eats menu', url: 'https://www.ubereats.com/store/puebla-restaurant-woodside/rRMBLkwbXeW23X_UN1F9CA' } },
    atmosphere: { points: 10, reason: 'Both offer casual neighborhood dinner service. Puebla is a compact Mexican dining room.', source: 'https://www.ubereats.com/store/puebla-restaurant-woodside/rRMBLkwbXeW23X_UN1F9CA' },
  },
];

const existing: Record<string, Evidence> = {
  'saranrom-thai': {
    walkSeconds: 1170.7,
    price: { source: 'https://www.ubereats.com/store/saranrom-thai/q5GtJpgiRraU_mhLfXJaDw?isMatchbox=true',
      mains: [{ name: 'Pad Thai', price: 16.95 }, { name: 'Pad Se Ew', price: 16.95 }] },
    atmosphere: { points: 12, reason: 'Both suit a casual, family-style Thai dinner. Saranrom has a smaller indoor dining room.', source: 'https://saranromthai.com/faq/' },
  },
  'ayada-thai-elmhurst': {
    walkSeconds: 975.5,
    price: { source: 'https://www.ubereats.com/store/ayada-thai/6hHRhMpLQE2STL9QOCqZ6Q',
      mains: [{ name: 'Pad Thai', price: 19 }, { name: 'Pad See Ew', price: 19 }] },
    atmosphere: { points: 13, reason: 'Both serve casual group meals with shared dishes. SriPraPhai also offers garden seating.', source: 'https://www.theinfatuation.com/new-york/reviews/ayada-thai' },
  },
  'chao-thai': {
    walkSeconds: 1439.1,
    price: { source: 'https://www.ubereats.com/store/chao-thai/yG2CJNglUMycQPRUztZsQQ',
      mains: [{ name: 'Pad Thai', price: 15.95 }, { name: 'Pad See Eiw', price: 15.95 }] },
    atmosphere: { points: 10, reason: 'Both offer casual Thai dining. Chao Thai’s smaller dining room is better suited to a small party.', source: 'https://www.theinfatuation.com/new-york/reviews/chao-thai' },
  },
  'zaab-zaab-elmhurst': {
    walkSeconds: 940,
    atmosphere: { points: 12, reason: 'Both suit a casual group meal. Zaab Zaab has a colorful indoor dining room.', source: 'https://guide.michelin.com/en/new-york-state/queens/restaurant/zaab-zaab' },
  },
};

export const dinnerAmount = ({ mains }: PriceEvidence) =>
  Math.round((mains[0].price + mains[1].price) * 50) / 100;

export const sriEvidence = new Map<string, Evidence>([
  ...Object.entries(existing), ...sriNearbyVenues.map((venue) => [venue.id, venue] as const),
]);

export function sriSupplementalVenues(): RankingVenue[] {
  return sriNearbyVenues.map(({ id, name, cuisine, address, price, highlights, photo }) => ({
    id, name, cuisine, address, photo, neighborhood: 'Woodside',
    camis: null, coordinates: null, existingProfilePath: null,
    meals: [{
      id: 'dinner', format: 'a_la_carte', menuUrl: price.source, priceChannel: 'online_ordering',
      dishes: highlights.map((name) => ({ name, tags: [] })),
      referencePrice: { amount: dinnerAmount(price), basis: 'sample_order_per_person' },
    }],
  }));
}

export function sriDishPhoto(id: string, name: string): VenuePhoto | undefined {
  if (id === 'momo-crave') {
    const pictures: Record<string, string> = {
      'Chilli Momo': '/images/sripraphai/momo-crave-chilli.jpg',
      'Tandoori Momo': '/images/sripraphai/momo-crave-tandoori.jpg',
      'Taco Momo': '/images/sripraphai/momo-crave-taco.jpg',
    };
    const url = pictures[name];
    if (url) return { url, alt: name + ' at Momo Crave', credit: 'Momo Crave',
      source: { label: 'Momo Crave menu', url: 'https://momocrave.com/', checkedOn } };
  }
}

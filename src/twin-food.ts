import type { Photo, TwinId } from './restaurants';

export const ruleTwinFood: Partial<Record<TwinId, Photo>> = {
  softbite: {
    url: '/images/softbite/souffle.jpg', caption: 'Matcha soufflé pancakes at Softbite',
    credit: 'Softbite', source: 'https://www.softbite.us/',
  },
  'vert-frais': {
    url: '/images/vert-frais/souffle.webp', caption: 'Soufflé pancakes at Vert Frais',
    credit: 'Vert Frais', source: 'https://vertfrais.squarespace.com/',
  },
  'hi-collar': {
    url: '/images/hi-collar/hotcakes.jpg', caption: 'Hotcakes at Hi-Collar',
    credit: 'Nova Circle', source: 'https://www.novacircle.com/spots/north-america/united-states/new-york-county/new-york-county/new-york/hi-collar-60f8c3',
  },
  yopparai: {
    url: '/images/yopparai/nigiri.webp', caption: 'Nigiri at Yopparai',
    credit: 'Yopparai', source: 'https://www.yopparainyc.com/',
  },
  teruko: {
    url: '/images/teruko/menu.jpg', caption: 'Food from Teruko’s menu',
    credit: 'Hotel Chelsea', source: 'https://hotelchelsea.com/dining-and-bar/teruko',
  },
  wakuwaku: {
    url: '/images/wakuwaku/dinner.webp', caption: 'Sashimi and shared plates at WakuWaku',
    credit: 'WakuWaku', source: 'https://www.wakuwakuny.com/wakuwaku',
  },
};

const yopparaiReview = 'https://www.thebiologist.org/blog/210717-new-york-blog-may';

export const twinDishPhotos: Record<string, Record<string, Photo>> = {
  acre: {
    'Chicken karaage bento': { url: '/images/rule-of-thirds/acre-karaage.jpeg', caption: 'Chicken karaage bento at ACRE',
      credit: 'ACRE on Uber Eats', source: 'https://www.ubereats.com/store/acre/QRE601d-RherlUX_OiyfYA' },
  },
  'five-leaves': {
    'Ricotta pancakes': { url: '/images/rule-of-thirds/five-leaves-pancakes.jpg', caption: 'Ricotta pancakes at Five Leaves',
      credit: 'The Infatuation', source: 'https://www.theinfatuation.com/new-york/reviews/five-leaves' },
  },
  'nami-nori': {
    'Signature temaki set': { url: '/images/rule-of-thirds/nami-nori-temaki.jpg', caption: 'Temaki at Nami Nori Williamsburg',
      credit: 'Justin Wu / NYC Tourism', source: 'https://www.nyctourism.com/restaurants/nami-nori-williamsburg/' },
  },
  uzuki: {
    'Duck shio soba': { url: '/images/rule-of-thirds/uzuki-duck-soba.jpg', caption: 'Duck shio soba at Uzuki',
      credit: 'Forbes', source: 'https://imageio.forbes.com/specials-images/imageserve/65b82f867b84bd2c10049169/Duck-Shio-Soba-at-Uzuki-in-Kotani-s-handmade-ceramic-bowl-/0x0.jpg' },
  },
  'vert-frais': {
    'Matcha soufflé pancake': ruleTwinFood['vert-frais']!,
  },
  'hi-collar': {
    'Pork katsu sandwich': {
      url: '/images/hi-collar/katsu-sando.jpg', caption: 'Hi-Collar’s katsu sandwich',
      credit: 'Viewing NYC', source: 'https://viewing.nyc/bessies-best-japanese-tea-room-elegance-at-hi-collar-in-the-east-village/',
    },
  },
  yopparai: {
    Karaage: {
      url: '/images/yopparai/karaage.webp', caption: 'Yopparai’s karaage, on the plate at right',
      credit: 'The Biologist', source: yopparaiReview,
    },
    Tsukune: {
      url: '/images/yopparai/tsukune.webp', caption: 'Tsukune at Yopparai',
      credit: 'The Biologist', source: yopparaiReview,
    },
  },
  'rice-thief': {
    'Raw marinated white shrimp': {
      url: '/images/rice-thief/marinated-shrimp.png', caption: 'Marinated shrimp at Rice Thief',
      credit: 'Rice Thief', source: 'https://coverage-a1933870fdc99036cfa0818041d3e0b8.web.ordersave.com/',
    },
  },
  haejang: {
    'Beef bone hangover soup': {
      url: '/images/haejang/beef-bone-soup.png', caption: 'Beef bone hangover soup at Haejang',
      credit: 'Haejang', source: 'https://www.haejang.com/menu?menu=korean-delights',
    },
    'Soy-marinated raw crab': {
      url: '/images/haejang/soy-marinated-crab.png', caption: 'Soy-marinated raw crab at Haejang',
      credit: 'Haejang', source: 'https://www.haejang.com/menu?menu=korean-delights',
    },
  },
  'hahm-ji-bach': {
    'Gamja jeongol': {
      url: '/images/hahm-ji-bach/gamja-jeongol.jpg', caption: 'Gamja jeongol at Hahm Ji Bach',
      credit: 'Hahm Ji Bach', source: 'https://www.hahmjibach.com/menu/',
    },
  },
};

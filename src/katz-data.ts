export const katzName = 'Katz’s Delicatessen';
export const katzStorefront = '/images/katz/storefront.jpg';
export const katzPastrami = '/images/katz/pastrami.jpg';
export const katzMenu = 'https://katzsdelicatessen.com/store-menu';
export const katzPrice = 48.40;

export const directions = (address: string) =>
  'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(address + ', New York, NY');

export const money = (price: number) => '$' + price.toFixed(2);

export const factors = ['Dishes', 'Price', 'Location'] as const;
export type Factor = typeof factors[number];

type Twin = {
  name: string;
  area: string;
  address: string;
  camis: string;
  menu: string;
  order: string;
  price?: number;
  highlights: string[];
  dishMatches: Record<string, { reference: string; score: number; reason: string }>;
  reasons: Partial<Record<Factor, string>>;
};

export const twins: Record<string, Twin> = {
  'sarges': {
    name: 'Sarge’s Delicatessen & Diner', area: 'Murray Hill', address: '548 Third Ave', camis: '41521807',
    menu: 'https://sargesdeli.com/assets/uploads_general/Sarges_MainMenu.pdf',
    order: 'Pastrami sandwich and three potato pancakes', price: 46.90,
    highlights: ['Pastrami sandwich', 'Potato pancakes', 'Corned beef Reuben'],
    dishMatches: {
      'Pastrami sandwich': { reference: 'Katz’s Pastrami', score: 100, reason: 'Both are classic New York deli sandwiches built around hot pastrami.' },
      'Potato pancakes': { reference: 'Potato latkes', score: 100, reason: 'Both serve fried potato pancakes with sour cream and applesauce.' },
      'Corned beef Reuben': { reference: 'Corned beef Reuben', score: 100, reason: 'Both use corned beef, Swiss, sauerkraut, and Russian dressing. Sarge’s serves its version open-faced.' },
    },
    reasons: { Dishes: 'Classic deli pastrami and three potato pancakes match both parts of the Katz’s order.', Price: 'The same sandwich-and-three-pancake order is $1.50 less at this classic deli and diner.' },
  },
  'sp-lunch': {
    name: 'S&P Lunch', area: 'Flatiron', address: '174 Fifth Ave', camis: '50125513',
    menu: 'https://sandwich.place/src/spmenu.pdf',
    order: 'Pastrami on rye with mustard and potato latkes', price: 32,
    highlights: ['Pastrami on rye', 'Potato latkes', 'The S&P Regular'],
    dishMatches: {
      'Pastrami on rye': { reference: 'Katz’s Pastrami', score: 100, reason: 'Both serve New York deli pastrami on rye.' },
      'Potato latkes': { reference: 'Potato latkes', score: 100, reason: 'Both serve fried potato pancakes.' },
    },
    reasons: { Dishes: 'Pastrami on rye and potato latkes cover both parts of the Katz’s order at a classic lunch counter.' },
  },
  'rex': {
    name: 'REX Rivington', area: 'Lower East Side', address: '126 Rivington St', camis: '50162490',
    menu: 'https://rex-nyc.com/rivington/',
    order: 'Pastrami sandwich only', price: 16,
    highlights: ['Pastrami sandwich', 'Cuban sandwich', 'Chopped cheese'],
    dishMatches: {
      'Pastrami sandwich': { reference: 'Katz’s Pastrami', score: 75, reason: 'Both use beef pastrami. REX adds provolone, vegetables, and honey mustard on sour country bread.' },
    },
    reasons: { Dishes: 'Thin-cut pastrami comes with provolone, vegetables, and honey mustard on sour country bread.', Location: 'Stay in the Lower East Side and still get a beef pastrami sandwich.' },
  },
  'pj-bernstein': {
    name: 'P.J. Bernstein', area: 'Upper East Side', address: '1215 Third Ave', camis: '40376718',
    menu: 'https://pjbernstein.com/InHouseMenu3.pdf',
    order: 'Pastrami sandwich and three potato latkes · October 2024 posted menu', price: 43.64,
    highlights: ['Lucky Latke', 'Matzo ball soup', 'Classic Reuben'],
    dishMatches: {
      'Lucky Latke': { reference: 'Potato latkes', score: 75, reason: 'Both feature fried potato pancakes. The Lucky Latke uses them as the outside of a meat sandwich.' },
      'Matzo ball soup': { reference: 'Matzo ball soup', score: 100, reason: 'Both serve the classic deli soup with matzo balls.' },
      'Classic Reuben': { reference: 'Corned beef Reuben', score: 100, reason: 'The corned beef option shares the core Reuben ingredients. P.J. Bernstein serves it open-faced.' },
    },
    reasons: { Price: 'The posted in-house menu prices a pastrami sandwich and three latkes $4.76 below Katz’s.' },
  },
  '2nd-ave-deli': {
    name: '2nd Ave Deli', area: 'Murray Hill', address: '162 E 33rd St', camis: '41288201',
    menu: 'https://2ndavedeli.com/menus/dine-in-take-out/',
    order: 'Hot pastrami sandwich and three potato pancakes', price: 51.90,
    highlights: ['Hot pastrami', 'Potato pancakes', 'Hot corned beef'],
    dishMatches: {
      'Hot pastrami': { reference: 'Katz’s Pastrami', score: 100, reason: 'Both serve a hot deli pastrami sandwich.' },
      'Potato pancakes': { reference: 'Potato latkes', score: 100, reason: 'Both serve fried potato pancakes.' },
      'Hot corned beef': { reference: 'Katz’s Corned Beef', score: 100, reason: 'Both serve a classic hot corned beef sandwich.' },
    },
    reasons: {
      Dishes: 'The hot pastrami sandwich and classic potato pancakes match both parts of the Katz’s order.',
      Price: 'The same sandwich and three pancakes cost $3.50 more than the Katz’s sample order.',
    },
  },
  'russ-and-daughters': {
    name: 'Russ & Daughters Cafe', area: 'Lower East Side', address: '127 Orchard St', camis: '50009513',
    menu: 'https://www.russanddaughterscafe.com/',
    order: 'Pastrami-cured salmon on a pretzel bagel and potato latkes', price: 41,
    highlights: ['Pastrami Russ', 'Bagel and lox', 'Potato latkes'],
    dishMatches: {
      'Pastrami Russ': { reference: 'Bagel, Lox, Cream Cheese', score: 75, reason: 'Both pair cured salmon with a bagel. The Pastrami Russ uses pastrami-cured salmon and a pretzel bagel.' },
      'Bagel and lox': { reference: 'Bagel, Lox, Cream Cheese', score: 100, reason: 'Both serve the classic combination of a bagel and lox.' },
      'Potato latkes': { reference: 'Potato latkes', score: 100, reason: 'Both serve fried potato pancakes.' },
    },
    reasons: { Location: 'The Orchard Street café offers sit-down Jewish comfort food in the Lower East Side.' },
  },
  'kossars': {
    name: 'Kossar’s Bagels & Bialys', area: 'Lower East Side', address: '367 Grand St', camis: '50078532',
    menu: 'https://kossars.com/new-york-lower-east-side-kossar-s-bagels-and-bialys-main-food-menu',
    order: 'A bagel or bialy with smoked fish or deli salad',
    highlights: ['Bagels and bialys', 'Smoked whitefish salad', 'Eastern Nova sandwich'],
    dishMatches: {
      'Bagels and bialys': { reference: 'Bagel and Cream Cheese', score: 50, reason: 'Both offer New York bagels. Kossar’s also offers bialys and a wider choice of toppings.' },
      'Eastern Nova sandwich': { reference: 'Bagel, Lox, Cream Cheese', score: 75, reason: 'Both pair cured salmon with a bagel. Kossar’s version uses Eastern Nova.' },
    },
    reasons: { Location: 'A casual bagel and bialy shop on Grand Street in the same neighborhood.' },
  },
};

export const dishGroups = [
  { label: 'Starters & sides', dishes: [
    { name: 'Matzo ball soup', price: 10.95, text: 'Classic deli soup with a matzo ball.',
      photo: '/images/katz/matzo-ball-soup.jpg', source: 'https://katzsdelicatessen.com/matzoh-ball-soup-quart.html', credit: 'Katz’s Delicatessen' },
    { name: 'Potato latkes', price: 17.45, text: 'Three potato pancakes with sour cream and applesauce. Photo shows Katz’s mini latkes.',
      photo: '/images/katz/potato-latkes.jpg', source: 'https://katzsdelicatessen.com/mini-latkes.html', credit: 'Katz’s Delicatessen' },
  ] },
  { label: 'Sandwiches & mains', dishes: [
    { name: 'Katz’s Pastrami', price: 30.95, text: 'Hand-carved smoked pastrami. The featured dish in the prototype’s diner sample.',
      photo: katzPastrami, source: 'https://commons.wikimedia.org/wiki/File:Pastrami_Sandwich.jpg', credit: 'Zheng Zhou', license: '4.0' },
    { name: 'Corned beef Reuben', price: 31.95, text: 'Corned beef, Swiss, sauerkraut, and Russian dressing.',
      photo: '/images/katz/reuben.jpg', source: 'https://localmenu.katzsdelicatessen.com/menu-and-local/katzs%20reuben.html', credit: 'Katz’s Delicatessen' },
  ] },
  { label: 'Desserts', dishes: [
    { name: 'New York cheesecake', price: 7.95, text: 'Creamy New York cheesecake. Fruit topping is available for an extra dollar.',
      photo: '/images/katz/cheesecake.jpg', source: 'https://localmenu.katzsdelicatessen.com/menu-and-local/katz-s-cheesecake.html', credit: 'Katz’s Delicatessen' },
  ] },
  { label: 'Drinks', dishes: [
    { name: 'New York egg cream', price: 6.95, text: 'Milk and seltzer with chocolate or vanilla syrup.',
      photo: '/images/katz/egg-cream.webp', source: 'https://www.ijustwanttoeat.com/post/restaurant-review/katzs-delicatessen-in-nyc-ny', credit: 'I Just Want To Eat!' },
  ] },
];

export const reviewLinks = [
  'https://www.tripadvisor.co.uk/ShowUserReviews-g60763-d425787-r1078562591-Katz_s_Deli-New_York_City_New_York.html',
  'https://www.tripadvisor.co.uk/ShowUserReviews-g60763-d425787-r1080457455-Katz_s_Deli-New_York_City_New_York.html',
  'https://www.tripadvisor.co.uk/ShowUserReviews-g60763-d425787-r1081369451-Katz_s_Deli-New_York_City_New_York.html',
];


export type TwinPhoto = { url: string; alt: string; source: string; credit: string; license?: string; note?: string };

export const katzTwinFood: Partial<Record<string, TwinPhoto[]>> = {
  sarges: [
    { url: '/images/sarges/classic-pastrami.jpg', alt: 'Pastrami sandwich at Sarge’s', source: 'https://sargesdeli.com/gallery', credit: 'Sarge’s' },
    { url: '/images/sarges/potato-pancakes.jpg', alt: 'Potato pancakes at Sarge’s', source: 'https://sargesdeli.com/gallery', credit: 'Sarge’s' },
    { url: '/images/sarges/reuben.jpg', alt: 'Open-faced Reuben at Sarge’s', source: 'https://sargesdeli.com/gallery', credit: 'Sarge’s' },
  ],
  'sp-lunch': [
    { url: '/images/sp-lunch/pastrami.jpg', alt: 'Pastrami sandwich at S&P Lunch', source: 'https://ny.eater.com/2022/10/26/23422337/best-pastrami-sandwiches-prices-review-s-p-nyc-restaurants', credit: 'Eater NY' },
  ],
  'russ-and-daughters': [
    {
      url: '/images/russ-and-daughters/pastrami-russ.jpg', alt: 'Pastrami Russ photographed for Russ & Daughters’ 34th Street shop',
      source: 'https://russdaughters.toast.site/menu/russanddaughters34th/group_b2b4f007-10be-4de8-b87a-a40c6846f6a4/item-pastrami-russ_53820611-d86f-4979-9dd0-c0fe2aeb31a7',
      credit: 'Russ & Daughters on Toast',
    },
    {
      url: '/images/russ-and-daughters/bagel-and-lox.jpg', alt: 'Russ & Daughters bagel and lox',
      source: 'https://www.russanddaughters.com/', credit: 'Russ & Daughters',
    },
    {
      url: '/images/russ-and-daughters/latkes.jpg', alt: 'Potato latkes at Russ & Daughters Cafe',
      source: 'https://www.russanddaughterscafe.com/', credit: 'Russ & Daughters Cafe',
    },
  ],
  kossars: [
    { url: '/images/kossars/lox-bagel.jpg', alt: 'Nova lox bagel from Kossar’s', source: 'https://www.goldbelly.com/restaurants/kossars-bagels-and-bialys/bialy-bagel-nova-dozen', credit: 'Goldbelly' },
  ],
};

export const twinPhotos: Record<string, TwinPhoto> = {
  sarges: {
    url: '/images/sarges/storefront.jpg', alt: 'Sarge’s Delicatessen storefront on Third Avenue',
    source: 'https://commons.wikimedia.org/wiki/File:Sarge%27s_Deli_NYC.jpg', credit: 'Transpoman',
    license: '4.0', note: 'resized',
  },
  'sp-lunch': {
    url: '/images/sp-lunch/counter.jpg', alt: 'The lunch counter at S&P Lunch',
    source: 'https://commons.wikimedia.org/wiki/File:S%26P_Lunch_counter.jpg', credit: 'Pburka',
    license: '4.0', note: 'resized',
  },
  rex: {
    url: '/images/rex/pastrami.webp', alt: 'Pastrami sandwich from REX Rivington',
    source: 'https://rex-nyc.com/rivington/', credit: 'REX',
  },
  'pj-bernstein': {
    url: '/images/pj-bernstein/deli.jpg', alt: 'A spread of deli dishes from P.J. Bernstein',
    source: 'https://pjbernstein.com/', credit: 'P.J. Bernstein',
  },
  '2nd-ave-deli': {
    url: '/images/2nd-ave-deli/potato-pancake-sandwich.jpg', alt: '2nd Ave Deli’s potato pancake sandwich',
    source: 'https://2ndavedeli.com/menus/dine-in-take-out/', credit: '2nd Ave Deli',
  },
  'russ-and-daughters': {
    url: '/images/russ-and-daughters/mensch-board.jpg', alt: 'Mensch Board at Russ & Daughters Cafe',
    source: 'https://commons.wikimedia.org/wiki/File:Russ_and_Daughters_Caf%C3%A9_Mensch.jpg', credit: 'Coalfather',
    license: '4.0', note: 'resized',
  },
  kossars: {
    url: '/images/kossars/storefront.jpg', alt: 'Kossar’s Grand Street storefront in 2005',
    source: 'https://commons.wikimedia.org/wiki/File:Kossar%27s_Bialys_storefront.jpg', credit: 'Yusuke Toyoda',
    license: '2.5', note: '2005',
  },
};



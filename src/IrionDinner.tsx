import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import { BookingStat, Masthead, MatchRing, ScoreColumn, Stat } from './components';
import { TwinDishHighlights } from './TwinDishHighlights';
import { twinDishPhotos } from './twin-food';

import { Banknote, CalendarDays, MapPin, Utensils } from 'lucide-react';
import type { Booking } from './restaurants';
import { irionDishes, irionMenu } from './irion-data';
import { relativePricePoints, selectableMatchFactors as factors, weightedTwinMatch, type SelectableMatchFactor as Factor } from './twin-score';

const factorIcons = { Dishes: Utensils, Price: Banknote, Location: MapPin };
type Candidate = {
  name: string;
  area: string;
  source: string;
  atmosphere?: string;
  // Similarity of service style, formality, and dining setup, respectively.
  atmosphereTraits: [number, number, number];
  dishes?: string;
  walkSeconds: number;
  booking?: Booking;
  bookingRequest?: string;
  prices?: { appetizers: number[]; mains: number[] };
};

const candidates: Candidate[] = [
  {
    name: 'Rice Thief', area: 'Long Island City', walkSeconds: 1013, atmosphereTraits: [1, 1, .75],
    booking: { platform: 'Resy', url: 'https://resy.com/cities/new-york-ny/venues/rice-thief?venueId=83839' },
    atmosphere: 'Both are sit-down Korean restaurants with seafood and dishes for sharing.',
    dishes: 'Soy-marinated raw blue crab and spicy raw crab, plus gamjatang and beef short rib soup.',
    prices: { appetizers: [13.75, 18, 19, 25.25], mains: [24, 25.75, 27.75, 28, 28, 28, 29.75, 29.75, 34, 35, 35, 35, 40, 44] },
    source: 'https://order.online/en-US/store/24612043',
  },
  {
    name: 'Haejang', area: 'Flushing', walkSeconds: 10051.3, atmosphereTraits: [1, .75, .75],
    atmosphere: 'Both serve Korean comfort food and shareable seafood in a sit-down setting.',
    dishes: 'Soy-marinated raw crab and slow-cooked beef bone soup.',
    prices: { appetizers: [15.95, 20.95, 15.95, 12.95, 18.95, 9.95],
      mains: [18.95, 18.95, 18.95, 20.95, 20.95, 25.95, 24.95, 27.95] },
    source: 'https://www.haejang.com/menu?menu=korean-delights',
  },
  {
    name: 'Hahm Ji Bach', area: 'Flushing', walkSeconds: 9210.7, atmosphereTraits: [1, .75, .5],
    bookingRequest: 'https://www.hahmjibach.com/reservation/',
    atmosphere: 'Both offer sit-down Korean meals with dishes to share. Hahm Ji Bach also offers tabletop barbecue.',
    dishes: 'Soy-marinated raw blue crab served as a set.',
    source: 'https://www.hahmjibach.com/product-category/hahm-ji-bach-special/page/2/',
  },
  {
    name: 'Kuku Korean Cuisine LIC', area: 'Long Island City', walkSeconds: 582.6, atmosphereTraits: [1, .75, .75],
    atmosphere: 'Both offer full-service Korean dining with comfort food and shareable starters.',
    dishes: 'Fried pork dumplings and Korean stews served with rice.',
    prices: { appetizers: [17.99], mains: [20.99, 20.99, 20.99, 20.99, 32.99] },
    source: 'https://toast.app/r/kuku-chicken/order',
  },
  {
    name: 'Il Falco', area: '21-50 44th Drive, Long Island City', walkSeconds: 146.4, atmosphereTraits: [1, .5, .75],
    booking: { platform: 'OpenTable', url: 'https://www.opentable.com/il-falco-restaurant' },
    atmosphere: 'Both offer sit-down dinner. Il Falco has a more traditional Italian dining room.',
    prices: { appetizers: [16.5, 16.5, 17, 12.95, 17, 17, 16.75],
      mains: [32.95, 21, 17.5, 17.5, 17.5, 22, 26.5, 24, 26.75, 21.5, 21.5, 19.5, 19.75,
        28.5, 26.5, 24.5, 25.5, 29, 29, 29, 29, 30, 38, 38, 40.75, 37.75, 38.5,
        24.5, 25.75, 26.95, 26.5, 26.95, 26.5, 30, 30, 32, 27.5] },
    source: 'https://www.ilfalcolic.com/menu-1?menu=dinner-menu-1',
  },
  {
    name: 'Soothr LIC', area: '25-20 43rd Avenue, Long Island City', walkSeconds: 296.6, atmosphereTraits: [1, .75, .75],
    booking: { platform: 'OpenTable', url: 'https://www.opentable.com/r/soothr-lic-queens' },
    atmosphere: 'Both are sit-down restaurants serving shareable starters and comfort food.',
    prices: { appetizers: [14, 15], mains: [23, 23, 24, 26, 27, 30] },
    source: 'https://soothrlic.com/food-menu',
  },
  {
    name: 'Ramen Spot LIC', area: '45-12 23rd Street, Long Island City', walkSeconds: 131, atmosphereTraits: [.5, .5, .5],
    atmosphere: 'Both offer casual dine-in service. Ramen Spot centers on individual noodle bowls.',
    prices: { appetizers: [5, 10], mains: [12] },
    source: 'https://ramenspotmadeinny.com/menu/',
  },
];

function median(prices: number[]) {
  const sorted = [...prices].sort((a, b) => a - b);
  return (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2;
}

function dinnerPrice({ appetizers, mains }: NonNullable<Candidate['prices']>) {
  return Math.round((median(appetizers) / 2 + median(mains)) * 100) / 100;
}

const basePrices = { appetizers: [10, 10], mains: [23, 23, 28, 36] };
const baseline = dinnerPrice(basePrices);
const maximumPriceGapCents = 1000;
const maximumWalkSeconds = 20 * 60;
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const money = (price: number) => currency.format(price);
const pointLabel = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const walkLabel = (seconds: number) => Math.max(1, Math.round(seconds / 60)) + ' min walk';
const irionAddress = 'IRION, 21-59 44th Drive, Queens, NY';
const routeLink = (candidate: Candidate) => 'https://www.google.com/maps/dir/?api=1&origin=' +
  encodeURIComponent(irionAddress) + '&destination=' + encodeURIComponent(candidate.name + ', ' + candidate.area + ', Queens, NY') +
  '&travelmode=walking';

const signatureDishes: Record<string, string[]> = {
  'rice-thief': ['Soy-marinated raw blue crab', 'Gamjatang', 'Galbitang'],
  haejang: ['Beef bone hangover soup', 'Gamjatang', 'Soy-marinated raw crab'],
  'hahm-ji-bach': ['Ganjang gejang baekban', 'LA galbi with doenjang jjigae', 'Gamja jeongol'],
  'kuku-korean-cuisine-lic': ['Korean fried chicken', 'Beef bulgogi platter', 'Pork and kimchi soon dubu'],
  'il-falco': ['Wild porcini mushroom ravioli', 'Salt-baked branzino', 'Veal chops'],
  'soothr-lic': ['Karee pu noodles', 'Chicken khao soi', 'Jeeb dumplings'],
  'ramen-spot-lic': ['Ramen', 'Gyoza', 'Steamed buns'],
};

const dishMatches: Record<string, [string, number, string][]> = {
  'rice-thief': [
    ['Soy-marinated raw blue crab', 100, 'Same core dish: raw crab marinated Korean-style.'],
    ['Raw marinated white shrimp', 100, 'Same core dish: marinated raw shrimp.'],
    ['Gamjatang', 100, 'Both serve Korean pork bone stew.'],
    ['Galbitang', 75, 'A close beef-broth counterpart built around short ribs.'],
    ['Fried kimchi mandoo', 75, 'Both are fried Korean dumplings with different fillings.'],
  ],
  haejang: [
    ['Soy-marinated raw crab', 100, 'Same core dish, with a soy marinade.'],
    ['', 0, 'No comparable raw marinated shrimp identified.'],
    ['Gamjatang', 100, 'Both serve Korean pork bone stew.'],
    ['Beef bone hangover soup', 75, 'Both use beef bone broth, with different seasoning and toppings.'],
    ['Crispy juicy fried dumplings', 75, 'Both are fried dumplings. The reviewed menu does not specify the same filling.'],
  ],
  'hahm-ji-bach': [
    ['Ganjang gejang baekban', 100, 'A soy-marinated raw blue crab set.'],
    ['', 0, 'No comparable raw marinated shrimp identified.'],
    ['Gamja jeongol', 75, 'A related pork bone and potato stew served as a shared hot pot.'],
  ],
  'kuku-korean-cuisine-lic': [
    ['', 0, 'No raw marinated crab identified.'],
    ['', 0, 'No raw marinated shrimp identified.'],
    ['Pork and kimchi soon dubu', 50, 'Both are Korean pork stews. Kuku uses silken tofu and kimchi.'],
    ['', 0, 'No comparable beef bone soup identified.'],
    ['Crispy pork potstickers', 100, 'Both are fried dumplings with pork filling.'],
  ],
  'il-falco': [],
  'soothr-lic': [
    ['', 0, 'No comparable soy-marinated raw crab.'],
    ['', 0, 'No comparable raw marinated shrimp.'],
    ['', 0, 'No comparable pork bone stew.'],
    ['', 0, 'No comparable Korean beef broth.'],
    ['Jeeb dumplings', 50, 'Both serve filled dumplings. The filling and preparation differ.'],
  ],
  'ramen-spot-lic': [
    ['', 0, 'No comparable soy-marinated raw crab on the published menu.'],
    ['', 0, 'No comparable raw marinated shrimp.'],
    ['', 0, 'No comparable pork bone stew.'],
    ['', 0, 'No comparable Korean beef broth.'],
    ['Gyoza', 50, 'Both serve dumplings. The published menu does not establish an equivalent filling or preparation.'],
  ],
};

function comparisons(candidate: Candidate) {
  return irionDishes.map((_, index) => dishMatches[slug(candidate.name)]?.[index] ??
    ['', 0, 'No comparable dish identified in the reviewed menu.'] as const);
}

function makeMatch(candidate: Candidate, selected: readonly Factor[]) {
  const estimate = candidate.prices ? dinnerPrice(candidate.prices) : null;
  const dishScores = comparisons(candidate).map((dish) => dish[1]);
  const dishRating = dishMatches[slug(candidate.name)]
    ? (dishScores.reduce((sum, score) => sum + score, 0) + dishScores[0]) / 600 : null;
  const eligible = {
    Dishes: dishRating !== null && (dishRating >= .3 || dishScores[0] >= 75),
    Price: estimate !== null && Math.abs(Math.round((estimate - baseline) * 100)) <= maximumPriceGapCents,
    Location: candidate.walkSeconds <= maximumWalkSeconds,
  };
  const score = weightedTwinMatch({
    Dishes: dishRating,
    Price: estimate === null ? null : relativePricePoints(baseline, estimate, 1),
    Location: Math.max(0, 1 - candidate.walkSeconds / maximumWalkSeconds),
    Atmosphere: candidate.atmosphereTraits.reduce((sum, trait) => sum + trait, 0) / 3,
  }, selected);
  return { candidate, eligible, ...score };
}

function selectedFactors(params: URLSearchParams): readonly Factor[] {
  const selected = factors.filter((factor) => params.getAll('match').includes(factor));
  return selected.length ? selected : ['Dishes'];
}

function shortlist(selected: readonly Factor[]) {
  return candidates.map((candidate) => makeMatch(candidate, selected))
    .filter(({ eligible }) => selected.every((factor) => eligible[factor]))
    .sort((a, b) => (b.total ?? -1) - (a.total ?? -1))
    .slice(0, 3);
}

function IrionMatchBadge({ total }: { total: number | null }) {
  return total === null ? <span className="eyebrow">Match unscored</span> :
    <MatchRing score={Math.round(total)} />;
}
function IrionTwinFacts({ candidate }: { candidate: Candidate }) {
  return <div className="stats twin-facts">
    <Stat label="Estimated dinner"
      value={candidate.prices ? money(dinnerPrice(candidate.prices)) : 'Unavailable'}
      detail={candidate.prices ? 'Per person' : 'No comparable estimate available'} />
    {candidate.booking ? <BookingStat booking={candidate.booking} /> : candidate.bookingRequest ?
      <div className="stat booking-stat">
        <span className="label">Reservations</span>
        <a className="primary reservation-action" href={candidate.bookingRequest}>
          <CalendarDays aria-hidden="true" /> Request a table
        </a>
      </div> : <Stat label="Reservations" value="Unconfirmed" />}
  </div>;
}

export function IrionDinner() {
  const [params, setParams] = useSearchParams();
  const selected = selectedFactors(params);
  const price = selected.includes('Price');
  const location = selected.includes('Location');
  const matches = shortlist(selected);

  return (
    <div className="frame irion-guide">
      <Masthead step="Dinner twins" back="/irion" backLabel="IRION" />
      <main id="content" tabIndex={-1}>
        <div className="intro"><span className="eyebrow">Alternatives to IRION</span><h1>Restaurant Twins</h1></div>
        <fieldset className="irion-filters">
          <legend>Match on</legend>
          {factors.map((factor) => {
            const Icon = factorIcons[factor];
            return (
            <button key={factor} type="button" aria-pressed={selected.includes(factor)}
              onClick={() => {
                const next = selected.includes(factor)
                  ? selected.filter((item) => item !== factor)
                  : [...selected, factor];
                setParams(next.length ? { match: next } : {}, { replace: true });
              }}>
              <Icon aria-hidden="true" />{factor}
            </button>
          ); })}
        </fieldset>
        {price && <details className="irion-note"><summary>How we estimate price</summary>
          <strong>IRION dinner estimate · {money(baseline)} per person</strong>
          <p>One median-priced appetizer and two median-priced mains from reviewed menu items, divided by two, before drinks, tax, and tip.
            Using the published prices we could confirm, IRION’s estimate is ({money(median(basePrices.appetizers))} + 2 × {money(median(basePrices.mains))}) ÷ 2.
            Matches must be within {money(baseline - 10)}–{money(baseline + 10)} per person.</p>
          <a href={irionMenu}>IRION ordering menu</a>
        </details>}
        {location && <p>Location matches are within a 20-minute estimated walk from IRION.</p>}
        <p role="status">{matches.length} {matches.length === 1 ? 'match' : 'matches'}</p>
        {matches.length < 3 && <p>Fewer than three reviewed restaurants meet every selected factor.</p>}
        <div className="cards">
          {matches.map((result, index) => {
            const match = result.candidate;
            const target = { pathname: '/irion/twins/' + slug(match.name), search: params.toString() };
            return <article className="card" data-tone={['rose', 'sage', 'honey'][index]} key={match.name}>
              <Link className="card-top" to={target}>

                <div><span className="label">{match.area}</span><h2>{match.name}</h2></div>
                <IrionMatchBadge total={result.total} />
              </Link>
              <ProfilePhoto id={slug(match.name)} kind="food" />
              <IrionTwinFacts candidate={match} />
              <p className="footnote">{walkLabel(match.walkSeconds)} from IRION · estimated pedestrian route</p>
              <details className="card-breakdown"><summary>Match breakdown</summary><IrionMatchVisual result={result} /></details>
              <Link className="card-more" to={target}>View match details →</Link>
            </article>;
          })}
        </div>
      </main>
    </div>
  );
}

function slug(name: string) {
  return name.toLowerCase().replaceAll(' ', '-');
}

const photos: Record<string, { room?: string; food?: string; caption: string; source: string; foodSource?: string }> = {
  'rice-thief': {
    room: 'https://coverage-a1933870fdc99036cfa0818041d3e0b8.web.ordersave.com/pluto-images/49c06134-bca3-4c79-acd7-a777ce78b411?fit=cover&w=900',
    food: '/images/rice-thief/marinated-crab.png',
    caption: 'Raw marinated crab platter', source: 'https://coverage-a1933870fdc99036cfa0818041d3e0b8.web.ordersave.com/',
  },
  haejang: {
    food: '/images/haejang/gamjatang.png',
    caption: 'Gamjatang at Haejang', source: 'https://www.haejang.com/menu?menu=korean-delights',
  },
  'hahm-ji-bach': {
    food: '/images/hahm-ji-bach/marinated-crab.jpg',
    caption: 'Soy-marinated raw crab set', source: 'https://www.hahmjibach.com/menu/',
  },
  'kuku-korean-cuisine-lic': {
    food: '/images/kuku-korean-cuisine-lic/fried-chicken.jpg',
    caption: 'Korean fried chicken at Kuku LIC', source: 'https://postmates.com/store/kuku-korean-cuisine-lic/gfPJXHNVRVWYIEJii0miUw',
  },
  'ramen-spot-lic': {
    room: 'https://pub-ba1a74be17d7442a9f2541946eb9510e.r2.dev/shops/1dfae7c6-432c-48bb-aff7-d1a19038a30f/4.jpg',
    food: '/images/ramen-spot-lic/toroniku-ramen.webp',
    caption: 'Toroniku ramen at Ramen Spot LIC', source: 'https://joe.coffee/locations/ny/long-island-city/ramen-spot-made-in-ny-lic-long-island-city/',
    foodSource: 'https://www.gourmandsyndrome.com/nyc/ramen/ramen-spot/',
  },
  'il-falco': {
    room: 'https://static.wixstatic.com/media/ff82e9_dd740567bfe440aaaaa69d4f91781a7d~mv2.jpg/v1/fit/w_900,h_900/IMG_6292.jpg',
    food: '/images/il-falco/mushroom-ravioli.webp',
    caption: 'Mushroom ravioli at Il Falco', source: 'https://www.ilfalcolic.com/',
    foodSource: 'https://www.ijustwanttoeat.com/post/restaurant-review/italian-il-falco-in-long-island-city-nyc-new-york',
  },
  'soothr-lic': {
    food: '/images/soothr-lic/jeeb.jpg',
    caption: 'Jeeb dumplings at Soothr LIC', source: 'https://soothrlic.com/food-menu',
  },
};

function ProfilePhoto({ id, kind }: { id: string; kind: 'room' | 'food' }) {
  const photo = photos[id];
  const url = photo?.[kind];
  if (!url) return null;
  return <figure className={`photo irion-photo ${kind === 'room' ? 'hero-photo' : 'dish-photo'}`}>
    <img src={url} alt={kind === 'room' ? 'Dining room' : photo.caption} loading={kind === 'food' ? 'lazy' : 'eager'} decoding="async" onError={(event) => { event.currentTarget.hidden = true; }} />
    <figcaption><a href={kind === 'food' ? photo.foodSource ?? photo.source : photo.source}>{kind === 'room' ? 'Dining room photo' : photo.caption} · source</a></figcaption>
  </figure>;
}

function IrionMatchVisual({ result }: { result: ReturnType<typeof makeMatch> }) {
  return <figure className="score-panel irion-score-panel">
    <figcaption>Match breakdown</figcaption>
    <div className="score-columns">
      {result.dimensions.map(({ factor, points, maximum }) => <div className="score-column" data-factor={factor} key={factor}>
        {points === null ? <><span className="score-well" aria-hidden="true" /><span className="score-caption">{factor}</span></> :
          <ScoreColumn label={factor} score={Math.round(points / maximum * 100)} />}
        <small>{points === null ? 'Unscored' : pointLabel.format(points) + '/' + pointLabel.format(maximum) + ' pts'}</small>
      </div>)}
    </div>
    <details className="score-method"><summary>How it’s calculated</summary>
      <p>Selected filters get more weight. Soy-marinated crab counts twice in the dish rating. Relative price differences and longer walks lower their respective ratings. Atmosphere compares service style, formality, and dining setup.</p>
      <p>{result.total === null ? 'A total requires evidence for all four factors.' : 'The match percentage is the sum of the four point contributions, rounded to the nearest whole percent.'}</p>
    </details>
  </figure>;
}

function DishComparison({ candidate }: { candidate: Candidate }) {
  const id = slug(candidate.name);
  const matchedDishes = comparisons(candidate);
  if (!matchedDishes.some(([, score]) => score > 0)) return <p>No comparable dishes were identified on the reviewed menu.</p>;
  const featuredDish = {
    'rice-thief': 'Soy-marinated raw blue crab',
    haejang: 'Gamjatang',
    'hahm-ji-bach': 'Ganjang gejang baekban',
  }[id];
  const featuredPhoto = photos[id];
  return <TwinDishHighlights restaurant="IRION" dishes={matchedDishes.map(([name, score, reason], index) => ({
    name, score, reason, reference: irionDishes[index].name, photo: twinDishPhotos[id]?.[name] ??
      (name === featuredDish && featuredPhoto?.food ? {
        url: featuredPhoto.food, caption: featuredPhoto.caption, credit: 'Restaurant menu', source: featuredPhoto.source,
      } : undefined),
  }))} />;
}

export function IrionTwinProfile() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const back = '/irion/twins' + (params.size ? '?' + params.toString() : '');
  const selected = selectedFactors(params);
  const result = shortlist(selected).find(({ candidate }) => slug(candidate.name) === id);
  if (!result) return <Navigate to={back} replace />;
  const match = result.candidate;
  const dishes = selected.includes('Dishes');
  const signatureOnly = selected.includes('Location') && !dishes;
  return <div className="frame irion-detail">
    <Masthead step="Twin profile" back={back} backLabel="All twins" />
    <main id="content" tabIndex={-1}>
      <section className="hero twin-hero" data-tone="sage">
        <div><span className="eyebrow">Dinner Twin</span><h1>{match.name}</h1><p>{match.area}</p></div>
        <IrionMatchBadge total={result.total} />
      </section>
      <ProfilePhoto id={slug(match.name)} kind="room" />
      <IrionTwinFacts candidate={match} />
      <section className="katz-card twin-profile-card">
        <h2>How the match adds up</h2>
        <IrionMatchVisual result={result} />
              {dishes && <p><strong>Dishes.</strong> {match.dishes}</p>}
              <p><strong>Atmosphere.</strong> {match.atmosphere}</p>
              {match.prices && <p><strong>Price.</strong> About {money(dinnerPrice(match.prices))} per person versus {money(baseline)} at IRION.
                Based on published menu prices: ({money(median(match.prices.appetizers))} + 2 × {money(median(match.prices.mains))}) ÷ 2.</p>}
              <p><strong>Location.</strong> About a {walkLabel(match.walkSeconds)} from IRION, estimated using OpenStreetMap pedestrian routing.
                {' '}<a href={routeLink(match)}>Walking directions</a></p>
      </section>
      {!signatureOnly && <section className="katz-card twin-profile-card">
        <h2>How the dishes compare</h2>
        <DishComparison candidate={match} key={match.name} />
        {dishMatches[slug(match.name)] && <details className="score-guide"><summary>What do the dish percentages mean?</summary><p>100% is the same core dish, 75% is a close preparation, and 50% is a partial match.</p></details>}
      </section>}
      <section className="katz-card twin-profile-card">
        <h2>{dishes ? 'Dinner and atmosphere' : 'Signature dishes'}</h2>
        {dishes ? <>
          {match.atmosphere && <p>{match.atmosphere}</p>}
          {match.dishes && <p>{match.dishes}</p>}
        </> : <TwinDishHighlights dishes={(signatureDishes[slug(match.name)] ?? []).map((name) => ({
          name, photo: twinDishPhotos[slug(match.name)]?.[name],
        }))} />}
        {!dishes && <ProfilePhoto id={slug(match.name)} kind="food" />}
        <a className="primary twin-menu-action" href={match.source}>Restaurant details and menu</a>
      </section>
    </main>
  </div>;
}

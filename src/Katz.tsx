import { Banknote, Layers2, MapPin, Utensils } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import { Footer, Masthead, RestaurantWebsite, Stat } from './components';
import { compareTwin, readMatchFactors, walkingDirections, walkingLabel } from './twin-score';
import { WeightedMatchBadge, WeightedMatchBreakdown } from './WeightedTwinMatch';
import { ProfilePriceBreakdown } from './ProfilePriceBreakdown';
import {
  directions, dishGroups, factors, katzMenu, katzName, katzPrice,
  katzStorefront, katzTwinFood, money, reviewLinks, twinPhotos, twins, type Factor, type TwinPhoto,
} from './katz-data';
import { ProfileTabs } from './ProfileTabs';
import { DishDialog } from './DishDialog';
import { TwinDishHighlights } from './TwinDishHighlights';
import { SocialMetrics } from './SocialMetrics';
import { CompletedHypeRating } from './CompletedHypeRating';
import './katz.css';

const address = '205 E Houston St';
const creators: { name: string; by: string; url: string; description: string; thumbnail?: string }[] = [
  { name: 'Katz’s vs. Sarge’s', by: 'Gary Eats · Oct 14', url: 'https://www.youtube.com/watch?v=X1vcmn9OXRQ',
    description: 'Compares the pastrami at two New York delis.', thumbnail: '/images/katz/creator-katz-vs-sarges.jpg' },
  { name: 'After a night out', by: '@howkeveats · Oct 12', url: 'https://trari.com/en/story/howkeveats-10232/',
    description: 'A Katz’s visit that prompted debate about the sandwich price.' },
  { name: 'The line at Katz’s', by: 'YouTube', url: 'https://www.youtube.com/watch?v=3v8II7vKAUA',
    description: 'Creator footage of the queue outside the deli.', thumbnail: '/images/katz/creator-line.jpg' },
];

function KatzPage({ title, style, step, back, backLabel, children, footer }: {
  title: string;
  style: 'irion-cover' | 'irion-guide' | 'irion-detail';
  step: string;
  back: string;
  backLabel: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => { document.title = title + ' · Gather'; }, [title]);
  return <div className={'frame katz ' + style}>
    <Masthead step={step} back={back} backLabel={backLabel} />
    <main id="content" tabIndex={-1}>{children}</main>
    {footer && <Footer>{footer}</Footer>}
  </div>;
}

const nyWeekday = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short' });
const weekdayHours: Record<string, string> = {
  Mon: '8 AM–11 PM', Tue: '8 AM–11 PM', Wed: '8 AM–11 PM', Thu: '8 AM–11 PM',
  Fri: 'Opens at 8 AM', Sat: 'Open 24 hours', Sun: 'Closes at 11 PM',
};

function VisitHours() {
  const [day, setDay] = useState(() => nyWeekday.format(new Date()));
  useEffect(() => {
    const updateDay = () => setDay(nyWeekday.format(new Date()));
    const timer = window.setInterval(updateDay, 30_000);
    document.addEventListener('visibilitychange', updateDay);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', updateDay);
    };
  }, []);

  return <>
    <p className="katz-today"><strong>Today · {day}</strong><span>{weekdayHours[day]}</span></p>
    <dl className="katz-hours">
      <dt>Mon–Thu</dt><dd>8 AM–11 PM</dd>
      <dt>Fri–Sun</dt><dd>Open continuously from Fri 8 AM to Sun 11 PM</dd>
    </dl>
    <a href="https://katzsdelicatessen.com/location">Check holiday hours</a>
  </>;
}

function Overview({ goTo }: { goTo: (tab: string) => void }) {
  return <>
    <section className="katz-card">
      <h2>Ratings</h2>
      <dl className="katz-rating-sources">
        <div>
          <dt><a href="https://www.google.com/maps/search/?api=1&query=Katz%27s+Delicatessen&query_place_id=ChIJCar0f49ZwokR6ozLV-dHNTE">Google Maps</a></dt>
          <dd><strong>4.5 / 5</strong><span>About 57,000 reviews</span></dd>
        </div>
        <div>
          <dt><a href="https://www.tripadvisor.com/Restaurant_Review-g60763-d425787-Reviews-Katz_s_Deli-New_York_City_New_York.html">Tripadvisor</a></dt>
          <dd><strong>4.2 / 5</strong><span>18,718 reviews</span></dd>
        </div>
        <div>
          <dt><a href="https://www.seamless.com/menu/katzs-delicatessen-205-e-houston-st-new-york/83328">Seamless</a></dt>
          <dd><strong>4.6 / 5</strong><span>About 3,800 order ratings</span></dd>
        </div>
        <div>
          <dt><a href="https://www.theinfatuation.com/new-york/reviews/katzs-deli">The Infatuation</a></dt>
          <dd><strong>8.8 / 10</strong><span>Critic review</span></dd>
        </div>
        <div>
          <dt><a href="https://www.timeout.com/newyork/restaurants/katzs-delicatessen">Time Out</a></dt>
          <dd><strong>4 / 5</strong><span>Critic review</span></dd>
        </div>
      </dl>
      <p className="footnote">Ratings snapshot · Google count rounded as reported by <a href="https://onestar.sh/r/vv4sn-katzs-delicatessen-worth-price-pastrami-sandwich">OneStar</a>.</p>
    </section>
    <CompletedHypeRating venue="katz" twins={<Link className="primary" to="/katz/twins"><Layers2 aria-hidden="true" /> Explore Restaurant Twins</Link>} />
    <section className="katz-card">
      <h2>What to order</h2>
      <p><strong>Katz’s Pastrami · Potato latkes · Matzo ball soup</strong></p>
      <p><strong>{money(katzPrice)}</strong> sample meal per person</p>
      <ProfilePriceBreakdown rows={[['Pastrami sandwich', 30.95], ['Potato latkes (3)', 17.45]]} total={katzPrice} />
      <p className="footnote">Before drinks, tax, and tip. <a href={katzMenu}>Price source</a></p>
      <button className="katz-text-button" type="button" onClick={() => goTo('Menu')}>See menu highlights</button>
    </section>
    <section className="katz-card">
      <h2>Plan your visit</h2>
      <VisitHours />
      <p>Walk in for small parties. <a href="https://katzsdelicatessen.com/group-reservations">Group reservation details</a></p>
      <p>Two diners reported that the outside line moved quickly.</p>
    </section>

  </>;
}

function Highlights() {
  const [active, setActive] = useState<string | null>(null);
  return <section className="menu-sheet katz-menu">
    <h2>Menu highlights</h2>
    <p><strong>Top picks</strong> · Katz’s Pastrami, potato latkes, and matzo ball soup</p>
    {dishGroups.map(({ label, dishes }) => {
      const dish = dishes.find(({ name }) => name === active);
      return <section key={label}>
        <h3>{label}</h3>
        <div className="katz-bubbles" role="group" aria-label={label}>
          {dishes.map(({ name, price, photo }) => <button key={name} className="katz-bubble" type="button"
            aria-haspopup="dialog" onClick={() => setActive(name)}>
            <span className="dish-bubble-preview"><img src={photo} alt="" loading="lazy" /></span>
            <span className="dish-bubble-label"><strong>{name}</strong><span>{money(price)}</span></span>
          </button>)}
        </div>
        {dish && <DishDialog name={dish.name} description={dish.text} onClose={() => setActive(null)}>
          <figure className="photo dish-photo">
            <img src={dish.photo} alt={dish.name} />
            <figcaption>Photo via <a href={dish.source}>{dish.credit}</a>
              {dish.license && <> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · cropped</>}
            </figcaption>
          </figure>
        </DishDialog>}
      </section>;
    })}
    <a className="menu-link" href={katzMenu}>View full in-store menu</a>
    <p className="footnote">In-store menu prices</p>
  </section>;
}

function Social({ goTo }: { goTo: (tab: string) => void }) {
  const [period, setPeriod] = useState('recent');
  return <>
    <div className="katz-tab-heading"><h2>Behind the buzz</h2><p>Pastrami gets the attention. Price gets the debate.</p></div>
    <section className="katz-card">
      <h3>Creator posts</h3>
      <ul className="katz-creator-list">
        {creators.map(({ name, by, url, description, thumbnail }) => <li key={name}>
          <a className="katz-creator" href={url}>
            {thumbnail && <img src={thumbnail} alt="" loading="lazy" />}
            <span><strong>{name}</strong><small>{by}</small><span>{description}</span></span>
          </a>
        </li>)}
      </ul>
      <button className="katz-text-button" type="button" onClick={() => goTo('Reality')}>Compare with diner reviews</button>
    </section>
    <label className="katz-window">Coverage window <select value={period} onChange={(event) => setPeriod(event.target.value)}>
      <option value="recent">30-day report · demo</option><option value="prior">Sep 21–Oct 20</option>
    </select></label>
    {period === 'prior' && <p className="footnote">Two of the featured posts are from Sep 21–Oct 20.</p>}
    {period === 'recent' && <SocialMetrics weeks={[20, 24, 36, 48]} previousPosts={97}
      topics={[['Pastrami', 58], ['Price', 29], ['Visit', 13]]} />}
  </>;
}

function Reality() {
  return <>
    <div className="katz-tab-heading"><h2>Beyond the buzz</h2><p>What diners say about the visit</p></div>
    <section className="katz-card">
      <h3>A long line can move quickly</h3><p className="footnote">Limited evidence</p>
      <p><strong>Online buzz</strong> · Long lines</p><p><strong>Diners say</strong> · The outside queue can move quickly. One reported slower counter service.</p>
      <a href="https://www.youtube.com/watch?v=3v8II7vKAUA">See creator coverage of the line</a>
      <details><summary>See 2 diner reports</summary><ul>
        <li><a href={reviewLinks[0]}>Tripadvisor · Sep 20</a> · Long line, quick movement.</li>
        <li><a href={reviewLinks[1]}>Tripadvisor · Oct 4</a> · Outside line moved quickly, with slower counter service.</li>
      </ul></details>
    </section>
    <section className="katz-card">
      <h3>Big sandwich, split on value</h3><p className="footnote">Mixed feedback</p>
      <p><strong>Online buzz</strong> · Is it worth $30?</p><p><strong>Diners say</strong> · Generous portions, mixed views on price.</p>
      <details><summary>See 3 reviews and the social context</summary><ul>
        <li><a href={reviewLinks[0]}>Sep 20</a> · Praised the pastrami and suggested sharing.</li>
        <li><a href={reviewLinks[1]}>Oct 4</a> · Found it large and smoky, with mixed feelings about value.</li>
        <li><a href={reviewLinks[2]}>Oct 11</a> · Found the portion generous and the price hard to justify.</li>
        <li><a href={creators[1].url}>Creator coverage</a> · The sandwich price prompted debate.</li>
      </ul></details>
    </section>
    <p className="footnote">Starter sample · 3 written reviews and 3 creator examples</p>
  </>;
}

export function KatzProfile() {
  return <KatzPage title={katzName} style="irion-cover" step="Restaurant" back="/" backLabel="Home"
    footer={<a className="primary" href={directions(address)}>Get directions</a>}>
    <section className="cover-story">
      <div className="cover-heading"><h1>{katzName}</h1><span className="cuisine">New York<br />Deli</span></div>
      <figure className="cover-photo">
        <div className="cover-image"><img src={katzStorefront} alt="Katz’s storefront and neon signage" /><span className="area-sticker"><MapPin aria-hidden="true" />Lower East Side</span></div>
        <figcaption className="cover-credit">Photo by <a href="https://commons.wikimedia.org/wiki/File:Katz%27s_Delicatessen.jpg">Beyond My Ken</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · cropped</figcaption>
      </figure>
      <p className="cover-address"><MapPin aria-hidden="true" />{address}</p>
      <RestaurantWebsite url="https://katzsdelicatessen.com/" />
    </section>
    <ProfileTabs panels={[
      { name: 'Overview', render: (goTo) => <Overview goTo={goTo} /> },
      { name: 'Menu', render: () => <Highlights /> },
      { name: 'Social', render: (goTo) => <Social goTo={goTo} /> },
      { name: 'Reality', render: () => <Reality /> },
    ]} />
  </KatzPage>;
}

const icons = { Dishes: Utensils, Price: Banknote, Location: MapPin };
function selectedFactors(params: URLSearchParams): readonly Factor[] {
  return readMatchFactors(params);
}

// Pedestrian routes from NYC address points via FOSSGIS/OpenStreetMap, checked Dec. 3, 2026.
const katzWalks: Record<string, number> = {
  sarges: 2715.1, 'sp-lunch': 2028.2, rex: 281.1, 'pj-bernstein': 4884.1,
  '2nd-ave-deli': 2515.2, 'russ-and-daughters': 310, kossars: 604,
};
const katzAtmosphere: Record<string, [number, string]> = {
  sarges: [.9, 'A casual, classic deli and diner with sit-down service.'],
  'sp-lunch': [.8, 'An informal historic lunch counter with a smaller dining setup.'],
  rex: [.55, 'A neighborhood sandwich shop with a more casual counter-service setup.'],
  'pj-bernstein': [.85, 'A traditional New York deli with a sit-down dining room.'],
  '2nd-ave-deli': [.9, 'A traditional sit-down deli with a classic New York lunch menu.'],
  'russ-and-daughters': [.75, 'A sit-down appetizing café with a different service and dining setup.'],
  kossars: [.5, 'A bagel and bialy counter oriented toward quick orders.'],
};

function katzMatch(id: string, active: readonly Factor[]) {
  const twin = twins[id];
  const dishes = Object.values(twin.dishMatches);
  const walk = katzWalks[id] ?? null;
  const atmosphere = katzAtmosphere[id];
  return { walk, atmosphere, ...compareTwin(active, {
    dishes: dishes.length ? dishes.reduce((sum, dish) => sum + dish.score, 0) / (dishes.length * 100) : null,
    dishEligible: Boolean(twin.reasons.Dishes),
    price: twin.reasons.Price ? twin.price ?? null : null,
    atmosphere: atmosphere?.[0] ?? null,
    baseline: katzPrice, walkSeconds: walk,
  }) };
}

function TwinImage({ photo, lazy = false, hero = false }: { photo: TwinPhoto; lazy?: boolean; hero?: boolean }) {
  return <figure className={hero ? 'katz-twin-photo photo hero-photo' : 'katz-twin-photo'}>
    <img src={photo.url} alt={photo.alt} loading={lazy ? 'lazy' : 'eager'} />
    <figcaption>{photo.alt} · <a href={photo.source}>{photo.credit}</a>
      {photo.license && <> · <a href={'https://creativecommons.org/licenses/by-sa/' + photo.license + '/'}>CC BY-SA {photo.license}</a></>}
      {photo.note && <> · {photo.note}</>}
    </figcaption>
  </figure>;
}

export function KatzTwins() {
  const [params, setParams] = useSearchParams();
  const active = selectedFactors(params);
  const matches = Object.entries(twins).map(([id, twin]) => ({ id, twin, result: katzMatch(id, active) }))
    .filter(({ result }) => result.eligible)
    .sort((a, b) => (b.result.total ?? -1) - (a.result.total ?? -1)).slice(0, 3);
  return <KatzPage title="Katz’s Restaurant Twins" style="irion-guide" step="Compare" back="/katz" backLabel="Katz’s">
    <div className="intro"><span className="eyebrow">Alternatives to Katz’s</span><h1>Restaurant Twins</h1></div>
    <fieldset className="irion-filters"><legend>Match on</legend>
      {factors.map((factor) => {
        const Icon = icons[factor];
        return <button key={factor} type="button" aria-pressed={active.includes(factor)} onClick={() => {
          const next = active.includes(factor) ? active.filter((name) => name !== factor) : [...active, factor];
          if (next.length) setParams({ match: next }, { replace: true });
        }}><Icon aria-hidden="true" />{factor}</button>;
      })}
    </fieldset>
    <p className="katz-filter-note">Select one or more filters. {active.includes('Location') && 'Location matches are within a 20-minute walk.'} {active.includes('Price') && 'Price matches are within $10 for an equivalent sample order.'}</p>
    <p role="status">{matches.length} {matches.length === 1 ? 'match' : 'matches'}</p>
    {!matches.length && <p>Try one filter at a time to see more options.</p>}
    <div className="cards">
      {matches.map(({ id, twin, result }, index) => {
        const target = { pathname: '/katz/twins/' + id, search: params.toString() };
        return <article className="card katz-twin" data-tone={['rose', 'sage', 'honey'][index]} key={id}>
          <Link className="card-top" to={target}><div><span className="label">{twin.area}</span><h2>{twin.name}</h2></div><WeightedMatchBadge total={result.total} /></Link>
          <TwinImage photo={katzTwinFood[id]?.[0] ?? twinPhotos[id]} lazy />
          <div className="katz-twin-body">
            <p>{twin.address}</p>
            {result.walk !== null && <p>{walkingLabel(result.walk)} from Katz’s · estimated</p>}
            {twin.price !== undefined && <div className="stats twin-facts">
              <Stat label="Sample order" value={money(twin.price)} detail={twin.order} />
            </div>}
            <details className="card-breakdown"><summary>Match breakdown</summary>
              <WeightedMatchBreakdown result={result} />
            </details>
            <Link className="card-more" to={target}>View match details</Link>
          </div>
        </article>;
      })}
    </div>
    <p className="footnote">Sample menu prices before drinks, tax, and tip. Wait times are unverified.</p>
  </KatzPage>;
}

export function KatzTwinProfile() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const twin = id && Object.hasOwn(twins, id) ? twins[id] : undefined;
  const search = params.toString();
  const back = '/katz/twins' + (search ? '?' + search : '');
  if (!id || !twin) return <Navigate to={back} replace />;
  const active = selectedFactors(params);
  const result = katzMatch(id, active);
  const signatureOnly = active.includes('Location') && !active.includes('Dishes');
  const activeFactors = active.filter((factor) => twin.reasons[factor]);
  const dishPhotos = katzTwinFood[id] ?? (id === 'rex' ? [twinPhotos.rex] : []);
  const highlightedDishes = twin.highlights.flatMap((name, index) => {
    const match = twin.dishMatches[name];
    if (!match) return [];
    const photo = id === 'kossars' ? (name === 'Eastern Nova sandwich' ? dishPhotos[0] : undefined) : dishPhotos[index];
    return [{ name, ...match, photo: photo && { ...photo, caption: photo.alt } }];
  });
  return <KatzPage title={twin.name} style="irion-detail" step="Twin details" back={back} backLabel="All twins"
    footer={<a className="primary" href={directions(twin.address)}>Get directions</a>}>
    <section className="hero twin-hero" data-tone="sage">
      <div><span className="eyebrow">Alternative to Katz’s</span><h1>{twin.name}</h1><p>{twin.area} · {twin.address}</p></div>
      <WeightedMatchBadge total={result.total} />
    </section>
    {twinPhotos[id] && <TwinImage photo={twinPhotos[id]} hero />}
    <div className="stats twin-facts">
      <Stat label="Sample order estimate" value={twin.price === undefined ? 'Unavailable' : money(twin.price)} detail={twin.order} />
      <Stat label="Reservations" value="Unconfirmed" />
    </div>
    <section className="katz-card twin-profile-card"><h2>How the match adds up</h2>
      <WeightedMatchBreakdown result={result} />
      {result.walk !== null && <p>{walkingLabel(result.walk)} from Katz’s · estimated. <a href={walkingDirections(address + ', New York', twin.address + ', New York')}>Walking directions</a></p>}
      {result.atmosphere && <p><strong>Atmosphere.</strong> {result.atmosphere[1]}</p>}
      {activeFactors.map((factor) =>
        <p key={factor}><strong>{factor}</strong> · {twin.reasons[factor]}</p>)}
      <details className="score-guide"><summary>Scoring notes and sample orders</summary>
        <p>The dish match is the average of the dish comparisons below. Price similarity is scored for equivalent sample orders.</p>
        <p><strong>{twin.name}</strong> · {twin.order}{twin.price === undefined ? '.' : ' · ' + money(twin.price)}</p>
        <p><strong>Katz’s</strong> · Pastrami sandwich and three potato latkes · {money(katzPrice)}</p>
        <p className="footnote">Sample prices are before drinks, tax, and tip.</p>
      </details>
    </section>
    <section className="katz-card twin-profile-card"><h2>{signatureOnly ? 'Signature dishes' : 'How the dishes compare'}</h2>
      {signatureOnly ? <TwinDishHighlights dishes={twin.highlights.map((name) => ({
        name, photo: highlightedDishes.find((dish) => dish.name === name)?.photo,
      }))} /> : <>
        <TwinDishHighlights restaurant="Katz’s" dishes={highlightedDishes} />
        <p className="footnote">Dish match percentages are Gather’s estimates based on the core dish.</p>
      </>}
    </section>
    <section className="katz-card twin-profile-card"><h2>Menu and sources</h2>
      <a className="primary twin-menu-action" href={twin.menu}>Restaurant menu</a>
      <p className="footnote twin-inspection-credit">NYC inspection database · CAMIS {twin.camis}</p>
    </section>
  </KatzPage>;
}

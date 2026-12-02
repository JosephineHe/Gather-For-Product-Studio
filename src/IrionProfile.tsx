import { Layers2, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { BookingAction, Footer, Masthead, RestaurantPhoto } from './components';
import { DishDialog } from './DishDialog';
import { ProfileTabs } from './ProfileTabs';
import { SocialMetrics } from './SocialMetrics';
import { twinsHypeThreshold } from './hype';
import { irionDishes, irionMenu } from './irion-data';

const hypeRating = 85;
const irionSite = 'https://www.irionlic.com/';
const booking = { platform: 'Resy', url: 'https://resy.com/cities/new-york-ny/venues/irion' };
const address = '21-59 44th Drive, Long Island City, NY';
const coverSource = 'https://www.theinfatuation.com/new-york/reviews/irion';
const openingCoverage = 'https://ny.eater.com/restaurant-openings/414196/nyc-new-restaurant-openings-october-2026';
const ratings = [
  { label: 'Resy', score: '4.5 / 5', count: '48 reviews', source: 'https://www.amex-dining-explorer.com/restaurant/irion-new-york/' },
  { label: 'Uber Eats', score: '4.5 / 5', count: '2 delivery ratings', source: irionMenu },
];
const posts = [
  { title: 'IRION’s soft opening', by: 'r/longislandcity · September 2026', description: 'A neighborhood discussion about the opening and early visits.', url: 'https://www.reddit.com/r/longislandcity/comments/1wq6l6j/irion_soft_opening_saturday_9262026/' },
  { title: 'Korean soups and marinated seafood', by: 'Ashley Jane · Corner', description: 'A local diner’s picks include gamjatang and raw marinated crab.', url: 'https://www.corner.inc/list/90ea7592-6813-4767-a013-b13f4963ce17' },
];

type Dish = (typeof irionDishes)[number];
const dishPhoto = (dish: Dish) => ({
  url: '/images/irion/menu-' + dish.image + '.jpg',
  caption: dish.name + ' at IRION',
  credit: 'IRION on Uber Eats',
  source: irionMenu,
});

function Overview({ goTo }: { goTo: (tab: string) => void }) {
  return <>
    <section className="katz-card">
      <h2>Ratings</h2>
      <dl className="katz-rating-sources">
        {ratings.map(({ label, score, count, source }) => <div key={label}>
          <dt><a href={source}>{label}</a></dt>
          <dd><strong>{score}</strong><span>{count}</span></dd>
        </div>)}
      </dl>
      <p className="footnote">Ratings snapshot. Resy count via Amex Dining Explorer.</p>
    </section>
    <section className="katz-card katz-hype" aria-labelledby="irion-hype">
      <h2 id="irion-hype">Hype Rating</h2>
      <strong className="katz-number">{hypeRating}%</strong>
      <progress max={100} value={hypeRating} aria-label="Illustrative Hype Rating" />
      <p className="footnote">Illustrative score</p>
      <p>Hype Rating estimates demand from recent posts and engagement compared with similar restaurants.</p>
      {hypeRating >= twinsHypeThreshold && <Link className="primary" to="/irion/twins">
        <Layers2 aria-hidden="true" /> Explore Restaurant Twins
      </Link>}
      <details><summary>How Hype Rating works</summary><p>Gather would look at recent diner posts, distinct creators, and engagement. This score is for the demo.</p></details>
    </section>
    <section className="katz-card">
      <h2>What to order</h2>
      <p>Raw marinated crab · Gamjatang · Fried pork dumplings</p>
      <p><strong>$34.50 per person</strong> for a sample dinner for two.</p>
      <p className="footnote">Based on ordering-menu prices, before drinks, tax, and tip.</p>
      <button className="katz-text-button" type="button" onClick={() => goTo('Menu')}>See menu highlights</button>
    </section>
    <section className="katz-card">
      <h2>Plan your visit</h2>
      <dl className="katz-hours">
        <dt>Lunch</dt><dd>Noon–4 PM</dd>
        <dt>Dinner</dt><dd>5–10 PM</dd>
      </dl>
      <p><a href={irionSite}>Check posted hours</a></p>
      <BookingAction booking={booking} />
    </section>
  </>;
}

function Menu() {
  const [selected, setSelected] = useState<Dish | null>(null);
  return <section className="menu-sheet katz-menu">
    <h2>Dinner highlights</h2>
    <p>Prices from IRION’s ordering menu.</p>
    {(['Starter', 'Soups', 'Mains'] as const).map((category) => <section key={category}>
      <h3>{category}</h3>
      <div className="katz-bubbles" role="group" aria-label={category}>
        {irionDishes.filter((dish) => dish.category === category).map((dish) =>
          <button className="katz-bubble" key={dish.name} type="button" aria-haspopup="dialog" onClick={() => setSelected(dish)}>
            <span className="dish-bubble-preview"><img src={dishPhoto(dish).url} alt="" loading="lazy" /></span>
            <span className="dish-bubble-label"><strong>{dish.name}</strong><span>${dish.price.toFixed(2)}</span></span>
          </button>)}
      </div>
    </section>)}
    {selected && <DishDialog name={selected.name} description={selected.description} onClose={() => setSelected(null)}>
      <RestaurantPhoto photo={dishPhoto(selected)} kind="dish-photo" />
    </DishDialog>}
    <a className="menu-link" href={irionMenu}>View full ordering menu</a>
  </section>;
}

function Social() {
  return <>
    <section className="katz-card">
      <h2>IRION posts</h2>
      <ul className="rule-social-posts">
        {posts.map(({ title, by, description, url }) => <li key={title}>
          <a className="rule-social-caption" href={url}>
            <strong>{title}</strong><small>{by}</small><span>{description}</span>
          </a>
        </li>)}
      </ul>
    </section>
    <SocialMetrics weeks={[6, 8, 9, 11]} previousPosts={25}
      topics={[['Korean soups and stews', 44], ['Marinated seafood', 38], ['Opening and visits', 18]]} />
  </>;
}

function Reality() {
  return <>
    <section className="katz-card">
      <h2>What dinner is like</h2>
      <p>IRION’s menu centers on Korean soups, stews, and raw marinated seafood. The highlighted soups and seafood come with rice and banchan on the ordering menu.</p>
      <a href={irionMenu}>See the ordering menu</a>
    </section>
    <section className="katz-card">
      <h2>Bo-ssam and takeout</h2>
      <p>At opening, Eater reported that IRION offered a limited daily quantity of bo-ssam and had a takeaway counter for banchan.</p>
      <a href={openingCoverage}>Read Eater’s opening coverage</a>
    </section>
  </>;
}

export function IrionProfile() {
  useEffect(() => { document.title = 'IRION · Gather'; }, []);
  return <div className="frame irion-cover irion-unified">
    <Masthead step="Restaurant" back="/" backLabel="Home" />
    <main id="content" tabIndex={-1}>
      <section className="cover-story">
        <div className="cover-heading"><h1>IRION</h1><span className="cuisine">Contemporary<br />Korean</span></div>
        <figure className="cover-photo">
          <div className="cover-image">
            <img src="/images/irion/dinner.webp" alt="Dinner at IRION" />
            <span className="area-sticker"><MapPin aria-hidden="true" />Long Island City</span>
          </div>
          <figcaption className="cover-credit"><a href={coverSource}>IRION / The Infatuation</a></figcaption>
        </figure>
        <p className="cover-address"><MapPin aria-hidden="true" />21-59 44th Drive</p>
      </section>
      <ProfileTabs panels={[
        { name: 'Overview', render: (goTo) => <Overview goTo={goTo} /> },
        { name: 'Menu', render: () => <Menu /> },
        { name: 'Social', render: () => <Social /> },
        { name: 'Reality', render: () => <Reality /> },
      ]} />
    </main>
    <Footer><a className="primary" href={'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(address)}>Get directions</a></Footer>
  </div>;
}

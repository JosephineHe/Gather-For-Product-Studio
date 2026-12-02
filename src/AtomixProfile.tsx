import { Layers2, MapPin, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BookingAction, Footer, Masthead, RestaurantPhoto } from './components';
import { DishDialog } from './DishDialog';
import { ProfileTabs } from './ProfileTabs';
import { SocialMetrics } from './SocialMetrics';
import { twinsHypeThreshold } from './hype';
import type { Photo } from './restaurants';

const hypeRating = 95;
const counter = 'https://www.atomixnyc.com/counter';
const menu = 'https://www.atomixnyc.com/current-menu';
const booking = { platform: 'Tock', url: 'https://www.exploretock.com/atomixnyc' };
const gallery = 'https://www.atomixnyc.com/gallery-1';
const novemberRecap = 'https://globehugblog.wordpress.com/2026/11/08/atomix-nyc/';

const dishes: { name: string; description: string; photo?: Photo }[] = [
  { name: 'Honeysuckle sikhye', description: 'A sweet Korean rice drink flavored with honeysuckle.' },
  { name: 'Lamb saddle', description: 'Served with neungi mushroom, dubu mu, and gosari rice.',
    photo: { url: '/images/atomix/lamb-saddle.jpg', caption: 'Lamb saddle with neungi mushroom from the November Chef’s Counter menu.', credit: 'GlobeHug · November 2026', source: novemberRecap } },
  { name: 'Dubu mu', description: 'Tofu and radish served with the lamb course.' },
  { name: 'Gosari rice', description: 'Rice with bracken fern, served alongside the lamb.',
    photo: { url: '/images/atomix/gosari-rice.jpg', caption: 'Gosari rice and radish served alongside the lamb course.', credit: 'GlobeHug · November 2026', source: novemberRecap } },
];

const archivePhoto: Photo = {
  url: '/images/atomix/archive-jjim.webp',
  caption: 'Jjim from a previous Chef’s Counter menu.',
  credit: 'Evan Sung / Atomix',
  source: gallery,
};

const ratings = [
  { name: 'Google Maps', score: '4.6 / 5', count: '538 reviews', url: 'https://www.google.com/maps/search/?api=1&query=Atomix+104+East+30th+Street+New+York' },
  { name: 'Tripadvisor', score: '4.6 / 5', count: '30 reviews', url: 'https://www.tripadvisor.com/Restaurant_Review-g60763-d15676762-Reviews-Atomix-New_York_City_New_York.html' },
  { name: 'The Infatuation', score: '8.9 / 10', count: 'Critic review', url: 'https://www.theinfatuation.com/new-york/reviews/atomix' },
];

const posts = [
  { name: 'Trying Atomix’s Chef’s Counter', by: 'Dubu Travels · April 2026', url: 'https://www.youtube.com/watch?v=FcftHEKniFc', text: 'A first visit to the Chef’s Counter.', image: '/images/atomix/social-dubu.jpg', video: true },
  { name: 'Inside the November tasting menu', by: 'GlobeHug · November 2026', url: novemberRecap, text: 'A diner’s photo recap includes the lamb, neungi mushroom, and gosari rice.', image: '/images/atomix/lamb-saddle.jpg', video: false },
];

function Overview({ goTo }: { goTo: (name: string) => void }) {
  return <>
    <section className="katz-card">
      <h2>Ratings</h2>
      <dl className="katz-rating-sources">
        {ratings.map(({ name, score, count, url }) => <div key={name}>
          <dt><a href={url}>{name}</a></dt>
          <dd><strong>{score}</strong><span>{count}</span></dd>
        </div>)}
      </dl>
      <p className="footnote">Venue-wide ratings snapshot. Google count from a <a href="https://inksight.us/atomix-new-york/">November 2026 listing</a>.</p>
    </section>
    <section className="katz-card katz-hype" aria-labelledby="atomix-hype">
      <h2 id="atomix-hype">Hype Rating</h2>
      <strong className="katz-number">{hypeRating}%</strong>
      <progress max={100} value={hypeRating} aria-label="Illustrative Hype Rating" />
      <p className="footnote">Illustrative score</p>
      <p>Hype Rating estimates demand from recent posts and engagement compared with similar restaurants.</p>
      {hypeRating >= twinsHypeThreshold && <a className="primary" href="./Gather_Atomix_Restaurant_Twins.html?profile=unified#twins">
        <Layers2 aria-hidden="true" /> Explore Restaurant Twins
      </a>}
      <details><summary>How Hype Rating works</summary><p>Gather would look at recent diner posts, distinct creators, and engagement. The example score is for the demo.</p></details>
    </section>
    <section className="katz-card">
      <h2>Chef’s Counter tasting menu</h2>
      <p><strong>$495 per person</strong> · Reported December 2026 price, including a 10% administrative fee.</p>
      <p className="footnote">Check current pricing on Tock. <a href="https://www.quenelle.ai/blog/how-to-get-into-atomix-nyc">December pricing source</a></p>
      <button className="katz-text-button" type="button" onClick={() => goTo('Menu')}>See Chef’s Counter highlights</button>
    </section>
    <section className="katz-card">
      <h2>Plan your visit</h2>
      <dl className="katz-hours"><dt>Chef’s Counter seatings</dt><dd>5:30 PM and 8:45 PM</dd></dl>
      <p>Reservations are required. Check Tock for service dates, pricing, and open seats.</p>
      <p><a href={counter}>Chef’s Counter dietary policy</a></p>
      <BookingAction booking={booking} />
    </section>
  </>;
}

function Highlights() {
  const [selected, setSelected] = useState<(typeof dishes)[number] | null>(null);
  return <section className="menu-sheet katz-menu">
    <h2>Chef’s Counter menu highlights</h2>
    <p>November 2026 Chef’s Counter tasting menu · Courses change seasonally</p>
    <div className="katz-bubbles" role="group" aria-label="Chef’s Counter dishes">
      {dishes.map((dish) => <button className="katz-bubble" type="button" key={dish.name}
        aria-haspopup="dialog" onClick={() => setSelected(dish)}>
        {dish.photo && <span className="dish-bubble-preview"><img src={dish.photo.url} alt="" loading="lazy" /></span>}
        <span className="dish-bubble-label"><strong>{dish.name}</strong></span>
      </button>)}
    </div>
    {selected && <DishDialog name={selected.name} description={selected.description} onClose={() => setSelected(null)}>
      {selected.photo && <RestaurantPhoto photo={selected.photo} kind="dish-photo" />}
    </DishDialog>}
    <a className="menu-link" href={menu}>View current Chef’s Counter menu</a>
    <section>
      <h3>From a previous Chef’s Counter menu</h3>
      <RestaurantPhoto photo={archivePhoto} kind="dish-photo" />
    </section>
  </section>;
}

function Social() {
  return <>
    <section className="katz-card">
      <h2>Chef’s Counter posts</h2>
      <ul className="rule-social-posts">
        {posts.map(({ name, by, url, text, image, video }) => <li key={name}>
          <a className="rule-social-post" href={url}>
            <span className="rule-social-image"><img src={image} alt="" loading="lazy" />
              {video && <Play aria-hidden="true" />}
            </span>
            <span className="rule-social-caption"><strong>{name}</strong><small>{by}</small><span>{text}</span>
              <b>{video ? 'Watch video' : 'Read photo recap'}</b>
            </span>
          </a>
        </li>)}
      </ul>
    </section>
    <SocialMetrics weeks={[12, 14, 18, 24]} previousPosts={60}
      topics={[['Tasting menu', 46], ['Reservations', 35], ['Value', 19]]} />
  </>;
}

function Reality() {
  return <>
    <section className="katz-card">
      <h2>How long to set aside</h2>
      <p>A February 2026 Chef’s Counter diner reported spending about two and a half hours and feeling full by dessert.</p>
      <a href="https://www.reddit.com/r/finedining/comments/1r86bnw/atomix_nyc_chefs_counter_feb_2026/">Read the February diner report</a>
    </section>
    <section className="katz-card">
      <h2>What the counter feels like</h2>
      <p>An April 2026 visitor described the shared counter as intimate and communal, with warm service and cards that explain each dish.</p>
      <a href="https://www.reddit.com/r/finedining/comments/1tqd28h/atomix_nyc_ny/">Read the April visit recap</a>
    </section>
    <section className="katz-card">
      <h2>Dietary accommodations</h2>
      <p>Atomix says the Chef’s Counter cannot accommodate vegan, vegetarian, or celiac diets, or allergies or aversions to fish, shellfish, seafood, dairy, gluten, or allium.</p>
      <a href={counter}>Read the restaurant’s policy</a>
    </section>
  </>;
}

export function AtomixProfile() {
  useEffect(() => { document.title = 'Atomix · Gather'; }, []);

  return <div className="frame irion-cover atomix-unified">
    <Masthead step="Restaurant" back="/" backLabel="Home" />
    <main id="content" tabIndex={-1}>
      <section className="cover-story">
        <div className="cover-heading"><h1>Atomix</h1><span className="cuisine">Contemporary<br />Korean</span></div>
        <figure className="cover-photo">
          <div className="cover-image"><img src="/images/atomix/lounge.webp" alt="Atomix downstairs dining space" />
            <span className="area-sticker"><MapPin aria-hidden="true" />NoMad</span>
          </div>
          <figcaption className="cover-credit"><a href={gallery}>Evan Sung / Atomix</a></figcaption>
        </figure>
        <p className="cover-address"><MapPin aria-hidden="true" />104 E 30th St, New York</p>
        <p><strong>Chef’s Counter</strong> · Dinner tasting menu</p>
      </section>
      <ProfileTabs panels={[
        { name: 'Overview', render: (goTo) => <Overview goTo={goTo} /> },
        { name: 'Menu', render: () => <Highlights /> },
        { name: 'Social', render: () => <Social /> },
        { name: 'Reality', render: () => <Reality /> },
      ]} />
    </main>
    <Footer><a className="primary" href="https://www.google.com/maps/dir/?api=1&destination=104+E+30th+St+New+York+NY">Get directions</a></Footer>
  </div>;
}


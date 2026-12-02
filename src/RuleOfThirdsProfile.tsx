import { Layers2, MapPin, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { BookingAction, Footer, Masthead, RestaurantPhoto } from './components';
import { ProfileTabs } from './ProfileTabs';
import { DishDialog } from './DishDialog';
import { SocialMetrics } from './SocialMetrics';
import { twinsHypeThreshold } from './hype';
import { formatPrice, isMealId, meals, restaurant, type Meal, type MealId } from './restaurants';

const mealKey = 'gather.rule-of-thirds.meal';
const hypeRating = 88;
const faq = 'https://www.thirdsbk.com/faq/';
const dinnerReviews = 'https://www.opentable.com/r/rule-of-thirds-brooklyn#reviews';
const brunchReviews = 'https://www.eatrealfoodnyc.com/restaurants/rule-of-thirds#reviews';
const weekday = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short' });

const mealContent = {
  brunch: {
    picks: ['Hottokeki', 'Chicken katsu sando', 'Japanese breakfast set'],
    menu: 'https://www.thirdsbk.com/menu/brunch-food/',
    social: { weeks: [7, 9, 10, 12], previousPosts: 32, topics: [['Hottokeki', 50], ['Breakfast set', 29], ['Sandos', 21]] },
    posts: [
      { name: 'A NYC Japanese Brunch Experience', by: 'Food & Wine · Chef-led tasting', url: 'https://www.dailymotion.com/video/xayipvu', text: 'See the breakfast set and soufflé pancake.', image: '/images/rule-of-thirds/social-chef-brunch.jpg', video: true, portrait: true },
      { name: 'Brunch in Brooklyn', by: 'HAVA MEDIA · Greenpoint food tour', url: 'https://www.youtube.com/watch?v=9gKkJt2A-5U&t=544s', text: 'The Rule of Thirds visit starts at 9:04.', image: '/images/rule-of-thirds/social-greenpoint-tour.jpg', video: true, portrait: false },
    ],
  },
  dinner: {
    picks: ['Karaage', 'House silken tofu', 'Tonkatsu'],
    menu: 'https://www.thirdsbk.com/menu/dinner-food/',
    social: { weeks: [4, 6, 6, 8], previousPosts: 25, topics: [['Duck feast', 42], ['Small plates', 33], ['Sake', 25]] },
    posts: [
      { name: 'Duck Feast', by: 'Rule of Thirds · Restaurant coverage', url: 'https://www.thirdsbk.com/duck/', text: 'See how the kitchen serves its whole roasted duck in three courses.', image: '/images/rule-of-thirds/social-duck-feast.jpg', video: false, portrait: false },
      { name: 'Inside Rule of Thirds', by: 'New York Live · 2021 venue feature', url: 'https://www.youtube.com/watch?v=34a2qK-ci6A', text: 'A look at the Japanese dishes and outdoor dining.', image: '/images/rule-of-thirds/social-new-york-live.jpg', video: true, portrait: false },
    ],
  },
} as const;

export function savedRuleMeal(): MealId {
  try {
    const saved = sessionStorage.getItem(mealKey);
    if (isMealId(saved)) return saved;
  } catch {
    // The URL can still carry the selection if storage is unavailable.
  }
  return 'brunch';
}

function VisitHours() {
  const [day, setDay] = useState(() => weekday.format(new Date()));
  useEffect(() => {
    const updateDay = () => setDay(weekday.format(new Date()));
    const timer = window.setInterval(updateDay, 30_000);
    document.addEventListener('visibilitychange', updateDay);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', updateDay);
    };
  }, []);
  const weekend = day === 'Sat' || day === 'Sun';
  const lateDinner = day === 'Fri' || day === 'Sat';
  return <>
    <p className="katz-today"><strong>Today · {day}</strong>
      <span>{weekend && 'Brunch 10 AM–3 PM · '}Dinner 5–{lateDinner ? '11' : '10'} PM</span>
    </p>
    <dl className="katz-hours">
      <dt>Brunch</dt><dd>Sat–Sun 10 AM–3 PM, plus some holiday Mondays</dd>
      <dt>Dinner</dt><dd>Sun–Thu 5–10 PM · Fri–Sat 5–11 PM</dd>
    </dl>
    <p><a href={faq}>Check holiday hours and walk-in policy</a></p>
  </>;
}

function Highlights({ meal }: { meal: MealId }) {
  const [active, setActive] = useState<number | null>(null);
  const selection: Meal = meals[meal];
  const dish = active === null ? undefined : selection.dishes[active];
  return <section className="menu-sheet katz-menu">
    <h2>{selection.label} highlights</h2>
    <p><strong>Top picks</strong> · {mealContent[meal].picks.join(' · ')}</p>
    <div className="katz-bubbles" role="group" aria-label={selection.label + ' dish highlights'}>
      {selection.dishes.map(({ name, price, photo }, index) =>
        <button type="button" key={name} className="katz-bubble" aria-haspopup="dialog"
          onClick={() => setActive(index)}>
          {photo && <span className="dish-bubble-preview"><img src={photo.url} alt="" loading="lazy" /></span>}
          <span className="dish-bubble-label">
            <strong>{name}</strong>
            {price !== undefined && <span>{formatPrice(price)}</span>}
          </span>
        </button>)}
    </div>
    {dish && <DishDialog name={dish.name} description={dish.description} onClose={() => setActive(null)}>
      {dish.photo && <RestaurantPhoto photo={dish.photo} kind="dish-photo" />}
    </DishDialog>}
    <a className="menu-link" href={mealContent[meal].menu}>View full {selection.label.toLowerCase()} menu</a>
  </section>;
}

function Overview({ meal, goTo }: { meal: MealId; goTo: (name: string) => void }) {
  const selection = meals[meal];
  return <>
    <section className="katz-card">
      <h2>Ratings</h2>
      <dl className="katz-rating-sources">
        <div>
          <dt><a href="https://www.google.com/maps/search/?api=1&query=Rule+of+Thirds+171+Banker+St+Brooklyn">Google Maps</a></dt>
          <dd><strong>4.3 / 5</strong><span>About 1,730 reviews</span></dd>
        </div>
        <div>
          <dt><a href="https://www.tripadvisor.com/Restaurant_Review-g60827-d24142154-Reviews-Rule_Of_Thirds-Brooklyn_New_York.html">Tripadvisor</a></dt>
          <dd><strong>4.5 / 5</strong><span>6 reviews</span></dd>
        </div>
        <div>
          <dt><a href={dinnerReviews}>OpenTable</a></dt>
          <dd><strong>4.7 / 5</strong><span>4 reviews</span></dd>
        </div>
      </dl>
      <p className="footnote">Ratings snapshot · Google count rounded from <a href="https://www.amex-dining-explorer.com/restaurant/rule-of-thirds-new-york/">Amex Dining Explorer</a>.</p>
    </section>
    <section className="katz-card katz-hype" aria-labelledby="rule-hype-title">
      <h2 id="rule-hype-title">Hype Rating</h2>
      <strong className="katz-number">{hypeRating}%</strong>
      <progress max={100} value={hypeRating} aria-label="Illustrative Hype Rating" />
      <p className="footnote">Illustrative score</p>
      <p>Hype Rating estimates demand from recent posts and engagement compared with similar restaurants.</p>
      {hypeRating >= twinsHypeThreshold && <Link className="primary" to={'/twins/' + meal}><Layers2 aria-hidden="true" /> Explore Restaurant Twins</Link>}
      <details><summary>How Hype Rating works</summary><p>Gather would look at recent diner posts, distinct creators, and engagement. The example score is for the demo.</p></details>
    </section>
    <section className="katz-card">
      <h2>What to order</h2>
      <p><strong>{mealContent[meal].picks.join(' · ')}</strong></p>
      <p><strong>{formatPrice(selection.price)}</strong> sample {selection.label.toLowerCase()} per person</p>
      <details><summary>See the sample order</summary><p>{selection.order}. Shared between two people, before drinks, tax, and tip.</p></details>
      <button className="katz-text-button" type="button" onClick={() => goTo('Menu')}>See menu highlights</button>
    </section>
    <section className="katz-card">
      <h2>Plan your visit</h2>
      <VisitHours />
      <p>Walk-ins are welcome. The host quotes wait times and adds guests to the list in person.</p>
      <p>À la carte reservations for up to seven open 30 days ahead.</p>
      <BookingAction booking={selection.booking} />
    </section>
  </>;
}

function Social({ meal }: { meal: MealId }) {
  return <>
    <section className="katz-card">
      <h2>{meals[meal].label} posts</h2>
      <ul className="rule-social-posts">
        {mealContent[meal].posts.map(({ name, by, url, text, image, video, portrait }) => <li key={name}>
          <a className="rule-social-post" href={url}>
            <span className={portrait ? 'rule-social-image portrait' : 'rule-social-image'}>
              <img src={image} alt="" loading="lazy" />
              {video && <Play aria-hidden="true" />}
            </span>
            <span className="rule-social-caption"><strong>{name}</strong><small>{by}</small><span>{text}</span>
              <b>{video ? 'Watch video' : 'Read feature'}</b>
            </span>
          </a>
        </li>)}
      </ul>
    </section>
    <SocialMetrics {...mealContent[meal].social} />
  </>;
}

function Reality({ meal }: { meal: MealId }) {
  return <>
    <section className="katz-card">
      <h2>{meals[meal].label} diner reports</h2>
      {meal === 'brunch' ? <>
        <h3>A pancake to share</h3>
        <p>Two diners described the pancake as large enough to share and praised its fluffiness. Another found it eggy with dry edges and preferred the chicken katsu sando.</p>
        <p className="footnote">Three published diner reports</p>
        <a href={brunchReviews}>Read the brunch reports</a>
      </> : <>
        <h3>Tonkatsu and generous duck portions</h3>
        <p>A March 2025 diner praised the tonkatsu and accommodating staff. A July 2025 diner enjoyed the duck and found it generous for two.</p>
        <p className="footnote">Two dated OpenTable diner reports</p>
        <a href={dinnerReviews}>Read the dinner reports</a>
      </>}
    </section>
    <section className="katz-card">
      <h2>Walk-ins and reservations</h2>
      <p>The host can quote a wait and add you to the list in person.</p>
      <a href={faq}>Read the restaurant’s policy</a>
    </section>
  </>;
}

export function RuleOfThirdsProfile() {
  const [params, setParams] = useSearchParams();
  const [savedMeal, setSavedMeal] = useState(savedRuleMeal);
  const requestedMeal = params.get('meal');
  const meal = isMealId(requestedMeal) ? requestedMeal : savedMeal;

  useEffect(() => { document.title = 'Rule of Thirds · Gather'; }, []);

  function selectMeal(next: string) {
    if (!isMealId(next)) return;
    setSavedMeal(next);
    try {
      sessionStorage.setItem(mealKey, next);
    } catch {
      // The URL still carries the selection for this visit.
    }
    setParams((previous) => {
      const updated = new URLSearchParams(previous);
      updated.set('meal', next);
      return updated;
    }, { replace: true });
  }

  return <div className="frame irion-cover rule-unified">
    <Masthead step="Restaurant" back="/" backLabel="Home" />
    <main id="content" tabIndex={-1}>
      <section className="cover-story">
        <div className="cover-heading"><h1>{restaurant.name}</h1><span className="cuisine">Japanese<br />Izakaya</span></div>
        <figure className="cover-photo">
          <div className="cover-image">
            <img src={restaurant.photo.url} alt={restaurant.photo.caption} />
            <span className="area-sticker"><MapPin aria-hidden="true" />Greenpoint</span>
          </div>
          <figcaption className="cover-credit"><a href={restaurant.photo.source}>{restaurant.photo.credit}</a></figcaption>
        </figure>
        <p className="cover-address"><MapPin aria-hidden="true" />{restaurant.address}</p>
      </section>
      <label className="katz-window rule-meal-select"><strong>Meal</strong>
        <select value={meal} onChange={(event) => selectMeal(event.currentTarget.value)}>
          <option value="brunch">Brunch</option><option value="dinner">Dinner</option>
        </select>
      </label>
      <ProfileTabs panels={[
        { name: 'Overview', render: (goTo) => <Overview meal={meal} goTo={goTo} /> },
        { name: 'Menu', render: () => <Highlights key={meal} meal={meal} /> },
        { name: 'Social', render: () => <Social meal={meal} /> },
        { name: 'Reality', render: () => <Reality meal={meal} /> },
      ]} />
    </main>
    <Footer><a className="primary" href="https://www.google.com/maps/dir/?api=1&destination=171+Banker+St+Brooklyn+NY">Get directions</a></Footer>
  </div>;
}



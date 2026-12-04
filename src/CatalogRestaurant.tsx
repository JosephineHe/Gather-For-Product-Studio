import { CalendarDays, MapPin, Play } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { BookingAction, Footer, Masthead, RestaurantPhoto, RestaurantWebsite } from './components';
import { ProfilePriceBreakdown } from './ProfilePriceBreakdown';
import { DishDialog } from './DishDialog';
import { SocialMetrics } from './SocialMetrics';
import { ProfileTabs } from './ProfileTabs';
import { isTwinsEligible, loadVenueProfile, type MenuHighlight, type VenueProfile, type VenueProfileResult } from './venue-data';
import './catalog-restaurant.css';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const days = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };
const time = (value: string) => {
  const [hour, minute] = value.split(':').map(Number);
  return (hour % 12 || 12) + ':' + String(minute).padStart(2, '0') + (hour >= 12 ? ' PM' : ' AM');
};

function Hours({ hours }: { hours: VenueProfile['hours'] }) {
  if (!hours) return null;
  return <>
    <dl className="katz-hours">
      {hours.periods.map(({ days: periodDays, opens, closes, closesNextDay }, index) =>
        <Fragment key={index}><dt>{periodDays.map((day) => days[day]).join(', ')}</dt><dd>{
          opens === closes && closesNextDay ? 'Open 24 hours' :
            time(opens) + '–' + (closesNextDay && closes === '00:00' ? 'midnight' :
              time(closes) + (closesNextDay ? ' next day' : ''))
        }</dd></Fragment>)}
      {hours.exceptions?.map(({ date, note }) => <Fragment key={date}><dt>{date}</dt><dd>{note}</dd></Fragment>)}
      {hours.closedDays?.map((day) => <Fragment key={day}><dt>{days[day]}</dt><dd>Closed</dd></Fragment>)}
    </dl>
    <a href={hours.source.url}>{hours.source.label}</a>
  </>;
}


function Order({ meal }: { meal: VenueProfile['meals'][number] }) {
  const { sampleOrder, tastingMenuPrice } = meal;
  if (tastingMenuPrice) return <p><strong>{money.format(tastingMenuPrice.amount)} per person</strong> · {tastingMenuPrice.includes}</p>;
  if (!sampleOrder) return null;
  return <>
    <p><strong>{money.format(sampleOrder.perPerson)} estimated per person</strong> for a sample {meal.label.toLowerCase()} for {sampleOrder.partySize}.</p>
    <ProfilePriceBreakdown rows={sampleOrder.items.map(({ name, quantity, unitPrice }) =>
      [(quantity > 1 ? quantity + ' × ' : '') + name, quantity * unitPrice])} total={sampleOrder.total} />
    <p className="footnote">{sampleOrder.includes} <a href={sampleOrder.source.url}>Price source</a></p>
  </>;
}

function Overview({ profile, openMenu }: { profile: VenueProfile; openMenu: () => void }) {
  const { hype, ratings, reservation, meals, hours } = profile;
  return <>
    {ratings.length > 0 && <section className="katz-card">
      <h2>Ratings</h2>
      <dl className="katz-rating-sources">
        {ratings.map(({ score, scale, reviewCount, source }) => <div key={source.url}>
          <dt><a href={source.url}>{source.label}</a></dt>
          <dd><strong>{score} / {scale}</strong>{reviewCount !== null && <span>{reviewCount.toLocaleString('en-US')} ratings</span>}</dd>
        </div>)}
      </dl>
      <p className="footnote">Ratings snapshot · checked {ratings[0].source.checkedOn}</p>
    </section>}
    <section className="katz-card katz-hype">
      <h2>Hype Rating</h2>
      {hype ? <>
        <strong className="katz-number">{hype.score}%</strong>
        <progress max={100} value={hype.score} aria-label="Hype Rating" />
        <p className="footnote">{hype.calibrationVersion ? 'Calibrated estimate' : hype.method === 'estimated' ? 'Pilot estimate' : 'Calculated'} · {hype.assessedOn}</p>
        <p>Hype Rating estimates public attention using reviews, coverage, and demand.</p>
        {meals.length > 0 && isTwinsEligible(profile) &&
          <Link className="primary" to={`/restaurants/${profile.id}/twins`}>Explore Restaurant Twins</Link>}
        <details><summary>How Hype Rating works</summary>
          {hype.rawScore !== undefined && <p>The calibration converts {hype.rawScore} raw evidence points to {hype.score}%.</p>}
          <ul>{hype.signals.map(({ type, points, finding, sources }) =>
            <li key={type}><strong>{points} points</strong> · {finding} {sources.map((source) => <a key={source.url} href={source.url}>{source.label} </a>)}</li>)}</ul>
        </details>
      </> : <p>Hype rating unavailable.</p>}
    </section>
    {meals.length > 0 && <section className="katz-card">
      <h2>What to order</h2>
      {meals.map((meal) => <div key={meal.id}>
        <p>{meal.highlights.slice(0, 3).map(({ name }) => name).join(' · ')}</p>
        <Order meal={meal} />
      </div>)}
      <button className="katz-text-button" type="button" onClick={openMenu}>See menu highlights</button>
    </section>}
    <section className="katz-card">
      <h2>Plan your visit</h2>
      {hours ? <Hours hours={hours} /> : <p>Check current hours with the restaurant.</p>}
      <div className="catalog-actions">
        {reservation?.type === 'direct' && <a className="primary reservation-action" href={reservation.url}><CalendarDays aria-hidden="true" /> Request a reservation</a>}
        {reservation?.type === 'phone' && <a className="primary reservation-action"
          href={'tel:' + reservation.phone.replace(/[^+\d]/g, '')}><CalendarDays aria-hidden="true" /> Call to reserve</a>}
        {reservation?.type === 'platform' && <BookingAction booking={reservation} />}
        {reservation?.type === 'walk_in' && <a href={reservation.source.url}>Walk-in policy</a>}
      </div>
      {reservation?.type === 'direct' && reservation.phone && <a href={'tel:' + reservation.phone.replace(/[^+\d]/g, '')}>{reservation.phone}</a>}
    </section>
  </>;
}

function dishPrice(price: MenuHighlight['price']) {
  if (!price) return 'Price unavailable';
  return 'amount' in price ? money.format(price.amount) : money.format(price.minAmount) + '–' + money.format(price.maxAmount);
}

function Menu({ meals }: { meals: VenueProfile['meals'] }) {
  const [selected, setSelected] = useState<MenuHighlight | null>(null);
  if (!meals.length) return <section className="katz-card"><h2>Menu</h2><p>Menu highlights are unavailable.</p></section>;
  return <>
    {meals.map((meal) => {
      const groups = new Map<string, MenuHighlight[]>();
      for (const dish of meal.highlights) {
        const category = dish.category ?? 'Featured dishes';
        const dishes = groups.get(category) ?? [];
        dishes.push(dish);
        groups.set(category, dishes);
      }
      return <section className="menu-sheet katz-menu" key={meal.id}>
        <h2>{meal.label} highlights</h2>
        <p>Prices from the restaurant’s published menu.</p>
        <Hours hours={meal.hours} />
        {[...groups].map(([category, dishes]) => <section key={category}>
          <h3>{category}</h3>
          <div className="katz-bubbles" role="group" aria-label={category}>
            {dishes.map((dish) => <button className="katz-bubble" type="button" key={dish.name}
              aria-haspopup="dialog" onClick={() => setSelected(dish)}>
              {dish.photo && <span className="dish-bubble-preview"><img src={dish.photo.url} alt="" loading="lazy" /></span>}
              <span className="dish-bubble-label"><strong>{dish.name}</strong><span>{dishPrice(dish.price)}</span></span>
            </button>)}
          </div>
        </section>)}
        <a className="menu-link" href={meal.menu.url}>View full menu</a>
      </section>;
    })}
    {selected && <DishDialog name={selected.name} description={selected.description ?? ''} onClose={() => setSelected(null)}>
      {selected.photo && <RestaurantPhoto kind="dish-photo" photo={{
        url: selected.photo.url, caption: selected.photo.alt, credit: selected.photo.credit, source: selected.photo.source.url,
      }} />}
      <p><strong>{dishPrice(selected.price)}</strong></p>
    </DishDialog>}
  </>;
}

function Social({ profile }: { profile: VenueProfile }) {
  return <>
    <section className="katz-card">
      <h2>{profile.name} posts</h2>
      {profile.socialPosts.length ? <ul className="rule-social-posts">{profile.socialPosts.map((post) => <li key={post.url}>
        <a className={post.thumbnail ? 'rule-social-post' : 'rule-social-caption'} href={post.url}>
          {post.thumbnail && <span className="rule-social-image"><img src={post.thumbnail} alt="" loading="lazy" /><Play aria-hidden="true" /></span>}
          <span className="rule-social-caption"><strong>{post.title ?? post.creator}</strong>
            <small>{post.creator} · {post.platform}</small><span>{post.note}</span>
          </span>
        </a>
      </li>)}</ul> : <p>No sourced posts yet.</p>}
      {profile.socialMetrics.map(({ label, value, unit, scope, window, source }) =>
        <p className="footnote" key={label}>{label} · {value.toLocaleString('en-US')} {unit} · {scope} · {window} · <a href={source.url}>{source.label}</a></p>)}
    </section>
    {profile.illustrativeSocialMetrics && <SocialMetrics {...profile.illustrativeSocialMetrics} />}
  </>;
}

function Reality({ findings }: { findings: VenueProfile['realityFindings'] }) {
  if (!findings.length) return <section className="katz-card"><h2>What diners report</h2><p>No review findings yet.</p></section>;
  return <>{findings.map(({ title, finding, reviewPeriod, sources }) => <section className="katz-card" key={finding}>
    <h2>{title ?? 'What diners report'}</h2>
    <p>{finding}</p>
    <p className="footnote">{reviewPeriod}</p>
    {sources.map((source) => <a key={source.url} href={source.url}>{source.label} </a>)}
  </section>)}</>;
}

function Profile({ profile }: { profile: VenueProfile }) {
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    document.title = profile.name + ' · Gather';
    main.current?.focus({ preventScroll: true });
  }, [profile.name]);
  return <div className="frame irion-cover irion-unified catalog-restaurant">
    <Masthead step="Restaurant" back="/" backLabel="Home" />
    <main id="content" tabIndex={-1} ref={main}>
      <section className="cover-story">
        <div className="cover-heading"><h1>{profile.name}</h1><span className="cuisine">{profile.cuisine}</span></div>
        {profile.photo && <figure className="cover-photo">
          <div className="cover-image"><img src={profile.photo.url} alt={profile.photo.alt} width={600} height={360} />
            <span className="area-sticker"><MapPin aria-hidden="true" />{profile.neighborhood}</span>
          </div>
          <figcaption className="cover-credit"><a href={profile.photo.source.url}>{profile.photo.credit}</a></figcaption>
        </figure>}
        <p className="cover-address"><MapPin aria-hidden="true" />{profile.address}</p>
        {profile.website && <RestaurantWebsite url={profile.website} />}
      </section>
      <ProfileTabs panels={[
        { name: 'Overview', render: (goTo) => <Overview profile={profile} openMenu={() => goTo('Menu')} /> },
        { name: 'Menu', render: () => <Menu meals={profile.meals} /> },
        { name: 'Social', render: () => <Social profile={profile} /> },
        { name: 'Reality', render: () => <Reality findings={profile.realityFindings} /> },
      ]} />
    </main>
    <Footer><a className="primary" href={'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(profile.address)}>Get directions</a></Footer>
  </div>;
}

export function CatalogRestaurant() {
  const { id = '' } = useParams();
  const [state, setState] = useState<{ id: string; result?: VenueProfileResult; failed?: boolean }>();
  useEffect(() => {
    let active = true;
    loadVenueProfile(id).then((result) => {
      if (active) setState({ id, result });
    }, () => {
      if (active) setState({ id, failed: true });
    });
    return () => { active = false; };
  }, [id]);

  if (state?.id === id && state.result?.type === 'existing') return <Navigate replace to={state.result.path} />;
  if (state?.id === id && state.result?.type === 'catalog') return <Profile key={id} profile={state.result.profile} />;
  return <div className="frame irion-cover">
    <Masthead step="Restaurant" back="/" backLabel="Home" />
    <main id="content" tabIndex={-1}>
      <p role="status">{state?.id !== id ? 'Loading restaurant…' : state.failed ? 'The profile could not load.' : 'Restaurant not found.'}</p>
    </main>
  </div>;
}

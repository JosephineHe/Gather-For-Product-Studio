import { ArrowRight, Banknote, CalendarDays, MapPin, Utensils } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import { BookingStat, Masthead, MatchRing, RestaurantPhoto, ScoreColumn, Stat } from './components';
import { TwinDishHighlights } from './TwinDishHighlights';
import { atmosphereMaximum, maxTwinPriceDifference, walkingDirections, walkingLabel } from './twin-score';
import { WeightedMatchBadge, WeightedMatchBreakdown } from './WeightedTwinMatch';
import { dinnerAmount, sriDishPhoto, sriEvidence, sriNearbyVenues, sriPraPhaiAddress, sriPraPhaiPrice } from './sripraphai-pilot';
import { displayedTwinMatch, rankRestaurantTwins, twinFactors, twinWeights, type RankedTwin, type TwinFactor } from './rank-restaurant-twins';
import { isTwinsEligible, loadRankingVenues, loadVenueProfile, venueProfilePath, type RankingVenue, type VenueMeal, type VenueProfile } from './venue-data';

const points = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const labels = { dishes: 'Dishes', price: 'Price', location: 'Location' };
const icons = { dishes: Utensils, price: Banknote, location: MapPin };
const distance = (km: number) => km < 1 ? Math.round(km * 1000) + ' m' : km.toFixed(2) + ' km';

function TwinPhoto({ twin }: { twin: RankedTwin }) {
  const { photo } = twin.venue;
  return photo ? <RestaurantPhoto kind="hero-photo" photo={{
    url: photo.url, caption: photo.alt, credit: photo.credit, source: photo.source.url,
  }} /> : null;
}

function TwinFacts({ twin }: { twin: RankedTwin }) {
  const { referencePrice } = twin.meal;
  const { reservation } = twin.venue;
  const evidence = twin.pilot ? sriEvidence.get(twin.venue.id) : undefined;
  return <div className="stats twin-facts">
    <Stat label={!evidence?.price && referencePrice?.basis === 'sample_order_total' ? 'Estimated order price' : 'Estimated per person'}
      value={evidence?.price ? money.format(dinnerAmount(evidence.price)) : referencePrice ? money.format(referencePrice.amount) : 'Unavailable'}
      detail={evidence?.price ? 'Two online menu mains for two' : evidence && referencePrice ? 'Existing sample order · separate basis' : undefined} />
    {reservation?.type === 'platform' ? <BookingStat booking={reservation} /> :
      <div className="stat booking-stat">
        <span className="label">Reservations</span>
        {reservation?.type === 'phone' ? <a className="primary reservation-action"
          href={'tel:' + reservation.phone.replace(/[^+\d]/g, '')}><CalendarDays aria-hidden="true" /> Call to reserve</a> :
          reservation?.type === 'direct' ? <a className="primary reservation-action" href={reservation.url}>
            <CalendarDays aria-hidden="true" /> Request a reservation</a> :
          reservation?.type === 'walk_in' ? <strong>Walk-ins</strong> : <strong>Availability unconfirmed</strong>}
      </div>}
  </div>;
}

function MatchVisual({ twin }: { twin: RankedTwin }) {
  if (twin.pilot) return <WeightedMatchBreakdown result={twin.pilot} />;
  const dimensions = [
    { label: 'Dishes', value: twin.contributions.dishes, maximum: twinWeights.dishes },
    { label: 'Price', value: twin.contributions.price, maximum: twinWeights.price },
    { label: 'Atmosphere', value: twin.atmosphere?.points ?? null, maximum: atmosphereMaximum },
  ];
  return <figure className="score-panel">
    <figcaption>Match breakdown</figcaption>
    <div className="score-columns">{dimensions.map(({ label, value, maximum }) =>
      <div className="score-column" data-factor={label} key={label}>
        {value === null ? <><strong>{label}</strong><small>Score unavailable</small></> :
          <><ScoreColumn score={Math.round(value / maximum * 100)} label={label} />
            <small>{points.format(value)}/{maximum} pts</small></>}
      </div>,
    )}</div>
  </figure>;
}

function TwinMatchBadge({ twin }: { twin: RankedTwin }) {
  return twin.pilot ? <WeightedMatchBadge total={twin.pilot.total} /> : <MatchRing score={displayedTwinMatch(twin)} />;
}

function PilotWalk({ twin, directions = false }: { twin: RankedTwin; directions?: boolean }) {
  const evidence = twin.pilot && sriEvidence.get(twin.venue.id);
  if (!evidence) return null;
  return <p className="footnote">{walkingLabel(evidence.walkSeconds)} from SriPraPhai · estimated.
    {directions && <> <a href={walkingDirections(sriPraPhaiAddress, twin.venue.address)}>Walking directions</a></>}
  </p>;
}

function MatchBreakdown({ twin, factors, profile, meal, candidateMeal }: {
  twin: RankedTwin; factors: readonly TwinFactor[]; profile: VenueProfile;
  meal: VenueMeal; candidateMeal?: VenueMeal;
}) {
  const evidence = twin.pilot && sriEvidence.get(twin.venue.id);
  if (evidence) return <section className="katz-card twin-profile-card">
    <h2>How the match adds up</h2>
    <MatchVisual twin={twin} />
    <PilotWalk twin={twin} directions />
    {!evidence.price && <p><strong>Price.</strong> Comparable order unavailable on the reviewed ordering channel.
      {twin.meal.referencePrice && ' The meal estimate above uses a different sample order source.'}</p>}
    <details className="score-guide"><summary>Scoring notes and sample orders</summary>
      {factors.includes('dishes') && <p>Signature dishes carry twice the weight of other highlights. Unmatched dishes earn zero points.</p>}
      <p><strong>Price.</strong> Two individual dinner mains for two diners at listed Uber Eats base prices, before extras, drinks, fees, tax, and tip.</p>
      {[
        { name: profile.name, order: sriPraPhaiPrice },
        { name: twin.venue.name, order: evidence.price },
      ].map(({ name, order }) => order && <p key={name}><strong>{name}.</strong>{' '}
        {order.mains.map((main) => main.name + ' (' + money.format(main.price) + ')').join(' + ')}
        {' · '}{money.format(dinnerAmount(order))} per person. <a href={order.source}>Menu prices</a></p>)}
      <p><strong>Atmosphere.</strong> {evidence.atmosphere.reason} <a href={evidence.atmosphere.source}>Source</a></p>
      <p>Selected filters receive more weight. The walking estimate comes from OpenStreetMap pedestrian routing.</p>
    </details>
  </section>;
  return <section className="katz-card twin-profile-card">
    <h2>How the match adds up</h2>
    <MatchVisual twin={twin} />
    <details className="score-guide"><summary>Scoring notes and sample orders</summary>
      <div className="items">
        {(['dishes', 'price', ...(factors.includes('location') ? ['location'] as const : [])] as const).map((factor) => <article key={factor} className="item">
          <div className="dish-top"><h3>{labels[factor]}</h3>
            <span className="dish-score">{twin.contributions[factor] === null ? 'Unavailable' :
              points.format(twin.contributions[factor]) + '/' + twinWeights[factor]}</span>
          </div>
          {factor === 'dishes' && <>
            <p>Signature dishes carry twice the weight of other highlights. Unmatched dishes earn zero points.</p>
            <details className="price-details"><summary>See each dish’s contribution</summary>
              <ul className="dish-contributions">{twin.dishPairs.map(({ reference, similarity, maximumPoints }) => <li key={reference}>
                <span>{reference}</span><strong>{points.format(similarity * maximumPoints)} of {points.format(maximumPoints)} points</strong>
                <small>{Math.round(similarity * 100)}% dish match</small>
              </li>)}</ul>
            </details>
          </>}
          {factor === 'price' && twin.price && <>
            <p>{money.format(twin.price.candidateAmount)} here and {money.format(twin.price.referenceAmount)} at {profile.name}
              {twin.price.perPerson ? ' per person' : ' per order'}. A larger price gap lowers the score.</p>
            {(meal.sampleOrder || candidateMeal?.sampleOrder) && <details className="price-details"><summary>See the sample orders</summary>
              {[[profile.name, meal.sampleOrder], [twin.venue.name, candidateMeal?.sampleOrder]].map(([name, order]) =>
                typeof order === 'object' && order !== null && typeof name === 'string' &&
                  <p key={name}><strong>{name}.</strong> {order.items.map(({ quantity, name }) =>
                    quantity > 1 ? quantity + ' × ' + name : name).join(' and ')} for {order.partySize}. {order.includes}</p>)}
            </details>}
          </>}
          {factor === 'location' && twin.distanceKm !== null &&
            <p>{distance(twin.distanceKm)} from {profile.name} in a straight line. Shorter distances earn more points.</p>}
        </article>)}
        {twin.atmosphere && <article className="item">
          <div className="dish-top"><h3>Atmosphere</h3><span className="dish-score">{twin.atmosphere.points}/{atmosphereMaximum}</span></div>
          <p>{twin.atmosphere.reason}</p>
        </article>}
      </div>
    </details>
    <p className="footnote">{twin.overallMatch === null ? 'The displayed percentage uses the selected filters. An overall score needs comparable price and atmosphere evidence.' :
      'Dishes, Price, and Atmosphere add up to the overall match. The selected filters help choose which twins appear.'}</p>
    <details className="score-guide"><summary>What do the dish percentages mean?</summary>
      <p>100% is the same core dish, 75% is a close preparation, 50% is shared main ingredients with a different preparation, and 0% means no comparable dish was found.</p>
    </details>
  </section>;
}

function TwinDetail({ twin, factors, profile, meal, back }: {
  twin: RankedTwin; factors: readonly TwinFactor[]; profile: VenueProfile; meal: VenueMeal; back: string;
}) {
  const [candidate, setCandidate] = useState<VenueProfile>();
  const supplemental = sriNearbyVenues.some(({ id }) => id === twin.venue.id);
  useEffect(() => {
    if (supplemental) return;
    let active = true;
    loadVenueProfile(twin.venue.id).then((entry) => {
      if (active && entry?.type === 'catalog') setCandidate(entry.profile);
    }, () => {});
    return () => { active = false; };
  }, [twin.venue.id, supplemental]);

  const candidateMeal = candidate?.meals.find(({ id }) => id === twin.meal.id);
  const signatureOnly = Boolean(twin.pilot && factors.includes('location') && !factors.includes('dishes'));
  const signatureHighlights = (candidateMeal?.highlights.map(({ name }) => ({ name })) ?? twin.meal.dishes)
    .slice(0, 3).map(({ name }) => {
      const picture = candidateMeal?.highlights.find((item) => item.name === name)?.photo ?? sriDishPhoto(twin.venue.id, name);
      return { name, photo: picture && { url: picture.url, caption: picture.alt, credit: picture.credit, source: picture.source.url } };
    });
  const highlights = twin.dishPairs.map(({ reference, candidate: name, similarity, sharedTags }) => {
    const dishPhoto = candidateMeal?.highlights.find((highlight) => highlight.name === name)?.photo;
    return {
      name, reference, score: Math.round(similarity * 100),
      reason: sharedTags.length ? 'Shared menu characteristics: ' + sharedTags.join(', ') + '.' : '',
      photo: dishPhoto && {
        url: dishPhoto.url, caption: dishPhoto.alt, credit: dishPhoto.credit, source: dishPhoto.source.url,
      },
    };
  });
  return <div className="frame rule-guide irion-detail">
    <Masthead step="Twin details" back={back} backLabel="Restaurant Twins" />
    <main id="content" tabIndex={-1}>
      <section className="hero twin-hero" data-tone="rose"><div><span className="eyebrow">{meal.label} Twin</span>
        <h1>{twin.venue.name}</h1><p>{twin.venue.neighborhood} · {twin.venue.address}</p></div>
        <TwinMatchBadge twin={twin} />
      </section>
      <TwinPhoto twin={twin} />
      <TwinFacts twin={twin} />
      <MatchBreakdown twin={twin} factors={factors} profile={profile} meal={meal} candidateMeal={candidateMeal} />
      {(signatureOnly || supplemental || highlights.length > 0) && <section className="katz-card twin-profile-card">
        <h2>{signatureOnly || supplemental ? 'Signature dishes' : 'How the dishes compare'}</h2>
        <TwinDishHighlights restaurant={profile.name} dishes={signatureOnly || supplemental ? signatureHighlights : highlights} />
      </section>}
      {candidate?.atmosphere && <section className="katz-card twin-profile-card">
        <h2>Atmosphere</h2><p>{candidate.atmosphere.summary}</p>
        <a href={candidate.atmosphere.source.url}>{candidate.atmosphere.source.label}</a>
      </section>}
      <section className="katz-card twin-profile-card">
        <h2>Menu and sources</h2>
        {twin.meal.menuUrl && <a className="primary twin-menu-action" href={twin.meal.menuUrl} target="_blank" rel="noopener noreferrer">Restaurant menu</a>}
        {!supplemental && <Link to={venueProfilePath(twin.venue)}>Open restaurant profile</Link>}
        {candidate?.reservation && <p className="footnote"><a href={candidate.reservation.source.url}>Reservation information</a></p>}
        {twin.venue.camis && <p className="footnote twin-inspection-credit">NYC inspection database · CAMIS {twin.venue.camis}</p>}
      </section>
    </main>
  </div>;
}

type State = { id: string; profile: VenueProfile; catalog: readonly RankingVenue[] } |
  { id: string; unavailable: true } | { id: string; failed: true };

export function CatalogTwins() {
  const { id = '', twinId } = useParams();
  const [params, setParams] = useSearchParams();
  const [state, setState] = useState<State>();
  const profilePath = '/restaurants/' + id;
  const listPath = profilePath + '/twins';

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const entry = await loadVenueProfile(id);
        if (!active) return;
        if (entry?.type !== 'catalog' || !isTwinsEligible(entry.profile) || !entry.profile.meals.length) {
          setState({ id, unavailable: true });
          return;
        }
        const catalog = await loadRankingVenues();
        if (active) setState({ id, profile: entry.profile, catalog });
      } catch {
        if (active) setState({ id, failed: true });
      }
    }
    void load();
    return () => { active = false; };
  }, [id]);

  const current = state?.id === id ? state : undefined;
  if (current && 'unavailable' in current) return <Navigate to={profilePath} replace />;
  if (!current || 'failed' in current) return <div className="frame irion-guide">
    <Masthead step="Twins" back={profilePath} backLabel="Restaurant" />
    <main id="content" tabIndex={-1}><p role="status">{current ? 'Restaurant Twins could not load.' : 'Loading Restaurant Twins…'}</p></main>
  </div>;

  const { profile, catalog } = current;
  const meal = profile.meals.find(({ id }) => id === params.get('meal')) ?? profile.meals[0];
  const requested = twinFactors.filter((factor) => params.getAll('match').includes(factor));
  const selected: readonly TwinFactor[] = requested.length ? requested : ['dishes'];
  const matches = rankRestaurantTwins(catalog, id, meal.id, selected);
  const query = params.toString();
  const backToResults = listPath + (query ? '?' + query : '');

  function toggleFactor(factor: TwinFactor) {
    const next = selected.includes(factor) ? selected.filter((item) => item !== factor) : [...selected, factor];
    if (!next.length) return;
    const updated = new URLSearchParams(params);
    updated.delete('match');
    next.forEach((value) => updated.append('match', value));
    setParams(updated, { replace: true });
  }

  if (twinId) {
    const twin = matches.find(({ venue }) => venue.id === twinId);
    if (!twin) return <Navigate to={backToResults} replace />;
    return <TwinDetail key={twinId} twin={twin} factors={selected} profile={profile} meal={meal} back={backToResults} />;
  }

  return <div className="frame rule-guide irion-guide">
    <Masthead step={meal.label + ' twins'} back={profilePath} backLabel={profile.name} />
    <main id="content" tabIndex={-1}>
      <div className="intro"><span className="eyebrow">Alternatives to {profile.name}</span><h1>Restaurant Twins</h1></div>
      {profile.meals.length > 1 && <label className="catalog-meal-select">Meal
        <select value={meal.id} onChange={(event) => {
          const next = new URLSearchParams(params);
          next.set('meal', event.target.value);
          setParams(next, { replace: true });
        }}>
          {profile.meals.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>}
      <fieldset className="irion-filters">
        <legend>Match on</legend>
        {twinFactors.map((factor) => {
          const Icon = icons[factor];
          return <button key={factor} type="button" aria-pressed={selected.includes(factor)}
            onClick={() => toggleFactor(factor)}><Icon aria-hidden="true" />{labels[factor]}</button>;
        })}
      </fieldset>
      {id === 'sripraphai' && selected.includes('location') && <p>Within a 20-minute estimated walk from SriPraPhai.</p>}
      {selected.includes('price') && <details className="irion-note">
        <summary>How we compare prices</summary>
        {id === 'sripraphai' ? <p>Within {money.format(maxTwinPriceDifference)} of SriPraPhai’s {money.format(dinnerAmount(sriPraPhaiPrice))} per-person estimate. Both orders use two individual mains at Uber Eats base menu prices.</p> : <>
        {meal.sampleOrder && <p>{profile.name} sample {meal.label.toLowerCase()} · {money.format(meal.sampleOrder.perPerson)} per person.
          {' '}{meal.sampleOrder.items.map(({ name }) => name).join(' and ')} for {meal.sampleOrder.partySize}.</p>}
        <p>Price compares orders on the same basis and channel. {meal.sampleOrder?.includes}</p>
        </>}
      </details>}
      <p role="status">{matches.length} {matches.length === 1 ? 'match' : 'matches'}</p>
      {matches.length < 3 && <p>There is limited evidence for these factors. Try changing the selection to see more options.</p>}
      <div className="cards">
        {matches.map((twin, index) => {
          const target = { pathname: listPath + '/' + twin.venue.id, search: query };
          return <article className="card" data-tone={['rose', 'sage', 'honey'][index]} key={twin.venue.id}>
            <Link className="card-top" to={target}>
              <div><span className="label">Twin {index + 1}</span><h2>{twin.venue.name}</h2></div>
              <TwinMatchBadge twin={twin} />
            </Link>
            <TwinPhoto twin={twin} />
            <TwinFacts twin={twin} />
            <PilotWalk twin={twin} />
            <details className="card-breakdown"><summary>Match breakdown</summary>
              <MatchVisual twin={twin} />
            </details>
            <Link className="card-more" to={target} aria-label={'View ' + twin.venue.name + ' match details'}>View match details <ArrowRight aria-hidden="true" /></Link>
          </article>;
        })}
      </div>
    </main>
  </div>;
}


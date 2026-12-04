import { ArrowRight, Banknote, MapPin, Utensils } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router';
import { Home } from './Home';
import { CatalogRestaurant } from './CatalogRestaurant';
import { CatalogTwins } from './CatalogTwins';
import { AtomixProfile } from './AtomixProfile';
import { RuleOfThirdsProfile, savedRuleMeal } from './RuleOfThirdsProfile';
import { KatzProfile, KatzTwins, KatzTwinProfile } from './Katz';
import { IrionDinner, IrionTwinProfile } from './IrionDinner';
import { IrionProfile } from './IrionProfile';
import { ruleTwinFood, twinDishPhotos } from './twin-food';
import { TwinDishHighlights } from './TwinDishHighlights';
import { twinFactors, twinWeights } from './rank-restaurant-twins';
import { distanceBetween, locationPoints } from './twin-score';
import {
  BookingStat, ChoiceSummary, Footer, Masthead, MatchRing, ScoreColumn,
  RestaurantPhoto, SelectButton, Stat,
} from './components';
import {
  formatPrice, isMealId, isTwinId, matchPoints, meals, restaurant, twins,
  type Meal, type MealId, type Twin, type TwinId,
} from './restaurants';

const twinIds = Object.keys(twins).filter(isTwinId);
const ruleFactorLabels = { dishes: 'Dishes', price: 'Price', location: 'Location' };
const ruleFactorIcons = { dishes: Utensils, price: Banknote, location: MapPin };
// Coordinates from the NYC inspection venue index.
const ruleCoordinates = { latitude: 40.72451870397, longitude: -73.95453822415 };
const ruleTwinCoordinates = {
  softbite: { latitude: 40.74917195538, longitude: -73.94188576465 },
  'vert-frais': { latitude: 40.74870007329, longitude: -73.94231566154 },
  'hi-collar': { latitude: 40.72961316131, longitude: -73.9882304827 },
  yopparai: { latitude: 40.7197370803, longitude: -73.98474375084 },
  teruko: { latitude: 40.74445190578, longitude: -73.99652104494 },
  wakuwaku: { latitude: 40.65591090812, longitude: -74.00707117815 },
} satisfies Record<TwinId, typeof ruleCoordinates>;
const ruleDistances = new Map(twinIds.map((id) => [id, distanceBetween(ruleCoordinates, ruleTwinCoordinates[id])]));

function Page({ title, step, back, children, footer }: {
  title: string;
  step: string;
  back?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => { document.title = `${title} · Gather`; }, [title]);

  return (
    <div className={`frame rule-guide ${step === 'Compare' ? 'irion-guide' : step === 'Restaurant' ? 'irion-cover' : 'irion-detail'}`}>
      <Masthead step={step} back={back} />
      <main id="content" tabIndex={-1}>{children}</main>
      {footer}
    </div>
  );
}

function TwinCard({ id, rank, score, search, location }: {
  id: TwinId; rank: number; score: number; search: string; location: boolean;
}) {
  const twin: Twin = twins[id];
  const target = { pathname: `/twins/${twin.meal}/${id}`, search };
  const distance = ruleDistances.get(id);

  return (
    <article className="card" data-tone={twin.tone}>
      <Link className="card-top" to={target}>

        <div>
          <span className="label">Twin {rank}</span>
          <h2>{twin.name}</h2>
        </div>
        <MatchRing score={score} />
      </Link>
      {ruleTwinFood[id] && <RestaurantPhoto photo={ruleTwinFood[id]} kind="hero-photo" />}
      <div className="stats twin-facts">
        <Stat label="Estimated per person" value={formatPrice(twin.price)} />
        <BookingStat booking={twin.booking} />
      </div>
      {location && distance != null && <p>{distance.toFixed(1)} km from Rule of Thirds in a straight line</p>}
      {twin.affiliation && <p className="card-affiliation"><span className="label">Same restaurant group</span></p>}
      <details className="card-breakdown">
        <summary>Overall match breakdown · {matchPoints(twin).total}%</summary>
        <MatchVisual twin={twin} />
      </details>
      <Link className="card-more" to={target} aria-label={`View ${twin.name} match details`}>
        View match details <ArrowRight aria-hidden="true" />
      </Link>
    </article>
  );
}

function OverviewPage({ meal }: { meal: MealId }) {
  const [params, setParams] = useSearchParams();
  const menu = meals[meal];
  const selected = twinFactors.filter((factor) => params.getAll('match').includes(factor));
  const maximum = selected.reduce((total, factor) => total + twinWeights[factor], 0);
  const ranked = twinIds
    .filter((id) => twins[id].meal === meal)
    .flatMap((id) => {
      const points = matchPoints(twins[id]);
      if (!maximum) return [{ id, score: points.total }];
      const distance = ruleDistances.get(id);
      if (selected.includes('location') && distance == null) return [];
      const scores = { ...points, location: distance == null ? 0 : locationPoints(distance, twinWeights.location) };
      const score = Math.round(selected.reduce((total, factor) => total + scores[factor], 0) / maximum * 100);
      return [{ id, score }];
    })
    .sort((a, b) => b.score - a.score);

  return (
    <Page title={`${menu.label} Twins`} step="Compare" back={"/rule-of-thirds?meal=" + meal}>
      <div className="intro">
        <span className="eyebrow">Alternatives to {restaurant.name}</span>
        <h1>{menu.label} Twins</h1>
        <p>Compare dishes, estimated prices and atmosphere for the same meal.</p>
      </div>
      <fieldset className="irion-filters">
        <legend>Match on</legend>
        {twinFactors.map((factor) => {
          const Icon = ruleFactorIcons[factor];
          return <button key={factor} type="button" aria-pressed={selected.includes(factor)} onClick={() => {
            const next = new URLSearchParams(params);
            next.delete('match');
            for (const item of twinFactors) {
              if (item === factor ? !selected.includes(item) : selected.includes(item)) next.append('match', item);
            }
            setParams(next, { replace: true });
          }}><Icon aria-hidden="true" />{ruleFactorLabels[factor]}</button>;
        })}
      </fieldset>
      <p role="status">{selected.length ? 'Showing match percentages for ' + selected.map((factor) => ruleFactorLabels[factor]).join(' and ') + '.' : 'Showing overall match percentages.'}</p>
      <div className="cards">
        {ranked.map(({ id, score }, index) => <TwinCard id={id} rank={index + 1} key={id}
          score={score} search={params.toString()} location={selected.includes('location')} />)}
      </div>
      <ChoiceSummary meal={meal} allowReset />
      {meal === 'dinner' && <p className="footnote">Dinner times were observed Nov. 10, 2026. Follow the booking links for current availability.</p>}
    </Page>
  );
}

function MatchVisual({ twin }: { twin: Twin }) {
  const points = matchPoints(twin);
  const factors = [
    { name: 'Dishes', value: points.dishes, maximum: 60, color: 'dishes' },
    { name: 'Price', value: points.price, maximum: 25, color: 'price' },
    { name: 'Atmosphere', value: points.atmosphere, maximum: 15, color: 'atmosphere' },
  ];

  return (
    <figure className="score-panel">
      <figcaption>Match breakdown</figcaption>
      <div className="score-columns">{factors.map(factor =>
        <div className="score-column" key={factor.name} data-factor={factor.name === 'Atmosphere' ? 'Location' : factor.name}>
          <ScoreColumn score={Math.round(factor.value / factor.maximum * 100)} label={factor.name} />
          <small>{factor.value}/{factor.maximum} pts</small>
        </div>)}</div>
    </figure>
  );
}

function MatchBreakdown({ twin }: { twin: Twin }) {
  const menu = meals[twin.meal];
  const points = matchPoints(twin);

  return (
    <section className="katz-card twin-profile-card">
      <h2>How the match adds up</h2>
      <MatchVisual twin={twin} />
      <details className="score-guide"><summary>Scoring notes and sample orders</summary><div className="items">
        <article className="item">
          <div className="dish-top"><h3>Dishes</h3><span className="dish-score">{points.dishes}/60</span></div>
          <p>Five dish comparisons.{twin.meal === 'brunch' ? ' The signature pancake is worth twice as much as each savory dish.' : ' Each dish carries the same weight.'}</p>
          <details className="price-details">
            <summary>See each dish’s contribution</summary>
            <ul className="dish-contributions">
              {twin.dishes.map((dish, index) => dish.score > 0 && (
                <li key={menu.dishes[index].name}>
                  <span>{menu.dishes[index].name}</span>
                  <strong>{dish.score / 100 * menu.weights[index]} of {menu.weights[index]} points</strong>
                  <small>{dish.score}% dish match</small>
                </li>
              ))}
            </ul>
            <p>Dish points are added together and rounded to the nearest whole point.</p>
          </details>
        </article>
        <article className="item">
          <div className="dish-top"><h3>Price</h3><span className="dish-score">{points.price}/25</span></div>
          <p>{formatPrice(twin.price)} per person here and {formatPrice(menu.price)} at {restaurant.name}. A larger price gap lowers the score.</p>
          <details className="price-details">
            <summary>See the sample orders</summary>
            <p>{menu.priceMethod} Estimates exclude drinks, tax and tip.</p>
            <p><strong>{twin.name}.</strong> {twin.order}.</p>
            <p><strong>{restaurant.name}.</strong> {menu.order}.</p>
          </details>
        </article>
        <article className="item">
          <div className="dish-top"><h3>Atmosphere</h3><span className="dish-score">{points.atmosphere}/15</span></div>
          <p>{twin.atmosphereReason}</p>
        </article>
      </div>
      </details><p className="footnote">Gather estimates the match from dishes, price and atmosphere.</p>
      <details className="score-guide">
        <summary>What do the dish percentages mean?</summary>
        <p>100% means the same core dish, 75% a close preparation, 50% shared main ingredients with a different preparation, and 0% no comparable dish found on the reviewed menu.</p>
      </details>
    </section>
  );
}

function TwinPage({ id }: { id: TwinId }) {
  const { search } = useLocation();
  const twin: Twin = twins[id];
  const menu: Meal = meals[twin.meal];

  return (
    <Page title={twin.name} step="Twin details" back={`/twins/${twin.meal}${search}`} footer={
      <Footer note={`Records your ${menu.label.toLowerCase()} study choice.`}><SelectButton id={id} /></Footer>
    }>
      <section className="hero twin-hero" data-tone={twin.tone}>
        <div>
          <span className="eyebrow">{menu.label} Twin</span>
          <h1>{twin.name}</h1>
          <p>{twin.area} · {twin.address}</p>
        </div>
        <MatchRing score={matchPoints(twin).total} />
      </section>
      {twin.affiliation && <p className="katz-card twin-profile-card"><a href={twin.affiliation} target="_blank" rel="noopener noreferrer">Same restaurant group · Sunday Hospitality</a></p>}
      <RestaurantPhoto photo={twin.photo} kind="hero-photo" />
      <div className="stats twin-facts">
        <Stat label="Estimated per person" value={formatPrice(twin.price)} detail={`Sample ${menu.label.toLowerCase()} order for two`} />
        <BookingStat booking={twin.booking} />
      </div>
      <MatchBreakdown twin={twin} />
      <section className="katz-card twin-profile-card">
        <h2>How the dishes compare</h2>
        <TwinDishHighlights restaurant="Rule of Thirds" dishes={twin.dishes.map((dish, index) => ({
          ...dish, reference: menu.dishes[index].name, photo: twinDishPhotos[id]?.[dish.name],
        }))} />
      </section>
      <section className="katz-card twin-profile-card">
        <h2>Menu and sources</h2>
        <a className="primary twin-menu-action" href={twin.menu} target="_blank" rel="noopener noreferrer">Restaurant menu</a>
        <p className="footnote twin-inspection-credit">NYC inspection database · CAMIS {twin.camis}</p>
      </section>
      <ChoiceSummary meal={twin.meal} />
    </Page>
  );
}

function DefaultTwinsRoute() {
  return <Navigate replace to={'/twins/' + savedRuleMeal()} />;
}

function OverviewRoute() {
  const { meal } = useParams();
  return isMealId(meal) ? <OverviewPage meal={meal} /> : <DefaultTwinsRoute />;
}

function TwinRoute() {
  const { meal, id } = useParams();
  if (!isMealId(meal)) return <DefaultTwinsRoute />;
  return isTwinId(id) && twins[id].meal === meal
    ? <TwinPage key={id} id={id} />
    : <Navigate replace to={`/twins/${meal}`} />;
}

export function App() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    document.getElementById('content')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/restaurants/:id" element={<CatalogRestaurant />} />
      <Route path="/restaurants/:id/twins" element={<CatalogTwins />} />
      <Route path="/restaurants/:id/twins/:twinId" element={<CatalogTwins />} />
      <Route path="/atomix" element={<AtomixProfile />} />
      <Route path="/katz" element={<KatzProfile />} />
      <Route path="/katz/twins" element={<KatzTwins />} />
      <Route path="/katz/twins/:id" element={<KatzTwinProfile />} />
      <Route path="/irion" element={<IrionProfile />} />
      <Route path="/irion/twins" element={<IrionDinner />} />
      <Route path="/irion/twins/:id" element={<IrionTwinProfile />} />
      <Route path="/rule-of-thirds" element={<RuleOfThirdsProfile />} />
      <Route path="/dinner" element={<Navigate replace to="/rule-of-thirds?meal=dinner" />} />
      <Route path="/twins" element={<DefaultTwinsRoute />} />
      <Route path="/twins/:meal" element={<OverviewRoute />} />
      <Route path="/twins/:meal/:id" element={<TwinRoute />} />
      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  );
}

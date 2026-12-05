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
import { compareTwin, readMatchFactors, selectableMatchFactors, walkingDirections, walkingLabel, type SelectableMatchFactor } from './twin-score';
import { WeightedMatchBadge, WeightedMatchBreakdown } from './WeightedTwinMatch';
import {
  BookingStat, ChoiceSummary, Footer, Masthead,
  RestaurantPhoto, SelectButton, Stat,
} from './components';
import {
  formatPrice, isMealId, isTwinId, meals, restaurant, twins,
  type Meal, type MealId, type Twin, type TwinId,
} from './restaurants';

const twinIds = Object.keys(twins).filter(isTwinId);
const ruleFactorIcons = { Dishes: Utensils, Price: Banknote, Location: MapPin };
// Pedestrian routes from NYC address points via FOSSGIS/OpenStreetMap, checked Dec. 3, 2026.
const ruleWalks: Record<TwinId, number> = {
  softbite: 2865.5, 'vert-frais': 2799.6, 'hi-collar': 4565,
  yopparai: 3357.4, teruko: 3761, wakuwaku: 8293.4,
  acre: 213.5, 'five-leaves': 305.9, 'nami-nori': 660.6, uzuki: 121.1,
};

function ruleMatch(id: TwinId, selected: readonly SelectableMatchFactor[]) {
  const twin: Twin = twins[id];
  const meal = meals[twin.meal];
  const dishPoints = twin.dishes.reduce((total, dish, index) => total + dish.score / 100 * meal.weights[index], 0);
  return compareTwin(selected, {
    dishes: dishPoints / 60, dishEligible: !twin.addedForFactors, atmosphere: twin.atmosphere / 15,
    price: twin.price, baseline: meal.price, walkSeconds: ruleWalks[id],
  });
}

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

function TwinCard({ id, rank, result, search }: {
  id: TwinId; rank: number; result: ReturnType<typeof ruleMatch>; search: string;
}) {
  const twin: Twin = twins[id];
  const target = { pathname: '/twins/' + twin.meal + '/' + id, search };
  const photo = ruleTwinFood[id] ?? twin.photo;

  return (
    <article className="card" data-tone={twin.tone}>
      <Link className="card-top" to={target}>

        <div>
          <span className="label">Twin {rank}</span>
          <h2>{twin.name}</h2>
        </div>
        <WeightedMatchBadge total={result.total} />
      </Link>
      {photo && <RestaurantPhoto photo={photo} kind="hero-photo" />}
      <div className="stats twin-facts">
        <Stat label="Estimated per person" value={twin.price === null ? 'Unavailable' : formatPrice(twin.price)} />
        {twin.booking ? <BookingStat booking={twin.booking} /> : <Stat label="Reservations" value="Unconfirmed" />}
      </div>
      <p className="footnote">{walkingLabel(ruleWalks[id])} from Rule of Thirds · estimated</p>
      {twin.affiliation && <p className="card-affiliation"><span className="label">Same restaurant group</span></p>}
      <details className="card-breakdown">
        <summary>Match breakdown</summary>
        <WeightedMatchBreakdown result={result} />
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
  const selected = readMatchFactors(params);
  const ranked = twinIds.filter((id) => twins[id].meal === meal)
    .map((id) => ({ id, result: ruleMatch(id, selected) }))
    .filter(({ result }) => result.eligible)
    .sort((a, b) => (b.result.total ?? -1) - (a.result.total ?? -1))
    .slice(0, 3);

  return (
    <Page title={`${menu.label} Twins`} step="Compare" back={"/rule-of-thirds?meal=" + meal}>
      <div className="intro">
        <span className="eyebrow">Alternatives to {restaurant.name}</span>
        <h1>{menu.label} Twins</h1>
        <p>Compare {menu.label.toLowerCase()} by dishes, price, and walking distance.</p>
      </div>
      <fieldset className="irion-filters">
        <legend>Match on</legend>
        {selectableMatchFactors.map((factor) => {
          const Icon = ruleFactorIcons[factor];
          return <button key={factor} type="button" aria-pressed={selected.includes(factor)} onClick={() => {
            const next = new URLSearchParams(params);
            next.delete('match');
            for (const item of selectableMatchFactors) {
              if (item === factor ? !selected.includes(item) : selected.includes(item)) next.append('match', item);
            }
            setParams(next, { replace: true });
          }}><Icon aria-hidden="true" />{factor}</button>;
        })}
      </fieldset>
      {selected.includes('Price') && <p>Within $10 of the {formatPrice(menu.price)} per-person sample order.</p>}
      {selected.includes('Location') && <p>Within a 20-minute estimated walk.</p>}
      <p role="status">{ranked.length} {ranked.length === 1 ? 'match' : 'matches'}</p>
      {ranked.length < 3 && <p>Fewer than three reviewed restaurants meet every selected factor.</p>}
      <div className="cards">
        {ranked.map(({ id, result }, index) => <TwinCard id={id} rank={index + 1} key={id}
          result={result} search={params.toString()} />)}
      </div>
      <ChoiceSummary meal={meal} allowReset />
      {meal === 'dinner' && <p className="footnote">Dinner times were observed Nov. 10, 2026. Follow the booking links for current availability.</p>}
    </Page>
  );
}

function MatchBreakdown({ id, result, showDishNotes }: {
  id: TwinId; result: ReturnType<typeof ruleMatch>; showDishNotes: boolean;
}) {
  const twin: Twin = twins[id];
  const meal = meals[twin.meal];
  const dishMaximum = result.dimensions[0].maximum;
  const pointLabel = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  return <section className="katz-card twin-profile-card">
    <h2>How the match adds up</h2>
    <WeightedMatchBreakdown result={result} />
    <details className="score-guide"><summary>Scoring notes and sample orders</summary>
      <p>Selected filters receive more weight. {twin.meal === 'brunch' ? 'The signature pancake carries twice the dish weight.' : 'The five dinner dish comparisons carry equal weight.'}</p>
      {showDishNotes && <details className="price-details"><summary>See each dish’s contribution</summary>
        <ul className="dish-contributions">
          {twin.dishes.map((dish, index) => {
            const maximum = meal.weights[index] / 60 * dishMaximum;
            return <li key={meal.dishes[index].name}><span>{meal.dishes[index].name}</span>
              <strong>{pointLabel.format(dish.score / 100 * maximum)} of {pointLabel.format(maximum)} points</strong></li>;
          })}
        </ul>
      </details>}
      <p><strong>Price.</strong> {meal.priceMethod} Estimates exclude drinks, tax and tip.</p>
      <p><strong>{twin.name}.</strong> {twin.order}{twin.price === null ? '.' : ' · ' + formatPrice(twin.price) + ' per person.'}</p>
      <p><strong>{restaurant.name}.</strong> {meal.order} · {formatPrice(meal.price)} per person.</p>
      <p><strong>Atmosphere.</strong> {twin.atmosphereReason}</p>
    </details>
    <p>{walkingLabel(ruleWalks[id])} from Rule of Thirds · estimated. <a href={walkingDirections(restaurant.address, twin.address + ', ' + twin.area)}>Walking directions</a></p>
  </section>;
}

function TwinPage({ id }: { id: TwinId }) {
  const { search } = useLocation();
  const twin: Twin = twins[id];
  const menu: Meal = meals[twin.meal];
  const selected = readMatchFactors(new URLSearchParams(search));
  const result = ruleMatch(id, selected);
  const signatureOnly = selected.includes('Location') && !selected.includes('Dishes');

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
        <WeightedMatchBadge total={result.total} />
      </section>
      {twin.affiliation && <p className="katz-card twin-profile-card"><a href={twin.affiliation} target="_blank" rel="noopener noreferrer">Same restaurant group · Sunday Hospitality</a></p>}
      {twin.photo && <RestaurantPhoto photo={twin.photo} kind="hero-photo" />}
      <div className="stats twin-facts">
        <Stat label="Estimated per person" value={twin.price === null ? 'Unavailable' : formatPrice(twin.price)} detail={`Sample ${menu.label.toLowerCase()} order for two`} />
        {twin.booking ? <BookingStat booking={twin.booking} /> : <Stat label="Reservations" value="Unconfirmed" />}
      </div>
      <MatchBreakdown id={id} result={result} showDishNotes={!signatureOnly} />
      <section className="katz-card twin-profile-card">
        <h2>{signatureOnly ? 'Signature dishes' : 'How the dishes compare'}</h2>
        {signatureOnly ? <TwinDishHighlights dishes={(twin.signatureDishes ?? twin.dishes
          .filter((dish) => dish.score > 0).map((dish) => dish.name)).slice(0, 3)
          .map((name) => ({ name, photo: twinDishPhotos[id]?.[name] }))} /> : <TwinDishHighlights restaurant="Rule of Thirds" dishes={twin.dishes.map((dish, index) => ({
          ...dish, reference: menu.dishes[index].name, photo: twinDishPhotos[id]?.[dish.name],
        }))} />}
      </section>
      <section className="katz-card twin-profile-card">
        <h2>Menu and sources</h2>
        <a className="primary twin-menu-action" href={twin.menu} target="_blank" rel="noopener noreferrer">Restaurant menu</a>
        {twin.camis && <p className="footnote twin-inspection-credit">NYC inspection database · CAMIS {twin.camis}</p>}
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

import type { RankingVenue } from './venue-data';
import { twinAtmosphere } from './twin-atmosphere';
import { compareTwin, distanceBetween, locationPoints, relativePricePoints, type SelectableMatchFactor } from './twin-score';
import { dinnerAmount, sriEvidence, sriNearbyVenues, sriPraPhaiPrice, sriSupplementalVenues } from './sripraphai-pilot';

type Meal = RankingVenue['meals'][number];
type Dish = Meal['dishes'][number];

export const twinWeights = { dishes: 60, price: 25, location: 15 } as const;
export type TwinFactor = keyof typeof twinWeights;
export const twinFactors = ['dishes', 'price', 'location'] as const;
const maxTwins = 3;

export interface DishPair {
  reference: string;
  candidate: string;
  similarity: number;
  sharedTags: string[];
  maximumPoints: number;
}

export interface RankedTwin {
  venue: RankingVenue;
  meal: RankingVenue['meals'][number];
  dishPairs: DishPair[];
  price: { referenceAmount: number; candidateAmount: number; perPerson: boolean } | null;
  distanceKm: number | null;
  contributions: { dishes: number; price: number | null; location: number | null };
  atmosphere: ReturnType<typeof twinAtmosphere>;
  overallMatch: number | null;
  score: number;
  pilot?: ReturnType<typeof compareTwin>;
}

export function displayedTwinMatch(twin: RankedTwin): number {
  return twin.overallMatch ?? Math.round(twin.score);
}

const genericTags = new Set([
  'broth', 'curry', 'dumplings', 'fried', 'herbs', 'noodles', 'rice', 'rice noodles',
  'set meal', 'soy sauce', 'steamed', 'stew', 'stir fried', 'wide rice noodles',
]);
const normalize = (value: string) => value.toLowerCase().normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const weight = (dish: Dish) => dish.signature ? 2 : 1;

function compareDish(reference: Dish, candidate: Dish) {
  const referenceTags = new Set(reference.tags.map(normalize).filter(Boolean));
  const candidateTags = new Set(candidate.tags.map(normalize).filter(Boolean));
  const sharedTags = [...referenceTags].filter((tag) => candidateTags.has(tag));
  const [referenceType] = referenceTags;
  const [candidateType] = candidateTags;
  const referenceName = normalize(reference.name);
  const exactName = referenceName !== '' && referenceName === normalize(candidate.name);
  const sameDish = exactName || (referenceType !== undefined && referenceType === candidateType && !genericTags.has(referenceType));
  const differingTags = sharedTags.length < Math.max(referenceTags.size, candidateTags.size);

  if (sameDish) return { similarity: differingTags && referenceTags.size && candidateTags.size ? .75 : 1, sharedTags };
  const specificTags = sharedTags.filter((tag) => !genericTags.has(tag));
  return { similarity: specificTags.length && sharedTags.length >= 2 ? .5 : 0, sharedTags };
}

function matchDishes(reference: Meal, candidate: Meal) {
  const options = reference.dishes.flatMap((referenceDish, sourceIndex) => candidate.dishes
    .map((candidateDish, candidateIndex) => ({
      reference: referenceDish.name, candidate: candidateDish.name,
      ...compareDish(referenceDish, candidateDish), sourceIndex, candidateIndex, weight: weight(referenceDish),
    }))
    .filter(({ similarity }) => similarity > 0));
  options.sort((a, b) => b.similarity - a.similarity || b.weight - a.weight);
  const usedSources = new Set<number>();
  const usedCandidates = new Set<number>();
  const matches = options.filter(({ sourceIndex, candidateIndex }) => {
    if (usedSources.has(sourceIndex) || usedCandidates.has(candidateIndex)) return false;
    usedSources.add(sourceIndex);
    usedCandidates.add(candidateIndex);
    return true;
  });
  const credible = matches.filter(({ similarity }) => similarity >= .5).length >= 2 ||
    matches.some(({ similarity, weight: dishWeight }) => similarity >= .75 && dishWeight > 1);
  const totalWeight = reference.dishes.reduce((sum, dish) => sum + weight(dish), 0);
  const ratio = totalWeight ? matches.reduce((sum, pair) => sum + pair.similarity * pair.weight, 0) / totalWeight : 0;
  return {
    credible: credible && ratio >= .3,
    ratio,
    points: Math.round(ratio * twinWeights.dishes),
    pairs: matches.map(({ reference, candidate, similarity, sharedTags, weight }) => ({
      reference, candidate, similarity, sharedTags, maximumPoints: weight / totalWeight * twinWeights.dishes,
    })),
  };
}

function comparePrice(reference: Meal, candidate: Meal): RankedTwin['price'] {
  const first = reference.referencePrice;
  const second = candidate.referencePrice;
  if (!first || !second || first.basis !== second.basis ||
    reference.priceChannel === 'unknown' || reference.priceChannel !== candidate.priceChannel) return null;
  if (first.basis.startsWith('sample_order_') &&
    (!first.comparisonKey || first.comparisonKey !== second.comparisonKey)) return null;
  return {
    referenceAmount: first.amount,
    candidateAmount: second.amount,
    perPerson: first.basis !== 'sample_order_total',
  };
}

export function rankRestaurantTwins(
  catalog: readonly RankingVenue[], venueId: string, mealId: string,
  selected: readonly TwinFactor[] = twinFactors,
): RankedTwin[] {
  const source = catalog.find(({ id }) => id === venueId);
  const meal = source?.meals.find(({ id }) => id === mealId);
  const active = twinFactors.filter((factor) => selected.includes(factor));
  if (!source || !meal || !active.length) return [];
  if (source.id === 'sripraphai' && meal.id === 'dinner') return rankSriPraPhai(catalog, source.id, meal, active);
  const maximum = active.reduce((sum, factor) => sum + twinWeights[factor], 0);

  const results: RankedTwin[] = [];
  for (const venue of catalog) {
    if (venue.id === source.id) continue;
    const candidate = venue.meals.find(({ id, format }) => id === meal.id && format === meal.format);
    if (!candidate) continue;
    const dishes = matchDishes(meal, candidate);
    if (active.includes('dishes') && !dishes.credible) continue;
    const price = comparePrice(meal, candidate);
    const distanceKm = distanceBetween(source.coordinates, venue.coordinates);
    const contributions = {
      dishes: dishes.points,
      price: price && Math.round(relativePricePoints(price.referenceAmount, price.candidateAmount, twinWeights.price)),
      location: distanceKm === null ? null : locationPoints(distanceKm, twinWeights.location),
    };
    if (active.some((factor) => contributions[factor] === null)) continue;
    const score = active.reduce((sum, factor) => sum + (contributions[factor] ?? 0), 0) / maximum * 100;
    const atmosphere = twinAtmosphere(source.id, venue.id);
    const overallMatch = atmosphere && contributions.price !== null
      ? contributions.dishes + contributions.price + atmosphere.points : null;
    results.push({ venue, meal: candidate, dishPairs: dishes.pairs, price, distanceKm, contributions, atmosphere, overallMatch, score });
  }
  return results.sort((a, b) =>
    b.score - a.score ||
    (active.includes('price') && a.price && b.price ?
      Math.abs(a.price.candidateAmount - a.price.referenceAmount) - Math.abs(b.price.candidateAmount - b.price.referenceAmount) : 0) ||
    (active.includes('location') ? (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity) : 0) ||
    a.venue.name.localeCompare(b.venue.name) ||
    a.venue.id.localeCompare(b.venue.id)
  ).slice(0, maxTwins).sort((a, b) => displayedTwinMatch(b) - displayedTwinMatch(a));
}

const pilotFactors: Record<TwinFactor, SelectableMatchFactor> = { dishes: 'Dishes', price: 'Price', location: 'Location' };
const supplementalIds = new Set(sriNearbyVenues.map(({ id }) => id));

function rankSriPraPhai(catalog: readonly RankingVenue[], sourceId: string, meal: Meal, active: readonly TwinFactor[]): RankedTwin[] {
  const results: RankedTwin[] = [];
  const baseline = dinnerAmount(sriPraPhaiPrice);
  const reviewedCatalog = new Map(catalog.map((venue) => [venue.id, venue]));
  for (const venue of sriSupplementalVenues()) reviewedCatalog.set(venue.id, venue);

  for (const venue of reviewedCatalog.values()) {
    if (venue.id === sourceId) continue;
    const evidence = sriEvidence.get(venue.id);
    const candidate = venue.meals.find(({ id, format }) => id === meal.id && format === meal.format);
    if (!evidence || !candidate) continue;
    const { credible, ratio, pairs, points } = matchDishes(meal, candidate);
    const price = evidence.price ? dinnerAmount(evidence.price) : null;
    const pilot = compareTwin(active.map((factor) => pilotFactors[factor]), {
      dishes: supplementalIds.has(venue.id) ? 0 : ratio,
      dishEligible: !supplementalIds.has(venue.id) && credible,
      price, baseline, walkSeconds: evidence.walkSeconds, atmosphere: evidence.atmosphere.points / 15,
    });
    if (!pilot.eligible) continue;
    results.push({
      venue, meal: candidate, dishPairs: pairs, pilot, atmosphere: evidence.atmosphere,
      price: price === null ? null : { referenceAmount: baseline, candidateAmount: price, perPerson: true },
      distanceKm: null, contributions: { dishes: points, price: null, location: null },
      overallMatch: pilot.total, score: pilot.total ?? 0,
    });
  }
  return results.sort((a, b) =>
    (b.pilot?.total ?? -1) - (a.pilot?.total ?? -1) ||
    (sriEvidence.get(a.venue.id)?.walkSeconds ?? Infinity) - (sriEvidence.get(b.venue.id)?.walkSeconds ?? Infinity)
  ).slice(0, maxTwins);
}

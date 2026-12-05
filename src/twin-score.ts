export const atmosphereMaximum = 15;

export const selectableMatchFactors = ['Dishes', 'Price', 'Location'] as const;
export type SelectableMatchFactor = typeof selectableMatchFactors[number];
type MatchFactor = SelectableMatchFactor | 'Atmosphere';
export const maxTwinWalkSeconds = 20 * 60;
export const maxTwinPriceDifference = 10;

export function readMatchFactors(params: URLSearchParams): readonly SelectableMatchFactor[] {
  const values = params.getAll('match').map((value) => value.toLowerCase());
  const selected = selectableMatchFactors.filter((factor) => values.includes(factor.toLowerCase()));
  return selected.length ? selected : ['Dishes'];
}

export function compareTwin(
  selected: readonly SelectableMatchFactor[],
  evidence: { dishes: number | null; dishEligible: boolean; atmosphere: number | null;
    price: number | null; baseline: number; walkSeconds: number | null },
) {
  const { dishes, dishEligible, atmosphere, price, baseline, walkSeconds } = evidence;
  const qualifies = {
    Dishes: dishEligible,
    Price: price !== null && Math.abs(Math.round((price - baseline) * 100)) <= maxTwinPriceDifference * 100,
    Location: walkSeconds !== null && walkSeconds <= maxTwinWalkSeconds,
  };
  return {
    eligible: selected.every((factor) => qualifies[factor]),
    ...weightedTwinMatch({
      Dishes: dishes,
      Price: price === null ? null : relativePricePoints(baseline, price, 1),
      Location: walkSeconds === null ? null : Math.max(0, 1 - walkSeconds / maxTwinWalkSeconds),
      Atmosphere: atmosphere,
    }, selected),
  };
}

export function walkingLabel(seconds: number): string {
  return Math.max(1, Math.round(seconds / 60)) + ' min walk';
}

export function walkingDirections(origin: string, destination: string): string {
  return 'https://www.google.com/maps/dir/?' + new URLSearchParams({
    api: '1', origin, destination, travelmode: 'walking',
  });
}

export function weightedTwinMatch(
  ratings: Record<MatchFactor, number | null>,
  selected: readonly SelectableMatchFactor[],
) {
  const active = selectableMatchFactors.filter((factor) => selected.includes(factor));
  const selection = active.length ? active : ['Dishes'];
  const preferredWeight = (100 - atmosphereMaximum - (selectableMatchFactors.length - selection.length) * 10)
    / selection.length;
  const dimensions = [...selectableMatchFactors, 'Atmosphere' as const].map((factor) => {
    const maximum = factor === 'Atmosphere' ? atmosphereMaximum : selection.includes(factor) ? preferredWeight : 10;
    const rating = ratings[factor];
    return { factor, maximum, points: rating === null ? null : rating * maximum };
  });
  const total = dimensions.every(({ points }) => points !== null)
    ? dimensions.reduce((sum, { points }) => sum + (points ?? 0), 0) : null;
  return { dimensions, total };
}

type Coordinates = { latitude: number; longitude: number };

export function distanceBetween(first?: Coordinates | null, second?: Coordinates | null) {
  if (!first || !second) return null;
  const radians = Math.PI / 180;
  const latGap = (second.latitude - first.latitude) * radians;
  const lonGap = (second.longitude - first.longitude) * radians;
  const arc = Math.sin(latGap / 2) ** 2 + Math.cos(first.latitude * radians) *
    Math.cos(second.latitude * radians) * Math.sin(lonGap / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, arc)));
}

export function locationPoints(km: number, maximum: number): number {
  return maximum * Math.max(0, 1 - km / 10);
}

export function relativePricePoints(reference: number, candidate: number, maximum: number): number {
  return maximum * Math.max(0, 1 - Math.abs(candidate - reference) / reference);
}

export const atmosphereMaximum = 15;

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

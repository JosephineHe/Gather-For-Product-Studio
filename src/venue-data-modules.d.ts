declare module 'virtual:gather-venue-search' {
  const venues: readonly import('./venue-data').VenueSearchEntry[];
  export default venues;
}

declare module 'virtual:gather-venue-ranking' {
  const venues: readonly import('./venue-data').RankingVenue[];
  export default venues;
}

declare module 'virtual:gather-venue-profiles' {
  export const profiles: Record<string, () => Promise<{ default: import('./venue-data').VenueProfile }>>;
}
declare module 'virtual:gather-venue-completed-hype' {
  const venues: Record<'katz' | 'rule-of-thirds' | 'irion' | 'atomix', {
    score: number;
    policy: 'calibrated' | 'retained';
    rawRange: [number, number];
    assessedOn: string;
    signals: { type: string; points: number | null; evidence: string; sources: string[] }[];
  }>;
  export default venues;
}

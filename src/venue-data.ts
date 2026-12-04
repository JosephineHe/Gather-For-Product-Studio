export interface VenueSource {
  label: string;
  url: string;
  checkedOn: string;
}

export interface VenuePhoto {
  url: string;
  alt: string;
  credit: string;
  source: VenueSource;
}

export interface VenueIdentity {
  id: string;
  camis: string | null;
  name: string;
  aliases: string[];
  neighborhood: string;
  address: string;
  cuisine: string;
  coordinates: { latitude: number; longitude: number } | null;
}

export interface VenueHours {
  timeZone: 'America/New_York';
  periods: {
    days: ('mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun')[];
    opens: string;
    closes: string;
    closesNextDay?: boolean;
  }[];
  exceptions?: { date: string; note: string }[];
  closedDays?: VenueHours['periods'][number]['days'];
  source: VenueSource;
}

type PriceChannel = 'dine_in' | 'online_ordering' | 'unknown';
type PriceBasis = 'sample_order_total' | 'sample_order_per_person' |
  'median_dinner_per_person' | 'tasting_menu_per_person';

export interface MenuHighlight {
  name: string;
  description?: string;
  category?: string;
  photo?: VenuePhoto;
  tags: string[];
  signature?: boolean;
  price: { amount: number } | { minAmount: number; maxAmount: number } | null;
}

export interface SampleOrder {
  items: { name: string; quantity: number; unitPrice: number }[];
  partySize: number;
  total: number;
  perPerson: number;
  includes: string;
  source: VenueSource;
  comparisonKey?: string;
}

export interface VenueMeal {
  id: string;
  label: string;
  format: string;
  hours: VenueHours | null;
  menu: VenueSource;
  priceChannel: PriceChannel;
  highlights: MenuHighlight[];
  sampleOrder: SampleOrder | null;
  tastingMenuPrice: { amount: number; includes: string; source: VenueSource } | null;
}

export interface VenueProfile extends VenueIdentity {
  schemaVersion: 1;
  website: string | null;
  photo: VenuePhoto | null;
  hours: VenueHours | null;
  atmosphere?: { summary: string; source: VenueSource };
  reservation: (
    { type: 'platform'; platform: string; url: string } |
    { type: 'direct'; url: string; phone?: string } | { type: 'phone'; phone: string } | { type: 'walk_in' }
  ) & { source: VenueSource } | null;
  meals: VenueMeal[];
  ratings: { score: number; scale: number; reviewCount: number | null; source: VenueSource }[];
  hype: {
    score: number;
    rawScore?: number;
    calibrationVersion?: string;
    method: 'calculated' | 'estimated';
    rubricVersion: string;
    assessedOn: string;
    signals: { type: 'review_activity' | 'coverage' | 'demand'; points: number; finding: string; sources: VenueSource[] }[];
  } | null;
  socialPosts: { platform: string; creator: string; publishedOn: string | null; url: string; note: string;
    title?: string; thumbnail?: string }[];
  socialMetrics: {
    label: string;
    value: number;
    unit: string;
    scope: 'observed' | 'illustrative';
    window: string;
    source: VenueSource;
  }[];
  illustrativeSocialMetrics?: {
    weeks: [number, number, number, number];
    previousPosts: number;
    topics: [string, number][];
  };
  realityFindings: { title?: string; finding: string; reviewPeriod: string; sources: VenueSource[] }[];
}

export interface VenueSearchEntry {
  id: string;
  name: string;
  aliases: string[];
  neighborhood: string;
  existingProfilePath: string | null;
}

export interface RankingVenue extends Omit<VenueIdentity, 'aliases'> {
  existingProfilePath: string | null;
  photo?: VenuePhoto;
  reservation?: VenueProfile['reservation'];
  meals: {
    id: string;
    format: string;
    priceChannel: PriceChannel;
    menuUrl?: string;
    dishes: Pick<MenuHighlight, 'name' | 'tags' | 'signature'>[];
    referencePrice: { amount: number; basis: PriceBasis; comparisonKey?: string } | null;
  }[];
}

export type VenueProfileResult =
  | { type: 'existing'; path: string }
  | { type: 'catalog'; profile: VenueProfile };

export function venueProfilePath(venue: Pick<VenueSearchEntry, 'id' | 'existingProfilePath'>): string {
  return venue.existingProfilePath ?? '/restaurants/' + venue.id;
}

export async function loadVenueSearch(): Promise<readonly VenueSearchEntry[]> {
  return (await import('virtual:gather-venue-search')).default;
}

export async function loadRankingVenues(): Promise<readonly RankingVenue[]> {
  return (await import('virtual:gather-venue-ranking')).default;
}

export async function loadVenueProfile(id: string): Promise<VenueProfileResult | undefined> {
  const entry = (await loadVenueSearch()).find((venue) => venue.id === id);
  if (!entry) return undefined;
  if (entry.existingProfilePath) return { type: 'existing', path: entry.existingProfilePath };

  const { profiles } = await import('virtual:gather-venue-profiles');
  const { default: profile } = await profiles[entry.id]();
  return { type: 'catalog', profile };
}

export function isTwinsEligible(profile: Pick<VenueProfile, 'hype'>): boolean {
  return profile.hype !== null && (profile.hype.rawScore ?? profile.hype.score) > 50;
}

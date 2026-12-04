import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { prepareHypeCalibration } from './hype-calibration.mjs';

const prefix = '\0virtual:gather-venue-';
const profileId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const permitId = /^\d{8,10}$/;
const referencePriceBases = new Set([
  'sample_order_total', 'sample_order_per_person', 'median_dinner_per_person', 'tasting_menu_per_person',
]);
const priceChannels = new Set(['dine_in', 'online_ordering', 'unknown']);
const hypeWeights = new Map([['review_activity', 40], ['coverage', 35], ['demand', 25]]);
const currencyAmount = (amount) => Number.isFinite(amount) && amount > 0;
const cents = (amount) => Math.round(amount * 100);
const nonblank = (value) => typeof value === 'string' && value.trim().length > 0;
const isDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
const isWebUrl = (value) => typeof value === 'string' && URL.canParse(value) &&
  ['https:', 'http:'].includes(new URL(value).protocol);
const isSource = (value) => Boolean(value && nonblank(value.label) && isWebUrl(value.url) && isDate(value.checkedOn));
const isImage = (url) => isWebUrl(url) || (typeof url === 'string' && url.startsWith('/images/'));
const isPhoto = (photo) => photo && isImage(photo.url) && nonblank(photo.alt) &&
  nonblank(photo.credit) && isSource(photo.source);

function validateProfile(profile, filename) {
  const require = (condition, message) => {
    if (!condition) throw new Error(`${filename}: ${message}`);
  };
  require(profile.schemaVersion === 1 && typeof profile.id === 'string' && profileId.test(profile.id),
    'Expected schema version 1 and a stable venue ID.');
  require(profile.camis === null || (typeof profile.camis === 'string' && permitId.test(profile.camis)), 'Invalid CAMIS.');
  require(['name', 'address', 'neighborhood', 'cuisine'].every((key) => nonblank(profile[key])), 'Incomplete venue identity.');
  require(Array.isArray(profile.aliases) && profile.aliases.every(nonblank), 'Invalid search aliases.');
  require(profile.coordinates === null || (
    Number.isFinite(profile.coordinates?.latitude) && Math.abs(profile.coordinates.latitude) <= 90 &&
    Number.isFinite(profile.coordinates?.longitude) && Math.abs(profile.coordinates.longitude) <= 180
  ), 'Invalid coordinates.');
  require(profile.website === null || isWebUrl(profile.website), 'Invalid website URL.');
  require(profile.photo === null || isPhoto(profile.photo), 'Invalid photo or photo source.');
  const validHours = (hours) => hours === null || (
    hours?.timeZone === 'America/New_York' && isSource(hours.source) && Array.isArray(hours.periods) &&
    hours.periods.every(({ days, opens, closes, closesNextDay }) =>
      Array.isArray(days) && days.length > 0 && days.every((day) => ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].includes(day)) &&
      [opens, closes].every((time) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time)) &&
      (closesNextDay === true || closes > opens)
    ) && (!hours.exceptions || (Array.isArray(hours.exceptions) &&
      hours.exceptions.every(({ date, note }) => isDate(date) && nonblank(note))))
  );
  require(validHours(profile.hours), 'Invalid store hours.');
  require(profile.atmosphere === undefined || (nonblank(profile.atmosphere?.summary) &&
    isSource(profile.atmosphere.source)), 'Invalid atmosphere note.');
  require(profile.reservation === null || (isSource(profile.reservation?.source) &&
    (profile.reservation.type === 'walk_in' || (profile.reservation.type === 'phone' && nonblank(profile.reservation.phone)) ||
      (profile.reservation.type === 'direct' &&
      isWebUrl(profile.reservation.url) && (profile.reservation.phone === undefined || nonblank(profile.reservation.phone))) ||
      (profile.reservation.type === 'platform' &&
      nonblank(profile.reservation.platform) && isWebUrl(profile.reservation.url)))), 'Invalid reservation details.');

  require(Array.isArray(profile.meals), 'Expected a meals array.');
  const mealIds = new Set();
  for (const meal of profile.meals) {
    require(typeof meal.id === 'string' && profileId.test(meal.id) && !mealIds.has(meal.id), 'Invalid or duplicate meal ID.');
    mealIds.add(meal.id);
    require(nonblank(meal.label) && nonblank(meal.format) && validHours(meal.hours) &&
      isSource(meal.menu) && priceChannels.has(meal.priceChannel), `Invalid ${meal.id} service details.`);
    require(Array.isArray(meal.highlights), `Expected menu highlights for ${meal.id}.`);
    for (const { name, tags, price, photo, category } of meal.highlights) {
      require(nonblank(name) && Array.isArray(tags) && tags.every(nonblank), `Invalid dish in ${meal.id}.`);
      require((photo === undefined || isPhoto(photo)) && (category === undefined || nonblank(category)),
        `Invalid highlight details for ${name}.`);
      require(price === null || (price && (
        ('amount' in price && currencyAmount(price.amount) && !('minAmount' in price) && !('maxAmount' in price)) ||
        (!('amount' in price) && currencyAmount(price.minAmount) && currencyAmount(price.maxAmount) && price.maxAmount >= price.minAmount)
      )), `Invalid price for ${name}.`);
    }
    const { sampleOrder, tastingMenuPrice } = meal;
    require(sampleOrder === null || tastingMenuPrice === null, `Use one comparable price basis for ${meal.id}.`);
    if (sampleOrder !== null) {
      require(sampleOrder && Number.isInteger(sampleOrder.partySize) && sampleOrder.partySize > 0 &&
        Array.isArray(sampleOrder.items) && sampleOrder.items.length > 0 &&
        sampleOrder.items.every(({ name, quantity, unitPrice }) =>
          nonblank(name) && Number.isInteger(quantity) && quantity > 0 && currencyAmount(unitPrice)) &&
        currencyAmount(sampleOrder.total) && currencyAmount(sampleOrder.perPerson) &&
        nonblank(sampleOrder.includes) && isSource(sampleOrder.source) &&
        (sampleOrder.comparisonKey === undefined || profileId.test(sampleOrder.comparisonKey)), `Invalid sample order for ${meal.id}.`);
      const total = sampleOrder.items.reduce((sum, item) => sum + item.quantity * cents(item.unitPrice), 0);
      require(total === cents(sampleOrder.total) && Math.round(total / sampleOrder.partySize) === cents(sampleOrder.perPerson),
        `Sample order totals disagree for ${meal.id}.`);
    }
    require(tastingMenuPrice === null || (meal.format === 'tasting_menu' && currencyAmount(tastingMenuPrice?.amount) &&
      nonblank(tastingMenuPrice.includes) && isSource(tastingMenuPrice.source)), `Invalid tasting-menu price for ${meal.id}.`);
  }

  const sourced = (sources) => Array.isArray(sources) && sources.length > 0 && sources.every(isSource);
  require(Array.isArray(profile.ratings) && profile.ratings.every(({ score, scale, reviewCount, source }) =>
    Number.isFinite(score) && currencyAmount(scale) && score >= 0 && score <= scale &&
    (reviewCount === null || (Number.isInteger(reviewCount) && reviewCount >= 0)) && isSource(source)), 'Invalid ratings.');
  const hype = profile.hype;
  require(hype === null || (hype && Number.isInteger(hype.score) && hype.score >= 0 && hype.score <= 100 &&
    ['calculated', 'estimated'].includes(hype.method) && nonblank(hype.rubricVersion) && isDate(hype.assessedOn) &&
    Array.isArray(hype.signals) && hype.signals.length >= 2 &&
    new Set(hype.signals.map(({ type }) => type)).size === hype.signals.length &&
    hype.signals.every(({ type, points, finding, sources }) =>
      Number.isInteger(points) && points >= 0 && points <= hypeWeights.get(type) &&
      nonblank(finding) && sourced(sources)) &&
    hype.signals.reduce((total, { points }) => total + points, 0) === (hype.rawScore ?? hype.score)),
  'Invalid hype evidence or point total.');
  require(Array.isArray(profile.socialPosts) && profile.socialPosts.every(({ platform, creator, publishedOn, url, note, title, thumbnail }) =>
    nonblank(platform) && nonblank(creator) && (publishedOn === null || isDate(publishedOn)) && isWebUrl(url) && nonblank(note) &&
    (title === undefined || nonblank(title)) && (thumbnail === undefined || isImage(thumbnail))),
  'Invalid social posts.');
  const demo = profile.illustrativeSocialMetrics;
  require(demo === undefined || (Array.isArray(demo.weeks) && demo.weeks.length === 4 &&
    demo.weeks.every((count) => Number.isInteger(count) && count >= 0) && demo.weeks.some((count) => count > 0) &&
    Number.isInteger(demo.previousPosts) && demo.previousPosts > 0 && Array.isArray(demo.topics) &&
    demo.topics.every(([label, share]) => nonblank(label) && Number.isInteger(share) && share >= 0 && share <= 100) &&
    demo.topics.reduce((total, [, share]) => total + share, 0) === 100), 'Invalid illustrative social metrics.');
  require(Array.isArray(profile.socialMetrics) && profile.socialMetrics.every(({ label, value, unit, scope, window, source }) =>
    nonblank(label) && Number.isFinite(value) && value >= 0 && nonblank(unit) && ['observed', 'illustrative'].includes(scope) &&
    nonblank(window) && isSource(source)), 'Invalid social metrics.');
  require(Array.isArray(profile.realityFindings) && profile.realityFindings.length <= 3 &&
    profile.realityFindings.every(({ finding, reviewPeriod, sources }) =>
      nonblank(finding) && nonblank(reviewPeriod) && sourced(sources)), 'Invalid review findings.');
}

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));
const coordinatesOf = (venue) => Number.isFinite(venue?.latitude) && Number.isFinite(venue?.longitude)
  ? { latitude: venue.latitude, longitude: venue.longitude }
  : null;
const reference = (amount, basis) => currencyAmount(amount) ? { amount, basis } : null;

export async function readVenueData(root) {
  const dataDir = resolve(root, 'data');
  const profilesDir = resolve(dataDir, 'venue-profiles');
  const files = ['existing-venue-profiles.json', 'gather-menu-catalog.json', 'nyc-inspection-venues.json', 'gather-hype-pilot.json']
    .map((name) => resolve(dataDir, name));
  const [existing, seedCatalog, inspection, pilot, profileFiles] = await Promise.all([
    ...files.map(readJson),
    readdir(profilesDir).then((names) => names.filter((name) => name.endsWith('.json')).sort()),
  ]);
  const { byCamis, completedById } = prepareHypeCalibration(pilot);
  const search = [];
  const ranking = [];
  const profiles = new Map();
  const ids = new Set();
  const permits = new Set();
  const routes = new Set();
  const seedById = new Map(seedCatalog.venues.map((venue) => [venue.id, venue]));

  function add(identity, meals, existingProfilePath, profile) {
    if (ids.has(identity.id)) throw new Error(`Duplicate venue ID ${identity.id}`);
    if (identity.camis !== null) {
      if (permits.has(identity.camis)) throw new Error(`Duplicate CAMIS ${identity.camis}`);
      if (!inspection.venuesByCamis[identity.camis]) throw new Error(`Unknown CAMIS ${identity.camis}`);
      permits.add(identity.camis);
    }
    ids.add(identity.id);
    const { id, name, aliases, neighborhood, ...details } = identity;
    search.push({ id, name, aliases, neighborhood, existingProfilePath });
    ranking.push({ id, name, neighborhood, ...details, existingProfilePath, meals,
      ...(profile?.photo ? { photo: profile.photo } : {}),
      ...(profile?.reservation ? { reservation: profile.reservation } : {}),
    });
  }

  for (const { id, path, catalogId, aliases, neighborhood, cuisine, dishTags = {}, menuPriceChannel } of existing) {
    const seed = seedById.get(catalogId);
    if (typeof id !== 'string' || !profileId.test(id) || path !== `/${id}` || routes.has(path) || !seed || !completedById[id]) {
      throw new Error(`Invalid existing profile reference ${id}`);
    }
    routes.add(path);
    const venue = inspection.venuesByCamis[seed.camis];
    const address = seed.displayAddress || (venue && [venue.building, venue.street, venue.borough, venue.zipCode].filter(Boolean).join(' '));
    if (!address) throw new Error(`No address for existing profile ${id}`);
    add({
      id, camis: seed.camis, name: seed.name, aliases, neighborhood, address,
      cuisine: cuisine ?? venue?.cuisine ?? 'Unspecified', coordinates: coordinatesOf(venue),
    }, seed.menus.map(({ service, items, referencePrice, priceChannel, url }) => ({
      id: service === 'dinner_tasting' ? 'dinner' : service.replaceAll('_', '-'),
      format: { deli: 'deli', dinner_tasting: 'tasting_menu' }[service] ?? 'a_la_carte',
      priceChannel: priceChannel ?? menuPriceChannel ?? 'unknown',
      menuUrl: url,
      dishes: items.map(({ name }) => ({ name, tags: dishTags[name] ?? [] })),
      referencePrice: referencePrice && referencePriceBases.has(referencePrice.basis)
        ? reference(referencePrice.amount, referencePrice.basis) : null,
    })), path);
  }

  for (const filename of profileFiles) {
    const path = resolve(profilesDir, filename);
    files.push(path);
    const profile = await readJson(path);
    if (byCamis.has(profile.camis)) profile.hype = byCamis.get(profile.camis);
    validateProfile(profile, filename);
    if (filename !== `${profile.id}.json`) throw new Error(`${filename}: filename must match the venue ID.`);
    const { id, camis, name, aliases, neighborhood, address, cuisine } = profile;
    const coordinates = profile.coordinates ?? coordinatesOf(inspection.venuesByCamis[camis]);
    add({ id, camis, name, aliases, neighborhood, address, cuisine, coordinates },
      profile.meals.map(({ id, format, menu, highlights, priceChannel, sampleOrder, tastingMenuPrice }) => ({
        id, format, priceChannel, menuUrl: menu.url,
        dishes: highlights.map(({ name, tags, signature }) => ({ name, tags, signature })),
        referencePrice: sampleOrder ? {
          amount: sampleOrder.perPerson, basis: 'sample_order_per_person', comparisonKey: sampleOrder.comparisonKey,
        }
          : tastingMenuPrice ? reference(tastingMenuPrice.amount, 'tasting_menu_per_person') : null,
      })), null, profile);
    profiles.set(id, { ...profile, coordinates });
  }
  return { search, ranking, profiles, completedById, files, profilesDir };
}

export default function venueDataPlugin() {
  let root;
  let data;
  const read = () => data ??= readVenueData(root);

  return {
    name: 'gather-venue-data',
    configResolved(config) {
      root = config.root;
    },
    async buildStart() {
      data = undefined;
      const { files, profilesDir } = await read();
      for (const file of [...files, profilesDir]) this.addWatchFile(file);
    },
    configureServer(server) {
      const dataDir = resolve(root, 'data');
      server.watcher.add(dataDir);
      server.watcher.on('all', (event, file) => {
        const path = resolve(file);
        if (!['add', 'change', 'unlink'].includes(event) || !path.endsWith('.json') ||
          !path.startsWith(dataDir + (process.platform === 'win32' ? '\\' : '/'))) return;
        data = undefined;
        server.moduleGraph.invalidateAll();
        server.ws.send({ type: 'full-reload' });
      });
    },
    resolveId(id) {
      if (/^virtual:gather-venue-(search|ranking|profiles|completed-hype|profile\/[a-z0-9-]+)$/.test(id)) return '\0' + id;
    },
    async load(id) {
      if (!id.startsWith(prefix)) return;
      const { search, ranking, profiles, completedById } = await read();
      const part = id.slice(prefix.length);
      if (part === 'search') return 'export default ' + JSON.stringify(search);
      if (part === 'ranking') return 'export default ' + JSON.stringify(ranking);
      if (part === 'completed-hype') return 'export default ' + JSON.stringify(completedById);
      if (part === 'profiles') {
        const entries = [...profiles.keys()].map((key) => `${JSON.stringify(key)}: () => import('virtual:gather-venue-profile/${key}')`);
        return 'export const profiles = {' + entries.join(',') + '}';
      }
      const profile = profiles.get(part.slice('profile/'.length));
      if (!profile) throw new Error(`Unknown venue profile ${part}`);
      return 'export default ' + JSON.stringify(profile);
    },
  };
}

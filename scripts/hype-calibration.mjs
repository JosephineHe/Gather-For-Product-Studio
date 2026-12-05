const weights = { review_activity: 40, coverage: 35, demand: 25 };
const cutoff = 50;

export function prepareHypeCalibration({ calibration, rubricVersion, venues }) {
  const { knots, version, assessedOn, referenceVenues, completedProfileAssessments } = calibration;
  const first = knots[0];
  const last = knots.at(-1);
  if (first?.[0] !== 0 || first[1] !== 0 || last?.[0] !== 100 || last[1] !== 100 ||
    !knots.some(([raw, score]) => raw === cutoff && score === cutoff) ||
    knots.some(([raw, score], index) => !Number.isFinite(raw) || !Number.isFinite(score) ||
      (index > 0 && (raw <= knots[index - 1][0] || score <= knots[index - 1][1])))) {
    throw new Error('Hype calibration must increase from 0 to 100 and preserve the Twins cutoff.');
  }
  function convert(raw) {
    const index = knots.findIndex(([boundary]) => raw <= boundary);
    if (index === 0) return 0;
    const [lowerRaw, lowerScore] = knots[index - 1];
    const [upperRaw, upperScore] = knots[index];
    return lowerScore + ((raw - lowerRaw) / (upperRaw - lowerRaw)) * (upperScore - lowerScore);
  }

  function verifySignals(venue, range) {
    const { signals } = venue;
    if (new Set(signals.map(({ type }) => type)).size !== Object.keys(weights).length ||
      signals.length !== Object.keys(weights).length ||
      signals.some(({ type, points }) => !Object.hasOwn(weights, type) ||
        (points !== null && (!Number.isInteger(points) || points < 0 || points > weights[type])))) {
      throw new Error(`Invalid hype signals for ${venue.name}`);
    }
    const minimum = signals.reduce((sum, { points }) => sum + (points ?? 0), 0);
    const maximum = signals.reduce((sum, { type, points }) => sum + (points ?? weights[type]), 0);
    if (minimum !== range[0] || maximum !== range[1]) throw new Error(`Invalid hype range for ${venue.name}`);
  }

  const byCamis = new Map();
  for (const venue of venues) {
    verifySignals(venue, venue.plausibleRange);
    if (byCamis.has(venue.camis) || venue.estimatedScore !== venue.plausibleRange[0]) {
      throw new Error(`Duplicate venue or invalid evidence total for ${venue.name}`);
    }
    const [lower, upper] = venue.plausibleRange.map(convert);
    const scoredSignals = venue.signals.filter(({ points }) => points !== null);
    const withheld = scoredSignals.length < 2 || (lower <= cutoff && upper > cutoff);
    const displayRange = [Math.round(lower), Math.round(upper)];
    const score = withheld ? null : Math.round(lower);
    const eligibility = withheld ? 'withheld_pending_evidence' :
      lower > cutoff ? 'passes_hype_cutoff' : 'below_or_at_cutoff';
    if (venue.calibration.displayedRating !== score || venue.calibration.twinsEligibility !== eligibility ||
      displayRange.some((value, index) => value !== venue.calibration.displayRange[index])) {
      throw new Error(`Saved calibration differs from the score calculated for ${venue.name}`);
    }
    const hype = score === null ? null : {
      score, rawScore: venue.estimatedScore, calibrationVersion: version,
      method: 'estimated', rubricVersion, assessedOn,
      signals: scoredSignals.map(({ type, points, finding, sources }) => ({ type, points, finding, sources })),
    };
    byCamis.set(venue.camis, hype);
  }

  const completedById = Object.create(null);
  for (const venue of [...referenceVenues, ...completedProfileAssessments]) {
    verifySignals(venue, venue.rawRange);
    const [raw, upper] = venue.rawRange;
    const retained = venue.ratingPolicy === 'retained';
    if (completedById[venue.id] || (!retained && (venue.ratingPolicy !== 'calibrated' || raw !== upper)) ||
      (venue.fit && convert(raw) !== venue.existingRating)) {
      throw new Error(`Invalid completed-profile calibration for ${venue.name}`);
    }
    completedById[venue.id] = {
      score: retained ? venue.existingRating : Math.round(convert(raw)),
      policy: venue.ratingPolicy,
      rawRange: venue.rawRange,
      assessedOn,
      signals: venue.signals,
    };
  }
  return { byCamis, completedById };
}

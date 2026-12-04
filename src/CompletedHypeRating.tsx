import type { ReactNode } from 'react';
import completedRatings from 'virtual:gather-venue-completed-hype';
import { twinsHypeThreshold } from './hype';

const labels: Record<string, string> = {
  review_activity: 'Review volume',
  coverage: 'Independent coverage',
  demand: 'Documented demand',
};

export function CompletedHypeRating({ venue, twins }: {
  venue: keyof typeof completedRatings;
  twins: ReactNode;
}) {
  const rating = completedRatings[venue];
  const [lower, upper] = rating.rawRange;
  const retained = rating.policy === 'retained';

  return <section className="katz-card katz-hype">
    <h2>Hype Rating</h2>
    <strong className="katz-number">{rating.score}%</strong>
    <progress max={100} value={rating.score} aria-label="Hype Rating" />
    <p className="footnote">{retained ? 'Existing rating retained' : 'Calibrated estimate'} · {rating.assessedOn}</p>
    <p>Hype Rating estimates public attention from review volume, independent coverage, and demand.</p>
    {rating.score >= twinsHypeThreshold && twins}
    <details>
      <summary>How Hype Rating works</summary>
      <p>{retained
        ? `The existing rating is retained while demand evidence is incomplete. The raw evidence range is ${lower}–${upper} points.`
        : `The calibration converts ${lower} raw evidence points to ${rating.score}%.`}</p>
      <ul>{rating.signals.map(({ type, points, evidence, sources }) => <li key={type}>
        <strong>{labels[type]}{points === null ? ' · Unverified' : ' · ' + points + ' points'}</strong>
        <p>{evidence}</p>
        {sources.map((url) => <a href={url} key={url}>{new URL(url).hostname.replace(/^www\./, '')} </a>)}
      </li>)}</ul>
    </details>
  </section>;
}

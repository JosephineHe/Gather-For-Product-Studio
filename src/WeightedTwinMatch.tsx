import { MatchRing, ScoreColumn } from './components';
import type { weightedTwinMatch } from './twin-score';

const pointsLabel = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export function WeightedMatchBadge({ total }: { total: number | null }) {
  return total === null ? <span className="eyebrow">Match unscored</span> : <MatchRing score={Math.round(total)} />;
}

export function WeightedMatchBreakdown({ result }: { result: ReturnType<typeof weightedTwinMatch> }) {
  return <figure className="score-panel irion-score-panel">
    <figcaption>Match breakdown</figcaption>
    <div className="score-columns">
      {result.dimensions.map(({ factor, points, maximum }) => <div className="score-column" data-factor={factor} key={factor}>
        {points === null
          ? <><span className="score-well" aria-hidden="true" /><span className="score-caption">{factor}</span></>
          : <ScoreColumn label={factor} score={Math.round(points / maximum * 100)} />}
        <small>{points === null ? 'Unscored' : pointsLabel.format(points) + '/' + pointsLabel.format(maximum) + ' pts'}</small>
      </div>)}
    </div>
  </figure>;
}

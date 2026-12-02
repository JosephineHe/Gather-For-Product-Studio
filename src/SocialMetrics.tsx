type SocialMetricsProps = {
  weeks: readonly [number, number, number, number];
  previousPosts: number;
  topics: readonly (readonly [string, number])[];
};

export function SocialMetrics({ weeks, previousPosts, topics }: SocialMetricsProps) {
  const total = weeks.reduce((sum, week) => sum + week, 0);
  const change = Math.round((total - previousPosts) * 100 / previousPosts);
  const ceiling = Math.ceil(Math.max(...weeks) / 10) * 10;

  return <section className="katz-card">
    <h3>Illustrative metrics</h3>
    <p className="footnote">30-day demo report</p>
    <dl className="social-metric-cards">
      <div><dt>Social posts</dt><dd>{total}</dd></div>
      <div><dt>vs. prior period</dt><dd>{change > 0 ? '+' : ''}{change}%</dd></div>
    </dl>
    <h4>Weekly mentions</h4>
    <ul className="katz-metrics">
      {weeks.map((count, index) => <li key={index}>
        <span>Week {index + 1}</span><meter max={ceiling} value={count} aria-label={'Week ' + (index + 1) + ' mentions'} /><strong>{count}</strong>
      </li>)}
    </ul>
    <details open>
      <summary>What’s trending</summary>
      <ul className="katz-metrics">
        {topics.map(([label, share]) => <li key={label}>
          <span>{label}</span><meter max={100} value={share} aria-label={label} /><strong>{share}%</strong>
        </li>)}
      </ul>
    </details>
  </section>;
}

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function ProfilePriceBreakdown({ rows, total }: {
  rows: readonly (readonly [name: string, amount: number])[];
  total?: number;
}) {
  return <dl className="katz-rating-sources">
    {rows.map(([name, amount]) => <div key={name}>
      <dt>{name}</dt><dd><strong>{money.format(amount)}</strong></dd>
    </div>)}
    {total !== undefined && <div><dt>Order total</dt><dd><strong>{money.format(total)}</strong></dd></div>}
  </dl>;
}

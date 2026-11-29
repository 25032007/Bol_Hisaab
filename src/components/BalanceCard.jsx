import { VENDOR } from '../lib/config.js'

export default function BalanceCard({ summary }) {
  const { balance, litres, amount, paid, extraDays, missedDays } = summary
  const stats = [
    ['Doodh', `${litres} L`],
    ['Total', `₹${amount}`],
    ['Diye', `₹${paid}`],
    ['Extra din', extraDays],
    ['Nahi aaya', missedDays],
  ]

  return (
    <section className="card balance">
      <header>
        <h2>{VENDOR.name} doodhwala</h2>
        <span>
          {VENDOR.dailyLitres} L roz · ₹{VENDOR.rate}/L
        </span>
      </header>
      <p className="due">
        <span>{balance < 0 ? 'Advance' : 'Baaki'}</span>
        <strong>₹{Math.abs(balance).toLocaleString('en-IN')}</strong>
      </p>
      <dl>
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

import { VENDOR, TODAY } from '../lib/config.js'
import { formatDate } from '../lib/dates.js'

function dayStyle(litres) {
  if (litres === 0) return 'missed'
  if (litres > VENDOR.dailyLitres) return 'extra'
  if (litres < VENDOR.dailyLitres) return 'less'
  return ''
}

// Looks like the wall calendar families already use for milk
export default function Calendar({ days }) {
  const firstWeekday = new Date(`${days[0].date}T00:00:00Z`).getUTCDay()

  return (
    <section className="card">
      <h2>November 2026</h2>
      <div className="calendar">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((name, i) => (
          <b key={i}>{name}</b>
        ))}
        {days.map(({ date, litres }, i) => (
          <div
            key={date}
            className={`day ${dayStyle(litres)} ${date === TODAY ? 'today' : ''}`}
            style={i === 0 ? { gridColumnStart: firstWeekday + 1 } : undefined}
            title={`${formatDate(date)}: ${litres} litre`}
          >
            <span>{Number(date.slice(8))}</span>
            <small>{litres}L</small>
          </div>
        ))}
      </div>
      <p className="legend">
        <span className="extra">Extra</span>
        <span className="less">Kam</span>
        <span className="missed">Nahi aaya</span>
      </p>
    </section>
  )
}

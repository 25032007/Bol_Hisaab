import { describeEntry } from '../lib/replies.js'

export default function EntryList({ entries }) {
  return (
    <section className="card">
      <h2>Saved entries</h2>
      {entries.length === 0 ? (
        <p className="empty">Abhi koi badlav nahi. Roz ka doodh apne aap gina jata hai.</p>
      ) : (
        <ul className="entries">
          {entries.toReversed().map((entry) => (
            <li key={entry.id}>{describeEntry(entry).text}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

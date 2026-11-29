import { VENDOR, TODAY } from './config.js'
import { datesBetween } from './dates.js'

// Entries are an append-only log, so the latest milk entry of a day wins
// and removing it brings back whatever was there before.
export function litresOn(date, entries) {
  const latest = entries.findLast((entry) => entry.type === 'milk' && entry.date === date)
  return latest ? latest.litres : VENDOR.dailyLitres
}

export function getSummary(entries, today = TODAY) {
  const days = datesBetween(VENDOR.startDate, today).map((date) => ({
    date,
    litres: litresOn(date, entries),
  }))
  const litres = days.reduce((sum, day) => sum + day.litres, 0)
  const amount = Math.round(litres * VENDOR.rate)
  const paid = entries
    .filter((entry) => entry.type === 'payment')
    .reduce((sum, entry) => sum + entry.amount, 0)

  return {
    days,
    litres,
    amount,
    paid,
    balance: amount - paid,
    missedDays: days.filter((day) => day.litres === 0).length,
    extraDays: days.filter((day) => day.litres > VENDOR.dailyLitres).length,
  }
}

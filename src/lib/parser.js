import { toWords } from './words.js'
import { findNumbers } from './numbers.js'
import { addDays } from './dates.js'
import { TODAY } from './config.js'

const YES = ['haan', 'ji', 'sahi', 'hai', 'theek', 'barabar', 'bilkul', 'kar', 'do', 'save']
const NO = ['nahi', 'galat', 'ji', 'hai', 'mat', 'kar']
const OTHER_VENDORS = ['kaamwali', 'dhobi', 'paani']
const PAST = ['aaya', 'mila', 'liya', 'diya', 'tha', 'thi', 'the']
const FUTURE = ['aayega', 'chahiye', 'lena', 'dena']

function findDate(words, numbers, today) {
  const dayNumber = numbers.find((number) => number.next === 'tarikh')
  if (dayNumber) {
    const date = `${today.slice(0, 8)}${String(dayNumber.value).padStart(2, '0')}`
    return { date, future: date > today }
  }
  if (words.includes('parso')) return { date: addDays(today, -2) }
  if (words.includes('kal')) return { date: addDays(today, -1), isKal: true }
  return { date: today }
}

// Turns one sentence into an intent. It never changes any data.
export function parse(text, today = TODAY) {
  const words = toWords(text)
  const has = (...list) => list.some((word) => words.includes(word))
  const onlyFrom = (list) => words.every((word) => list.includes(word))
  const numbers = findNumbers(words)
  const { date, future, isKal } = findDate(words, numbers, today)
  const quantities = numbers.filter((number) => number.next !== 'tarikh')

  if (!words.length) return { intent: 'unknown' }
  if (has('haan', 'sahi', 'theek', 'barabar') && onlyFrom(YES)) return { intent: 'yes' }
  if (has('nahi', 'galat') && onlyFrom(NO)) return { intent: 'no' }
  if (has('hata')) {
    const dated = has('aaj', 'kal', 'parso', 'tarikh')
    return { intent: 'undo', date: dated ? date : null }
  }
  if (has(...OTHER_VENDORS)) return { intent: 'other_vendor' }
  if (has('kitna', 'hisaab', 'baaki')) return { intent: 'ask_total' }
  // "kal" can mean tomorrow too, so a past-tense verb is needed to record it
  if (future || has(...FUTURE)) return { intent: 'future' }

  const missed = /\bnahi (aaya|mila|liya|diya)\b|\bband (tha|thi)\b|\bmissed\b/.test(words.join(' '))
  const litreNumber = quantities.find((number) => number.next === 'litre')
  const mentionsMilk = missed || litreNumber || has('doodh', 'litre', 'extra', 'kam')
  const isPayment = !mentionsMilk && has('diya', 'rupaye', 'paise')
  const isBare = !missed && !has(...PAST, 'extra', 'kam', 'doodh', 'ko')

  if (isKal && !has(...PAST) && !isBare) return { intent: 'unclear_date' }
  if (missed) return { intent: 'milk_missed', date }

  const correction = words[0] === 'nahi'
  const number = litreNumber ?? quantities[0]
  let value = number?.value ?? null
  if (words.includes('ml') && value) value /= 1000

  // A number on its own answers a question or corrects the pending entry
  if (isBare && value !== null) return { intent: 'number', value, correction }
  if (isPayment) return { intent: 'payment', value, date, correction }
  if (has('extra')) return { intent: 'milk_extra', value, date, correction }
  if (has('kam')) return { intent: 'milk_less', value, date, correction }
  if (mentionsMilk) return { intent: 'milk_set', value, date, correction }
  return { intent: 'unknown' }
}

import { VENDOR, MAX_DAILY_LITRES, MAX_PAYMENT } from './config.js'
import { getSummary, litresOn } from './calculator.js'
import { replies } from './replies.js'

const MILK_INTENTS = ['milk_extra', 'milk_less', 'milk_set', 'milk_missed']

// state = { entries, pending }. Nothing reaches entries without a "haan".
export function respond(state, command) {
  const { entries, pending } = state
  const say = (message, changes = {}) => ({ state: { ...state, ...changes }, reply: message })

  if (command.intent === 'yes') {
    if (pending?.step !== 'confirm') return say(pending ? pending.question : replies.nothingPending)
    const next = pending.removeId
      ? entries.filter((entry) => entry.id !== pending.removeId)
      : [...entries, { ...pending.entry, id: (entries.at(-1)?.id ?? 0) + 1 }]
    return say(replies.saved(getSummary(next).balance), { entries: next, pending: null })
  }
  if (command.intent === 'no') {
    return say(pending ? replies.cancelled : replies.nothingPending, { pending: null })
  }
  if (command.intent === 'ask_total') {
    const total = replies.total(getSummary(entries))
    if (!pending) return say(total)
    return say({
      text: `${total.text} ${replies.stillPending.text}`,
      speech: `${total.speech} ${replies.stillPending.speech}`,
    })
  }
  if (command.intent === 'undo') return proposeRemoval(state, command.date)

  // "Nahi, do litre" or just "500" updates the entry we are already discussing
  if (pending?.draft && isCorrection(command, pending.draft)) {
    return propose(state, { ...pending.draft, value: command.value ?? pending.draft.value }, pending)
  }
  if (command.intent === 'payment' || MILK_INTENTS.includes(command.intent)) {
    return propose(state, command, pending)
  }
  const known = { future: replies.future, unclear_date: replies.unclearDate, other_vendor: replies.otherVendor }
  if (known[command.intent]) return say(known[command.intent])
  return say(pending ? replies.answerFirst : replies.unknown)
}

function isCorrection({ intent, correction, value }, draft) {
  if (intent === 'number') return true
  const sameKind = intent === draft.intent || (intent === 'milk_set' && draft.intent !== 'payment')
  return Boolean(correction && value && sameKind)
}

// Checks a new entry and asks the user to confirm it.
function propose(state, draft, previous) {
  const { entries } = state
  const { intent, date, value } = draft
  const isPayment = intent === 'payment'
  const ask = (question, step) => ({
    state: { ...state, pending: { step, draft, question } },
    reply: question,
  })
  const stop = (message) => ({ state: { ...state, pending: null }, reply: message })

  if (date < VENDOR.startDate) return stop(replies.beforeStart)
  if (intent !== 'milk_missed' && !(value > 0)) {
    return ask(isPayment ? replies.askAmount : replies.askLitres, 'ask')
  }

  const before = litresOn(date, entries)
  const litres = {
    milk_extra: before + value,
    milk_less: before - value,
    milk_set: value,
    milk_missed: 0,
  }[intent]

  if (!isPayment && litres < 0) return stop(replies.tooLittle)
  const unusual = isPayment ? value > MAX_PAYMENT : litres > MAX_DAILY_LITRES
  // An unusually big number is accepted only after it has been said twice
  const repeated =
    previous?.step === 'verify' && previous.draft.intent === intent && previous.draft.value === value
  if (unusual && !repeated) {
    return ask(replies.verify(isPayment ? value : litres, isPayment ? 'rupaye' : 'litre'), 'verify')
  }
  if (!isPayment && litres === before) return stop(replies.alreadySet(date, before))

  const entry = isPayment ? { type: 'payment', date, amount: value } : { type: 'milk', date, litres }
  const question = isPayment
    ? replies.confirmPayment({
        ...entry,
        duplicate: entries.some((old) => old.type === 'payment' && old.date === date && old.amount === value),
      })
    : replies.confirmMilk({
        ...entry,
        before,
        hadEntry: entries.some((old) => old.type === 'milk' && old.date === date),
      })

  return {
    state: { ...state, pending: { step: 'confirm', draft, entry, question } },
    reply: question,
  }
}

function proposeRemoval(state, date) {
  const target = state.entries.findLast((entry) => !date || entry.date === date)
  if (!target) return { state: { ...state, pending: null }, reply: replies.nothingToRemove }

  const rest = state.entries.filter((entry) => entry !== target)
  const question = replies.confirmRemove(target, getSummary(state.entries).balance, getSummary(rest).balance)
  return {
    state: { ...state, pending: { step: 'confirm', removeId: target.id, question } },
    reply: question,
  }
}

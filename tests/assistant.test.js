import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parse } from '../src/lib/parser.js'
import { respond } from '../src/lib/assistant.js'
import { getSummary } from '../src/lib/calculator.js'

function talk(...sentences) {
  let state = { entries: [], pending: null }
  let reply
  for (const sentence of sentences) ({ state, reply } = respond(state, parse(sentence)))
  return { state, reply, summary: getSummary(state.entries) }
}

const flow = [
  'Aaj aadha litre extra liya', 'Haan',
  'Kal doodh nahi aaya', 'Haan',
  'Ramesh ko 500 diye', 'Haan',
]

test('starts with 28 litres for Rs 1,680', () => {
  const { summary } = talk()
  assert.equal(summary.litres, 28)
  assert.equal(summary.balance, 1680)
})

test('records extra milk, a missed day and a payment', () => {
  const { summary } = talk(...flow)
  assert.equal(summary.litres, 27.5)
  assert.equal(summary.amount, 1650)
  assert.equal(summary.balance, 1150)
})

test("removes yesterday's entry after confirmation", () => {
  const { summary } = talk(...flow, 'Kal wali entry hata do', 'Haan')
  assert.equal(summary.litres, 28.5)
  assert.equal(summary.balance, 1210)
})

test('saves nothing without a yes', () => {
  assert.equal(talk('Aaj doodh nahi aaya').state.entries.length, 0)
  assert.equal(talk('Aaj doodh nahi aaya', 'Nahi').state.pending, null)
})

test('lets the user correct the number', () => {
  const { summary } = talk('Aaj 3 litre doodh liya', 'Nahi, do litre', 'Haan')
  assert.equal(summary.litres, 29)
})

test('a new sentence starting with nahi is not mixed into the old entry', () => {
  const { summary } = talk('Aaj doodh nahi aaya', 'Nahi, Ramesh ko 500 diye', 'Haan')
  assert.equal(summary.paid, 500)
  assert.equal(summary.missedDays, 0)
})

test('asks for a missing amount', () => {
  const { summary } = talk('Ramesh ko paise diye', '300', 'Haan')
  assert.equal(summary.paid, 300)
})

test('needs an unusual number twice', () => {
  const first = talk('Ramesh ko 50000 diye', 'Haan')
  assert.equal(first.state.entries.length, 0)
  assert.equal(talk('Ramesh ko 50000 diye', '50000', 'Haan').summary.paid, 50000)
})

test('warns about a repeated payment', () => {
  const { reply } = talk('Ramesh ko 500 diye', 'Haan', 'Ramesh ko 500 diye')
  assert.match(reply.text, /pehle se/)
})

test('refuses to reduce below zero', () => {
  assert.equal(talk('Aaj 2 litre kam aaya').state.pending, null)
})

test('keeps the pending entry while answering a question', () => {
  const { summary } = talk('Aaj doodh nahi aaya', 'Ramesh ka kitna hua', 'Haan')
  assert.equal(summary.missedDays, 1)
})

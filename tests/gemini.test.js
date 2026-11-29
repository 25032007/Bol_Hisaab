import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkCommand } from '../server/gemini.js'

test('rejects an intent it does not know', () => {
  assert.equal(checkCommand({ intent: 'delete_everything' }).intent, 'unknown')
})

test('drops numbers that are not positive', () => {
  assert.equal(checkCommand({ intent: 'payment', value: -50 }).value, null)
  assert.equal(checkCommand({ intent: 'payment', value: '500' }).value, null)
})

test('never records a future date', () => {
  assert.equal(checkCommand({ intent: 'milk_set', value: 1, date: '2026-12-01' }).intent, 'future')
})

test('falls back to today when the date is missing', () => {
  assert.equal(checkCommand({ intent: 'milk_missed', date: null }).date, '2026-11-28')
})

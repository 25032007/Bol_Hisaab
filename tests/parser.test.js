import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parse } from '../src/lib/parser.js'

const cases = [
  ['Aaj aadha litre extra liya', { intent: 'milk_extra', value: 0.5, date: '2026-11-28' }],
  ['आज आधा लीटर एक्स्ट्रा लिया', { intent: 'milk_extra', value: 0.5, date: '2026-11-28' }],
  ['Aaj milk half litre extra', { intent: 'milk_extra', value: 0.5 }],
  ['Kal doodhwale ne aadha litre zyada diya tha', { intent: 'milk_extra', value: 0.5, date: '2026-11-27' }],
  ['Kal doodh nahi aaya', { intent: 'milk_missed', date: '2026-11-27' }],
  ['कल दूध नहीं आया', { intent: 'milk_missed', date: '2026-11-27' }],
  ['Aaj dedh litre doodh liya', { intent: 'milk_set', value: 1.5 }],
  ['आज ढाई लीटर दूध आया', { intent: 'milk_set', value: 2.5 }],
  ['Aaj 500 ml extra liya', { intent: 'milk_extra', value: 0.5 }],
  ['25 tarikh ko doodh nahi aaya', { intent: 'milk_missed', date: '2026-11-25' }],
  ['Ramesh ko 500 diye', { intent: 'payment', value: 500 }],
  ['रमेश को ₹500 दिए', { intent: 'payment', value: 500 }],
  ['Ramesh ko paanch sau rupaye diye', { intent: 'payment', value: 500 }],
  ['Ramesh ko ek hazaar do sau diye', { intent: 'payment', value: 1200 }],
  ['Ramesh ko paise diye', { intent: 'payment', value: null }],
  ['Ramesh ka kitna hua?', { intent: 'ask_total' }],
  ['रमेश का कितना हुआ', { intent: 'ask_total' }],
  ['Kal wali entry hata do', { intent: 'undo', date: '2026-11-27' }],
  ['Last entry hatao', { intent: 'undo', date: null }],
  ['Haan', { intent: 'yes' }],
  ['हाँ सही है', { intent: 'yes' }],
  ['Nahi', { intent: 'no' }],
  ['Nahi, do litre', { intent: 'number', value: 2, correction: true }],
  ['नहीं दो लीटर', { intent: 'number', value: 2 }],
  ['500', { intent: 'number', value: 500 }],
  ['Kal doodh chahiye', { intent: 'future' }],
  ['Kal 2 litre doodh', { intent: 'unclear_date' }],
  ['Kaamwali aaj nahi aayi', { intent: 'other_vendor' }],
  ['aadha litre aur liya', { intent: 'milk_extra', value: 0.5 }],
  ['आज दूध बंद था', { intent: 'milk_missed' }],
  ['haan kar do', { intent: 'yes' }],
  ['हाँ कर दो', { intent: 'yes' }],
  ['mat karo nahi', { intent: 'no' }],
  ['Mausam kaisa hai', { intent: 'unknown' }],
]

for (const [sentence, expected] of cases) {
  test(sentence, () => {
    const result = parse(sentence)
    for (const [key, value] of Object.entries(expected)) assert.equal(result[key], value, key)
  })
}

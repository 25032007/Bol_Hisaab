import { TODAY } from '../src/lib/config.js'

const INTENTS = ['milk_extra', 'milk_less', 'milk_set', 'milk_missed', 'payment', 'ask_total', 'undo', 'other_vendor', 'future', 'unknown']

const instructions = `You read one Hindi, Hinglish or English sentence about a household milk account with the vendor Ramesh.
Today is ${TODAY}. Reply only with JSON: {"intent": string, "value": number or null, "date": "YYYY-MM-DD" or null}.
intent is one of: ${INTENTS.join(', ')}.
value is litres for milk intents (the extra or missing amount for milk_extra and milk_less) and rupees for payment.
Never guess a number that was not said. Use other_vendor for anyone except the milk seller, future for things that have not happened, and unknown when unsure.`

// The model's answer is untrusted, so only well-formed commands get through.
export function checkCommand({ intent, value, date } = {}) {
  const unknown = { intent: 'unknown' }
  if (!INTENTS.includes(intent)) return unknown
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date))
  if (validDate && date > TODAY) return { intent: 'future' }
  if (intent === 'undo') return { intent, date: validDate ? date : null }
  return {
    intent,
    value: Number.isFinite(value) && value > 0 ? value : null,
    date: validDate ? date : TODAY,
  }
}

export async function askGemini(text, apiKey, model) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: instructions }] },
      contents: [{ parts: [{ text }] }],
      generationConfig: { responseMimeType: 'application/json' },
    }),
    signal: AbortSignal.timeout(7000),
  })
  if (!response.ok) throw new Error(`Gemini replied with status ${response.status}`)
  const data = await response.json()
  return checkCommand(JSON.parse(data.candidates[0].content.parts[0].text))
}

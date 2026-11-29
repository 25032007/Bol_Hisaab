import express from 'express'
import { fileURLToPath } from 'node:url'
import { askGemini } from './gemini.js'

try {
  process.loadEnvFile()
} catch {
  // A .env file is optional
}

const { GEMINI_API_KEY: apiKey, PORT = 3000 } = process.env
const model = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite'
// Protects the key's quota when the app is hosted publicly
const REQUESTS_PER_MINUTE = 20
let recentRequests = []

const app = express()
app.use(express.json({ limit: '2kb' }))
app.use(express.static(fileURLToPath(new URL('../dist', import.meta.url))))

app.get('/api/health', (request, response) => {
  response.json({ gemini: Boolean(apiKey) })
})

app.post('/api/parse', async (request, response) => {
  if (!apiKey) return response.status(503).json({ error: 'Gemini key not set' })

  const text = request.body?.text
  if (typeof text !== 'string' || !text.trim() || text.length > 200) {
    return response.status(400).json({ error: 'Send a sentence of up to 200 characters' })
  }

  const now = Date.now()
  recentRequests = recentRequests.filter((time) => now - time < 60_000)
  if (recentRequests.length >= REQUESTS_PER_MINUTE) {
    return response.status(429).json({ error: 'Too many requests, try again in a minute' })
  }
  recentRequests.push(now)

  try {
    response.json(await askGemini(text, apiKey, model))
  } catch (error) {
    console.error(error.message)
    response.status(502).json({ error: 'Gemini is unavailable' })
  }
})

app.listen(PORT, () => console.log(`Bol Hisaab is running on http://localhost:${PORT}`))

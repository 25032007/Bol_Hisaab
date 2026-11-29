export async function isGeminiReady() {
  try {
    const response = await fetch('/api/health')
    return (await response.json()).gemini
  } catch {
    return false
  }
}

// Returns null on any failure so the built-in rules stay in charge.
export async function parseWithGemini(text) {
  try {
    const response = await fetch('/api/parse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(8000),
    })
    return response.ok ? await response.json() : null
  } catch {
    return null
  }
}

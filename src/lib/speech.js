const Recognition = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition

export const canListen = Boolean(Recognition)

// Listens for one sentence. The browser stops on its own after a short silence.
export function listen({ onPartial, onResult, onError, onEnd }) {
  const recognition = new Recognition()
  recognition.lang = 'hi-IN'
  recognition.interimResults = true
  let settled = false

  recognition.onresult = (event) => {
    const results = Array.from(event.results)
    const text = results.map((result) => result[0].transcript).join(' ')
    const last = results.at(-1)
    if (!last.isFinal) return onPartial(text)
    settled = true
    onResult(text, last[0].confidence)
  }
  recognition.onerror = (event) => {
    settled = true
    onError(event.error)
  }
  recognition.onend = () => {
    if (!settled) onError('no-speech')
    onEnd(recognition)
  }
  recognition.start()
  return recognition
}

let current = null

export function speak({ text, speech }, onDone) {
  const synth = globalThis.speechSynthesis
  if (!synth) return
  synth.cancel()
  const voices = synth.getVoices()
  const hindi = voices.find((voice) => voice.lang.startsWith('hi'))
  // Without a Hindi voice, the Latin text is far easier to understand than Devanagari
  const utterance = new SpeechSynthesisUtterance(voices.length && !hindi ? text : speech)
  utterance.lang = hindi || !voices.length ? 'hi-IN' : 'en-IN'
  if (hindi) utterance.voice = hindi
  utterance.onend = () => {
    // A cancelled reply must not switch the mic back on
    if (current === utterance) onDone?.()
  }
  current = utterance
  synth.speak(utterance)
}

export function stopSpeaking() {
  current = null
  globalThis.speechSynthesis?.cancel()
}

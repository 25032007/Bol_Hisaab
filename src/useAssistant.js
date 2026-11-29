import { useRef, useState } from 'react'
import { parse } from './lib/parser.js'
import { respond } from './lib/assistant.js'
import { replies } from './lib/replies.js'
import { listen, speak, stopSpeaking } from './lib/speech.js'
import { loadEntries, saveEntries } from './lib/storage.js'
import { parseWithGemini } from './lib/api.js'

const MIC_ERRORS = {
  'not-allowed': replies.micBlocked,
  'service-not-allowed': replies.micBlocked,
  'audio-capture': replies.noMic,
  network: replies.offline,
}

// Connects the conversation logic to the mic, the speaker and the screen.
export function useAssistant(geminiReady) {
  const [state, setState] = useState(() => ({ entries: loadEntries(), pending: null }))
  const [heard, setHeard] = useState('')
  const [message, setMessage] = useState(replies.welcome)
  const [listening, setListening] = useState(false)
  const [thinking, setThinking] = useState(false)
  const [failures, setFailures] = useState(0)
  // Speech callbacks run later, so they read the newest values from refs
  const stateRef = useRef(state)
  const micRef = useRef(null)
  const turnRef = useRef(0)

  function update(next) {
    stateRef.current = next
    setState(next)
    saveEntries(next.entries)
  }

  // Stops the mic, the voice and any Gemini answer still on its way
  function silence() {
    turnRef.current += 1
    setThinking(false)
    micRef.current?.abort()
    stopSpeaking()
  }

  function apply(command, byVoice = false) {
    const result = respond(stateRef.current, command)
    update(result.state)
    const understood = command.intent !== 'unknown'
    setFailures((count) => (understood ? 0 : count + 1))
    setMessage(result.reply)
    // After a spoken question the mic reopens, so "haan" needs no tap
    const expectsAnswer = byVoice && understood && result.state.pending
    speak(result.reply, expectsAnswer ? () => startListening(true) : undefined)
  }

  async function handleText(text, byVoice = false) {
    silence()
    setHeard(text)
    let command = parse(text)
    if (command.intent === 'unknown' && geminiReady) {
      const turn = turnRef.current
      setThinking(true)
      const smarter = await parseWithGemini(text)
      // Ignore a late answer if the user has already moved on
      if (turn !== turnRef.current) return
      command = smarter ?? command
    }
    apply(command, byVoice)
  }

  function fail(reply) {
    setFailures((count) => count + 1)
    setMessage(reply)
    speak(reply)
  }

  function startListening(followUp = false) {
    silence()
    try {
      micRef.current = listen({
        onPartial: setHeard,
        onResult: (text, confidence) => {
          // Some browsers report 0 when they have no score at all
          if (confidence > 0 && confidence < 0.6) {
            setHeard(text)
            return fail(replies.unclear)
          }
          handleText(text, true)
        },
        onError: (error) => {
          if (error === 'aborted' || (followUp && error === 'no-speech')) return
          fail(MIC_ERRORS[error] ?? replies.unclear)
        },
        onEnd: (mic) => {
          if (micRef.current === mic) setListening(false)
        },
      })
      setHeard('')
      setListening(true)
    } catch {
      fail(replies.unclear)
    }
  }

  function toggleMic() {
    if (listening) micRef.current?.stop()
    else startListening()
  }

  function reset() {
    silence()
    update({ entries: [], pending: null })
    setHeard('')
    setMessage(replies.welcome)
    setFailures(0)
  }

  return {
    ...state,
    heard,
    message,
    listening,
    thinking,
    failures,
    toggleMic,
    handleText,
    answer: (intent) => {
      silence()
      apply({ intent })
    },
    reset,
  }
}

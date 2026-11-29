import { useState } from 'react'
import { canListen } from '../lib/speech.js'
import MicIcon from './MicIcon.jsx'

const EXAMPLES = [
  'Aaj aadha litre extra liya',
  'Kal doodh nahi aaya',
  'Ramesh ko 500 diye',
  'Ramesh ka kitna hua?',
  'Kal wali entry hata do',
]

function status({ listening, thinking }) {
  if (listening) return 'Sun raha hoon… boliye'
  if (thinking) return 'Samajh raha hoon…'
  return canListen ? 'Mic dabakar boliye' : 'Voice ke liye Chrome kholiye, ya neeche likhiye'
}

export default function VoicePanel({ assistant }) {
  const [typed, setTyped] = useState('')
  const { listening, heard, message, pending, failures } = assistant

  function submit(event) {
    event.preventDefault()
    if (!typed.trim()) return
    assistant.handleText(typed)
    setTyped('')
  }

  return (
    <section className="card voice">
      <button
        className={listening ? 'mic listening' : 'mic'}
        onClick={assistant.toggleMic}
        disabled={!canListen}
        aria-label={listening ? 'Stop listening' : 'Start listening'}
      >
        <MicIcon />
      </button>
      <p className="status">{status(assistant)}</p>

      <div className="chat" aria-live="polite">
        {heard && <p className="bubble you">{heard}</p>}
        <p className="bubble app">{message.text}</p>
      </div>

      {pending?.step === 'confirm' && (
        <div className="confirm">
          <button className="yes" onClick={() => assistant.answer('yes')}>
            Haan
          </button>
          <button className="no" onClick={() => assistant.answer('no')}>
            Nahi
          </button>
        </div>
      )}

      <form onSubmit={submit}>
        <input
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          placeholder="Ya yahan likhiye"
          aria-label="Type a sentence"
          maxLength={200}
        />
        <button type="submit">Bhejo</button>
      </form>

      <div className={failures >= 2 ? 'examples highlight' : 'examples'}>
        <span>{failures >= 2 ? 'Inme se koi dabaiye:' : 'Aise boliye:'}</span>
        {EXAMPLES.map((example) => (
          <button key={example} onClick={() => assistant.handleText(example)}>
            {example}
          </button>
        ))}
      </div>
    </section>
  )
}

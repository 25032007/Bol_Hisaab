import { useEffect, useState } from 'react'
import { useAssistant } from './useAssistant.js'
import { getSummary } from './lib/calculator.js'
import { formatDate } from './lib/dates.js'
import { isGeminiReady } from './lib/api.js'
import { TODAY } from './lib/config.js'
import VoicePanel from './components/VoicePanel.jsx'
import BalanceCard from './components/BalanceCard.jsx'
import Calendar from './components/Calendar.jsx'
import EntryList from './components/EntryList.jsx'
import MicIcon from './components/MicIcon.jsx'

export default function App() {
  const [geminiReady, setGeminiReady] = useState(false)
  const assistant = useAssistant(geminiReady)
  const summary = getSummary(assistant.entries)

  useEffect(() => {
    isGeminiReady().then(setGeminiReady)
  }, [])

  return (
    <div className="page">
      <header className="top">
        <div className="brand">
          <span className="logo">
            <MicIcon />
          </span>
          <div>
            <h1>Bol Hisaab</h1>
            <p>Ghar ka hisaab, bas bolkar</p>
          </div>
        </div>
        <div className="tools">
          <span className="badge">Demo date: {formatDate(TODAY)} 2026</span>
          <span className="badge">{geminiReady ? 'Gemini on' : 'Gemini key not set'}</span>
          <button onClick={assistant.reset}>Reset demo</button>
        </div>
      </header>

      <main>
        <VoicePanel assistant={assistant} />
        <div className="ledger">
          <BalanceCard summary={summary} />
          <Calendar days={summary.days} />
          <EntryList entries={assistant.entries} />
        </div>
      </main>

      <footer>
        Entries stay in this browser. Voice recognition is provided by the browser and may use its online service.
      </footer>
    </div>
  )
}

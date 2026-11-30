# Bol Hisaab

Keep your household milk account by speaking, in Hindi or Hinglish.

Families note extra milk and missed days on a calendar or from memory, then argue over the total at month end. With Bol Hisaab you say what happened, hear it repeated back, say "haan", and ask for the total whenever you like.

## Run it

```bash
docker compose up --build
```

Open http://localhost:3000 in **Google Chrome** and allow the microphone. No key or `.env` file is needed.

Without Docker (Node 22 or newer):

```bash
npm install
npm run build
npm start
```

## Try this

The demo starts on 28 November 2026 with Ramesh delivering 1 litre a day at ₹60 from 1 November.

| Say | Then | Result |
| --- | --- | --- |
| Ramesh ka kitna hua? | | 28 L, ₹1,680 |
| Aaj aadha litre extra liya | Haan | 28.5 L, ₹1,710 |
| Kal doodh nahi aaya | Haan | 27.5 L, ₹1,650 |
| Ramesh ko 500 diye | Haan | ₹1,150 due |
| Kal wali entry hata do | Haan | 28.5 L, ₹1,210 due |

Press **Reset demo** to start again. Every sentence can also be typed.

## How it works

1. The browser's Web Speech API turns speech into text.
2. Local rules (`src/lib/parser.js`) find the intent, number and date.
3. The app repeats the change and saves it only after "haan".
4. All money maths is plain code (`src/lib/calculator.js`). AI never calculates.
5. If the rules cannot understand a sentence and a key is set, Gemini reads it. The same confirmation step still applies.

## Environment variables and API keys

All are optional. The app starts and works without any of them.

| Variable | Purpose | Default |
| --- | --- | --- |
| `GEMINI_API_KEY` | Google Gemini API key, used only for sentences the built-in rules cannot understand | empty |
| `GEMINI_MODEL` | Gemini model name | `gemini-3.1-flash-lite` |
| `PORT` | Server port when running without Docker | `3000` |

To use Gemini, copy `.env.example` to `.env`, add your key and run `docker compose up --build`. Never commit `.env`.

## When things go wrong

- Unclear audio: asks you to repeat, then highlights tap-to-use examples
- Misheard number: say "Nahi, do litre"
- Unusually large number: must be said twice
- Repeated payment: warns before adding it again
- "Kal" without a past-tense verb, or future plans: nothing is saved
- No microphone or unsupported browser: type instead

## Limits

- One milk vendor and one demo month
- Data stays in one browser
- Speech recognition depends on the browser and usually needs internet
- The record belongs to one household, so it supports a conversation with the vendor but does not prove who is right

## Project layout

```
src/lib/          parsing, conversation flow, calculation, speech
src/components/   screen pieces
src/useAssistant.js
server/           static hosting and the optional Gemini call
tests/            run with: npm test
```

import { VENDOR, TODAY } from './config.js'
import { formatDate, addDays } from './dates.js'

// Every reply has Hinglish text for the screen and Devanagari for a natural Hindi voice.
const reply = (text, speech) => ({ text, speech })

const MONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर']

function dayName(date) {
  if (date === TODAY) return reply('Aaj', 'आज')
  if (date === addDays(TODAY, -1)) return reply('Kal', 'कल')
  const [, month, day] = date.split('-').map(Number)
  return reply(formatDate(date), `${day} ${MONTHS[month - 1]}`)
}

export function describeEntry(entry) {
  const day = dayName(entry.date)
  if (entry.type === 'payment') {
    return reply(`${day.text} ki ₹${entry.amount} payment`, `${day.speech} की ${entry.amount} रुपये पेमेंट`)
  }
  if (entry.litres === 0) {
    return reply(`${day.text} doodh nahi aaya`, `${day.speech} दूध नहीं आया`)
  }
  return reply(`${day.text} ka ${entry.litres} litre doodh`, `${day.speech} का ${entry.litres} लीटर दूध`)
}

export const replies = {
  confirmMilk({ date, litres, before, hadEntry }) {
    const day = dayName(date)
    const note = hadEntry
      ? reply(`Pehle ${before} litre likha tha. `, `पहले ${before} लीटर लिखा था। `)
      : reply('', '')
    if (litres === 0) {
      return reply(
        `${note.text}${day.text} doodh nahi aaya. Sahi hai?`,
        `${note.speech}${day.speech} दूध नहीं आया। सही है?`,
      )
    }
    return reply(
      `${note.text}${day.text} kul ${litres} litre. Sahi hai?`,
      `${note.speech}${day.speech} कुल ${litres} लीटर। सही है?`,
    )
  },

  confirmPayment({ date, amount, duplicate }) {
    const day = dayName(date)
    const question = duplicate
      ? reply('Yeh payment pehle se likhi hai. Dobara jodni hai?', 'यह पेमेंट पहले से लिखी है। दोबारा जोड़नी है?')
      : reply('Sahi hai?', 'सही है?')
    return reply(
      `${day.text} ${VENDOR.name} ko ₹${amount} diye. ${question.text}`,
      `${day.speech} ${VENDOR.hindiName} को ${amount} रुपये दिए। ${question.speech}`,
    )
  },

  confirmRemove(entry, before, after) {
    const item = describeEntry(entry)
    return reply(
      `${item.text} hata doon? Baaki ₹${before} se ₹${after} ho jayega.`,
      `${item.speech} हटा दूँ? बाकी ${before} से ${after} रुपये हो जाएगा।`,
    )
  },

  total({ litres, amount, paid, balance, missedDays, extraDays }) {
    const due = balance < 0 ? reply('Advance', 'एडवांस') : reply('Baaki', 'बाकी')
    const value = Math.abs(balance)
    return reply(
      `${VENDOR.name} ka November hisaab: ${litres} litre, ₹${amount}. ${extraDays} din extra, ${missedDays} din nahi aaya. Diye ₹${paid}. ${due.text} ₹${value}.`,
      `${VENDOR.hindiName} का नवंबर हिसाब। ${litres} लीटर, ${amount} रुपये। ${extraDays} दिन एक्स्ट्रा, ${missedDays} दिन नहीं आया। ${paid} रुपये दिए। ${due.speech} ${value} रुपये।`,
    )
  },

  saved: (balance) =>
    reply(
      balance < 0 ? `Ho gaya. Advance ₹${-balance}.` : `Ho gaya. Baaki ₹${balance}.`,
      balance < 0 ? `हो गया। एडवांस ${-balance} रुपये।` : `हो गया। बाकी ${balance} रुपये।`,
    ),

  verify: (value, unit) =>
    reply(
      `${value} ${unit === 'litre' ? 'litre' : 'rupaye'} bahut zyada hai. Number dobara boliye.`,
      `${value} ${unit === 'litre' ? 'लीटर' : 'रुपये'} बहुत ज़्यादा है। नंबर दोबारा बोलिए।`,
    ),

  alreadySet: (date, litres) => {
    const day = dayName(date)
    return reply(
      `${day.text} pehle se ${litres} litre likha hai.`,
      `${day.speech} पहले से ${litres} लीटर लिखा है।`,
    )
  },

  welcome: reply(
    'Namaste! Mic dabakar boliye: aaj aadha litre extra liya.',
    'नमस्ते! माइक दबाकर बोलिए: आज आधा लीटर एक्स्ट्रा लिया।',
  ),
  askLitres: reply('Kitne litre?', 'कितने लीटर?'),
  askAmount: reply('Kitne rupaye diye?', 'कितने रुपये दिए?'),
  cancelled: reply('Theek hai, save nahi kiya.', 'ठीक है, सेव नहीं किया।'),
  nothingPending: reply('Abhi confirm karne ko kuch nahi hai.', 'अभी कन्फ़र्म करने को कुछ नहीं है।'),
  nothingToRemove: reply('Hatane ke liye koi entry nahi mili.', 'हटाने के लिए कोई एंट्री नहीं मिली।'),
  answerFirst: reply('Haan ya nahi boliye.', 'हाँ या नहीं बोलिए।'),
  stillPending: reply('Pichhli entry abhi save nahi hui.', 'पिछली एंट्री अभी सेव नहीं हुई।'),
  tooLittle: reply('Itna kam nahi ho sakta.', 'इतना कम नहीं हो सकता।'),
  beforeStart: reply('Yeh hisaab shuru hone se pehle ki date hai.', 'यह हिसाब शुरू होने से पहले की तारीख है।'),
  future: reply('Aage ki entry save nahi hoti. Jo ho chuka hai, woh boliye.', 'आगे की एंट्री सेव नहीं होती। जो हो चुका है, वह बोलिए।'),
  unclearDate: reply('Beeta hua kal? Jaise boliye: kal doodh nahi aaya.', 'बीता हुआ कल? ऐसे बोलिए: कल दूध नहीं आया।'),
  otherVendor: reply('Abhi sirf Ramesh ke doodh ka hisaab hota hai.', 'अभी सिर्फ़ रमेश के दूध का हिसाब होता है।'),
  unknown: reply(
    'Samajh nahi aaya. Jaise boliye: aaj aadha litre extra liya.',
    'समझ नहीं आया। ऐसे बोलिए: आज आधा लीटर एक्स्ट्रा लिया।',
  ),
  unclear: reply('Awaaz saaf nahi aayi, phir se boliye.', 'आवाज़ साफ़ नहीं आई, फिर से बोलिए।'),
  micBlocked: reply(
    'Mic ki permission nahi mili. Browser settings mein allow karein, ya neeche likhein.',
    'माइक की अनुमति नहीं मिली। आप नीचे लिख सकते हैं।',
  ),
  noMic: reply('Mic nahi mila. Neeche likhkar bhejein.', 'माइक नहीं मिला। नीचे लिखकर भेजिए।'),
  offline: reply(
    'Voice ke liye internet chahiye. Tab tak neeche likhein.',
    'आवाज़ के लिए इंटरनेट चाहिए। तब तक नीचे लिखिए।',
  ),
}

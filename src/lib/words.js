// Hindi speech recognition usually answers in Devanagari, Hinglish typing in Latin.
// Both are mapped to one Latin spelling so the parser needs only one set of rules.
const SPELLINGS = {
  aaj: 'आज aj today',
  kal: 'कल yesterday',
  parso: 'परसों परसो parson',
  tarikh: 'तारीख तारीख़ tareekh',
  doodh: 'दूध dudh milk',
  litre: 'लीटर लिटर liter litres liters ltr',
  extra: 'एक्स्ट्रा अतिरिक्त ज़्यादा ज्यादा jyada zyada zada aur और',
  kam: 'कम less',
  nahi: 'नहीं नही ना nahin nai nhi na no not',
  aaya: 'आया आए आये आई आयी aya aaye aayi',
  mila: 'मिला मिले mile',
  liya: 'लिया लिए लिये liye lia',
  diya: 'दिया दिए दिये दे diye dia de gave paid pay payment भेजे bheje पेमेंट',
  aayega: 'आएगा आयेगा आएगी आएंगे ayega aayegi aayenge',
  chahiye: 'चाहिए चाहिये chaiye',
  lena: 'लेना लेंगे लूँगा लूंगा lenge lunga',
  dena: 'देना देंगे dene denge',
  kitna: 'कितना कितने कितनी kitne kitni',
  baaki: 'बाकी बाक़ी baki balance',
  hisaab: 'हिसाब hisab total टोटल',
  hata: 'हटा हटाओ हटाना हटाइए डिलीट मिटा मिटाओ hatao hatana delete remove undo mita mitao',
  entry: 'एंट्री एन्ट्री इंट्री',
  rupaye: 'रुपये रुपए रुपया रूपये ₹ rupees rupee rupay rupya rs',
  paise: 'पैसे पैसा paisa',
  haan: 'हाँ हां हा ha han yes yeah',
  ji: 'जी',
  sahi: 'सही correct',
  hai: 'है',
  theek: 'ठीक thik ok okay ओके',
  barabar: 'बराबर',
  kar: 'कर karo करो',
  save: 'सेव',
  band: 'बंद bandh',
  tha: 'था',
  thi: 'थी',
  galat: 'गलत ग़लत wrong cancel कैंसल',
  ko: 'को',
  ramesh: 'रमेश',
  kaamwali: 'कामवाली kamwali bai बाई maid',
  dhobi: 'धोबी laundry kapde कपड़े',
  paani: 'पानी pani water',
  aadha: 'आधा आधी adha aadhi half',
  paav: 'पाव pav pao quarter',
  sawa: 'सवा',
  dedh: 'डेढ़ derh',
  dhai: 'ढाई ढ़ाई adhai',
  sadhe: 'साढ़े saade sade',
  paune: 'पौने pauna',
  ek: 'एक one',
  do: 'दो two',
  teen: 'तीन tin three',
  chaar: 'चार char four',
  paanch: 'पांच पाँच panch five',
  chhe: 'छह छः छे chah six',
  saat: 'सात sat seven',
  aath: 'आठ eight',
  nau: 'नौ nine',
  das: 'दस ten',
  sau: 'सौ hundred',
  hazaar: 'हज़ार हजार hazar thousand',
}

const CANONICAL = new Map(
  Object.entries(SPELLINGS).flatMap(([word, variants]) =>
    variants.split(' ').map((variant) => [variant.normalize('NFC'), word]),
  ),
)

export function toWords(text) {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[०-९]/g, (digit) => '०१२३४५६७८९'.indexOf(digit))
    .replace(/(\d),(?=\d)/g, '$1')
    .replace(/1\/2|½/g, ' aadha ')
    .replace(/₹/g, ' rupaye ')
    .replace(/(\d)([^\d.\s])/g, '$1 $2')
    .replace(/[,!?।"'\-]|\.(?!\d)/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => CANONICAL.get(word) ?? word)
}

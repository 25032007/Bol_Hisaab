const WHOLE = { ek: 1, do: 2, teen: 3, chaar: 4, paanch: 5, chhe: 6, saat: 7, aath: 8, nau: 9, das: 10 }
const FRACTIONS = { aadha: 0.5, paav: 0.25, dedh: 1.5, dhai: 2.5 }
// "sawa do" is 2.25, "sadhe teen" is 3.5 and "paune do" is 1.75
const MODIFIERS = { sawa: 0.25, sadhe: 0.5, paune: -0.25 }
const SCALES = { sau: 100, hazaar: 1000 }
// "do" also means "give" ("hata do"), so it counts as two only before these words
const AFTER_DO = ['litre', 'sau', 'hazaar', 'rupaye', 'doodh', 'extra', 'kam']

function wordValue(words, i) {
  const word = words[i]
  if (/^\d+(\.\d+)?$/.test(word)) return Number(word)
  if (word === 'do' && words.length > 1 && !AFTER_DO.includes(words[i + 1])) return null
  return WHOLE[word] ?? FRACTIONS[word] ?? null
}

// Returns every number in the sentence along with the words around it.
export function findNumbers(words) {
  const found = []
  for (let i = 0; i < words.length; i++) {
    const start = i
    const modifier = MODIFIERS[words[i]]
    if (modifier !== undefined && (words[i + 1] in WHOLE || /^\d+$/.test(words[i + 1] ?? ''))) i++
    let value = wordValue(words, i)
    // A lone "sawa" means one and a quarter
    if (value === null && words[i] === 'sawa') value = 1.25
    else if (value !== null && i > start) value += modifier
    if (value === null) continue
    while (words[i + 1] in SCALES) value *= SCALES[words[++i]]
    // Joins amounts such as "ek hazaar paanch sau"
    const previous = found.at(-1)
    if (previous && previous.end === start - 1 && previous.value >= 1000 && value < previous.value) {
      previous.value += value
      previous.end = i
      continue
    }
    found.push({ value, start, end: i, next: words[i + 1] })
  }
  return found
}

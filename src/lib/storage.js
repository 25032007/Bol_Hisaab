const KEY = 'bol-hisaab-entries'

// Storage can be blocked in private windows, so the app must work without it.
export function loadEntries() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function saveEntries(entries) {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries))
  } catch {
    console.warn('Entries could not be saved in this browser')
  }
}

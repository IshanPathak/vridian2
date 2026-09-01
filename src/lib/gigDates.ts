const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

/** "DD.MM.YY" → Date (local). Returns null on anything else. */
export function parseGigDate(date: string): Date | null {
  const m = date.match(/^(\d{2})\.(\d{2})\.(\d{2})$/)
  if (!m) return null
  const day = Number(m[1])
  const month = Number(m[2]) - 1
  const year = 2000 + Number(m[3])
  if (month < 0 || month > 11 || day < 1 || day > 31) return null
  return new Date(year, month, day)
}

/** "11.09.26" → "11 Sep 2026". Falls back to the raw string. */
export function formatGigDate(date: string): string {
  const d = parseGigDate(date)
  if (!d) return date
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`
}

/** "11.09.26" → "11 September 2026" — the label format used by DFTA posters. */
export function gigDateToEventLabel(date: string): string | null {
  const d = parseGigDate(date)
  if (!d) return null
  return `${d.getDate()} ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`
}

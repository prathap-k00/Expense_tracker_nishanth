/**
 * Backend sends naive UTC datetimes (no timezone suffix). Treat as UTC for correct local display.
 */
function parseBackendIso(s) {
  if (!s || typeof s !== 'string') return null
  const trimmed = s.trim()
  if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(trimmed)) return new Date(trimmed)
  const noFrac = trimmed.replace(/\.\d+$/, '')
  const d = new Date(noFrac.endsWith('Z') ? noFrac : `${noFrac}Z`)
  return Number.isNaN(d.getTime()) ? null : d
}

const dateOnly = { day: 'numeric', month: 'short', year: 'numeric' }
const dateAndTime = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
}

/** e.g. 13 May 2026 */
export function formatDate(iso) {
  const d = parseBackendIso(iso)
  if (!d) return '—'
  return new Intl.DateTimeFormat('en-GB', dateOnly).format(d)
}

/** e.g. 13 May 2026, 8:51 pm */
export function formatDateTime(iso) {
  const d = parseBackendIso(iso)
  if (!d) return '—'
  return new Intl.DateTimeFormat('en-GB', dateAndTime).format(d)
}

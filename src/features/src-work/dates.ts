function toIso(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayIso() {
  return toIso(new Date())
}

export function daysAgoIso(days: number) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return toIso(date)
}

export function formatIsoDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function relativeDayLabel(iso: string) {
  if (iso === todayIso()) return 'Today'
  if (iso === daysAgoIso(1)) return 'Yesterday'
  return formatIsoDate(iso)
}

export function currentTimeLabel() {
  return new Date().toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

import type {
  AttendanceHealth,
  TeacherClass,
  TeacherClassStatus,
  TeacherPhotoStatus,
} from '@/features/teacher/types'

export { PILL, REPORT_STATUS_LABEL, REPORT_STATUS_PILL, TEXTAREA } from '@/features/src-work/src-ui'

export const HEALTH_PILL: Record<AttendanceHealth, string> = {
  Regular: 'bg-[#DDF3E4] text-[#1F6B43]',
  'At risk': 'bg-[#FEE2E2] text-[#B91C1C]',
  New: 'bg-[#E0F2F1] text-teal',
  Inactive: 'bg-muted text-muted-foreground',
}

export const HEALTH_DOT: Record<AttendanceHealth, string> = {
  Regular: 'bg-[#1F6B43]',
  'At risk': 'bg-[#DC2626]',
  New: 'bg-teal',
  Inactive: 'bg-muted-foreground',
}

export const CLASS_STATUS_PILL: Record<TeacherClassStatus, string> = {
  Active: 'bg-[#DDF3E4] text-[#1F6B43]',
  Paused: 'bg-[#FEF3C7] text-[#92400E]',
}

export const PHOTO_STATUS_PILL: Record<TeacherPhotoStatus, string> = {
  Pending: 'bg-[#FEF3C7] text-[#92400E]',
  Verified: 'bg-[#DDF3E4] text-[#1F6B43]',
  Rejected: 'bg-[#FEE2E2] text-[#B91C1C]',
}

export const TABLE_HEAD =
  'bg-muted/40 text-xs font-semibold tracking-wide whitespace-nowrap text-muted-foreground uppercase first:pl-6 last:pr-6'
export const TABLE_CELL = 'px-4 py-3.5 first:pl-6 last:pr-6'

export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  if (!Number.isFinite(h)) return hhmm
  const suffix = h >= 12 ? 'PM' : 'AM'
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, '0')} ${suffix}`
}

export function classSchedule(c: Pick<TeacherClass, 'days' | 'startTime'>) {
  return `${c.days} · ${formatTime(c.startTime)}`
}

/** Weekday short names Mon–Sun for matching class day strings. */
export function weekdayShort(date = new Date()) {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()]
}

/** Whether a class runs on the given weekday short name (Mon, Tue…). */
export function classRunsOnDay(days: string, weekday: string) {
  const key = weekday.slice(0, 3)
  const normalized = days.replace(/\s+/g, '')
  if (/Mon[–-]Sat/i.test(days)) return key !== 'Sun'
  if (/Mon[–-]Fri/i.test(days)) return !['Sat', 'Sun'].includes(key)
  return normalized.toLowerCase().includes(key.toLowerCase())
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

const AVATAR_TONES = [
  'bg-[#E4EFE9] text-forest',
  'bg-sky-100 text-sky-700',
  'bg-amber-100 text-amber-700',
  'bg-violet-100 text-violet-700',
  'bg-rose-100 text-rose-700',
]

export function avatarTone(id: string) {
  let hash = 0
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return AVATAR_TONES[hash % AVATAR_TONES.length]
}

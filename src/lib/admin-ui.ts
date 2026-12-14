import { cn } from '@/lib/utils'

export function personInitials(name: string) {
  return name
    .replace(/^(Smt\.|Sri)\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function parsePercent(value: string) {
  const parsed = Number.parseInt(value.replace('%', ''), 10)
  return Number.isFinite(parsed) ? parsed : 0
}

const PILL_TONE = 'bg-[#DDF3E4] text-[#1F6B43]'
const AVATAR_TONE = 'bg-[#1F6B43] text-white'

export const PROGRAMME_PILL = {
  Yoga: PILL_TONE,
  Tuition: PILL_TONE,
  Teacher: PILL_TONE,
  SRC: PILL_TONE,
} as const

export const PROGRAMME_AVATAR = {
  Yoga: AVATAR_TONE,
  Tuition: AVATAR_TONE,
  Teacher: AVATAR_TONE,
  SRC: AVATAR_TONE,
} as const

export const PROGRAMME_AVATAR_SOFT = {
  Yoga: PILL_TONE,
  Tuition: PILL_TONE,
  Teacher: PILL_TONE,
  SRC: PILL_TONE,
} as const

export function attendanceBarClass(rate: number) {
  return cn(
    'h-full rounded-full',
    rate >= 90 ? 'bg-[#1F6B43]' : rate >= 80 ? 'bg-teal' : 'bg-warning',
  )
}

export const FILTER_TRIGGER =
  'h-10 w-full rounded-lg border-border bg-card shadow-sm'

export const FILTER_INPUT =
  'h-10 rounded-lg border-border bg-card pl-9 shadow-sm'

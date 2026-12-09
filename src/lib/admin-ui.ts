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

export const PROGRAMME_PILL = {
  Yoga: 'bg-[#DDF3E4] text-[#1F6B43]',
  Tuition: 'bg-[#E8E4F7] text-[#5B4B8A]',
  Teacher: 'bg-[#E8E4F7] text-[#5B4B8A]',
  SRC: 'bg-[#F6EBD2] text-[#8A6A2F]',
} as const

export const PROGRAMME_AVATAR = {
  Yoga: 'bg-[#1F6B43] text-white',
  Tuition: 'bg-[#5B4B8A] text-white',
  Teacher: 'bg-[#5B4B8A] text-white',
  SRC: 'bg-[#C9A45A] text-white',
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

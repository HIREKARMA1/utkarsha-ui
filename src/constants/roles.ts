import type { UserRole } from '@/types'

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Administrator',
  YOGA_TEACHER: 'Yoga Teacher',
  TEACHER: 'Tuition Teacher',
  SRC: 'SRC (Jana Seba Kendra)',
}

export const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: 'ADMIN', label: ROLE_LABELS.ADMIN },
  { value: 'YOGA_TEACHER', label: ROLE_LABELS.YOGA_TEACHER },
  { value: 'TEACHER', label: ROLE_LABELS.TEACHER },
  { value: 'SRC', label: ROLE_LABELS.SRC },
]

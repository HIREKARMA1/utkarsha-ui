import { z } from 'zod'
import type { UserRole } from '@/types'
import { DASHBOARD_PATH_BY_ROLE } from '@/config/navigation'

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
  remember: z.boolean().optional(),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const DEMO_ACCOUNTS: Array<{
  role: UserRole
  label: string
  email: string
  password: string
  hint: string
}> = [
  {
    role: 'ADMIN',
    label: 'Administrator',
    email: 'admin@utkarsha.local',
    password: 'password123',
    hint: 'View reports, photos & SRC cases',
  },
  {
    role: 'YOGA_TEACHER',
    label: 'Yoga Teacher',
    email: 'yoga.teacher@utkarsha.local',
    password: 'password123',
    hint: 'Sessions, photos & attendance',
  },
  {
    role: 'TEACHER',
    label: 'Tuition Teacher',
    email: 'tuition.teacher@utkarsha.local',
    password: 'password123',
    hint: 'Classes, students & reports',
  },
  {
    role: 'SRC',
    label: 'SRC Worker',
    email: 'src.worker@utkarsha.local',
    password: 'password123',
    hint: 'Scheme applications & updates',
  },
]

export function resolveRoleFromEmail(email: string): UserRole | null {
  const normalized = email.trim().toLowerCase()
  const exact = DEMO_ACCOUNTS.find((account) => account.email === normalized)
  if (exact) return exact.role

  if (normalized.includes('admin')) return 'ADMIN'
  if (normalized.includes('yoga')) return 'YOGA_TEACHER'
  if (normalized.includes('src')) return 'SRC'
  if (normalized.includes('teacher') || normalized.includes('tuition')) {
    return 'TEACHER'
  }
  return null
}

export function authenticateDemoLogin(
  email: string,
  password: string,
): { ok: true; role: UserRole; path: string } | { ok: false; message: string } {
  const normalized = email.trim().toLowerCase()
  const account = DEMO_ACCOUNTS.find((item) => item.email === normalized)

  if (account) {
    if (password !== account.password) {
      return { ok: false, message: 'Incorrect password for this demo account.' }
    }
    return {
      ok: true,
      role: account.role,
      path: DASHBOARD_PATH_BY_ROLE[account.role],
    }
  }

  if (password.length < 6) {
    return { ok: false, message: 'Password must be at least 6 characters.' }
  }

  const role = resolveRoleFromEmail(normalized)
  if (!role) {
    return {
      ok: false,
      message:
        'Unknown account. Use a demo email below or include admin/yoga/teacher/src in the address.',
    }
  }

  return {
    ok: true,
    role,
    path: DASHBOARD_PATH_BY_ROLE[role],
  }
}

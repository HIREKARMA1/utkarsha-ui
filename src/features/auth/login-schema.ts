import { z } from 'zod'
import type { UserRole } from '@/types'
import { DASHBOARD_PATH_BY_ROLE } from '@/config/navigation'

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Email or username is required'),
  password: z.string().min(1, 'Password is required'),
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
    hint: 'Users, programs and overall management',
  },
  {
    role: 'YOGA_TEACHER',
    label: 'Yoga Teacher',
    email: 'yoga.teacher@utkarsha.local',
    password: 'password123',
    hint: 'Sessions and activities',
  },
  {
    role: 'TEACHER',
    label: 'Tuition Teacher',
    email: 'tuition.teacher@utkarsha.local',
    password: 'password123',
    hint: 'Classes and students',
  },
  {
    role: 'SRC',
    label: 'SRC Worker',
    email: 'src.worker@utkarsha.local',
    password: 'password123',
    hint: 'Field activities and updates',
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

  const role = resolveRoleFromEmail(normalized)
  if (!role) {
    return {
      ok: false,
      message:
        'Unable to sign in. Check your credentials or request access from your Administrator.',
    }
  }

  return {
    ok: true,
    role,
    path: DASHBOARD_PATH_BY_ROLE[role],
  }
}

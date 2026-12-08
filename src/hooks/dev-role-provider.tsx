import { useMemo, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import {
  DevRoleContext,
  type DevRoleContextValue,
} from '@/hooks/dev-role-context'
import type { DevUser, UserRole } from '@/types'

const DEV_USERS: Record<UserRole, DevUser> = {
  ADMIN: {
    id: 'dev-admin',
    name: 'Ananya Sharma',
    email: 'admin@utkarsha.local',
    role: 'ADMIN',
  },
  YOGA_TEACHER: {
    id: 'dev-yoga',
    name: 'Sasmita Behera',
    email: 'yoga.teacher@utkarsha.local',
    role: 'YOGA_TEACHER',
  },
  TEACHER: {
    id: 'dev-teacher',
    name: 'Rahul Mehta',
    email: 'tuition.teacher@utkarsha.local',
    role: 'TEACHER',
  },
  SRC: {
    id: 'dev-src',
    name: 'Minati Sahu',
    email: 'src.worker@utkarsha.local',
    role: 'SRC',
  },
}

/** Temporary preview identity is inferred from the active route prefix. */
export function roleFromPath(pathname: string): UserRole {
  if (pathname.startsWith('/yoga')) return 'YOGA_TEACHER'
  if (pathname.startsWith('/teacher')) return 'TEACHER'
  if (pathname.startsWith('/src')) return 'SRC'
  return 'ADMIN'
}

export function DevRoleProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const role = roleFromPath(pathname)

  const value = useMemo<DevRoleContextValue>(
    () => ({
      user: DEV_USERS[role],
      role,
    }),
    [role],
  )

  return (
    <DevRoleContext.Provider value={value}>{children}</DevRoleContext.Provider>
  )
}

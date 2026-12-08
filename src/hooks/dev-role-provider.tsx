import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { env } from '@/config/env'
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
    name: 'Priya Nair',
    email: 'yoga.teacher@utkarsha.local',
    role: 'YOGA_TEACHER',
  },
  TEACHER: {
    id: 'dev-teacher',
    name: 'Rahul Mehta',
    email: 'tuition.teacher@utkarsha.local',
    role: 'TEACHER',
  },
}

const STORAGE_KEY = 'utkarsha.dev.role'

function readInitialRole(): UserRole {
  if (!env.isDev) return 'ADMIN'
  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (stored === 'ADMIN' || stored === 'YOGA_TEACHER' || stored === 'TEACHER') {
    return stored
  }
  return 'ADMIN'
}

export function DevRoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<UserRole>(readInitialRole)

  const setRole = useCallback((nextRole: UserRole) => {
    if (!env.isDev) return
    setRoleState(nextRole)
    window.localStorage.setItem(STORAGE_KEY, nextRole)
  }, [])

  const value = useMemo<DevRoleContextValue>(
    () => ({
      user: DEV_USERS[role],
      role,
      setRole,
      isDevRoleSelectorEnabled: env.isDev,
    }),
    [role, setRole],
  )

  return (
    <DevRoleContext.Provider value={value}>{children}</DevRoleContext.Provider>
  )
}

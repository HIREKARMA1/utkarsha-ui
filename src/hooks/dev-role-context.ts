import { createContext } from 'react'
import type { DevUser, UserRole } from '@/types'

export interface DevRoleContextValue {
  user: DevUser
  role: UserRole
  setRole: (role: UserRole) => void
  isDevRoleSelectorEnabled: boolean
}

export const DevRoleContext = createContext<DevRoleContextValue | null>(null)

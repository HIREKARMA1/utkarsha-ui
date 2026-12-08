import { useContext } from 'react'
import { DevRoleContext } from '@/hooks/dev-role-context'

export function useDevRole() {
  const context = useContext(DevRoleContext)
  if (!context) {
    throw new Error('useDevRole must be used within DevRoleProvider')
  }
  return context
}

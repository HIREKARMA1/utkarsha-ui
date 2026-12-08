import { Shield } from 'lucide-react'
import { ROLE_OPTIONS } from '@/constants/roles'
import { useDevRole } from '@/hooks/use-dev-role'
import type { UserRole } from '@/types'
import { DASHBOARD_PATH_BY_ROLE } from '@/config/navigation'
import { useNavigate } from 'react-router-dom'

/**
 * Development-only role preview control. Rendered only when
 * `import.meta.env.DEV` is true via DevRoleProvider.
 */
export function DevRoleSwitcher() {
  const { role, setRole, isDevRoleSelectorEnabled } = useDevRole()
  const navigate = useNavigate()

  if (!isDevRoleSelectorEnabled) return null

  return (
    <label className="hidden items-center gap-2 rounded-md border border-dashed border-saffron/50 bg-saffron/10 px-2 py-1.5 text-xs text-saffron-foreground md:flex">
      <Shield className="h-3.5 w-3.5" aria-hidden />
      <span className="font-medium">Dev role</span>
      <select
        aria-label="Development role selector"
        className="rounded border border-border bg-card px-2 py-1 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        value={role}
        onChange={(event) => {
          const nextRole = event.target.value as UserRole
          setRole(nextRole)
          navigate(DASHBOARD_PATH_BY_ROLE[nextRole])
        }}
      >
        {ROLE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

import { NavLink } from 'react-router-dom'
import { ChevronsLeft, ChevronsRight } from 'lucide-react'
import { AppLogo } from '@/components/common/AppLogo'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { NAV_BY_ROLE } from '@/config/navigation'
import { ROLE_LABELS } from '@/constants/roles'
import { useDevRole } from '@/hooks/use-dev-role'
import { getNavIcon } from '@/lib/nav-icons'
import { cn } from '@/lib/utils'

interface AppSidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
  className?: string
  onNavigate?: () => void
}

export function AppSidebar({
  collapsed,
  onToggleCollapse,
  className,
  onNavigate,
}: AppSidebarProps) {
  const { user, role } = useDevRole()
  const items = NAV_BY_ROLE[role]
  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <aside
      className={cn(
        'flex h-full flex-col bg-sidebar text-sidebar-foreground',
        className,
      )}
    >
      <div
        className={cn(
          'flex items-center border-b border-sidebar-border px-4 py-4',
          collapsed ? 'justify-center' : 'justify-between gap-2',
        )}
      >
        <AppLogo
          inverted
          compact={collapsed}
          showText={!collapsed}
          className={collapsed ? 'justify-center' : undefined}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn(
            'hidden text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground lg:inline-flex',
            collapsed && 'mt-2',
          )}
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronsRight className="h-4 w-4" />
          ) : (
            <ChevronsLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <nav aria-label="Primary" className="space-y-1">
          {items.map((item) => {
            const Icon = getNavIcon(item.icon)
            return (
              <NavLink
                key={item.href}
                to={item.href}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                    'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                    isActive &&
                      'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm ring-1 ring-sidebar-primary/40',
                    collapsed && 'justify-center px-2',
                  )
                }
                title={collapsed ? item.title : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed ? <span>{item.title}</span> : null}
              </NavLink>
            )
          })}
        </nav>
      </ScrollArea>

      <div className="border-t border-sidebar-border p-4">
        <div
          className={cn(
            'flex items-center gap-3',
            collapsed && 'justify-center',
          )}
        >
          <Avatar className="h-9 w-9 border border-sidebar-border">
            <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-sidebar-foreground/70">
                {ROLE_LABELS[role]}
              </p>
            </div>
          ) : null}
        </div>
        {!collapsed ? (
          <>
            <Separator className="my-3 bg-sidebar-border" />
            <p className="text-[11px] leading-relaxed text-sidebar-foreground/60">
              Development preview — authentication will replace this profile
              section in a later phase.
            </p>
          </>
        ) : null}
      </div>
    </aside>
  )
}

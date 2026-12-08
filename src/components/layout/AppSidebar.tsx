import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
  Settings,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { AppLogo } from '@/components/common/AppLogo'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  isNavGroupActive,
  isNavHrefActive,
  NAV_BY_ROLE,
  PROFILE_PATH_BY_ROLE,
} from '@/config/navigation'
import { ROLE_LABELS } from '@/constants/roles'
import { useDevRole } from '@/hooks/use-dev-role'
import { getNavIcon } from '@/lib/nav-icons'
import { cn } from '@/lib/utils'
import type { NavItem } from '@/types'

interface AppSidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
  className?: string
  onNavigate?: () => void
}

function NavLeafLink({
  item,
  collapsed,
  nested = false,
  onNavigate,
}: {
  item: NavItem
  collapsed: boolean
  nested?: boolean
  onNavigate?: () => void
}) {
  const location = useLocation()
  if (!item.href) return null
  const Icon = getNavIcon(item.icon)
  const active = isNavHrefActive(item.href, location.pathname, location.search)

  return (
    <NavLink
      to={item.href}
      onClick={onNavigate}
      className={cn(
        'flex items-center gap-3 rounded-xl text-sm font-medium transition-colors',
        'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        nested ? 'px-3 py-2' : 'px-3 py-2.5',
        active && 'bg-gold text-gold-foreground shadow-sm',
        collapsed && 'justify-center px-2',
      )}
      title={collapsed ? item.title : undefined}
    >
      <Icon className={cn('shrink-0', nested ? 'h-3.5 w-3.5' : 'h-4 w-4')} />
      {!collapsed ? <span>{item.title}</span> : null}
    </NavLink>
  )
}

function NavGroup({
  item,
  collapsed,
  onNavigate,
  onExpandSidebar,
}: {
  item: NavItem
  collapsed: boolean
  onNavigate?: () => void
  onExpandSidebar: () => void
}) {
  const location = useLocation()
  const groupActive = isNavGroupActive(
    item,
    location.pathname,
    location.search,
  )
  const [open, setOpen] = useState(groupActive)
  const Icon = getNavIcon(item.icon)

  useEffect(() => {
    if (groupActive) setOpen(true)
  }, [groupActive])

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={onExpandSidebar}
        className={cn(
          'flex w-full items-center justify-center rounded-xl px-2 py-2.5 text-sm font-medium transition-colors',
          'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
          groupActive && 'bg-sidebar-accent text-sidebar-accent-foreground',
        )}
        title={item.title}
        aria-label={`Expand ${item.title} menu`}
      >
        <Icon className="h-4 w-4 shrink-0" />
      </button>
    )
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={cn(
          'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
          'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
          groupActive && !open && 'bg-sidebar-accent/70 text-sidebar-accent-foreground',
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="flex-1 text-left">{item.title}</span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 opacity-70 transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
      </button>
      {open ? (
        <div className="ml-3 space-y-0.5 border-l border-sidebar-border pl-2">
          {item.children?.map((child) => (
            <NavLeafLink
              key={child.href ?? child.title}
              item={child}
              collapsed={false}
              nested
              onNavigate={onNavigate}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function AppSidebar({
  collapsed,
  onToggleCollapse,
  className,
  onNavigate,
}: AppSidebarProps) {
  const navigate = useNavigate()
  const { user, role } = useDevRole()
  const items = NAV_BY_ROLE[role]
  const profilePath = PROFILE_PATH_BY_ROLE[role]
  const isYoga = role === 'YOGA_TEACHER'
  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const handleLogout = () => {
    onNavigate?.()
    toast.message('Signed out')
    navigate('/login', { replace: true })
  }

  return (
    <aside
      className={cn(
        'relative flex h-full flex-col overflow-hidden bg-sidebar text-sidebar-foreground',
        className,
      )}
    >
      {isYoga ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 opacity-[0.06]">
          <svg viewBox="0 0 200 160" className="h-full w-full" aria-hidden>
            <path
              d="M100 20c8 18 10 34 8 48 20-6 34 4 38 18-16 2-28 12-34 28 14 8 20 22 18 36-18-8-34-8-50 0-2-14 4-28 18-36-6-16-18-26-34-28 4-14 18-24 38-18-2-14 0-30 8-48z"
              fill="white"
            />
          </svg>
        </div>
      ) : null}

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
          {items.map((item) =>
            item.children?.length ? (
              <NavGroup
                key={item.title}
                item={item}
                collapsed={collapsed}
                onNavigate={onNavigate}
                onExpandSidebar={onToggleCollapse}
              />
            ) : (
              <NavLeafLink
                key={item.href ?? item.title}
                item={item}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            ),
          )}
        </nav>
      </ScrollArea>

      <div className="relative border-t border-sidebar-border p-4">
        <button
          type="button"
          onClick={() => {
            onNavigate?.()
            navigate(profilePath)
          }}
          className={cn(
            'flex w-full items-center gap-3 rounded-xl text-left transition-colors hover:bg-sidebar-accent',
            collapsed ? 'justify-center p-1' : 'p-1.5',
          )}
          title={collapsed ? 'My Profile' : undefined}
        >
          <Avatar className="h-9 w-9 border border-sidebar-border">
            <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-sidebar-foreground">
                {user.name}
              </p>
              <p className="truncate text-xs text-sidebar-foreground/70">
                {ROLE_LABELS[role]}
              </p>
            </div>
          ) : null}
        </button>

        {!collapsed ? (
          <>
            <Separator className="my-3 bg-sidebar-border" />
            <div className="grid gap-1">
              <Button
                type="button"
                variant="ghost"
                className="h-9 justify-start px-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                onClick={() => {
                  onNavigate?.()
                  navigate(profilePath)
                }}
              >
                <UserRound className="h-4 w-4" />
                Profile
              </Button>
              {isYoga ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="h-9 justify-start px-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  onClick={() => {
                    onNavigate?.()
                    navigate('/yoga/settings')
                  }}
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </Button>
              ) : null}
              <Button
                type="button"
                variant="ghost"
                className="h-9 justify-start px-2 text-red-300 hover:bg-sidebar-accent hover:text-red-200"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="mt-2 text-red-300 hover:bg-sidebar-accent hover:text-red-200"
            onClick={handleLogout}
            aria-label="Logout"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        )}
      </div>
    </aside>
  )
}

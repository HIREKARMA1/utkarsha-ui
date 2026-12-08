import { Link } from 'react-router-dom'
import { Bell, ChevronRight, LogOut, Menu, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ROLE_LABELS } from '@/constants/roles'
import { useDevRole } from '@/hooks/use-dev-role'
import type { BreadcrumbItem } from '@/types'
import { DevRoleSwitcher } from '@/components/layout/DevRoleSwitcher'

interface AppHeaderProps {
  title: string
  breadcrumbs?: BreadcrumbItem[]
  onMenuClick?: () => void
}

export function AppHeader({ title, breadcrumbs = [], onMenuClick }: AppHeaderProps) {
  const { user, role, isDevRoleSelectorEnabled } = useDevRole()
  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="lg:hidden"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </Button>

        <div className="min-w-0 flex-1">
          {breadcrumbs.length > 0 ? (
            <nav aria-label="Breadcrumb" className="mb-0.5 hidden items-center gap-1 sm:flex">
              {breadcrumbs.map((item, index) => {
                const isLast = index === breadcrumbs.length - 1
                return (
                  <span key={`${item.label}-${index}`} className="flex items-center gap-1">
                    {index > 0 ? (
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    ) : null}
                    {item.href && !isLast ? (
                      <Link
                        to={item.href}
                        className="text-xs text-muted-foreground hover:text-foreground"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <span
                        className={
                          isLast
                            ? 'text-xs font-medium text-foreground'
                            : 'text-xs text-muted-foreground'
                        }
                      >
                        {item.label}
                      </span>
                    )}
                  </span>
                )
              })}
            </nav>
          ) : null}
          <h2 className="truncate text-lg font-semibold text-navy">{title}</h2>
        </div>

        {isDevRoleSelectorEnabled ? <DevRoleSwitcher /> : null}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Notifications (placeholder)"
        >
          <Bell className="h-4 w-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              className="h-10 gap-2 px-2"
              aria-label="Open user menu"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <span className="hidden text-left md:block">
                <span className="block text-sm font-medium leading-none">
                  {user.name}
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {ROLE_LABELS[role]}
                </span>
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="space-y-1">
                <p>{user.name}</p>
                <p className="text-xs font-normal text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled>
              <UserRound className="h-4 w-4" />
              Profile (coming soon)
            </DropdownMenuItem>
            <DropdownMenuItem disabled>
              <LogOut className="h-4 w-4" />
              Logout (coming soon)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="h-1 w-full bg-gradient-to-r from-saffron via-card to-success/70" />
    </header>
  )
}

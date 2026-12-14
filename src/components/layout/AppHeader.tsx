import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  LogOut,
  MapPin,
  UserRound,
} from 'lucide-react'
import { AppLogo } from '@/components/common/AppLogo'
import { toast } from 'sonner'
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
import { DASHBOARD_PATH_BY_ROLE, PROFILE_PATH_BY_ROLE } from '@/config/navigation'
import { useDevRole } from '@/hooks/use-dev-role'
import type { BreadcrumbItem } from '@/types'
import { COMMAND_CENTRE_META } from '@/features/dashboard/admin-command-centre-data'
import { CURRENT_TEACHER } from '@/features/teacher/dashboard-data'
import { CURRENT_YOGA_TEACHER as YOGA_CENTRE } from '@/features/yoga/seed-data'
import { cn } from '@/lib/utils'

interface AppHeaderProps {
  title: string
  breadcrumbs?: BreadcrumbItem[]
}

export function AppHeader({ title, breadcrumbs = [] }: AppHeaderProps) {
  const navigate = useNavigate()
  const { user, role } = useDevRole()
  const location = useLocation()
  const isYoga = role === 'YOGA_TEACHER'
  const isTeacher = role === 'TEACHER'
  const isFieldTeacher = isYoga || isTeacher
  const isYogaDashboard = location.pathname.startsWith('/yoga/dashboard')
  const isTeacherDashboard = location.pathname.startsWith('/teacher/dashboard')
  const isFieldDashboard = isYogaDashboard || isTeacherDashboard
  const isAdminDashboard = location.pathname.startsWith('/admin/dashboard')
  const profilePath = PROFILE_PATH_BY_ROLE[role]
  const dashboardPath = DASHBOARD_PATH_BY_ROLE[role]
  const fieldCentre = isYoga
    ? { centre: YOGA_CENTRE.centre, block: YOGA_CENTRE.block, greeting: `Namaste, ${user.name.split(' ')[0]}`, tagline: 'Spread peace. Practice with purpose.', emoji: '🙏' }
    : {
        centre: CURRENT_TEACHER.centre,
        block: CURRENT_TEACHER.block,
        greeting: `Hello, ${user.name.split(' ')[0]}`,
        tagline: CURRENT_TEACHER.tagline,
        emoji: '',
      }
  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const handleLogout = () => {
    toast.message('Signed out')
    navigate('/login', { replace: true })
  }

  const userMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          className="h-10 gap-2 px-2 text-foreground hover:bg-muted"
          aria-label="Open user menu"
        >
          <Avatar className="h-9 w-9 border border-border">
            <AvatarFallback className="bg-[#E4EFE9] text-forest">
              {initials}
            </AvatarFallback>
          </Avatar>
          {isFieldTeacher ? (
            <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" />
          ) : (
            <span className="hidden text-left md:block">
              <span className="block text-sm font-medium leading-none text-forest">
                {user.name}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {ROLE_LABELS[role]}
              </span>
            </span>
          )}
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
        <DropdownMenuItem onSelect={() => navigate(profilePath)}>
          <UserRound className="h-4 w-4" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-destructive focus:bg-destructive/10 focus:text-destructive"
          onSelect={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/95 text-foreground backdrop-blur">
      <div
        className={cn(
          'flex items-center gap-3 px-4 sm:px-6',
          isFieldDashboard ? 'h-auto items-center py-2.5' : 'h-16',
        )}
      >
        {!isFieldTeacher ? (
          <Link to={dashboardPath} className="min-w-0 flex-1 lg:hidden">
            <AppLogo />
          </Link>
        ) : null}

        <div className={cn('min-w-0 flex-1', !isFieldTeacher && 'hidden lg:block')}>
          {isFieldTeacher ? (
            <div>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3 shrink-0 text-teal" />
                <span className="truncate">
                  {fieldCentre.centre} · {fieldCentre.block}
                </span>
              </p>
              {isFieldDashboard ? (
                <>
                  <h1 className="font-serif text-lg font-semibold tracking-tight text-forest sm:text-xl">
                    {fieldCentre.greeting}
                    {fieldCentre.emoji ? (
                      <>
                        {' '}
                        <span aria-hidden>{fieldCentre.emoji}</span>
                      </>
                    ) : null}
                  </h1>
                  <p className="text-xs text-muted-foreground">{fieldCentre.tagline}</p>
                </>
              ) : (
                <h1 className="mt-0.5 truncate font-serif text-xl font-semibold text-forest">
                  {title}
                </h1>
              )}
            </div>
          ) : isAdminDashboard ? (
            <div>
              <p className="truncate text-sm font-medium text-forest">
                {COMMAND_CENTRE_META.title}
              </p>
            </div>
          ) : (
            <>
              {breadcrumbs.length > 0 ? (
                <nav
                  aria-label="Breadcrumb"
                  className="mb-0.5 flex items-center gap-1"
                >
                  {breadcrumbs.map((item, index) => {
                    const isLast = index === breadcrumbs.length - 1
                    return (
                      <span
                        key={`${item.label}-${index}`}
                        className="flex items-center gap-1"
                      >
                        {index > 0 ? (
                          <ChevronRight className="h-3.5 w-3.5 text-gold/80" />
                        ) : null}
                        {item.href && !isLast ? (
                          <Link
                            to={item.href}
                            className="text-xs font-medium text-gold hover:text-[#C9A45A]"
                          >
                            {item.label}
                          </Link>
                        ) : (
                          <span
                            className={
                              isLast
                                ? 'text-xs font-medium text-forest'
                                : 'text-xs font-medium text-gold'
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
              <h2 className="truncate font-serif text-lg font-semibold text-forest">
                {title}
              </h2>
            </>
          )}
        </div>

        {isFieldDashboard ? (
          <span className="hidden items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-forest shadow-sm sm:inline-flex">
            <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
            {new Date().toLocaleDateString('en-GB', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        ) : null}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Notifications (placeholder)"
          className="text-muted-foreground hover:bg-muted hover:text-forest"
        >
          <Bell className="h-4 w-4" />
        </Button>

        {userMenu}
      </div>
    </header>
  )
}

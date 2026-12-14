import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { AppHeader } from '@/components/layout/AppHeader'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { MobileBottomNav } from '@/components/layout/MobileBottomNav'
import { useDevRole } from '@/hooks/use-dev-role'
import { isNavHrefActive, NAV_BY_ROLE } from '@/config/navigation'
import { ROLE_LABELS } from '@/constants/roles'
import { usePageTitle } from '@/hooks/use-page-title'
import { cn } from '@/lib/utils'
import type { BreadcrumbItem, NavItem } from '@/types'

function flattenNavLinks(items: NavItem[]): Array<{ href: string; title: string }> {
  return items.flatMap((item) => {
    if (item.children?.length) return flattenNavLinks(item.children)
    if (!item.href) return []
    return [{ href: item.href, title: item.title }]
  })
}

function resolvePageMeta(
  pathname: string,
  search: string,
  roleLabel: string,
  navTitles: Array<{ href: string; title: string }>,
): { title: string; breadcrumbs: BreadcrumbItem[] } {
  const exact = navTitles.find((item) =>
    isNavHrefActive(item.href, pathname, search),
  )
  const fallback = navTitles.find((item) => {
    const path = item.href.split('?')[0]
    return pathname === path || pathname.startsWith(`${path}/`)
  })
  const title =
    exact?.title ??
    fallback?.title ??
    (pathname.endsWith('/profile') ? 'My Profile' : 'Dashboard')
  return {
    title,
    breadcrumbs: [
      { label: 'UTKARSHA', href: '/' },
      { label: roleLabel },
      { label: title },
    ],
  }
}

function MobileBreadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  if (items.length === 0) return null
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-3 flex flex-wrap items-center gap-1 lg:hidden"
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1
        return (
          <span key={`${item.label}-${index}`} className="flex items-center gap-1">
            {index > 0 ? <ChevronRight className="h-3.5 w-3.5 text-gold/80" /> : null}
            {item.href && !isLast ? (
              <Link to={item.href} className="text-xs font-medium text-gold">
                {item.label}
              </Link>
            ) : (
              <span
                className={cn(
                  'text-xs font-medium',
                  isLast ? 'text-forest' : 'text-gold',
                )}
              >
                {item.label}
              </span>
            )}
          </span>
        )
      })}
    </nav>
  )
}

export function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const { role } = useDevRole()
  const nav = flattenNavLinks(NAV_BY_ROLE[role])
  const { title, breadcrumbs } = resolvePageMeta(
    location.pathname,
    location.search,
    ROLE_LABELS[role],
    nav,
  )

  usePageTitle(title)

  const isYoga = role === 'YOGA_TEACHER'

  return (
    <div className="flex min-h-screen bg-background">
      <div
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 transition-[width] duration-200 lg:block',
          collapsed ? 'w-[4.5rem]' : 'w-64',
        )}
      >
        <AppSidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((value) => !value)}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader title={title} breadcrumbs={breadcrumbs} />
        <main
          className={cn(
            'flex-1 pb-24 lg:pb-6',
            isYoga ? 'px-4 pt-4 sm:px-6 lg:px-8' : 'px-4 pt-6 sm:px-6 lg:px-8',
          )}
        >
          <div className="mx-auto w-full max-w-7xl">
            {!isYoga ? <MobileBreadcrumbs items={breadcrumbs} /> : null}
            <Outlet />
          </div>
        </main>
      </div>

      <MobileBottomNav />
    </div>
  )
}

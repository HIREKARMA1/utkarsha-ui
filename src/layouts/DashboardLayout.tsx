import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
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

export function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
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

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
          </SheetHeader>
          <AppSidebar
            collapsed={false}
            onToggleCollapse={() => undefined}
            onNavigate={() => setMobileOpen(false)}
            className="h-full"
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          title={title}
          breadcrumbs={breadcrumbs}
          onMenuClick={() => setMobileOpen(true)}
        />
        <main
          className={cn(
            'flex-1',
            isYoga ? 'px-4 py-4 sm:px-6 lg:px-8' : 'px-4 py-6 sm:px-6 lg:px-8',
          )}
        >
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

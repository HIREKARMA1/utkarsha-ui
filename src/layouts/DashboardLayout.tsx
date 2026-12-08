import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useDevRole } from '@/hooks/use-dev-role'
import { NAV_BY_ROLE } from '@/config/navigation'
import { ROLE_LABELS } from '@/constants/roles'
import { usePageTitle } from '@/hooks/use-page-title'
import { cn } from '@/lib/utils'
import type { BreadcrumbItem } from '@/types'

function resolvePageMeta(
  pathname: string,
  roleLabel: string,
  navTitles: Array<{ href: string; title: string }>,
): { title: string; breadcrumbs: BreadcrumbItem[] } {
  const match = navTitles.find((item) => pathname.startsWith(item.href))
  const title = match?.title ?? 'Dashboard'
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
  const nav = NAV_BY_ROLE[role]
  const { title, breadcrumbs } = resolvePageMeta(
    location.pathname,
    ROLE_LABELS[role],
    nav,
  )

  usePageTitle(title)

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
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

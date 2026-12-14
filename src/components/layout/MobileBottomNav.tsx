import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  isNavGroupActive,
  isNavHrefActive,
  NAV_BY_ROLE,
} from '@/config/navigation'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useDevRole } from '@/hooks/use-dev-role'
import { getNavIcon } from '@/lib/nav-icons'
import { cn } from '@/lib/utils'
import type { NavItem } from '@/types'

const MAX_TABS = 5

type Tab =
  | { kind: 'link'; item: NavItem }
  | { kind: 'sheet'; title: string; icon: string; groups: NavItem[] }

/**
 * Top-level links become tabs; dropdown groups fold into one "Programmes"
 * tab. Overflow beyond five tabs moves into a "More" sheet.
 */
function buildTabs(items: NavItem[]): Tab[] {
  const tabs: Tab[] = []
  const groups = items.filter((item) => item.children?.length)
  let programmesAdded = false

  for (const item of items) {
    if (item.children?.length) {
      if (!programmesAdded) {
        tabs.push({ kind: 'sheet', title: 'Programmes', icon: 'BookOpen', groups })
        programmesAdded = true
      }
    } else if (item.href) {
      tabs.push({ kind: 'link', item })
    }
  }

  if (tabs.length <= MAX_TABS) return tabs

  const visible = tabs.slice(0, MAX_TABS - 1)
  const overflow = tabs.slice(MAX_TABS - 1).flatMap((tab) =>
    tab.kind === 'link' ? [tab.item] : tab.groups,
  )
  const looseLinks = overflow.filter((item) => !item.children?.length)
  const overflowGroups = overflow.filter((item) => item.children?.length)
  return [
    ...visible,
    {
      kind: 'sheet',
      title: 'More',
      icon: 'Ellipsis',
      groups: [
        ...(looseLinks.length
          ? [{ title: 'More', icon: 'Ellipsis', children: looseLinks }]
          : []),
        ...overflowGroups,
      ],
    },
  ]
}

function TabButtonContent({
  icon,
  title,
  active,
}: {
  icon: string
  title: string
  active: boolean
}) {
  const Icon = getNavIcon(icon)
  return (
    <>
      <span
        className={cn(
          'absolute inset-x-3 top-0 h-[3px] rounded-b-full bg-gold transition-opacity',
          active ? 'opacity-100' : 'opacity-0',
        )}
        aria-hidden
      />
      <Icon className="h-5 w-5" />
      <span className="max-w-full truncate text-[11px] font-medium">{title}</span>
    </>
  )
}

const TAB_CLASS =
  'relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 pt-2.5 pb-2 transition-colors'

export function MobileBottomNav() {
  const { role } = useDevRole()
  const location = useLocation()
  const [openSheet, setOpenSheet] = useState<string | null>(null)
  const tabs = buildTabs(NAV_BY_ROLE[role])
  const sheetTab = tabs.find(
    (tab): tab is Extract<Tab, { kind: 'sheet' }> =>
      tab.kind === 'sheet' && tab.title === openSheet,
  )

  return (
    <>
      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-sidebar-border bg-sidebar pb-[env(safe-area-inset-bottom)] text-sidebar-foreground lg:hidden"
      >
        <div className="mx-auto flex max-w-xl">
          {tabs.map((tab) => {
            if (tab.kind === 'link' && tab.item.href) {
              const active = isNavHrefActive(
                tab.item.href,
                location.pathname,
                location.search,
              )
              return (
                <Link
                  key={tab.item.href}
                  to={tab.item.href}
                  className={cn(
                    TAB_CLASS,
                    active ? 'text-gold' : 'text-sidebar-foreground/70',
                  )}
                  aria-current={active ? 'page' : undefined}
                >
                  <TabButtonContent
                    icon={tab.item.icon}
                    title={tab.item.title}
                    active={active}
                  />
                </Link>
              )
            }
            if (tab.kind !== 'sheet') return null
            const active = tab.groups.some(
              (group) =>
                isNavGroupActive(group, location.pathname, location.search),
            )
            return (
              <button
                key={tab.title}
                type="button"
                onClick={() => setOpenSheet(tab.title)}
                className={cn(
                  TAB_CLASS,
                  active ? 'text-gold' : 'text-sidebar-foreground/70',
                )}
                aria-haspopup="dialog"
              >
                <TabButtonContent icon={tab.icon} title={tab.title} active={active} />
              </button>
            )
          })}
        </div>
      </nav>

      <Sheet
        open={sheetTab !== undefined}
        onOpenChange={(open) => {
          if (!open) setOpenSheet(null)
        }}
      >
        <SheetContent
          side="bottom"
          className="max-h-[80vh] overflow-y-auto rounded-t-2xl px-4 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
        >
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-sidebar-foreground/25" />
          <SheetHeader className="p-0 pb-3">
            <SheetTitle className="text-base">{sheetTab?.title}</SheetTitle>
          </SheetHeader>
          <div className="space-y-5">
            {sheetTab?.groups.map((group) => {
              const GroupIcon = getNavIcon(group.icon)
              return (
                <section key={group.title} className="space-y-2">
                  <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-sidebar-foreground/60 uppercase">
                    <GroupIcon className="h-3.5 w-3.5" />
                    {group.title}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {group.children?.map((child) => {
                      if (!child.href) return null
                      const Icon = getNavIcon(child.icon)
                      const active = isNavHrefActive(
                        child.href,
                        location.pathname,
                        location.search,
                      )
                      return (
                        <Link
                          key={child.href}
                          to={child.href}
                          onClick={() => setOpenSheet(null)}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                            active
                              ? 'bg-gold text-gold-foreground'
                              : 'bg-sidebar-accent/60 text-sidebar-foreground hover:bg-sidebar-accent',
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{child.title}</span>
                        </Link>
                      )
                    })}
                  </div>
                </section>
              )
            })}
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}

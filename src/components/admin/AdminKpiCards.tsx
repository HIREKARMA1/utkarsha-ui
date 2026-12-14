import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface AdminKpiItem {
  id: string
  title: string
  value: string
  hint?: string
  icon: LucideIcon
  accentClass: string
  iconClass: string
  titleClassName?: string
  valueClassName?: string
  plainIcon?: boolean
}

interface AdminKpiCardsProps {
  items: AdminKpiItem[]
  className?: string
}

export function AdminKpiCards({ items, className }: AdminKpiCardsProps) {
  return (
    <div
      className={cn(
        'mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4',
        className,
      )}
    >
      {items.map((item) => {
        const Icon = item.icon
        return (
          <Card
            key={item.id}
            className={cn(
              'overflow-hidden rounded-2xl border-border/80 shadow-sm border-t-4',
              item.accentClass,
            )}
          >
            <CardContent className="flex items-start justify-between gap-3 pt-5">
              <div className="min-w-0 space-y-1">
                <p
                  className={cn(
                    'text-sm text-muted-foreground',
                    item.titleClassName,
                  )}
                >
                  {item.title}
                </p>
                <p
                  className={cn(
                    'font-display text-3xl font-semibold tracking-tight text-forest tabular-nums',
                    item.valueClassName,
                  )}
                >
                  {item.value}
                </p>
                {item.hint ? (
                  <p className="text-xs text-muted-foreground">{item.hint}</p>
                ) : null}
              </div>
              {item.plainIcon ? (
                <Icon className={cn('h-5 w-5 shrink-0', item.iconClass)} />
              ) : (
                <div
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                    item.iconClass,
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

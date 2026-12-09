import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface KpiItem {
  label: string
  value: string | number
  hint?: string
  tone?: 'default' | 'teal' | 'amber' | 'danger'
}

interface KpiStripProps {
  items: KpiItem[]
  className?: string
  trailing?: ReactNode
}

const TONE_CLASS: Record<NonNullable<KpiItem['tone']>, string> = {
  default: 'text-forest',
  teal: 'text-teal',
  amber: 'text-warning',
  danger: 'text-destructive',
}

export function KpiStrip({ items, className, trailing }: KpiStripProps) {
  return (
    <div
      className={cn(
        'grid gap-3 border-b border-border bg-card p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-4',
        className,
      )}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-border bg-background/80 px-4 py-3"
        >
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {item.label}
          </p>
          <p
            className={cn(
              'mt-1 text-2xl font-semibold tabular-nums',
              TONE_CLASS[item.tone ?? 'default'],
            )}
          >
            {item.value}
          </p>
          {item.hint ? (
            <p className="mt-1 text-xs text-muted-foreground">{item.hint}</p>
          ) : null}
        </div>
      ))}
      {trailing}
    </div>
  )
}

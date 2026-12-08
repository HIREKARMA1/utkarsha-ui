import { createElement } from 'react'
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { StatCardData } from '@/types'
import { getNavIcon } from '@/lib/nav-icons'

interface StatCardProps extends StatCardData {
  className?: string
}

const TREND_ICONS = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  neutral: ArrowRight,
} as const

export function StatCard({
  title,
  value,
  description,
  trend,
  icon,
  className,
}: StatCardProps) {
  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {icon ? (
          <div className="rounded-md bg-primary/10 p-2 text-primary">
            {createElement(getNavIcon(icon), { className: 'h-4 w-4' })}
          </div>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-3xl font-semibold tracking-tight text-forest">{value}</p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {trend
            ? createElement(
                'span',
                {
                  className: cn(
                    'inline-flex items-center gap-1 font-medium',
                    trend.direction === 'up' && 'text-success',
                    trend.direction === 'down' && 'text-destructive',
                  ),
                },
                createElement(TREND_ICONS[trend.direction], {
                  className: 'h-3.5 w-3.5',
                }),
                trend.value,
              )
            : null}
          {description ? <span>{description}</span> : null}
        </div>
      </CardContent>
    </Card>
  )
}

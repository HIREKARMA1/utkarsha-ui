import {
  Home,
  Map,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface AreaKpi {
  id: string
  title: string
  value: string
  icon: LucideIcon
  accentClass: string
  iconClass: string
}

interface AreasKpiCardsProps {
  items: AreaKpi[]
}

export function AreasKpiCards({ items }: AreasKpiCardsProps) {
  return (
    <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon
        return (
          <Card
            key={item.id}
            className={cn(
              'overflow-hidden rounded-2xl border-border/80 shadow-sm',
              'border-t-4',
              item.accentClass,
            )}
          >
            <CardContent className="flex items-start justify-between gap-3 pt-5">
              <div className="min-w-0 space-y-1">
                <p className="text-sm text-muted-foreground">{item.title}</p>
                <p className="font-display text-3xl font-semibold tracking-tight text-forest tabular-nums">
                  {item.value}
                </p>
              </div>
              <div
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                  item.iconClass,
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

export const DEFAULT_AREA_KPIS: AreaKpi[] = [
  {
    id: 'blocks',
    title: 'Total Blocks / NAC',
    value: '3',
    icon: Map,
    accentClass: 'border-t-forest',
    iconClass: 'bg-[#E4EFE9] text-forest',
  },
  {
    id: 'gps',
    title: 'Gram Panchayats & Wards',
    value: '46',
    icon: Users,
    accentClass: 'border-t-teal',
    iconClass: 'bg-[#DDF3E4] text-[#1F6B43]',
  },
  {
    id: 'villages',
    title: 'Total Villages',
    value: '157',
    icon: Home,
    accentClass: 'border-t-gold',
    iconClass: 'bg-[#F6EBD2] text-[#8A6A2F]',
  },
  {
    id: 'coverage',
    title: 'Overall Coverage',
    value: '76%',
    icon: TrendingUp,
    accentClass: 'border-t-[#1F6B43]',
    iconClass: 'bg-[#DDF3E4] text-[#1F6B43]',
  },
]

import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface DailyReportKpi {
  id: string
  title: string
  value: string
  hint: string
  icon: LucideIcon
  accentClass: string
  iconClass: string
}

interface DailyReportsKpiCardsProps {
  items: DailyReportKpi[]
}

export function DailyReportsKpiCards({ items }: DailyReportsKpiCardsProps) {
  return (
    <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
                <p className="text-sm text-muted-foreground">{item.title}</p>
                <p className="font-display text-3xl font-semibold tracking-tight text-forest tabular-nums">
                  {item.value}
                </p>
                <p className="text-xs text-muted-foreground">{item.hint}</p>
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

export function buildReportKpis(input: {
  total: number
  approved: number
  returned: number
  pending: number
  participants: number
  programmeLabel: string
}): DailyReportKpi[] {
  return [
    {
      id: 'today',
      title: 'Reports Today',
      value: String(input.total),
      hint:
        input.total === 0
          ? 'No reports yet'
          : `All ${input.total} submitted today`,
      icon: FileText,
      accentClass: 'border-t-forest',
      iconClass: 'bg-[#E4EFE9] text-forest',
    },
    {
      id: 'approved',
      title: 'Approved',
      value: String(input.approved),
      hint: 'Verified successfully',
      icon: CheckCircle2,
      accentClass: 'border-t-[#1F6B43]',
      iconClass: 'bg-[#DDF3E4] text-[#1F6B43]',
    },
    {
      id: 'returned',
      title: 'Returned / Needs Review',
      value: String(input.returned + input.pending),
      hint:
        input.pending > 0
          ? `${input.pending} pending · ${input.returned} returned`
          : 'Awaiting revision',
      icon: AlertTriangle,
      accentClass: 'border-t-[#DC2626]',
      iconClass: 'bg-[#FEE2E2] text-[#DC2626]',
    },
    {
      id: 'participants',
      title:
        input.programmeLabel === 'SRC' ? 'Key activity' : 'Total Participants',
      value: String(input.participants),
      hint:
        input.total === 0
          ? 'No sessions yet'
          : `Across all ${input.total} sessions`,
      icon: Users,
      accentClass: 'border-t-gold',
      iconClass: 'bg-[#F6EBD2] text-[#8A6A2F]',
    },
  ]
}

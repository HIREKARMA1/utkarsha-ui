import { createElement } from 'react'
import {
  CheckCircle2,
  Clock3,
  FileText,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import type { CommandCentreKpi } from '@/features/dashboard/admin-command-centre-data'
import { cn } from '@/lib/utils'

const ICONS: Record<CommandCentreKpi['icon'], LucideIcon> = {
  users: Users,
  file: FileText,
  check: CheckCircle2,
  clock: Clock3,
}

const ICON_TONE: Record<CommandCentreKpi['icon'], string> = {
  users: 'bg-[#E4EFE9] text-forest',
  file: 'bg-[#E4EFE9] text-teal',
  check: 'bg-[#FEF3C7] text-amber-700',
  clock: 'bg-[#FEE2E2] text-red-600',
}

interface CommandCentreKpisProps {
  items: CommandCentreKpi[]
}

export function CommandCentreKpis({ items }: CommandCentreKpisProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((kpi) => (
        <Card key={kpi.id} className="rounded-xl border-border/80 shadow-sm">
          <CardContent className="flex items-start justify-between gap-3 pt-5">
            <div className="min-w-0 space-y-2">
              <p className="text-sm text-muted-foreground">{kpi.title}</p>
              <p className="font-display text-3xl font-semibold tracking-tight text-forest">
                {kpi.value}
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {kpi.detail}
              </p>
            </div>
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                ICON_TONE[kpi.icon],
              )}
            >
              {createElement(ICONS[kpi.icon], { className: 'h-5 w-5' })}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

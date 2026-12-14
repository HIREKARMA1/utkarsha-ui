import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Users,
  type LucideIcon,
} from 'lucide-react'
import {
  AdminKpiCards,
  type AdminKpiItem,
} from '@/components/admin/AdminKpiCards'

export type DailyReportKpi = AdminKpiItem

interface DailyReportsKpiCardsProps {
  items: DailyReportKpi[]
}

export function DailyReportsKpiCards({ items }: DailyReportsKpiCardsProps) {
  return <AdminKpiCards items={items} />
}

const KPI_TITLE = 'text-xs font-semibold tracking-wide uppercase'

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
      iconClass: 'text-forest',
      titleClassName: KPI_TITLE,
      valueClassName: 'text-forest',
      plainIcon: true,
    },
    {
      id: 'approved',
      title: 'Approved',
      value: String(input.approved),
      hint: 'Verified successfully',
      icon: CheckCircle2,
      accentClass: 'border-t-[#5FB98A]',
      iconClass: 'text-[#1F6B43]',
      titleClassName: KPI_TITLE,
      valueClassName: 'text-[#1F6B43]',
      plainIcon: true,
    },
    {
      id: 'returned',
      title: 'Returned / Needs Review',
      value: String(input.returned + input.pending),
      hint: `${input.pending} pending · ${input.returned} returned`,
      icon: AlertTriangle,
      accentClass: 'border-t-[#F08A8A]',
      iconClass: 'text-[#DC2626]',
      titleClassName: KPI_TITLE,
      valueClassName: 'text-[#DC2626]',
      plainIcon: true,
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
      iconClass: 'text-[#B8893A]',
      titleClassName: KPI_TITLE,
      valueClassName: 'text-[#B8893A]',
      plainIcon: true,
    },
  ]
}

export type { LucideIcon }

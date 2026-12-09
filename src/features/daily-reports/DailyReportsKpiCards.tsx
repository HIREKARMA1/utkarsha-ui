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

export type { LucideIcon }

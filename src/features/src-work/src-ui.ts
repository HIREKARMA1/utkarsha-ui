import type {
  ApplicantStatus,
  SrcReportEntry,
  SrcReportStatus,
} from '@/features/src-work/types'

export const APPLICANT_STATUS_PILL: Record<ApplicantStatus, string> = {
  Applied: 'bg-[#E0F2F1] text-teal',
  'Documents pending': 'bg-[#FEF3C7] text-[#92400E]',
  'Under review': 'bg-[#FFF4DB] text-[#8A6A2F]',
  Approved: 'bg-[#DDF3E4] text-[#1F6B43]',
  Rejected: 'bg-[#FEE2E2] text-[#B91C1C]',
}

export const REPORT_STATUS_PILL: Record<SrcReportStatus, string> = {
  Submitted: 'bg-[#FEF3C7] text-[#92400E]',
  Approved: 'bg-[#DDF3E4] text-[#1F6B43]',
  Returned: 'bg-[#FEE2E2] text-[#B91C1C]',
}

export const REPORT_STATUS_LABEL: Record<SrcReportStatus, string> = {
  Submitted: 'Pending review',
  Approved: 'Approved',
  Returned: 'Returned',
}

export const PILL =
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold'

export const TEXTAREA =
  'flex w-full rounded-lg border border-input bg-card px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export interface SchemeBreakdownRow {
  scheme: string
  total: number
  newApplications: number
  approved: number
  pending: number
  rejected: number
}

export function schemeBreakdown(entries: SrcReportEntry[]): SchemeBreakdownRow[] {
  const rows = new Map<string, SchemeBreakdownRow>()
  for (const entry of entries) {
    const row = rows.get(entry.scheme) ?? {
      scheme: entry.scheme,
      total: 0,
      newApplications: 0,
      approved: 0,
      pending: 0,
      rejected: 0,
    }
    row.total += 1
    if (entry.action === 'New application') row.newApplications += 1
    if (entry.status === 'Approved') row.approved += 1
    else if (entry.status === 'Rejected') row.rejected += 1
    else row.pending += 1
    rows.set(entry.scheme, row)
  }
  return [...rows.values()].sort((a, b) => b.total - a.total)
}

import { Camera, Check } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/common/EmptyState'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { DailyReportRow, ReportProgramme } from '@/features/daily-reports/types'
import { cn } from '@/lib/utils'

const PROGRAMME_PILL: Record<ReportProgramme, string> = {
  Yoga: 'bg-[#DDF3E4] text-[#1F6B43]',
  Teacher: 'bg-[#E8E4F7] text-[#5B4B8A]',
  SRC: 'bg-[#F6EBD2] text-[#8A6A2F]',
}

const AVATAR_TONE: Record<ReportProgramme, string> = {
  Yoga: 'bg-[#1F6B43] text-white',
  Teacher: 'bg-[#5B4B8A] text-white',
  SRC: 'bg-[#C9A45A] text-white',
}

function initials(name: string) {
  return name
    .replace(/^(Smt\.|Sri)\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function reportIdTone(status: DailyReportRow['status']) {
  if (status === 'Returned') return 'bg-[#FEE2E2] text-[#B91C1C]'
  if (status === 'Pending') return 'bg-[#FEF3C7] text-[#92400E]'
  return 'bg-[#DDF3E4] text-[#1F6B43]'
}

interface DailyReportsTableProps {
  reports: DailyReportRow[]
  onView?: (report: DailyReportRow) => void
  onReview?: (report: DailyReportRow) => void
}

export function DailyReportsTable({
  reports,
  onView,
  onReview,
}: DailyReportsTableProps) {
  if (reports.length === 0) {
    return (
      <div className="p-6">
        <EmptyState
          title="No reports found"
          description="Try adjusting filters or search to find daily reports."
        />
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
              Report
            </TableHead>
            <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
              Worker
            </TableHead>
            <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
              Programme
            </TableHead>
            <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
              Location
            </TableHead>
            <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
              Submitted
            </TableHead>
            <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
              Key figure
            </TableHead>
            <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
              Status
            </TableHead>
            <TableHead className="bg-muted/40 text-right font-semibold text-muted-foreground">
              Action
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reports.map((report) => {
            const needsReview =
              report.status === 'Pending' || report.status === 'Returned'
            const showPhoto =
              report.programme === 'Yoga' || report.programme === 'Teacher'

            return (
              <TableRow key={report.id} className="hover:bg-muted/30">
                <TableCell>
                  <span
                    className={cn(
                      'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums',
                      reportIdTone(report.status),
                    )}
                  >
                    {report.reportId}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback
                        className={cn(
                          'text-xs font-semibold',
                          AVATAR_TONE[report.programme],
                        )}
                      >
                        {initials(report.worker)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-semibold text-foreground">
                      {report.worker}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <span
                    className={cn(
                      'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
                      PROGRAMME_PILL[report.programme],
                    )}
                  >
                    {report.programme}
                  </span>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {report.location}
                </TableCell>
                <TableCell className="tabular-nums text-muted-foreground">
                  {report.submitted}
                </TableCell>
                <TableCell>
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    {showPhoto ? (
                      <Camera className="h-3.5 w-3.5 text-teal" />
                    ) : null}
                    {report.keyFigure}
                  </span>
                </TableCell>
                <TableCell>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
                      report.status === 'Approved' &&
                        'bg-[#DDF3E4] text-[#1F6B43]',
                      report.status === 'Pending' &&
                        'bg-[#FEF3C7] text-[#92400E]',
                      report.status === 'Returned' &&
                        'bg-[#FEE2E2] text-[#B91C1C]',
                    )}
                  >
                    {report.status === 'Approved' ? (
                      <Check className="h-3 w-3" />
                    ) : null}
                    {report.status}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  {needsReview ? (
                    <Button
                      type="button"
                      size="sm"
                      className="h-8 rounded-lg bg-gold px-3 text-gold-foreground hover:bg-gold/90"
                      onClick={() => onReview?.(report)}
                    >
                      Review
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-lg border-border bg-card px-3 text-forest hover:bg-muted"
                      onClick={() => onView?.(report)}
                    >
                      View
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

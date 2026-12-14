import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { PopupPanel } from '@/components/common/PopupPanel'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatIsoDate } from '@/features/src-work/dates'
import { CURRENT_SRC_ID } from '@/features/src-work/seed-data'
import { useSrcReports } from '@/features/src-work/src-store'
import {
  PILL,
  REPORT_STATUS_LABEL,
  REPORT_STATUS_PILL,
  schemeBreakdown,
} from '@/features/src-work/src-ui'
import { SrcReportDetail } from '@/features/src-work/SrcReportDetail'
import { cn } from '@/lib/utils'

const HEAD =
  'bg-muted/40 text-xs font-semibold tracking-wide whitespace-nowrap text-muted-foreground uppercase first:pl-6 last:pr-6'
const CELL = 'px-4 py-3.5 first:pl-6 last:pr-6'

export function SrcMyUpdatesPage() {
  const reports = useSrcReports(CURRENT_SRC_ID)
  const [viewId, setViewId] = useState<string | null>(null)
  const viewing = reports.find((r) => r.id === viewId) ?? null

  return (
    <SectionShell
      hero={
        <SectionHero
          title="My Reports"
          description="Every end-of-day report you sent, with Admin's review status and notes."
          actions={
            <Button asChild>
              <Link to="/src/daily-update">Today’s report</Link>
            </Button>
          }
        />
      }
    >
      <SectionCard>
        {reports.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No reports yet"
              description="Your submitted end-of-day reports will appear here."
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className={HEAD}>Report</TableHead>
                <TableHead className={HEAD}>Work date</TableHead>
                <TableHead className={HEAD}>Applicants</TableHead>
                <TableHead className={HEAD}>Schemes</TableHead>
                <TableHead className={HEAD}>Status</TableHead>
                <TableHead className={HEAD}>Admin note</TableHead>
                <TableHead className={cn(HEAD, 'text-right')}>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.id} className="hover:bg-muted/30">
                  <TableCell className={cn(CELL, 'font-semibold text-forest')}>
                    {report.reportId}
                  </TableCell>
                  <TableCell className={cn(CELL, 'whitespace-nowrap')}>
                    {formatIsoDate(report.date)}
                    <p className="text-xs text-muted-foreground">
                      Sent {report.submittedAt}
                    </p>
                  </TableCell>
                  <TableCell className={cn(CELL, 'tabular-nums')}>
                    {report.entries.length}
                  </TableCell>
                  <TableCell className={cn(CELL, 'text-sm text-muted-foreground')}>
                    {schemeBreakdown(report.entries)
                      .map((row) => row.scheme)
                      .join(', ')}
                  </TableCell>
                  <TableCell className={CELL}>
                    <span className={cn(PILL, REPORT_STATUS_PILL[report.status])}>
                      {REPORT_STATUS_LABEL[report.status]}
                    </span>
                  </TableCell>
                  <TableCell className={cn(CELL, 'max-w-[240px] text-sm')}>
                    {report.adminNote ?? (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className={cn(CELL, 'text-right')}>
                    <div className="flex justify-end gap-2">
                      {report.status === 'Returned' ? (
                        <Button
                          asChild
                          className="h-8 rounded-lg px-3 text-xs font-semibold"
                        >
                          <Link to={`/src/daily-update?date=${report.date}`}>
                            Correct
                          </Link>
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        variant="outline"
                        className="h-8 rounded-lg px-3 text-xs font-semibold text-forest"
                        onClick={() => setViewId(report.id)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </SectionCard>

      <PopupPanel
        open={Boolean(viewing)}
        onOpenChange={(open) => {
          if (!open) setViewId(null)
        }}
        title={viewing ? `End-of-day report ${viewing.reportId}` : ''}
        description={viewing ? formatIsoDate(viewing.date) : undefined}
      >
        {viewing ? <SrcReportDetail report={viewing} /> : null}
      </PopupPanel>
    </SectionShell>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { PopupPanel } from '@/components/common/PopupPanel'
import { SectionCard } from '@/components/common/SectionCard'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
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
import { YogaReportDetail } from '@/features/yoga/YogaReportDetail'
import {
  reportTotals,
  useYogaParticipants,
  useYogaPhotos,
  useYogaReports,
} from '@/features/yoga/yoga-store'
import {
  PILL,
  REPORT_STATUS_LABEL,
  REPORT_STATUS_PILL,
  TABLE_CELL as CELL,
  TABLE_HEAD as HEAD,
} from '@/features/yoga/yoga-ui'
import { cn } from '@/lib/utils'

export function YogaHistoryPage() {
  const reports = useYogaReports()
  const photos = useYogaPhotos()
  const participants = useYogaParticipants()
  const [viewId, setViewId] = useState<string | null>(null)
  const viewing = reports.find((r) => r.id === viewId) ?? null
  const approved = reports.filter((r) => r.status === 'Approved').length
  const pending = reports.filter((r) => r.status === 'Submitted').length
  const returned = reports.filter((r) => r.status === 'Returned').length

  return (
    <SectionShell
      hero={
        <SectionHero
          title="My Reports"
          description="Every daily report you sent, with Admin’s verification status and notes."
          actions={
            <Button asChild>
              <Link to="/yoga/reports">Today’s report</Link>
            </Button>
          }
        />
      }
    >
      <SectionCard>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-4 py-3 text-sm sm:px-6">
          <span>
            <span className="font-semibold text-forest">{reports.length}</span>{' '}
            <span className="text-muted-foreground">reports</span>
          </span>
          <span>
            <span className="font-semibold text-[#1F6B43]">{approved}</span>{' '}
            <span className="text-muted-foreground">approved</span>
          </span>
          <span>
            <span className="font-semibold text-[#92400E]">{pending}</span>{' '}
            <span className="text-muted-foreground">pending review</span>
          </span>
          <span>
            <span className="font-semibold text-[#B91C1C]">{returned}</span>{' '}
            <span className="text-muted-foreground">returned</span>
          </span>
        </div>
        {reports.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No reports yet"
              description="Your submitted daily reports will appear here."
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className={HEAD}>Report</TableHead>
                <TableHead className={cn(HEAD, 'hidden sm:table-cell')}>Session date</TableHead>
                <TableHead className={cn(HEAD, 'hidden md:table-cell')}>Attendance</TableHead>
                <TableHead className={cn(HEAD, 'hidden lg:table-cell')}>Photos</TableHead>
                <TableHead className={HEAD}>Status</TableHead>
                <TableHead className={cn(HEAD, 'hidden lg:table-cell')}>Admin note</TableHead>
                <TableHead className={cn(HEAD, 'text-right')}>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((report) => {
                const totals = reportTotals(report)
                return (
                  <TableRow key={report.id} className="hover:bg-muted/30">
                    <TableCell className={CELL}>
                      <p className="font-semibold text-forest">{report.reportId}</p>
                      <p className="text-xs text-muted-foreground sm:hidden">
                        {formatIsoDate(report.date)} · {totals.present} present
                      </p>
                    </TableCell>
                    <TableCell className={cn(CELL, 'hidden whitespace-nowrap sm:table-cell')}>
                      {formatIsoDate(report.date)}
                      <p className="text-xs text-muted-foreground">Sent {report.submittedAt}</p>
                    </TableCell>
                    <TableCell className={cn(CELL, 'hidden tabular-nums md:table-cell')}>
                      {totals.present}/{totals.enrolled}{' '}
                      <span className="text-xs text-muted-foreground">({totals.rate}%)</span>
                    </TableCell>
                    <TableCell className={cn(CELL, 'hidden tabular-nums lg:table-cell')}>
                      {report.photoIds.length}
                    </TableCell>
                    <TableCell className={CELL}>
                      <span className={cn(PILL, REPORT_STATUS_PILL[report.status])}>
                        {REPORT_STATUS_LABEL[report.status]}
                      </span>
                    </TableCell>
                    <TableCell className={cn(CELL, 'hidden max-w-[240px] text-sm lg:table-cell')}>
                      {report.adminNote ?? <span className="text-muted-foreground">—</span>}
                    </TableCell>
                    <TableCell className={cn(CELL, 'text-right')}>
                      <div className="flex justify-end gap-2">
                        {report.status === 'Returned' ? (
                          <Button asChild className="h-8 rounded-lg px-3 text-xs font-semibold">
                            <Link to={`/yoga/reports?date=${report.date}`}>Correct</Link>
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
                )
              })}
            </TableBody>
          </Table>
        )}
      </SectionCard>

      <PopupPanel
        open={Boolean(viewing)}
        onOpenChange={(open) => {
          if (!open) setViewId(null)
        }}
        title={viewing ? `Daily report ${viewing.reportId}` : ''}
        description={viewing ? formatIsoDate(viewing.date) : undefined}
      >
        {viewing ? (
          <YogaReportDetail report={viewing} photos={photos} participants={participants} />
        ) : null}
      </PopupPanel>
    </SectionShell>
  )
}

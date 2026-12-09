import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/common/StatusBadge'
import type { DailyReportRow } from '@/features/daily-reports/types'
import type { StatusVariant } from '@/types'

const STATUS_VARIANT: Record<DailyReportRow['status'], StatusVariant> = {
  Approved: 'success',
  Pending: 'warning',
  Returned: 'destructive',
}

interface ReportReviewDialogProps {
  open: boolean
  report: DailyReportRow | null
  onOpenChange: (open: boolean) => void
  onApprove: (report: DailyReportRow) => void
  onReturn: (report: DailyReportRow) => void
}

function programmeHint(programme: DailyReportRow['programme']) {
  if (programme === 'Yoga') {
    return 'Yoga session report — verify participation and session photo.'
  }
  if (programme === 'Teacher') {
    return 'Tuition class report — verify attendance figure and class photo.'
  }
  return 'SRC (Jana Seba Kendra) update — verify schemes/applicants handled today.'
}

export function ReportReviewDialog({
  open,
  report,
  onOpenChange,
  onApprove,
  onReturn,
}: ReportReviewDialogProps) {
  if (!report) return null

  const canReview = report.status === 'Pending' || report.status === 'Returned'
  const needsPhoto = report.programme === 'Yoga' || report.programme === 'Teacher'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Report {report.reportId}</DialogTitle>
          <DialogDescription>{programmeHint(report.programme)}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Worker</span>
            <span className="font-medium">{report.worker}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Programme</span>
            <span className="font-medium">{report.programme}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Location</span>
            <span className="font-medium">
              {report.location} · {report.block}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Submitted</span>
            <span className="font-medium">
              {report.dateGroup} · {report.submitted}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Key figure</span>
            <span className="font-medium text-teal">{report.keyFigure}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Status</span>
            <StatusBadge
              label={report.status}
              variant={STATUS_VARIANT[report.status]}
            />
          </div>

          <div className="rounded-xl border border-border bg-muted/40 p-3">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {needsPhoto ? 'Photo proof' : 'Supporting evidence'}
            </p>
            {needsPhoto ? (
              <div className="mt-2 overflow-hidden rounded-lg bg-gradient-to-br from-forest via-[#1c2b4a] to-teal/40">
                <div className="flex h-28 items-end p-3">
                  <p className="text-xs text-white/80">
                    Mock evidence photo · {report.reportId}.jpg
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm text-foreground">
                Scheme/applicant counts from SRC daily update. Cross-check with
                SRC Applications queue if needed.
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {canReview ? (
            <>
              <Button
                type="button"
                variant="outline"
                className="border-destructive text-destructive"
                onClick={() => onReturn(report)}
              >
                Return
              </Button>
              <Button type="button" onClick={() => onApprove(report)}>
                Approve & verify
              </Button>
            </>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

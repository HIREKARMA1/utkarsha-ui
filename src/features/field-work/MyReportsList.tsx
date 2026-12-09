import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import type { FieldReport, FieldReportStatus } from '@/features/field-work/types'
import type { StatusVariant } from '@/types'

const STATUS_VARIANT: Record<FieldReportStatus, StatusVariant> = {
  Draft: 'muted',
  Submitted: 'warning',
  Approved: 'success',
  Returned: 'destructive',
}

interface MyReportsListProps {
  reports: FieldReport[]
  emptyTitle?: string
}

export function MyReportsList({
  reports,
  emptyTitle = 'No reports yet',
}: MyReportsListProps) {
  if (reports.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description="Submitted items will appear here with admin review status."
      />
    )
  }

  return (
    <div className="divide-y divide-border">
      {reports.map((report) => (
        <article key={report.id} className="space-y-2 px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-forest">{report.title}</h3>
              <p className="text-xs text-muted-foreground">{report.date}</p>
            </div>
            <StatusBadge
              label={report.status}
              variant={STATUS_VARIANT[report.status]}
            />
          </div>
          <p className="text-sm text-foreground">{report.summary}</p>
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span className="font-medium text-teal">{report.keyMetric}</span>
            <span>
              Photo:{' '}
              {report.photoAttached
                ? report.photoLabel ?? 'Attached'
                : 'Not attached'}
            </span>
          </div>
          {report.adminNote ? (
            <p className="rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
              Admin note: {report.adminNote}
            </p>
          ) : null}
        </article>
      ))}
    </div>
  )
}

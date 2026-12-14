import { formatIsoDate } from '@/features/src-work/dates'
import { CURRENT_YOGA_TEACHER } from '@/features/yoga/seed-data'
import type { YogaDailyReport, YogaParticipant, YogaPhoto } from '@/features/yoga/types'
import { reportTotals } from '@/features/yoga/yoga-store'
import {
  PHOTO_STATUS_PILL,
  PILL,
  REPORT_STATUS_LABEL,
  REPORT_STATUS_PILL,
} from '@/features/yoga/yoga-ui'
import { cn } from '@/lib/utils'

interface YogaReportDetailProps {
  report: YogaDailyReport
  photos: YogaPhoto[]
  participants: YogaParticipant[]
  showTeacher?: boolean
}

function TextBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm whitespace-pre-line text-foreground">{value || '—'}</p>
    </div>
  )
}

export function YogaReportDetail({
  report,
  photos,
  participants,
  showTeacher,
}: YogaReportDetailProps) {
  const totals = reportTotals(report)
  const reportPhotos = photos.filter((p) => report.photoIds.includes(p.id))
  const nameOf = (id: string) => participants.find((p) => p.id === id)?.name ?? 'Removed participant'

  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 rounded-xl border border-border bg-muted/40 p-4 text-sm">
        <dt className="text-muted-foreground">Report</dt>
        <dd className="font-semibold text-forest">{report.reportId}</dd>
        {showTeacher ? (
          <>
            <dt className="text-muted-foreground">Yoga teacher</dt>
            <dd className="font-medium">{CURRENT_YOGA_TEACHER.name}</dd>
            <dt className="text-muted-foreground">Centre</dt>
            <dd className="font-medium">
              {CURRENT_YOGA_TEACHER.centre} · {CURRENT_YOGA_TEACHER.block}
            </dd>
          </>
        ) : null}
        <dt className="text-muted-foreground">Session date</dt>
        <dd className="font-medium">{formatIsoDate(report.date)}</dd>
        <dt className="text-muted-foreground">Submitted</dt>
        <dd className="font-medium tabular-nums">{report.submittedAt}</dd>
        <dt className="text-muted-foreground">Status</dt>
        <dd>
          <span className={cn(PILL, REPORT_STATUS_PILL[report.status])}>
            {REPORT_STATUS_LABEL[report.status]}
          </span>
        </dd>
      </dl>

      {report.adminNote ? (
        <div
          className={cn(
            'rounded-xl border px-4 py-3 text-sm',
            report.status === 'Returned'
              ? 'border-[#F8C4C4] bg-[#FEF2F2] text-[#B91C1C]'
              : 'border-[#BFE3CC] bg-[#F0FAF3] text-[#1F6B43]',
          )}
        >
          <p className="font-semibold">Admin note</p>
          <p className="mt-0.5">{report.adminNote}</p>
        </div>
      ) : null}

      <div className="grid grid-cols-3 gap-3">
        {[
          ['Sessions', report.sessions.length],
          ['Present', `${totals.present}/${totals.enrolled}`],
          ['Photos', reportPhotos.length],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-border bg-card px-3 py-2.5">
            <p className="text-[11px] font-medium text-muted-foreground uppercase">{label}</p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums text-forest">{value}</p>
          </div>
        ))}
      </div>

      <TextBlock label="Session summary" value={report.summary} />

      <div>
        <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Class-wise attendance
        </p>
        <ul className="space-y-2">
          {report.sessions.map((session) => {
            const absent = session.enrolledIds.filter((id) => !session.presentIds.includes(id))
            return (
              <li key={session.classId} className="rounded-xl border border-border bg-card px-4 py-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-forest">{session.className}</p>
                    <p className="text-xs text-muted-foreground">{session.time}</p>
                  </div>
                  <span className={cn(PILL, 'bg-[#E4EFE9] text-forest')}>
                    {session.presentIds.length} of {session.enrolledIds.length} present
                  </span>
                </div>
                {absent.length ? (
                  <p className="mt-2 text-xs">
                    <span className="text-muted-foreground">Absent: </span>
                    {absent.map(nameOf).join(', ')}
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-[#1F6B43]">Everyone attended.</p>
                )}
                {session.notes ? <p className="mt-1.5 text-sm">{session.notes}</p> : null}
              </li>
            )
          })}
        </ul>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Photo proof ({reportPhotos.length})
        </p>
        {reportPhotos.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {reportPhotos.map((photo) => (
              <figure key={photo.id} className="space-y-1">
                <div className="relative overflow-hidden rounded-xl border border-border bg-muted">
                  <img
                    src={photo.src}
                    alt={photo.caption || 'Session photo'}
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  />
                  <span
                    className={cn(
                      PILL,
                      'absolute top-2 left-2 px-2 py-0.5 text-[10px]',
                      PHOTO_STATUS_PILL[photo.status],
                    )}
                  >
                    {photo.status}
                  </span>
                </div>
                <figcaption className="truncate text-xs text-muted-foreground">
                  {photo.caption || 'Session photo'} · {photo.uploadedAt}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No photos attached.</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextBlock label="Challenges faced" value={report.challenges} />
        <TextBlock label="Plan for tomorrow" value={report.nextPlan} />
      </div>
    </div>
  )
}

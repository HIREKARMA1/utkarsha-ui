import { formatIsoDate } from '@/features/src-work/dates'
import { CURRENT_TEACHER } from '@/features/teacher/dashboard-data'
import type { TeacherDailyReport, TeacherStudent } from '@/features/teacher/types'
import { reportTotals } from '@/features/teacher/teacher-store'
import {
  PILL,
  REPORT_STATUS_LABEL,
  REPORT_STATUS_PILL,
} from '@/features/teacher/teacher-ui'
import { cn } from '@/lib/utils'

interface TeacherReportDetailProps {
  report: TeacherDailyReport
  students: TeacherStudent[]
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

export function TeacherReportDetail({
  report,
  students,
  showTeacher,
}: TeacherReportDetailProps) {
  const totals = reportTotals(report)
  const nameOf = (id: string) => students.find((s) => s.id === id)?.name ?? 'Removed student'
  const photos = report.sessions.filter((s) => s.photoUrl)

  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 rounded-xl border border-border bg-muted/40 p-4 text-sm">
        <dt className="text-muted-foreground">Report</dt>
        <dd className="font-semibold text-forest">{report.reportId}</dd>
        {showTeacher ? (
          <>
            <dt className="text-muted-foreground">Teacher</dt>
            <dd className="font-medium">{CURRENT_TEACHER.name}</dd>
            <dt className="text-muted-foreground">Centre</dt>
            <dd className="font-medium">
              {CURRENT_TEACHER.centre} · {CURRENT_TEACHER.block}
            </dd>
          </>
        ) : null}
        <dt className="text-muted-foreground">Class date</dt>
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
          ['Classes', report.sessions.length],
          ['Present', `${totals.present}/${totals.enrolled}`],
          ['Photos', photos.length],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-border bg-card px-3 py-2.5">
            <p className="text-[11px] font-medium text-muted-foreground uppercase">{label}</p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums text-forest">{value}</p>
          </div>
        ))}
      </div>

      <TextBlock label="Day summary" value={report.summary} />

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
                    <p className="text-xs text-muted-foreground">
                      {session.subject} · {session.time}
                    </p>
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
                {session.photoUrl ? (
                  <img
                    src={session.photoUrl}
                    alt={`${session.className} class photo`}
                    className="mt-3 aspect-[16/9] w-full max-w-sm rounded-xl border border-border object-cover"
                    loading="lazy"
                  />
                ) : null}
              </li>
            )
          })}
        </ul>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextBlock label="Challenges faced" value={report.challenges} />
        <TextBlock label="Plan for tomorrow" value={report.nextPlan} />
      </div>
    </div>
  )
}

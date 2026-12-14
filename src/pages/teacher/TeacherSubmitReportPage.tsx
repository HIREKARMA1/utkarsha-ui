import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertCircle, Check, CheckCircle2, Send } from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/common/EmptyState'
import { SectionCard } from '@/components/common/SectionCard'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { formatIsoDate, todayIso } from '@/features/src-work/dates'
import {
  buildSessionsFromAttendance,
  reportTotals,
  submitTeacherReport,
  useTeacherAttendance,
  useTeacherReports,
} from '@/features/teacher/teacher-store'
import {
  PILL,
  REPORT_STATUS_LABEL,
  REPORT_STATUS_PILL,
  TEXTAREA,
} from '@/features/teacher/teacher-ui'
import { cn } from '@/lib/utils'

export function TeacherSubmitReportPage() {
  const [params] = useSearchParams()
  const date = params.get('date') ?? todayIso()
  return <DailyReportForm key={date} date={date} />
}

function DailyReportForm({ date }: { date: string }) {
  const reports = useTeacherReports()
  const attendance = useTeacherAttendance()
  const existing = reports.find((r) => r.date === date)
  const dayMarks = attendance.filter((a) => a.date === date)

  const [editing, setEditing] = useState(!existing)
  const [summary, setSummary] = useState(existing?.summary ?? '')
  const [challenges, setChallenges] = useState(existing?.challenges ?? '')
  const [nextPlan, setNextPlan] = useState(existing?.nextPlan ?? '')
  const [errors, setErrors] = useState<string[]>([])

  const liveSessions = useMemo(
    () => buildSessionsFromAttendance(date),
    // Rebuild when attendance for this day changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [date, attendance],
  )
  const locked = Boolean(existing) && !editing
  const sessions = locked && existing ? existing.sessions : liveSessions
  const totals = reportTotals({ sessions })
  const withPhoto = sessions.filter((s) => s.photoUrl).length
  const marked = dayMarks.length

  const handleSubmit = () => {
    const problems: string[] = []
    if (sessions.length === 0) problems.push('No classes run today. Add a class first.')
    if (marked === 0) problems.push('Save attendance for at least one class first.')
    if (withPhoto === 0) problems.push('Each reported class needs a class photo from attendance.')
    if (!summary.trim()) problems.push('Write a short summary of the day.')
    setErrors(problems)
    if (problems.length) return

    try {
      const report = submitTeacherReport({
        date,
        sessions,
        summary: summary.trim(),
        challenges: challenges.trim(),
        nextPlan: nextPlan.trim(),
      })
      setEditing(false)
      toast.success(`${report.reportId} sent to Admin for review`)
    } catch {
      toast.error('Could not save the report. Browser storage may be full.')
    }
  }

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Submit Daily Report"
          description="After marking attendance, send today’s report with class photos so Admin can verify."
        />
      }
    >
      {existing ? (
        <div
          className={cn(
            'mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4',
            existing.status === 'Returned' ? 'border-[#F8C4C4] bg-[#FEF2F2]' : 'border-border bg-card',
          )}
        >
          <div className="flex items-start gap-3">
            {existing.status === 'Returned' ? (
              <AlertCircle className="mt-0.5 h-5 w-5 text-[#B91C1C]" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-5 w-5 text-[#1F6B43]" />
            )}
            <div>
              <p className="font-semibold text-forest">
                {existing.reportId} · submitted at {existing.submittedAt}{' '}
                <span className={cn(PILL, 'ml-1', REPORT_STATUS_PILL[existing.status])}>
                  {REPORT_STATUS_LABEL[existing.status]}
                </span>
              </p>
              <p className="text-sm text-muted-foreground">
                {existing.status === 'Returned'
                  ? `Admin returned this report: ${existing.adminNote ?? 'please correct and resubmit.'}`
                  : existing.status === 'Approved'
                    ? 'Admin has verified this report.'
                    : 'Waiting for Admin review. You can still correct it before it is reviewed.'}
              </p>
            </div>
          </div>
          {locked && existing.status !== 'Approved' ? (
            <Button type="button" variant="outline" onClick={() => setEditing(true)}>
              {existing.status === 'Returned' ? 'Correct & resubmit' : 'Edit report'}
            </Button>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0 space-y-5">
          <SectionCard>
            <div className="border-b border-border px-5 py-4">
              <h2 className="font-semibold text-forest">Classes covered</h2>
              <p className="text-sm text-muted-foreground">
                {formatIsoDate(date)} · pulled from today’s attendance
              </p>
            </div>
            {sessions.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No classes today"
                  description="Add an active class that runs on this weekday."
                />
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {sessions.map((session) => {
                  const mark = dayMarks.find((a) => a.classId === session.classId)
                  return (
                    <li key={session.classId} className="flex flex-wrap items-start gap-4 px-5 py-4">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-forest">{session.className}</p>
                        <p className="text-xs text-muted-foreground">
                          {session.subject} · {session.time}
                        </p>
                        <p className="mt-1 text-sm">
                          {mark
                            ? `${session.presentIds.length} of ${session.enrolledIds.length} present`
                            : 'Attendance not saved yet'}
                        </p>
                        {session.notes ? (
                          <p className="mt-1 text-xs text-muted-foreground">{session.notes}</p>
                        ) : null}
                      </div>
                      {session.photoUrl ? (
                        <img
                          src={session.photoUrl}
                          alt=""
                          className="h-20 w-28 rounded-lg border border-border object-cover"
                        />
                      ) : (
                        <span className="rounded-lg border border-dashed border-border px-3 py-6 text-xs text-muted-foreground">
                          No photo
                        </span>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
            <p className="border-t border-border px-5 py-2.5 text-xs text-muted-foreground">
              Update attendance or photos on the{' '}
              <Link to="/teacher/attendance" className="font-medium text-forest underline">
                Class Attendance
              </Link>{' '}
              page, then reopen this report.
            </p>
          </SectionCard>

          <SectionCard padded className="space-y-4">
            <h2 className="font-semibold text-forest">Day summary</h2>
            <div className="space-y-1.5">
              <Label htmlFor="teacher-summary">How did the classes go?</Label>
              <textarea
                id="teacher-summary"
                rows={3}
                disabled={locked}
                className={cn(TEXTAREA, 'disabled:bg-muted/40')}
                placeholder="Lessons covered, student progress, homework…"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="teacher-challenges">Challenges faced</Label>
                <textarea
                  id="teacher-challenges"
                  rows={3}
                  disabled={locked}
                  className={cn(TEXTAREA, 'disabled:bg-muted/40')}
                  value={challenges}
                  onChange={(e) => setChallenges(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="teacher-plan">Plan for tomorrow</Label>
                <textarea
                  id="teacher-plan"
                  rows={3}
                  disabled={locked}
                  className={cn(TEXTAREA, 'disabled:bg-muted/40')}
                  value={nextPlan}
                  onChange={(e) => setNextPlan(e.target.value)}
                />
              </div>
            </div>
          </SectionCard>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-[5.25rem]">
          <SectionCard padded>
            <h2 className="font-semibold text-forest">Report summary</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                ['Classes', sessions.length],
                ['Marked', marked],
                ['Present', totals.present],
                ['Photos', withPhoto],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-border bg-background px-3 py-2">
                  <p className="text-[11px] text-muted-foreground uppercase">{label}</p>
                  <p className="text-lg font-semibold tabular-nums text-forest">{value}</p>
                </div>
              ))}
            </div>

            <ul className="mt-4 space-y-1.5 text-sm">
              {[
                ['Attendance saved', marked > 0],
                ['Class photo attached', withPhoto > 0],
                ['Summary written', summary.trim().length > 0],
              ].map(([label, done]) => (
                <li key={String(label)} className="flex items-center gap-2">
                  <span
                    className={cn(
                      'flex h-5 w-5 items-center justify-center rounded-full',
                      done ? 'bg-[#1F6B43] text-white' : 'border border-border text-transparent',
                    )}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                  <span className={done ? 'text-forest' : 'text-muted-foreground'}>{label}</span>
                </li>
              ))}
            </ul>

            {errors.length ? (
              <ul className="mt-4 space-y-1 rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
                {errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            ) : null}

            {!locked ? (
              <Button type="button" className="mt-4 w-full" onClick={handleSubmit}>
                <Send className="h-4 w-4" />
                {existing ? 'Resubmit to Admin' : 'Submit to Admin'}
              </Button>
            ) : (
              <Button asChild variant="outline" className="mt-4 w-full">
                <Link to="/teacher/reports">View my reports</Link>
              </Button>
            )}
          </SectionCard>
        </aside>
      </div>
    </SectionShell>
  )
}

import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertCircle, Check, CheckCircle2, ImagePlus, Send } from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/common/EmptyState'
import { SectionCard } from '@/components/common/SectionCard'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatIsoDate, todayIso } from '@/features/src-work/dates'
import { PhotoUploadButton } from '@/features/yoga/PhotoUploadButton'
import { MIN_REPORT_PHOTOS } from '@/features/yoga/seed-data'
import type { YogaSessionEntry } from '@/features/yoga/types'
import {
  submitYogaReport,
  useYogaClasses,
  useYogaParticipants,
  useYogaPhotos,
  useYogaReports,
} from '@/features/yoga/yoga-store'
import {
  PHOTO_STATUS_PILL,
  PILL,
  REPORT_STATUS_LABEL,
  REPORT_STATUS_PILL,
  TEXTAREA,
  avatarTone,
  classTime,
  initials,
} from '@/features/yoga/yoga-ui'
import { cn } from '@/lib/utils'

export function YogaSubmitReportPage() {
  const [params] = useSearchParams()
  const date = params.get('date') ?? todayIso()
  return <DailyReportForm key={date} date={date} />
}

function DailyReportForm({ date }: { date: string }) {
  const classes = useYogaClasses()
  const participants = useYogaParticipants()
  const photos = useYogaPhotos()
  const reports = useYogaReports()
  const existing = reports.find((r) => r.date === date)

  const [editing, setEditing] = useState(!existing)
  const [sessions, setSessions] = useState<YogaSessionEntry[]>(() => {
    const fresh = classes
      .filter((c) => c.status === 'Active')
      .map((c) => ({
        classId: c.id,
        className: c.name,
        time: classTime(c),
        enrolledIds: participants
          .filter((p) => p.classId === c.id && p.status === 'Active')
          .map((p) => p.id),
        presentIds: [] as string[],
        notes: '',
      }))
    return existing?.sessions ?? fresh
  })
  const [summary, setSummary] = useState(existing?.summary ?? '')
  const [challenges, setChallenges] = useState(existing?.challenges ?? '')
  const [nextPlan, setNextPlan] = useState(existing?.nextPlan ?? '')
  const [errors, setErrors] = useState<string[]>([])

  const dayPhotos = useMemo(() => photos.filter((p) => p.date === date), [date, photos])
  const usablePhotos = dayPhotos.filter((p) => p.status !== 'Rejected')
  const present = sessions.reduce((sum, s) => sum + s.presentIds.length, 0)
  const enrolled = sessions.reduce((sum, s) => sum + s.enrolledIds.length, 0)
  const locked = Boolean(existing) && !editing
  const nameOf = (id: string) => participants.find((p) => p.id === id)

  const updateSession = (classId: string, patch: Partial<YogaSessionEntry>) =>
    setSessions((prev) => prev.map((s) => (s.classId === classId ? { ...s, ...patch } : s)))

  const togglePresent = (session: YogaSessionEntry, id: string) =>
    updateSession(session.classId, {
      presentIds: session.presentIds.includes(id)
        ? session.presentIds.filter((pid) => pid !== id)
        : [...session.presentIds, id],
    })

  const handleSubmit = () => {
    const problems: string[] = []
    if (sessions.length === 0) problems.push('Add an active class in My Classes first.')
    else if (present === 0) problems.push('Mark attendance for at least one session.')
    if (usablePhotos.length < MIN_REPORT_PHOTOS)
      problems.push(`Upload at least ${MIN_REPORT_PHOTOS} session photos.`)
    if (!summary.trim()) problems.push('Write a short summary of the sessions.')
    setErrors(problems)
    if (problems.length) return

    try {
      const report = submitYogaReport({
        date,
        sessions: sessions.map((s) => ({ ...s, notes: s.notes.trim() })),
        summary: summary.trim(),
        challenges: challenges.trim(),
        nextPlan: nextPlan.trim(),
        photoIds: usablePhotos.map((p) => p.id),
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
          title="Daily Report"
          description="Mark attendance for each class, attach session photos and send the day’s report to Admin for verification."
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
              <h2 className="font-semibold text-forest">Class-wise attendance</h2>
              <p className="text-sm text-muted-foreground">
                {formatIsoDate(date)} · tap a participant to mark them present
              </p>
            </div>

            {sessions.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No active classes"
                  description="Add or resume a class to take attendance."
                />
                <div className="mt-3 text-center">
                  <Button asChild variant="outline">
                    <Link to="/yoga/classes">Go to My Classes</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {sessions.map((session) => {
                  const allPresent =
                    session.enrolledIds.length > 0 &&
                    session.presentIds.length === session.enrolledIds.length
                  return (
                    <li key={session.classId} className="px-5 py-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-forest">{session.className}</p>
                          <p className="text-xs text-muted-foreground">{session.time}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={cn(PILL, 'bg-[#E4EFE9] text-forest')}>
                            {session.presentIds.length}/{session.enrolledIds.length} present
                          </span>
                          {!locked && session.enrolledIds.length ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8"
                              onClick={() =>
                                updateSession(session.classId, {
                                  presentIds: allPresent ? [] : [...session.enrolledIds],
                                })
                              }
                            >
                              {allPresent ? 'Clear' : 'Mark all present'}
                            </Button>
                          ) : null}
                        </div>
                      </div>

                      {session.enrolledIds.length === 0 ? (
                        <p className="mt-3 text-sm text-muted-foreground">
                          No participants in this class yet.{' '}
                          <Link to="/yoga/students" className="font-medium text-forest underline">
                            Register participants
                          </Link>
                        </p>
                      ) : (
                        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                          {session.enrolledIds.map((id) => {
                            const person = nameOf(id)
                            const isPresent = session.presentIds.includes(id)
                            return (
                              <button
                                key={id}
                                type="button"
                                disabled={locked}
                                aria-pressed={isPresent}
                                onClick={() => togglePresent(session, id)}
                                className={cn(
                                  'flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-sm transition-colors disabled:cursor-default',
                                  isPresent
                                    ? 'border-[#A8D5BA] bg-[#F0FAF3]'
                                    : 'border-border bg-background hover:bg-muted/50',
                                )}
                              >
                                <span
                                  className={cn(
                                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold',
                                    isPresent ? 'bg-[#1F6B43] text-white' : avatarTone(id),
                                  )}
                                >
                                  {isPresent ? (
                                    <Check className="h-4 w-4" />
                                  ) : (
                                    initials(person?.name ?? '?')
                                  )}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate font-medium text-forest">
                                    {person?.name ?? 'Removed participant'}
                                  </span>
                                  <span className="block text-xs text-muted-foreground">
                                    {isPresent ? 'Present' : 'Absent'}
                                  </span>
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      )}

                      <div className="mt-3 space-y-1">
                        <Label className="text-xs text-muted-foreground">Session notes</Label>
                        <Input
                          disabled={locked}
                          placeholder="Asanas covered, anything Admin should know…"
                          value={session.notes}
                          onChange={(e) => updateSession(session.classId, { notes: e.target.value })}
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </SectionCard>

          <SectionCard>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <h2 className="font-semibold text-forest">Photo proof</h2>
                <p className="text-sm text-muted-foreground">
                  {usablePhotos.length} of minimum {MIN_REPORT_PHOTOS} photos for this day
                </p>
              </div>
              {!locked ? (
                <PhotoUploadButton
                  date={date}
                  classId={sessions[0]?.classId ?? ''}
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium text-forest shadow-sm hover:bg-muted"
                >
                  <ImagePlus className="h-4 w-4" />
                  Add photos
                </PhotoUploadButton>
              ) : null}
            </div>
            {dayPhotos.length === 0 ? (
              <p className="px-5 py-6 text-center text-sm text-muted-foreground">
                No photos yet for this day.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3 xl:grid-cols-4">
                {dayPhotos.map((photo) => (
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
                          'absolute top-1.5 left-1.5 px-2 py-0.5 text-[10px]',
                          PHOTO_STATUS_PILL[photo.status],
                        )}
                      >
                        {photo.status}
                      </span>
                    </div>
                    <figcaption className="truncate text-xs text-muted-foreground">
                      {photo.caption || 'Session photo'}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
            <p className="border-t border-border px-5 py-2.5 text-xs text-muted-foreground">
              Edit captions or delete photos on the{' '}
              <Link to="/yoga/photos" className="font-medium text-forest underline">
                Photos
              </Link>{' '}
              page. Rejected photos are not attached.
            </p>
          </SectionCard>

          <SectionCard padded className="space-y-4">
            <h2 className="font-semibold text-forest">Day summary</h2>
            <div className="space-y-1.5">
              <Label htmlFor="yoga-summary">How did the sessions go?</Label>
              <textarea
                id="yoga-summary"
                rows={3}
                disabled={locked}
                className={cn(TEXTAREA, 'disabled:bg-muted/40')}
                placeholder="Asanas and pranayama practised, participant progress…"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="yoga-challenges">Challenges faced</Label>
                <textarea
                  id="yoga-challenges"
                  rows={3}
                  disabled={locked}
                  className={cn(TEXTAREA, 'disabled:bg-muted/40')}
                  placeholder="Weather, venue, low turnout…"
                  value={challenges}
                  onChange={(e) => setChallenges(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="yoga-plan">Plan for tomorrow</Label>
                <textarea
                  id="yoga-plan"
                  rows={3}
                  disabled={locked}
                  className={cn(TEXTAREA, 'disabled:bg-muted/40')}
                  placeholder="Focus for the next session, follow-ups"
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
                ['Sessions', sessions.length],
                ['Present', present],
                ['Attendance', enrolled ? `${Math.round((present / enrolled) * 100)}%` : '—'],
                ['Photos', usablePhotos.length],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-border bg-background px-3 py-2">
                  <p className="text-[11px] text-muted-foreground uppercase">{label}</p>
                  <p className="text-lg font-semibold tabular-nums text-forest">{value}</p>
                </div>
              ))}
            </div>

            <ul className="mt-4 space-y-1.5 text-sm">
              {[
                ['Attendance marked', present > 0],
                [`${MIN_REPORT_PHOTOS}+ photos attached`, usablePhotos.length >= MIN_REPORT_PHOTOS],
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
                <Link to="/yoga/history">View my reports</Link>
              </Button>
            )}
          </SectionCard>
        </aside>
      </div>
    </SectionShell>
  )
}

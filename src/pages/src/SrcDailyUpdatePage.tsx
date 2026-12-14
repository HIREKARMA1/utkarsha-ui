import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Plus, Send, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatIsoDate, todayIso } from '@/features/src-work/dates'
import { CURRENT_SRC_ID } from '@/features/src-work/seed-data'
import {
  submitSrcReport,
  useSrcApplicants,
  useSrcReports,
} from '@/features/src-work/src-store'
import {
  APPLICANT_STATUS_PILL,
  PILL,
  REPORT_STATUS_LABEL,
  REPORT_STATUS_PILL,
  schemeBreakdown,
  TEXTAREA,
} from '@/features/src-work/src-ui'
import {
  SRC_WORK_ACTIONS,
  type SrcApplicantRecord,
  type SrcReportEntry,
  type SrcWorkAction,
} from '@/features/src-work/types'
import { cn } from '@/lib/utils'

function defaultAction(applicant: SrcApplicantRecord, today: string): SrcWorkAction {
  if (applicant.appliedOn === today) return 'New application'
  if (applicant.status === 'Approved' || applicant.status === 'Rejected')
    return 'Status updated'
  if (applicant.status === 'Under review') return 'Submitted to department'
  return 'Follow-up'
}

function toEntry(applicant: SrcApplicantRecord, today: string): SrcReportEntry {
  return {
    applicantId: applicant.id,
    applicantName: applicant.name,
    phone: applicant.phone,
    village: applicant.village,
    scheme: applicant.scheme,
    action: defaultAction(applicant, today),
    status: applicant.status,
    remark: applicant.remark,
  }
}

export function SrcDailyUpdatePage() {
  const [params] = useSearchParams()
  const today = params.get('date') ?? todayIso()
  const applicants = useSrcApplicants(CURRENT_SRC_ID)
  const reports = useSrcReports(CURRENT_SRC_ID)
  const existing = reports.find((r) => r.date === today)

  const [editing, setEditing] = useState(!existing)
  const [entries, setEntries] = useState<SrcReportEntry[]>(() =>
    existing
      ? existing.entries
      : applicants
          .filter((a) => a.updatedOn === today || a.appliedOn === today)
          .map((a) => toEntry(a, today)),
  )
  const [summary, setSummary] = useState(existing?.summary ?? '')
  const [challenges, setChallenges] = useState(existing?.challenges ?? '')
  const [nextPlan, setNextPlan] = useState(existing?.nextPlan ?? '')
  const [errors, setErrors] = useState<string[]>([])

  const available = useMemo(
    () =>
      applicants.filter(
        (a) => !entries.some((entry) => entry.applicantId === a.id),
      ),
    [applicants, entries],
  )
  const breakdown = schemeBreakdown(entries)

  const updateEntry = (id: string, patch: Partial<SrcReportEntry>) =>
    setEntries((prev) =>
      prev.map((e) => (e.applicantId === id ? { ...e, ...patch } : e)),
    )

  const handleSubmit = () => {
    const problems: string[] = []
    if (!summary.trim()) problems.push('Write a short summary of the day.')
    if (entries.length === 0)
      problems.push('Add at least one applicant you worked on today.')
    const missing = entries.filter((e) => !e.remark.trim())
    if (missing.length)
      problems.push(
        `Add a remark for: ${missing.map((e) => e.applicantName).join(', ')}.`,
      )
    setErrors(problems)
    if (problems.length) return

    const report = submitSrcReport({
      srcId: CURRENT_SRC_ID,
      date: today,
      summary: summary.trim(),
      challenges: challenges.trim(),
      nextPlan: nextPlan.trim(),
      entries: entries.map((e) => ({ ...e, remark: e.remark.trim() })),
    })
    setEditing(false)
    toast.success(`${report.reportId} sent to Admin for review`)
  }

  const locked = existing && !editing

  return (
    <SectionShell
      hero={
        <SectionHero
          title="End-of-Day Report"
          description="Record the work you did for each applicant today. Admin reviews this report applicant by applicant."
        />
      }
    >
      {existing ? (
        <div
          className={cn(
            'mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4',
            existing.status === 'Returned'
              ? 'border-[#F8C4C4] bg-[#FEF2F2]'
              : 'border-border bg-card',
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
                    ? 'Admin has approved today’s report.'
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
        <div className="space-y-5">
          <SectionCard>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <h2 className="font-semibold text-forest">Applicant-wise work</h2>
                <p className="text-sm text-muted-foreground">
                  {formatIsoDate(today)} · pre-filled from applicants you
                  registered or updated today
                </p>
              </div>
              {!locked && available.length > 0 ? (
                <Select
                  value=""
                  onValueChange={(id) => {
                    const applicant = applicants.find((a) => a.id === id)
                    if (applicant)
                      setEntries((prev) => [...prev, toEntry(applicant, today)])
                  }}
                >
                  <SelectTrigger className="h-9 w-56" aria-label="Add applicant">
                    <Plus className="h-4 w-4" />
                    <SelectValue placeholder="Add applicant" />
                  </SelectTrigger>
                  <SelectContent>
                    {available.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.name} · {a.scheme}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : null}
            </div>

            {entries.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No applicant work yet"
                  description="Register or update applicants first, or add one from your register."
                />
                <div className="mt-3 text-center">
                  <Button asChild variant="outline">
                    <Link to="/src/applicants">Go to Applicants</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {entries.map((entry) => (
                  <li key={entry.applicantId} className="px-5 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-forest">
                          {entry.applicantName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {entry.scheme} ·{' '}
                          {[entry.phone, entry.village].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={cn(PILL, APPLICANT_STATUS_PILL[entry.status])}>
                          {entry.status}
                        </span>
                        {!locked ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            aria-label={`Remove ${entry.applicantName} from report`}
                            onClick={() =>
                              setEntries((prev) =>
                                prev.filter((e) => e.applicantId !== entry.applicantId),
                              )
                            }
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-[13rem_1fr]">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">
                          Work done today
                        </Label>
                        <Select
                          value={entry.action}
                          disabled={locked}
                          onValueChange={(value) =>
                            updateEntry(entry.applicantId, {
                              action: value as SrcWorkAction,
                            })
                          }
                        >
                          <SelectTrigger className="h-9" aria-label="Work done today">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {SRC_WORK_ACTIONS.map((action) => (
                              <SelectItem key={action} value={action}>
                                {action}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">
                          Remark for Admin
                        </Label>
                        <textarea
                          rows={2}
                          disabled={locked}
                          className={cn(TEXTAREA, 'disabled:bg-muted/40')}
                          value={entry.remark}
                          onChange={(e) =>
                            updateEntry(entry.applicantId, { remark: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard padded className="space-y-4">
            <h2 className="font-semibold text-forest">Day summary</h2>
            <div className="space-y-1.5">
              <Label htmlFor="eod-summary">What did you do today?</Label>
              <textarea
                id="eod-summary"
                rows={3}
                disabled={locked}
                className={cn(TEXTAREA, 'disabled:bg-muted/40')}
                placeholder="Centre hours, awareness visits, departments contacted…"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="eod-challenges">Challenges faced</Label>
                <textarea
                  id="eod-challenges"
                  rows={3}
                  disabled={locked}
                  className={cn(TEXTAREA, 'disabled:bg-muted/40')}
                  placeholder="Portal issues, missing documents…"
                  value={challenges}
                  onChange={(e) => setChallenges(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="eod-plan">Plan for tomorrow</Label>
                <textarea
                  id="eod-plan"
                  rows={3}
                  disabled={locked}
                  className={cn(TEXTAREA, 'disabled:bg-muted/40')}
                  placeholder="Follow-ups and visits planned"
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
                ['Applicants', entries.length],
                [
                  'New',
                  entries.filter((e) => e.action === 'New application').length,
                ],
                [
                  'Approved',
                  entries.filter((e) => e.status === 'Approved').length,
                ],
                [
                  'Pending',
                  entries.filter(
                    (e) => e.status !== 'Approved' && e.status !== 'Rejected',
                  ).length,
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-border bg-background px-3 py-2"
                >
                  <p className="text-[11px] text-muted-foreground uppercase">
                    {label}
                  </p>
                  <p className="text-lg font-semibold tabular-nums text-forest">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              By scheme
            </p>
            {breakdown.length === 0 ? (
              <p className="mt-1 text-sm text-muted-foreground">—</p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-sm">
                {breakdown.map((row) => (
                  <li key={row.scheme} className="flex justify-between gap-2">
                    <span>{row.scheme}</span>
                    <span className="font-semibold tabular-nums text-forest">
                      {row.total}
                    </span>
                  </li>
                ))}
              </ul>
            )}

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
            ) : null}
          </SectionCard>
        </aside>
      </div>
    </SectionShell>
  )
}

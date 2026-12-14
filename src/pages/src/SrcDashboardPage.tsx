import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts'
import {
  CheckCircle2,
  Circle,
  FileText,
  FolderOpen,
  Plus,
  TriangleAlert,
  Users,
  UsersRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { AdminKpiCards, type AdminKpiItem } from '@/components/admin/AdminKpiCards'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { ModulePagination } from '@/components/common/ModulePagination'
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
import { THEME } from '@/constants/theme'
import { ApplicantFormDialog } from '@/features/src-work/ApplicantFormDialog'
import { daysAgoIso, formatIsoDate, todayIso } from '@/features/src-work/dates'
import { CURRENT_SRC_ID } from '@/features/src-work/seed-data'
import {
  updateApplicant,
  useSrcApplicants,
  useSrcReports,
} from '@/features/src-work/src-store'
import {
  APPLICANT_STATUS_PILL,
  PILL,
  REPORT_STATUS_LABEL,
  REPORT_STATUS_PILL,
} from '@/features/src-work/src-ui'
import type { ApplicantStatus, SrcApplicantRecord } from '@/features/src-work/types'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 4
const TREND_LINE = '#5A9E7F'
const OPEN_STATUSES: ApplicantStatus[] = ['Under review', 'Documents pending', 'Applied']
const STATUS_COLOR: Partial<Record<ApplicantStatus, string>> = {
  'Under review': THEME.chrome,
  'Documents pending': THEME.gold,
  Applied: '#A8D5BA',
}
const STATUS_DOT: Record<ApplicantStatus, string> = {
  Applied: 'bg-teal',
  'Documents pending': 'bg-[#D97706]',
  'Under review': 'bg-[#C9A45A]',
  Approved: 'bg-[#1F6B43]',
  Rejected: 'bg-[#DC2626]',
}

const HEAD =
  'h-11 bg-muted/40 px-4 text-xs font-semibold tracking-wide whitespace-nowrap text-muted-foreground uppercase first:pl-5 last:pr-5'
const CELL = 'px-4 py-3 first:pl-5 last:pr-5'
const CARD = 'rounded-2xl border border-border bg-card shadow-sm'

function isOpen(status: ApplicantStatus) {
  return status !== 'Approved' && status !== 'Rejected'
}

export function SrcDashboardPage() {
  const applicants = useSrcApplicants(CURRENT_SRC_ID)
  const reports = useSrcReports(CURRENT_SRC_ID)
  const [page, setPage] = useState(1)
  const [viewing, setViewing] = useState<SrcApplicantRecord | null>(null)
  const today = todayIso()

  const appliedToday = applicants.filter((a) => a.appliedOn === today).length
  const workedToday = applicants.filter((a) => a.updatedOn === today).length
  const openCases = applicants.filter((a) => isOpen(a.status))
  const todaysReport = reports.find((r) => r.date === today)

  /** Stable display IDs in order of registration. */
  const caseIds = useMemo(() => {
    const ordered = [...applicants].sort(
      (a, b) => a.appliedOn.localeCompare(b.appliedOn) || a.id.localeCompare(b.id),
    )
    return new Map(ordered.map((a, index) => [a.id, `AP-${1001 + index}`]))
  }, [applicants])

  const trend = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => daysAgoIso(6 - i))
    const count = (iso: string) => applicants.filter((a) => a.appliedOn === iso).length
    const data = days.map((iso) => {
      const [y, m, d] = iso.split('-').map(Number)
      return {
        day: new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'short' }),
        count: count(iso),
      }
    })
    const thisWeek = data.reduce((sum, row) => sum + row.count, 0)
    const lastWeek = Array.from({ length: 7 }, (_, i) => count(daysAgoIso(13 - i))).reduce(
      (sum, n) => sum + n,
      0,
    )
    const change = lastWeek === 0 ? null : Math.round(((thisWeek - lastWeek) / lastWeek) * 100)
    return { data, thisWeek, change }
  }, [applicants])

  const breakdown = OPEN_STATUSES.map((status) => ({
    status,
    value: openCases.filter((a) => a.status === status).length,
    color: STATUS_COLOR[status] ?? THEME.muted,
  }))

  const cases = useMemo(
    () =>
      [...applicants].sort(
        (a, b) =>
          b.updatedOn.localeCompare(a.updatedOn) || b.appliedOn.localeCompare(a.appliedOn),
      ),
    [applicants],
  )
  const pageCount = Math.max(1, Math.ceil(cases.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const pageRows = cases.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const kpis: AdminKpiItem[] = [
    {
      id: 'new',
      title: 'New applications today',
      value: String(appliedToday),
      hint: `${appliedToday} logged today`,
      icon: FileText,
      accentClass: 'border-t-forest',
      iconClass: 'bg-[#E4EFE9] text-forest',
    },
    {
      id: 'worked',
      title: 'Applicants worked today',
      value: String(workedToday),
      hint: `${workedToday} processed today`,
      icon: UsersRound,
      accentClass: 'border-t-[#7FC8A0]',
      iconClass: 'bg-[#DDF3E4] text-[#1F6B43]',
    },
    {
      id: 'open',
      title: 'Open applicant cases',
      value: String(openCases.length),
      hint: `${openCases.length} pending review`,
      icon: FolderOpen,
      accentClass: 'border-t-[#E6C17A]',
      iconClass: 'bg-[#FDF1D2] text-[#92400E]',
      valueClassName: 'text-[#D97706]',
    },
    todaysReport
      ? {
          id: 'report',
          title: "Today's report",
          value: REPORT_STATUS_LABEL[todaysReport.status],
          hint: `${todaysReport.reportId} · sent ${todaysReport.submittedAt}`,
          icon: CheckCircle2,
          accentClass:
            todaysReport.status === 'Returned' ? 'border-t-[#F2A7A7]' : 'border-t-[#7FC8A0]',
          iconClass:
            todaysReport.status === 'Returned'
              ? 'bg-[#FEE2E2] text-[#DC2626]'
              : 'bg-[#DDF3E4] text-[#1F6B43]',
          valueClassName:
            todaysReport.status === 'Returned' ? 'text-[#DC2626]' : 'text-[#1F6B43]',
        }
      : {
          id: 'report',
          title: "Today's report",
          value: 'Not sent',
          hint: 'Daily summary required',
          icon: TriangleAlert,
          accentClass: 'border-t-[#F2A7A7]',
          iconClass: 'bg-[#FEE2E2] text-[#DC2626]',
          valueClassName: 'text-[#DC2626]',
        },
  ].map((item) => ({ ...item, titleClassName: 'font-medium tracking-wide uppercase' }))

  const checklist = [
    {
      title: '1. Schemes today',
      text: 'Log how many applications were taken for each scheme.',
      done: appliedToday > 0,
    },
    {
      title: '2. Applicant status',
      text: 'Keep each citizen case updated (documents, review).',
      done: workedToday > 0,
    },
    {
      title: '3. Daily update',
      text: 'Send today’s summary so Admin can review centre activity.',
      done: Boolean(todaysReport),
    },
  ]

  return (
    <SectionShell
      hero={
        <SectionHero
          title="SRC Dashboard"
          description="Record schemes applied today, track each applicant’s status, and send a daily update for Admin review."
          actions={
            <>
              <Button asChild variant="outline" className="bg-card">
                <Link to="/src/applicants">
                  <Users className="h-4 w-4" />
                  Applicants
                </Link>
              </Button>
              <Button asChild>
                <Link to="/src/daily-update">
                  <Plus className="h-4 w-4" />
                  Daily update
                </Link>
              </Button>
            </>
          }
        />
      }
    >
      <AdminKpiCards items={kpis} />

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3 [&>*]:min-w-0">
          <section className={cn(CARD, 'p-5 xl:col-span-2')}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-forest">
                  Weekly Applications Trend
                </h2>
                <p className="text-sm text-muted-foreground">
                  Applications received over the last 7 days
                </p>
              </div>
              <span className="rounded-full bg-[#DDF3E4] px-2.5 py-1 text-xs font-semibold text-[#1F6B43]">
                {trend.change === null
                  ? `${trend.thisWeek} this week`
                  : `${trend.change >= 0 ? '+' : ''}${trend.change}% vs last week`}
              </span>
            </div>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend.data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="srcTrendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={TREND_LINE} stopOpacity={0.25} />
                      <stop offset="100%" stopColor={TREND_LINE} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke={THEME.border} vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 12, fill: THEME.muted }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [`${value}`, 'Applications']}
                    contentStyle={{
                      borderRadius: '8px',
                      borderColor: THEME.border,
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke={TREND_LINE}
                    strokeWidth={2}
                    fill="url(#srcTrendFill)"
                    dot={{ r: 3.5, fill: TREND_LINE, strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className={cn(CARD, 'p-5')}>
            <h2 className="text-base font-semibold text-forest">Case Status Breakdown</h2>
            <p className="text-sm text-muted-foreground">
              {openCases.length} open applicant case{openCases.length === 1 ? '' : 's'}
            </p>
            <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row xl:flex-col 2xl:flex-row">
              <div className="relative h-40 w-40 shrink-0">
                <PieChart width={160} height={160}>
                  <Pie
                    data={
                      openCases.length
                        ? breakdown
                        : [{ status: 'None', value: 1, color: THEME.border }]
                    }
                    dataKey="value"
                    nameKey="status"
                    innerRadius={52}
                    outerRadius={76}
                    stroke="none"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {(openCases.length
                      ? breakdown
                      : [{ status: 'None', value: 1, color: THEME.border }]
                    ).map((entry) => (
                      <Cell key={entry.status} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-2xl font-semibold tabular-nums text-forest">
                    {openCases.length}
                  </p>
                  <p className="text-xs text-muted-foreground">Open cases</p>
                </div>
              </div>
              <ul className="space-y-2.5 text-sm">
                {breakdown.map((row) => (
                  <li key={row.status} className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: row.color }}
                      aria-hidden
                    />
                    <span className="text-foreground">
                      {row.status} ({row.value})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3 [&>*]:min-w-0">
          <section className={cn(CARD, 'overflow-hidden xl:col-span-2')}>
            <div className="flex items-center justify-between gap-2 px-5 py-4">
              <h2 className="text-base font-semibold text-forest">Active Applicant Cases</h2>
              <Link
                to="/src/applicants"
                className="text-sm font-medium text-teal hover:underline"
              >
                View all
              </Link>
            </div>
            {cases.length === 0 ? (
              <div className="px-5 pb-5">
                <EmptyState
                  title="No applicants yet"
                  description="Register an applicant from the Applicants or Schemes page."
                />
              </div>
            ) : (
              <>
                <div className="overflow-x-auto border-t border-border">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className={HEAD}>Case ID</TableHead>
                        <TableHead className={HEAD}>Applicant</TableHead>
                        <TableHead className={cn(HEAD, 'hidden md:table-cell')}>
                          Scheme
                        </TableHead>
                        <TableHead className={cn(HEAD, 'hidden lg:table-cell')}>
                          Submitted
                        </TableHead>
                        <TableHead className={HEAD}>Status</TableHead>
                        <TableHead className={cn(HEAD, 'text-right')}>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pageRows.map((row) => (
                        <TableRow key={row.id} className="hover:bg-muted/30">
                          <TableCell className={cn(CELL, 'font-medium tabular-nums')}>
                            {caseIds.get(row.id)}
                          </TableCell>
                          <TableCell className={CELL}>
                            <p className="font-medium text-forest">{row.name}</p>
                            <p className="text-xs text-muted-foreground md:hidden">
                              {row.scheme}
                            </p>
                          </TableCell>
                          <TableCell className={cn(CELL, 'hidden md:table-cell')}>
                            {row.scheme}
                          </TableCell>
                          <TableCell
                            className={cn(CELL, 'hidden whitespace-nowrap lg:table-cell')}
                          >
                            {formatIsoDate(row.appliedOn)}
                          </TableCell>
                          <TableCell className={CELL}>
                            <span className={cn(PILL, APPLICANT_STATUS_PILL[row.status])}>
                              <span
                                className={cn('h-1.5 w-1.5 rounded-full', STATUS_DOT[row.status])}
                              />
                              {row.status}
                            </span>
                          </TableCell>
                          <TableCell className={cn(CELL, 'text-right')}>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-8 whitespace-nowrap rounded-lg"
                              onClick={() => setViewing(row)}
                            >
                              View Details
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <ModulePagination
                  page={safePage}
                  pageSize={PAGE_SIZE}
                  total={cases.length}
                  onPageChange={setPage}
                />
              </>
            )}
          </section>

          <section className={cn(CARD, 'p-5')}>
            <h2 className="text-base font-semibold text-forest">
              Your Workflow &amp; Quick Updates
            </h2>
            <p className="mt-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Today’s checklist
            </p>
            <ul className="mt-2 space-y-3">
              {checklist.map((item) => (
                <li key={item.title} className="flex gap-2.5">
                  {item.done ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1F6B43]" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                  <div>
                    <p
                      className={cn(
                        'text-sm font-medium',
                        item.done ? 'text-forest' : 'text-foreground',
                      )}
                    >
                      {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-5 border-t border-border pt-4">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Recent activity
              </p>
              {reports.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">No reports sent yet.</p>
              ) : (
                <ul className="mt-2 divide-y divide-border">
                  {reports.slice(0, 3).map((report) => (
                    <li
                      key={report.id}
                      className="flex items-start justify-between gap-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-forest">
                          {report.reportId} · {formatIsoDate(report.date)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {report.entries.length} applicants handled
                        </p>
                      </div>
                      <span className={cn(PILL, REPORT_STATUS_PILL[report.status])}>
                        {REPORT_STATUS_LABEL[report.status]}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                to="/src/updates"
                className="mt-2 inline-block text-sm font-medium text-teal hover:underline"
              >
                All reports
              </Link>
            </div>
          </section>
        </div>
      </div>

      <ApplicantFormDialog
        open={viewing !== null}
        onOpenChange={(open) => {
          if (!open) setViewing(null)
        }}
        applicant={viewing}
        onSubmit={(values) => {
          if (!viewing) return
          updateApplicant(viewing.id, {
            status: values.status,
            remark: values.remark,
            documentsPending: values.documentsPending,
            phone: values.phone,
            village: values.village,
          })
          toast.success(`${viewing.name} updated`)
        }}
      />
    </SectionShell>
  )
}

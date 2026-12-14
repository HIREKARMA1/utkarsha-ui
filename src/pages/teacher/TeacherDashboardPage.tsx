import type { LucideIcon } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock3,
  FileText,
  Users,
  UsersRound,
  X,
} from 'lucide-react'
import { daysAgoIso, todayIso } from '@/features/src-work/dates'
import {
  reportTotals,
  studentAttendance,
  useTeacherAttendance,
  useTeacherClasses,
  useTeacherReports,
  useTeacherStudents,
  useTodayTeacherClasses,
} from '@/features/teacher/teacher-store'
import {
  HEALTH_DOT,
  HEALTH_PILL,
  REPORT_STATUS_LABEL,
  REPORT_STATUS_PILL,
  avatarTone,
  classSchedule,
  formatTime,
  initials,
} from '@/features/teacher/teacher-ui'
import { cn } from '@/lib/utils'

const CARD =
  'rounded-3xl border border-white/80 bg-card/90 shadow-[0_8px_30px_-12px_rgba(27,57,43,0.18)] backdrop-blur'

const WEEK_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function trendOf(values: number[]) {
  if (values.length < 2) return 0
  const mid = Math.floor(values.length / 2)
  const avg = (list: number[]) => list.reduce((a, b) => a + b, 0) / (list.length || 1)
  const before = avg(values.slice(0, mid))
  return before ? Math.round(((avg(values.slice(mid)) - before) / before) * 100) : 0
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const values = data.length < 2 ? [0, data[0] ?? 0] : data
  const max = Math.max(...values)
  const min = Math.min(...values)
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * 100
    const y = 28 - ((value - min) / (max - min || 1)) * 24
    return [x, y] as const
  })
  const line = points
    .map(([x, y], index) => {
      if (index === 0) return `M${x},${y}`
      const [px, py] = points[index - 1]
      const cx = (px + x) / 2
      return `C${cx},${py} ${cx},${y} ${x},${y}`
    })
    .join(' ')
  const id = `spark-${color.replace('#', '')}`
  return (
    <svg viewBox="0 0 100 32" className="h-9 w-24" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L100,32 L0,32 Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.8" />
    </svg>
  )
}

function StatCard({
  icon: Icon,
  value,
  label,
  trend,
  spark,
  color,
  className,
  iconClass,
}: {
  icon: LucideIcon
  value: string
  label: string
  trend: number
  spark: number[]
  color: string
  className?: string
  iconClass: string
}) {
  return (
    <div className={cn(CARD, 'flex items-center gap-4 p-4 sm:p-5', className)}>
      <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl', iconClass)}>
        <Icon className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-serif text-3xl font-semibold tabular-nums text-forest">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <Sparkline data={spark} color={color} />
        <span
          className={cn(
            'flex items-center gap-0.5 text-xs font-semibold',
            trend < 0 ? 'text-[#B91C1C]' : 'text-[#1F6B43]',
          )}
        >
          {trend < 0 ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />}
          {Math.abs(trend)}%
        </span>
      </div>
    </div>
  )
}

export function TeacherDashboardPage() {
  const today = todayIso()
  const now = new Date()
  const todayIndex = (now.getDay() + 6) % 7
  const todayLabel = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  })
  const classes = useTeacherClasses()
  const todayClasses = useTodayTeacherClasses(today)
  const students = useTeacherStudents()
  const attendance = useTeacherAttendance()
  const reports = useTeacherReports()
  const todayReport = reports.find((r) => r.date === today)
  const todayMarks = attendance.filter((a) => a.date === today)
  const reportPending = !todayReport || todayReport.status === 'Returned'
  const nextClass = [...todayClasses].sort((a, b) => a.startTime.localeCompare(b.startTime))[0]

  const stats = useMemo(() => {
    const active = students.filter((s) => s.status === 'Active')
    const enriched = active.map((s) => studentAttendance(s, attendance))
    const atRisk = enriched.filter((e) => e.health === 'At risk').length
    const chronological = [...reports].reverse()
    const presentSeries = chronological.slice(-10).map((r) => reportTotals(r).present)
    const classSeries = chronological.slice(-7).map((r) => r.sessions.length)
    const joinSeries = Array.from({ length: 7 }, (_, i) =>
      active.filter((s) => s.joinedOn <= daysAgoIso((6 - i) * 7)).length,
    )
    return {
      atRisk,
      registered: active.length,
      joinSeries,
      presentSeries,
      classSeries,
      presentTrend: trendOf(presentSeries),
    }
  }, [attendance, reports, students])

  const weekDates = Array.from({ length: 7 }, (_, index) => daysAgoIso(todayIndex - index))
  const reportDates = new Set(reports.map((r) => r.date))
  const needsAttention = useMemo(
    () =>
      students
        .filter((s) => s.status === 'Active')
        .map((s) => ({ ...s, attendance: studentAttendance(s, attendance) }))
        .filter((s) => s.attendance.health === 'At risk' || s.attendance.health === 'New')
        .sort((a, b) => a.attendance.rate - b.attendance.rate)
        .slice(0, 5),
    [attendance, students],
  )

  const checklist = [
    {
      title: '1. Conduct class',
      text: 'Mark attendance and upload a class photo for each class today.',
      done: todayClasses.length > 0 && todayMarks.length >= todayClasses.length,
      href: '/teacher/attendance',
    },
    {
      title: '2. Student records',
      text: 'Keep guardian details updated and follow up irregular learners.',
      done: stats.atRisk === 0,
      href: '/teacher/students',
    },
    {
      title: '3. End-of-day report',
      text: 'Submit today’s report so Admin can verify your classes.',
      done: Boolean(todayReport) && todayReport?.status !== 'Returned',
      href: '/teacher/submit-report',
    },
  ]

  return (
    <div className="relative space-y-4 pb-4">
      <div
        className="pointer-events-none absolute inset-x-0 -top-4 -z-10 h-72 rounded-[2rem] bg-[radial-gradient(ellipse_at_top_left,#E4EFE9_0%,transparent_60%),radial-gradient(ellipse_at_top_right,#F6EBD2_0%,transparent_55%)]"
        aria-hidden
      />

      <section className="relative isolate overflow-hidden rounded-3xl bg-[#0C281C] shadow-[0_18px_40px_-20px_rgba(16,41,27,0.7)]">
        <div
          className="absolute inset-0 opacity-90"
          style={{
            background:
              'radial-gradient(ellipse 70% 120% at 85% 40%, #C9A45A55 0%, transparent 55%), linear-gradient(105deg, #0C281C 0%, #0C281C 42%, #1A3D2C 70%, #2F4A38 100%)',
          }}
          aria-hidden
        />
        <div className="relative flex min-h-[200px] flex-col justify-center gap-4 p-6 sm:min-h-[220px] sm:p-8">
          {todayReport?.status === 'Returned' ? (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#F8C4C4]/70 bg-black/20 px-3 py-1 text-xs font-medium text-[#FEE2E2]">
              Report returned by Admin
            </span>
          ) : reportPending ? (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#E6C17A]/60 bg-black/20 px-3 py-1 text-xs font-medium text-[#F6EBD2]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E6C17A]" />
              Report pending
            </span>
          ) : (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#A8D5BA]/60 bg-black/20 px-3 py-1 text-xs font-medium text-[#DDF3E4]">
              <Check className="h-3 w-3" />
              {todayReport?.status === 'Approved' ? 'Report approved' : 'Report submitted'}
            </span>
          )}
          <div>
            <h2 className="max-w-lg font-serif text-3xl leading-tight font-semibold text-white sm:text-4xl">
              {nextClass
                ? `Your ${formatTime(nextClass.startTime)} ${nextClass.name} class`
                : 'No class scheduled today'}
            </h2>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="h-4 w-4" />
                Today, {todayLabel}
              </span>
              {nextClass ? (
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" />
                  {nextClass.subject} · {nextClass.venue}
                </span>
              ) : null}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/teacher/attendance"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
            >
              Mark attendance
              <ClipboardCheck className="h-4 w-4" />
            </Link>
            <Link
              to="/teacher/submit-report"
              className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F6E3B4] px-5 py-2.5 text-sm font-semibold text-forest shadow-sm hover:bg-[#F2D99A]"
            >
              {!todayReport
                ? "Submit today's report"
                : todayReport.status === 'Returned'
                  ? 'Correct & resubmit'
                  : "View today's report"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          icon={BookOpen}
          value={String(todayClasses.length)}
          label="Classes today"
          trend={trendOf(stats.classSeries)}
          spark={stats.classSeries}
          color="#5A9E7F"
          iconClass="bg-[#E4EFE9] text-forest"
        />
        <StatCard
          icon={Users}
          value={String(stats.registered)}
          label="Registered students"
          trend={trendOf(stats.joinSeries)}
          spark={stats.joinSeries}
          color="#D9A441"
          className="border-[#F3E2B5] bg-gradient-to-br from-[#FFF8E6] to-[#FBEBC4]/80"
          iconClass="bg-white/70 text-[#B7862F]"
        />
        <StatCard
          icon={AlertTriangle}
          value={String(stats.atRisk)}
          label="Need follow-up"
          trend={stats.atRisk ? 2 : 0}
          spark={[2, 1, 2, 1, 1, 2, stats.atRisk]}
          color="#DC2626"
          iconClass="bg-[#FEE2E2] text-[#B91C1C]"
        />
      </div>

      <section
        className={cn(
          CARD,
          'flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between',
        )}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E4EFE9] text-forest">
            <CalendarDays className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-serif text-lg font-semibold text-forest">This week</h2>
            <p className="text-sm text-muted-foreground">
              {weekDates.filter((d) => reportDates.has(d)).length} reports sent ·{' '}
              {todayMarks.length}/{todayClasses.length || 0} classes marked today
            </p>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
          {WEEK_LABELS.map((label, index) => {
            const date = weekDates[index]
            const state =
              index === todayIndex
                ? 'today'
                : index > todayIndex
                  ? 'upcoming'
                  : reportDates.has(date)
                    ? 'done'
                    : 'missed'
            return (
              <div
                key={label}
                className={cn(
                  'flex h-14 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-xs font-medium sm:h-16 sm:w-14',
                  state === 'done' && 'bg-[#E4EFE9] text-forest',
                  state === 'missed' && 'bg-[#FEF2F2] text-[#B91C1C]',
                  state === 'today' && 'bg-forest text-white shadow-md',
                  state === 'upcoming' && 'bg-muted/60 text-muted-foreground',
                )}
              >
                <span>{label}</span>
                {state === 'done' || (state === 'today' && reportDates.has(date)) ? (
                  <Check className="h-3.5 w-3.5" />
                ) : state === 'missed' ? (
                  <X className="h-3.5 w-3.5" />
                ) : state === 'today' ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                ) : (
                  <span className="text-sm leading-none">–</span>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        <section className={cn(CARD, 'p-4 sm:p-5')}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-forest">
              <UsersRound className="h-5 w-5" />
              Today&apos;s classes
            </h2>
            <Link
              to="/teacher/classes"
              className="flex items-center gap-1 text-sm font-medium text-forest hover:underline"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="space-y-3">
            {todayClasses.map((item) => {
              const mark = todayMarks.find((a) => a.classId === item.id)
              const enrolled = students.filter(
                (s) => s.classId === item.id && s.status === 'Active',
              ).length
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background/70 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-forest">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.subject} · {classSchedule(item)} · {enrolled} students
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {mark
                        ? `${mark.presentIds.length}/${mark.enrolledIds.length} present`
                        : 'Attendance pending'}
                    </p>
                  </div>
                  <Link
                    to="/teacher/attendance"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-forest px-3 text-xs font-semibold text-white hover:bg-forest/90"
                  >
                    {mark ? 'Update' : 'Take attendance'}
                  </Link>
                </li>
              )
            })}
            {todayClasses.length === 0 ? (
              <li className="rounded-2xl bg-muted/40 py-8 text-center text-sm text-muted-foreground">
                No classes on today’s timetable.
              </li>
            ) : null}
          </ul>
        </section>

        <section className={cn(CARD, 'p-4 sm:p-5')}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-forest">
              <Users className="h-5 w-5" />
              Needs attention
            </h2>
            <Link
              to="/teacher/students"
              className="flex items-center gap-1 text-sm font-medium text-forest hover:underline"
            >
              Students
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="divide-y divide-border/70">
            {(needsAttention.length
              ? needsAttention
              : students
                  .filter((s) => s.status === 'Active')
                  .slice(0, 3)
                  .map((s) => ({ ...s, attendance: studentAttendance(s, attendance) }))
            ).map((person) => (
              <li key={person.id} className="flex items-center gap-3 py-2.5">
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                    avatarTone(person.id),
                  )}
                >
                  {initials(person.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-forest">{person.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {classes.find((c) => c.id === person.classId)?.name ?? 'No class'}
                    {person.attendance.sessions
                      ? ` · ${person.attendance.attended}/${person.attendance.sessions}`
                      : ' · no sessions yet'}
                  </p>
                </div>
                <span
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                    HEALTH_PILL[person.attendance.health],
                  )}
                >
                  <span
                    className={cn('h-1.5 w-1.5 rounded-full', HEALTH_DOT[person.attendance.health])}
                  />
                  {person.attendance.health}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        <section className={cn(CARD, 'p-4 sm:p-5')}>
          <h2 className="mb-3 font-serif text-lg font-semibold text-forest">Your workflow</h2>
          <ol className="space-y-3">
            {checklist.map((step) => (
              <li key={step.title}>
                <Link
                  to={step.href}
                  className="flex items-start gap-3 rounded-2xl border border-border bg-background/60 px-4 py-3 hover:bg-muted/40"
                >
                  {step.done ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1F6B43]" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                  )}
                  <div>
                    <p className="font-medium text-forest">{step.title}</p>
                    <p className="text-sm text-muted-foreground">{step.text}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section className={cn(CARD, 'p-4 sm:p-5')}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-forest">
              <FileText className="h-5 w-5" />
              Recent reports
            </h2>
            <Link
              to="/teacher/reports"
              className="flex items-center gap-1 text-sm font-medium text-forest hover:underline"
            >
              My reports
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="divide-y divide-border/70">
            {reports.slice(0, 4).map((report) => {
              const totals = reportTotals(report)
              return (
                <li key={report.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-forest">{report.reportId}</p>
                    <p className="text-xs text-muted-foreground">
                      {report.date} · {totals.present}/{totals.enrolled} present
                    </p>
                  </div>
                  <span className={cn('shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold', REPORT_STATUS_PILL[report.status])}>
                    {REPORT_STATUS_LABEL[report.status]}
                  </span>
                </li>
              )
            })}
            {reports.length === 0 ? (
              <li className="py-6 text-center text-sm text-muted-foreground">No reports yet.</li>
            ) : null}
          </ul>
        </section>
      </div>
    </div>
  )
}

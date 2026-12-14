import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  BarChart3,
  CalendarDays,
  Camera,
  Check,
  Clock3,
  Plus,
  Users,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { daysAgoIso, todayIso } from '@/features/src-work/dates'
import { PhotoUploadButton } from '@/features/yoga/PhotoUploadButton'
import { MIN_REPORT_PHOTOS as MIN_PHOTOS } from '@/features/yoga/seed-data'
import {
  participantAttendance,
  reportTotals,
  useYogaClasses,
  useYogaParticipants,
  useYogaPhotos,
  useYogaReports,
} from '@/features/yoga/yoga-store'
import {
  HEALTH_DOT,
  HEALTH_PILL,
  PHOTO_STATUS_PILL,
  avatarTone,
  formatTime,
  initials,
} from '@/features/yoga/yoga-ui'

const CARD =
  'rounded-3xl border border-white/80 bg-card/90 shadow-[0_8px_30px_-12px_rgba(27,57,43,0.18)] backdrop-blur'

const WEEK_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** Percent change between the latest half of a series and the earlier half. */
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
      <span
        className={cn(
          'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl',
          iconClass,
        )}
      >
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

function AttendanceRing({ rate }: { rate: number }) {
  const radius = 34
  const circumference = 2 * Math.PI * radius
  return (
    <div className="relative h-20 w-20 shrink-0">
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="40" cy="40" r={radius} fill="none" stroke="#E4EFE9" strokeWidth="8" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="#2F6F5E"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - rate / 100)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-serif text-lg font-semibold text-forest">
        {rate}%
      </span>
    </div>
  )
}

export function YogaDashboardPage() {
  const now = new Date()
  const todayIndex = (now.getDay() + 6) % 7
  const todayLabel = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  })
  const today = todayIso()
  const classes = useYogaClasses()
  const participants = useYogaParticipants()
  const photos = useYogaPhotos()
  const reports = useYogaReports()

  const nextClass =
    classes
      .filter((c) => c.status === 'Active')
      .sort((a, b) => a.startTime.localeCompare(b.startTime))[0] ?? null
  const todayReport = reports.find((r) => r.date === today)
  const reportPending = !todayReport || todayReport.status === 'Returned'

  const stats = useMemo(() => {
    const monthPrefix = today.slice(0, 7)
    const chronological = [...reports].reverse()
    const recent = chronological.slice(-10)
    const presentSeries = recent.map((r) => reportTotals(r).present)
    const rateSeries = recent.map((r) => reportTotals(r).rate)
    const sessionsThisMonth = reports
      .filter((r) => r.date.startsWith(monthPrefix))
      .reduce((sum, r) => sum + r.sessions.length, 0)
    const avg = (list: number[]) =>
      list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : 0
    const activeLearners = participants.filter((p) => p.status === 'Active')
    const joinSeries = Array.from({ length: 7 }, (_, i) =>
      activeLearners.filter((p) => p.joinedOn <= daysAgoIso((6 - i) * 7)).length,
    )
    return {
      sessionsThisMonth,
      sessionSeries: chronological.slice(-7).map((r) => r.sessions.length),
      registered: activeLearners.length,
      joinSeries,
      avgPresent: avg(presentSeries),
      presentTrend: trendOf(presentSeries),
      attendanceRate: avg(rateSeries),
    }
  }, [participants, reports, today])

  const weekDates = Array.from({ length: 7 }, (_, index) => daysAgoIso(todayIndex - index))
  const reportDates = new Set(reports.map((r) => r.date))
  const todayPhotos = photos.filter((p) => p.date === today)
  const uploaded = todayPhotos.filter((p) => p.status !== 'Rejected').length
  const roster = useMemo(
    () =>
      participants
        .filter((p) => p.status === 'Active')
        .map((p) => ({ ...p, attendance: participantAttendance(p, reports) }))
        .sort((a, b) => a.attendance.rate - b.attendance.rate)
        .slice(0, 5),
    [participants, reports],
  )

  return (
    <div className="relative space-y-4 pb-4">
      <div
        className="pointer-events-none absolute inset-x-0 -top-4 -z-10 h-72 rounded-[2rem] bg-[radial-gradient(ellipse_at_top_left,#E4EFE9_0%,transparent_60%),radial-gradient(ellipse_at_top_right,#F6EBD2_0%,transparent_55%)]"
        aria-hidden
      />

      <section className="relative isolate overflow-hidden rounded-3xl bg-[#0C281C] shadow-[0_18px_40px_-20px_rgba(16,41,27,0.7)]">
        <img
          src="/yoga-banner.jpg"
          alt=""
          aria-hidden
          className="absolute inset-y-0 right-0 h-full w-full object-cover object-[70%_center] opacity-60 sm:w-[72%] sm:object-center sm:opacity-100 sm:[mask-image:linear-gradient(to_right,transparent_0%,black_30%)]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C281C] via-[#0C281C]/70 to-transparent sm:via-transparent sm:from-[#0C281C]/60" />
        <div className="relative flex min-h-[220px] flex-col justify-center gap-4 p-6 sm:min-h-[240px] sm:p-8">
          {todayReport?.status === 'Returned' ? (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#F8C4C4]/70 bg-black/20 px-3 py-1 text-xs font-medium text-[#FEE2E2]">
              <AlertCircle className="h-3 w-3" />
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
            <h2 className="max-w-md font-serif text-3xl leading-tight font-semibold text-white sm:text-4xl">
              {nextClass
                ? `Your ${formatTime(nextClass.startTime)} ${nextClass.name.toLowerCase()} session`
                : 'No active class today'}
            </h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-white/80">
              <Clock3 className="h-4 w-4" />
              Today, {todayLabel}
            </p>
          </div>
          <Link
            to="/yoga/reports"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F6E3B4] px-5 py-2.5 text-sm font-semibold text-forest shadow-sm transition-colors hover:bg-[#F2D99A]"
          >
            {!todayReport
              ? 'Submit today’s report'
              : todayReport.status === 'Returned'
                ? 'Correct & resubmit'
                : 'View today’s report'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          icon={Users}
          value={String(stats.sessionsThisMonth)}
          label="Sessions this month"
          trend={trendOf(stats.sessionSeries)}
          spark={stats.sessionSeries}
          color="#5A9E7F"
          iconClass="bg-[#E4EFE9] text-forest"
        />
        <StatCard
          icon={Award}
          value={String(stats.registered)}
          label="Registered active learners"
          trend={trendOf(stats.joinSeries)}
          spark={stats.joinSeries}
          color="#D9A441"
          className="border-[#F3E2B5] bg-gradient-to-br from-[#FFF8E6] to-[#FBEBC4]/80"
          iconClass="bg-white/70 text-[#B7862F]"
        />
        <div className={cn(CARD, 'flex items-center gap-4 p-4 sm:p-5')}>
          <AttendanceRing rate={stats.attendanceRate} />
          <div className="min-w-0 flex-1">
            <p className="font-serif text-xl font-semibold text-forest">Attendance</p>
            <p className="text-sm text-muted-foreground">
              {stats.avgPresent} present on average
            </p>
          </div>
          <BarChart3 className="h-6 w-6 shrink-0 text-[#5A9E7F]" />
        </div>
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
              {stats.sessionsThisMonth} sessions this month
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
                aria-label={`${label}: ${state === 'missed' ? 'no report' : state}`}
              >
                <span>{label}</span>
                {state === 'done' ? (
                  <Check className="h-3.5 w-3.5" />
                ) : state === 'missed' ? (
                  <X className="h-3.5 w-3.5" />
                ) : state === 'today' ? (
                  reportDates.has(date) ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )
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
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-forest">
                <Camera className="h-5 w-5" />
                Today&apos;s photos
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {uploaded} uploaded today.{' '}
                {uploaded >= MIN_PHOTOS
                  ? `The minimum of ${MIN_PHOTOS} for admin verification is met.`
                  : `Upload at least ${MIN_PHOTOS} for admin verification.`}
              </p>
            </div>
            <Link
              to="/yoga/photos"
              className="flex shrink-0 items-center gap-1 text-sm font-medium text-forest hover:underline"
            >
              Manage
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {todayPhotos.length ? (
            <div className="mt-4 grid grid-cols-2 gap-3">
              {todayPhotos.slice(0, 4).map((photo) => (
                <figure key={photo.id} className="space-y-1.5">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                    <img
                      src={photo.src}
                      alt={photo.caption || 'Session photo'}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                    <span
                      className={cn(
                        'absolute top-2 right-2 rounded-full px-2 py-0.5 text-[10px] font-semibold shadow',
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
            <p className="mt-4 rounded-2xl bg-muted/40 py-6 text-center text-sm text-muted-foreground">
              No photos uploaded today yet.
            </p>
          )}

          <PhotoUploadButton
            date={today}
            classId={nextClass?.id ?? ''}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[#5A9E7F]/50 bg-[#F4F8F5] py-4 text-sm font-medium text-forest transition-colors hover:bg-[#E4EFE9]"
          >
            <Plus className="h-4 w-4" />
            {todayPhotos.length ? 'Upload More Photos' : 'Upload Photos'}
          </PhotoUploadButton>
        </section>

        <section className={cn(CARD, 'p-4 sm:p-5')}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-forest">
              <Users className="h-5 w-5" />
              Participants
            </h2>
            <Link
              to="/yoga/students"
              className="flex items-center gap-1 text-sm font-medium text-forest hover:underline"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="divide-y divide-border/70">
            {roster.map((person) => (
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
                    {person.age}, {person.gender}
                    {person.attendance.sessions
                      ? `, attended ${person.attendance.attended} of ${person.attendance.sessions}`
                      : ', no sessions yet'}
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
          {roster.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No participants registered yet.
            </p>
          ) : null}
        </section>
      </div>
    </div>
  )
}

import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  Camera,
  CheckCircle2,
  Clock3,
  FileText,
  History,
  Image as ImageIcon,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  YOGA_PARTICIPANTS,
  YOGA_PHOTO_SLOTS,
  YOGA_REPORT_HISTORY,
  YOGA_TODAY_SESSION,
  YOGA_WEEK_DAYS,
  YOGA_WEEK_STATS,
} from '@/features/yoga/dashboard-data'

const QUICK_ACTIONS = [
  { label: 'Report', href: '/yoga/reports', icon: FileText },
  { label: 'People', href: '/yoga/students', icon: Users },
  { label: 'Photos', href: '/yoga/photos', icon: ImageIcon },
  { label: 'History', href: '/yoga/history', icon: History },
] as const

const STAT_ICONS = [Users, BarChart3, CheckCircle2] as const

export function YogaDashboardPage() {
  return (
    <div className="space-y-4 bg-background pb-4">
      <div className="flex flex-col gap-3 pt-1 lg:flex-row lg:items-stretch">
        <div className="flex min-w-0 flex-1 flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium text-foreground">
                {YOGA_TODAY_SESSION.label} · {YOGA_TODAY_SESSION.date}
              </p>
              <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                {YOGA_TODAY_SESSION.status}
              </span>
            </div>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock3 className="h-4 w-4 text-teal" />
              {YOGA_TODAY_SESSION.session} · {YOGA_TODAY_SESSION.time}
            </p>
          </div>
          <Button asChild className="shrink-0 rounded-xl">
            <Link to="/yoga/reports">
              Submit today&apos;s report
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-4 gap-2 lg:w-[280px]">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.label}
                to={action.href}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card px-2 py-3 text-center shadow-sm transition-colors hover:border-teal/40 hover:bg-mint/40"
              >
                <span className="rounded-xl bg-primary/10 p-2 text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-medium text-foreground">
                  {action.label}
                </span>
              </Link>
            )
          })}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
            <h2 className="text-base font-semibold text-forest">This Week</h2>
            <div className="mt-4 flex items-center justify-between gap-2">
              {YOGA_WEEK_DAYS.map((day) => (
                <div key={day.key} className="flex flex-col items-center gap-2">
                  <span className="text-xs text-muted-foreground">{day.label}</span>
                  <span
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold',
                      day.state === 'done' && 'bg-teal text-teal-foreground',
                      day.state === 'today' &&
                        'border-2 border-teal bg-card text-teal',
                      day.state === 'upcoming' &&
                        'border border-border bg-muted/40 text-muted-foreground',
                    )}
                  >
                    {day.state === 'done' ? '✓' : day.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {YOGA_WEEK_STATS.map((stat, index) => {
                const Icon = STAT_ICONS[index]
                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-border bg-background px-3 py-3"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                      <Icon className="h-4 w-4 text-teal" />
                    </div>
                    <p className="text-2xl font-semibold tabular-nums text-forest">
                      {stat.value}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-forest">
                Today&apos;s Photos
              </h2>
              <Link
                to="/yoga/photos"
                className="text-sm font-medium text-primary hover:underline"
              >
                Manage
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {YOGA_PHOTO_SLOTS.map((slot) =>
                slot.filled ? (
                  <div
                    key={slot.id}
                    className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gradient-to-br from-forest via-[#1c2b4a] to-teal/40"
                  >
                    <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_30%_30%,#e6c17a_0,transparent_40%)]" />
                    <p className="absolute right-2 bottom-2 rounded-md bg-black/35 px-1.5 py-0.5 text-[10px] text-white">
                      {slot.label}
                    </p>
                  </div>
                ) : (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => toast.message('Photo upload will connect later')}
                    className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-teal/40 bg-background text-teal transition-colors hover:bg-mint/50"
                  >
                    <Camera className="h-5 w-5" />
                    <span className="text-xs font-medium">Add</span>
                  </button>
                ),
              )}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              2 of 4 uploaded · minimum 2 required for admin verification
            </p>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-forest">
                Participant Tracking
              </h2>
              <Link
                to="/yoga/students"
                className="text-sm font-medium text-primary hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="space-y-3">
              {YOGA_PARTICIPANTS.map((person) => (
                <div
                  key={person.id}
                  className="flex items-center gap-3 rounded-xl border border-border/70 bg-background px-3 py-2.5"
                >
                  <div
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                      person.tone,
                    )}
                  >
                    {person.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {person.name}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <p className="text-xs text-muted-foreground">{person.meta}</p>
                      <div className="flex items-center gap-0.5">
                        {person.streak.map((value, index) => (
                          <span
                            key={`${person.id}-${index}`}
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              value ? 'bg-teal' : 'bg-border',
                            )}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[11px] font-medium',
                      person.status === 'Regular'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700',
                    )}
                  >
                    {person.status}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-forest">
                Report History
              </h2>
              <Link
                to="/yoga/history"
                className="text-sm font-medium text-primary hover:underline"
              >
                See all
              </Link>
            </div>
            <div className="space-y-3">
              {YOGA_REPORT_HISTORY.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/70 px-3 py-2.5"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {item.date}
                    </p>
                    <p className="text-xs text-muted-foreground">{item.summary}</p>
                  </div>
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-[11px] font-medium',
                      item.status === 'Approved'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700',
                    )}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

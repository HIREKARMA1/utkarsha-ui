import { useState } from 'react'
import { Clock3, MapPin, Pencil, Plus, Trash2, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/common/ConfirmDeleteDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { SectionCard } from '@/components/common/SectionCard'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { Button } from '@/components/ui/button'
import { relativeDayLabel } from '@/features/src-work/dates'
import { ClassFormDialog } from '@/features/yoga/ClassFormDialog'
import { ParticipantFormDialog } from '@/features/yoga/ParticipantFormDialog'
import type { YogaClass } from '@/features/yoga/types'
import {
  addYogaClass,
  addYogaParticipant,
  deleteYogaClass,
  updateYogaClass,
  useYogaClasses,
  useYogaParticipants,
  useYogaReports,
} from '@/features/yoga/yoga-store'
import { CLASS_STATUS_PILL, PILL, classTime } from '@/features/yoga/yoga-ui'
import { cn } from '@/lib/utils'

export function YogaClassesPage() {
  const classes = useYogaClasses()
  const participants = useYogaParticipants()
  const reports = useYogaReports()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<YogaClass | null>(null)
  const [deleting, setDeleting] = useState<YogaClass | null>(null)
  const [enrolInto, setEnrolInto] = useState<string | null>(null)
  const venues = [...new Set(classes.map((c) => c.venue))].sort()

  const statsFor = (c: YogaClass) => {
    const enrolled = participants.filter((p) => p.classId === c.id && p.status === 'Active')
    const sessions = reports.flatMap((r) =>
      r.sessions.filter((s) => s.classId === c.id).map((s) => ({ ...s, date: r.date })),
    )
    const recent = sessions.slice(0, 10)
    const present = recent.reduce((sum, s) => sum + s.presentIds.length, 0)
    const possible = recent.reduce((sum, s) => sum + s.enrolledIds.length, 0)
    return {
      enrolled: enrolled.length,
      sessions: sessions.length,
      avg: possible ? Math.round((present / possible) * 100) : null,
      lastDate: sessions[0]?.date,
    }
  }

  return (
    <SectionShell
      hero={
        <SectionHero
          title="My Classes"
          description="The yoga classes you run at your centre. Active classes appear in your daily report for attendance."
          actions={
            <Button
              type="button"
              onClick={() => {
                setEditing(null)
                setFormOpen(true)
              }}
            >
              <Plus className="h-4 w-4" />
              Add class
            </Button>
          }
        />
      }
    >
      {classes.length === 0 ? (
        <SectionCard padded>
          <EmptyState title="No classes yet" description="Add your first class to start taking attendance." />
        </SectionCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {classes.map((c) => {
            const stats = statsFor(c)
            return (
              <SectionCard key={c.id} padded className="flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="flex flex-wrap items-center gap-2 font-semibold text-forest">
                      {c.name}
                      <span className={cn(PILL, 'px-2 py-0.5 text-[11px]', CLASS_STATUS_PILL[c.status])}>
                        {c.status}
                      </span>
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Clock3 className="h-3.5 w-3.5 shrink-0 text-teal" />
                      {classTime(c)} · {c.days}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-teal" />
                      <span className="truncate">{c.venue}</span>
                    </p>
                    {c.focus ? (
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{c.focus}</p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-forest transition-colors hover:bg-muted"
                      aria-label={`Edit ${c.name}`}
                      title="Edit class"
                      onClick={() => {
                        setEditing(c)
                        setFormOpen(true)
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#B91C1C] transition-colors hover:bg-[#FEE2E2]"
                      aria-label={`Delete ${c.name}`}
                      title="Delete class"
                      onClick={() => setDeleting(c)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  {[
                    ['Enrolled', stats.enrolled],
                    ['Avg present', stats.avg === null ? '—' : `${stats.avg}%`],
                    ['Sessions', stats.sessions],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl border border-border bg-background px-3 py-2">
                      <p className="text-[11px] text-muted-foreground">{label}</p>
                      <p className="text-lg font-semibold tabular-nums text-forest">{value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                  <p className="text-xs text-muted-foreground">
                    {stats.lastDate ? `Last session ${relativeDayLabel(stats.lastDate)}` : 'No sessions yet'}
                  </p>
                  <Button type="button" size="sm" variant="outline" onClick={() => setEnrolInto(c.id)}>
                    <UserPlus className="h-4 w-4" />
                    Participant
                  </Button>
                </div>
              </SectionCard>
            )
          })}
        </div>
      )}

      <ClassFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        yogaClass={editing}
        venues={venues}
        onSubmit={(values) => {
          if (editing) {
            updateYogaClass(editing.id, values)
            toast.success(`${values.name} updated`)
          } else {
            addYogaClass(values)
            toast.success(`${values.name} added`)
          }
        }}
      />

      <ParticipantFormDialog
        open={enrolInto !== null}
        onOpenChange={(open) => {
          if (!open) setEnrolInto(null)
        }}
        classes={classes}
        defaultClassId={enrolInto ?? undefined}
        onSubmit={(values) => {
          addYogaParticipant(values)
          toast.success(`${values.name} registered`)
        }}
      />

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        title="Delete class?"
        description={
          deleting
            ? `${deleting.name} will be removed. Its participants stay registered without a class, and past reports are kept.`
            : ''
        }
        confirmLabel="Delete class"
        onConfirm={() => {
          if (!deleting) return
          deleteYogaClass(deleting.id)
          toast.success(`${deleting.name} deleted`)
        }}
      />
    </SectionShell>
  )
}

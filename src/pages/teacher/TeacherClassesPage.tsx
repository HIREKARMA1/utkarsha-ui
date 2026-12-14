import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Clock3, MapPin, Pencil, Plus, Trash2, UserPlus, Users } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/common/ConfirmDeleteDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { SectionCard } from '@/components/common/SectionCard'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { Button } from '@/components/ui/button'
import { ClassFormDialog } from '@/features/teacher/ClassFormDialog'
import { StudentFormDialog } from '@/features/teacher/StudentFormDialog'
import type { TeacherClass } from '@/features/teacher/types'
import {
  addTeacherClass,
  addTeacherStudent,
  deleteTeacherClass,
  updateTeacherClass,
  useTeacherAttendance,
  useTeacherClasses,
  useTeacherStudents,
  useTodayTeacherClasses,
} from '@/features/teacher/teacher-store'
import {
  CLASS_STATUS_PILL,
  PILL,
  classSchedule,
} from '@/features/teacher/teacher-ui'
import { cn } from '@/lib/utils'

export function TeacherClassesPage() {
  const classes = useTeacherClasses()
  const students = useTeacherStudents()
  const attendance = useTeacherAttendance()
  const todayClasses = useTodayTeacherClasses()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<TeacherClass | null>(null)
  const [deleting, setDeleting] = useState<TeacherClass | null>(null)
  const [enrolInto, setEnrolInto] = useState<string | null>(null)
  const venues = [...new Set(classes.map((c) => c.venue))].sort()
  const blocks = [...new Set(classes.map((c) => c.block))].sort()
  const todayIds = new Set(todayClasses.map((c) => c.id))

  const statsFor = (c: TeacherClass) => {
    const enrolled = students.filter((s) => s.classId === c.id && s.status === 'Active')
    const sessions = attendance.filter((a) => a.classId === c.id)
    const recent = sessions.slice(0, 10)
    const present = recent.reduce((sum, s) => sum + s.presentIds.length, 0)
    const possible = recent.reduce((sum, s) => sum + s.enrolledIds.length, 0)
    return {
      enrolled: enrolled.length,
      sessions: sessions.length,
      avg: possible ? Math.round((present / possible) * 100) : null,
    }
  }

  return (
    <SectionShell
      hero={
        <SectionHero
          title="My Classes"
          description="Classes you conduct. Active classes that run today appear in attendance and the daily report."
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
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span>
          <span className="font-semibold text-forest">{classes.length}</span>{' '}
          <span className="text-muted-foreground">classes</span>
        </span>
        <span>
          <span className="font-semibold text-forest">{todayClasses.length}</span>{' '}
          <span className="text-muted-foreground">today</span>
        </span>
        <span>
          <span className="font-semibold text-forest">
            {students.filter((s) => s.status === 'Active').length}
          </span>{' '}
          <span className="text-muted-foreground">active students</span>
        </span>
      </div>

      {classes.length === 0 ? (
        <SectionCard padded>
          <EmptyState title="No classes yet" description="Add your first class to start." />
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
                      {todayIds.has(c.id) ? (
                        <span className={cn(PILL, 'bg-[#E0F2F1] px-2 py-0.5 text-[11px] text-teal')}>
                          Today
                        </span>
                      ) : null}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-teal">
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      {c.subject}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Clock3 className="h-3.5 w-3.5 shrink-0 text-teal" />
                      {classSchedule(c)}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-teal" />
                      <span className="truncate">
                        {c.venue} · {c.block}
                      </span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-forest hover:bg-muted"
                      aria-label={`Edit ${c.name}`}
                      onClick={() => {
                        setEditing(c)
                        setFormOpen(true)
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2]"
                      aria-label={`Delete ${c.name}`}
                      onClick={() => setDeleting(c)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  {[
                    ['Students', stats.enrolled],
                    ['Avg present', stats.avg === null ? '—' : `${stats.avg}%`],
                    ['Sessions', stats.sessions],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl border border-border bg-background px-3 py-2">
                      <p className="text-[11px] text-muted-foreground">{label}</p>
                      <p className="text-lg font-semibold tabular-nums text-forest">{value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
                  <Button type="button" size="sm" variant="outline" onClick={() => setEnrolInto(c.id)}>
                    <UserPlus className="h-4 w-4" />
                    Student
                  </Button>
                  {todayIds.has(c.id) ? (
                    <Button asChild size="sm">
                      <Link to="/teacher/attendance">
                        <Users className="h-4 w-4" />
                        Attendance
                      </Link>
                    </Button>
                  ) : null}
                </div>
              </SectionCard>
            )
          })}
        </div>
      )}

      <ClassFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        teacherClass={editing}
        venues={venues}
        blocks={blocks}
        onSubmit={(values) => {
          if (editing) {
            updateTeacherClass(editing.id, values)
            toast.success(`${values.name} updated`)
          } else {
            addTeacherClass(values)
            toast.success(`${values.name} added`)
          }
        }}
      />

      <StudentFormDialog
        open={enrolInto !== null}
        onOpenChange={(open) => {
          if (!open) setEnrolInto(null)
        }}
        classes={classes}
        defaultClassId={enrolInto ?? undefined}
        onSubmit={(values) => {
          addTeacherStudent(values)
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
            ? `${deleting.name} will be removed. Its students stay registered without a class.`
            : ''
        }
        confirmLabel="Delete class"
        onConfirm={() => {
          if (!deleting) return
          deleteTeacherClass(deleting.id)
          toast.success(`${deleting.name} deleted`)
        }}
      />
    </SectionShell>
  )
}

import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/common/ConfirmDeleteDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { ModuleToolbar } from '@/components/common/ModuleToolbar'
import { SectionCard } from '@/components/common/SectionCard'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { includesQuery } from '@/features/sections/shared'
import { relativeDayLabel } from '@/features/src-work/dates'
import { StudentFormDialog } from '@/features/teacher/StudentFormDialog'
import type { AttendanceHealth, TeacherStudent } from '@/features/teacher/types'
import {
  addTeacherStudent,
  deleteTeacherStudent,
  studentAttendance,
  updateTeacherStudent,
  useTeacherAttendance,
  useTeacherClasses,
  useTeacherStudents,
} from '@/features/teacher/teacher-store'
import {
  HEALTH_DOT,
  HEALTH_PILL,
  PILL,
  TABLE_CELL as CELL,
  TABLE_HEAD as HEAD,
  avatarTone,
  initials,
} from '@/features/teacher/teacher-ui'
import { cn } from '@/lib/utils'

const HEALTH_OPTIONS: AttendanceHealth[] = ['Regular', 'At risk', 'New', 'Inactive']

export function TeacherStudentsPage() {
  const students = useTeacherStudents()
  const classes = useTeacherClasses()
  const attendance = useTeacherAttendance()
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('All classes')
  const [health, setHealth] = useState('All attendance')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<TeacherStudent | null>(null)
  const [deleting, setDeleting] = useState<TeacherStudent | null>(null)

  const className = (id: string) => classes.find((c) => c.id === id)?.name ?? 'No class'

  const enriched = useMemo(
    () => students.map((s) => ({ ...s, attendance: studentAttendance(s, attendance) })),
    [attendance, students],
  )

  const rows = useMemo(
    () =>
      enriched.filter((row) => {
        if (classFilter !== 'All classes' && row.classId !== classFilter) return false
        if (health !== 'All attendance' && row.attendance.health !== health) return false
        return includesQuery(search, row.name, row.guardian, row.phone)
      }),
    [classFilter, enriched, health, search],
  )

  const counts = HEALTH_OPTIONS.map(
    (option) => [option, enriched.filter((r) => r.attendance.health === option).length] as const,
  )

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Student Records"
          description="Everyone registered in your classes, with attendance from your recent sessions."
          actions={
            <Button
              type="button"
              onClick={() => {
                setEditing(null)
                setFormOpen(true)
              }}
            >
              <Plus className="h-4 w-4" />
              Register student
            </Button>
          }
        />
      }
    >
      <SectionCard>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-4 py-3 text-sm sm:px-6">
          <span>
            <span className="font-semibold text-forest">{students.length}</span>{' '}
            <span className="text-muted-foreground">registered</span>
          </span>
          {counts.map(([label, value]) => (
            <span key={label} className="flex items-center gap-1.5">
              <span className={cn('h-1.5 w-1.5 rounded-full', HEALTH_DOT[label])} />
              <span className="font-semibold text-forest">{value}</span>
              <span className="text-muted-foreground">{label.toLowerCase()}</span>
            </span>
          ))}
        </div>
        <ModuleToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search student, guardian or phone"
          filters={[
            {
              id: 'class',
              label: 'Class',
              value: classFilter,
              onChange: setClassFilter,
              options: [
                { label: 'All classes', value: 'All classes' },
                ...classes.map((c) => ({ label: c.name, value: c.id })),
              ],
            },
            {
              id: 'health',
              label: 'Attendance',
              value: health,
              onChange: setHealth,
              options: ['All attendance', ...HEALTH_OPTIONS].map((value) => ({
                label: value,
                value,
              })),
            },
          ]}
        />

        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No students" description="Register a student or adjust the filters." />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className={HEAD}>Student</TableHead>
                <TableHead className={cn(HEAD, 'hidden md:table-cell')}>Class</TableHead>
                <TableHead className={cn(HEAD, 'hidden lg:table-cell')}>Joined</TableHead>
                <TableHead className={cn(HEAD, 'hidden sm:table-cell')}>Last 5 sessions</TableHead>
                <TableHead className={HEAD}>Status</TableHead>
                <TableHead className={cn(HEAD, 'text-right')}>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-muted/30">
                  <TableCell className={CELL}>
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                          avatarTone(row.id),
                        )}
                      >
                        {initials(row.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-forest">{row.name}</p>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {[row.guardian, row.phone].filter(Boolean).join(' · ')}
                        </p>
                        <p className="text-xs text-muted-foreground md:hidden">
                          {className(row.classId)}
                        </p>
                        {row.note ? (
                          <p className="mt-0.5 text-xs text-[#B45309]">{row.note}</p>
                        ) : null}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className={cn(CELL, 'hidden whitespace-nowrap md:table-cell')}>
                    {className(row.classId)}
                  </TableCell>
                  <TableCell
                    className={cn(CELL, 'hidden whitespace-nowrap text-muted-foreground lg:table-cell')}
                  >
                    {relativeDayLabel(row.joinedOn)}
                  </TableCell>
                  <TableCell className={cn(CELL, 'hidden sm:table-cell')}>
                    {row.attendance.sessions ? (
                      <div className="w-28">
                        <p className="text-sm tabular-nums">
                          {row.attendance.attended} of {row.attendance.sessions}
                        </p>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                          <div
                            className={cn(
                              'h-full rounded-full',
                              row.attendance.rate >= 60 ? 'bg-[#5A9E7F]' : 'bg-[#DC2626]',
                            )}
                            style={{ width: `${row.attendance.rate}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className={CELL}>
                    <span className={cn(PILL, HEALTH_PILL[row.attendance.health])}>
                      {row.attendance.health}
                    </span>
                  </TableCell>
                  <TableCell className={cn(CELL, 'text-right')}>
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 rounded-lg text-forest"
                        aria-label={`Edit ${row.name}`}
                        onClick={() => {
                          setEditing(row)
                          setFormOpen(true)
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                        aria-label={`Delete ${row.name}`}
                        onClick={() => setDeleting(row)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </SectionCard>

      <StudentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        student={editing}
        classes={classes}
        onSubmit={(values) => {
          if (editing) {
            updateTeacherStudent(editing.id, values)
            toast.success(`${values.name} updated`)
          } else {
            addTeacherStudent(values)
            toast.success(`${values.name} registered`)
          }
        }}
      />

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        title="Remove student?"
        description={
          deleting
            ? `${deleting.name} will be removed. Past attendance counts stay in reports.`
            : ''
        }
        confirmLabel="Remove"
        onConfirm={() => {
          if (!deleting) return
          deleteTeacherStudent(deleting.id)
          toast.success(`${deleting.name} removed`)
        }}
      />
    </SectionShell>
  )
}

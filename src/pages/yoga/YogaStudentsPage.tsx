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
import { ParticipantFormDialog } from '@/features/yoga/ParticipantFormDialog'
import type { AttendanceHealth, YogaParticipant } from '@/features/yoga/types'
import {
  addYogaParticipant,
  deleteYogaParticipant,
  participantAttendance,
  updateYogaParticipant,
  useYogaClasses,
  useYogaParticipants,
  useYogaReports,
} from '@/features/yoga/yoga-store'
import {
  HEALTH_DOT,
  HEALTH_PILL,
  PILL,
  TABLE_CELL as CELL,
  TABLE_HEAD as HEAD,
  avatarTone,
  initials,
} from '@/features/yoga/yoga-ui'
import { cn } from '@/lib/utils'

const HEALTH_OPTIONS: AttendanceHealth[] = ['Regular', 'At risk', 'New', 'Inactive']
const GENDER_LABEL = { F: 'F', M: 'M', Other: 'Other' } as const

export function YogaStudentsPage() {
  const participants = useYogaParticipants()
  const classes = useYogaClasses()
  const reports = useYogaReports()
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('All classes')
  const [health, setHealth] = useState('All attendance')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<YogaParticipant | null>(null)
  const [deleting, setDeleting] = useState<YogaParticipant | null>(null)

  const className = (id: string) => classes.find((c) => c.id === id)?.name ?? 'No class'

  const enriched = useMemo(
    () => participants.map((p) => ({ ...p, attendance: participantAttendance(p, reports) })),
    [participants, reports],
  )

  const rows = useMemo(
    () =>
      enriched.filter((row) => {
        if (classFilter !== 'All classes' && row.classId !== classFilter) return false
        if (health !== 'All attendance' && row.attendance.health !== health) return false
        return includesQuery(search, row.name, row.phone, row.village)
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
          title="Students"
          description="Everyone registered at your yoga centre, with attendance from your recent daily reports."
          actions={
            <Button
              type="button"
              onClick={() => {
                setEditing(null)
                setFormOpen(true)
              }}
            >
              <Plus className="h-4 w-4" />
              Register participant
            </Button>
          }
        />
      }
    >
      <SectionCard>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-4 py-3 text-sm sm:px-6">
          <span>
            <span className="font-semibold text-forest">{participants.length}</span>{' '}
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
          searchPlaceholder="Search name, phone or village"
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
            <EmptyState
              title="No participants"
              description="Register a participant or adjust the filters."
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className={HEAD}>Participant</TableHead>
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
                          {[
                            `${row.age}, ${GENDER_LABEL[row.gender]}`,
                            row.phone,
                            row.village,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                        <p className="text-xs text-muted-foreground md:hidden">
                          {className(row.classId)}
                        </p>
                        {row.healthNote ? (
                          <p className="mt-0.5 text-xs text-[#B45309]">{row.healthNote}</p>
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

      <ParticipantFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        participant={editing}
        classes={classes}
        onSubmit={(values) => {
          if (editing) {
            updateYogaParticipant(editing.id, values)
            toast.success(`${values.name} updated`)
          } else {
            addYogaParticipant(values)
            toast.success(`${values.name} registered`)
          }
        }}
      />

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        title="Remove participant?"
        description={
          deleting
            ? `${deleting.name} will be removed from your centre. Past reports keep their attendance count.`
            : ''
        }
        confirmLabel="Remove"
        onConfirm={() => {
          if (!deleting) return
          deleteYogaParticipant(deleting.id)
          toast.success(`${deleting.name} removed`)
        }}
      />
    </SectionShell>
  )
}

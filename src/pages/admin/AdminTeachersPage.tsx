import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  GraduationCap,
  Plus,
  Search,
  Trash2,
  UserMinus,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { AdminKpiCards } from '@/components/admin/AdminKpiCards'
import { AdminPageFrame } from '@/components/admin/AdminPageFrame'
import { AdminPanelCard } from '@/components/admin/AdminPanelCard'
import { SectionHero } from '@/components/common/SectionHero'
import { ConfirmDeleteDialog } from '@/components/common/ConfirmDeleteDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { ModulePagination } from '@/components/common/ModulePagination'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { TeacherDetailDialog } from '@/features/sections/TeacherDetailDialog'
import type { TeacherRecord } from '@/features/sections/mock-data'
import { deleteTeacher, useTeachers } from '@/features/sections/roster-store'
import { BLOCKS, includesQuery, paginate } from '@/features/sections/shared'
import { useQueryFilter } from '@/hooks/use-query-filter'
import {
  attendanceBarClass,
  FILTER_INPUT,
  FILTER_TRIGGER,
  parsePercent,
  personInitials,
  PROGRAMME_AVATAR,
  PROGRAMME_PILL,
} from '@/lib/admin-ui'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 6

const STATUS_PILL: Record<TeacherRecord['status'], string> = {
  Active: 'bg-[#DDF3E4] text-[#1F6B43]',
  'On leave': 'bg-[#FEF3C7] text-[#92400E]',
  Inactive: 'bg-muted text-muted-foreground',
}

const STATUS_DOT: Record<TeacherRecord['status'], string> = {
  Active: 'bg-[#1F6B43]',
  'On leave': 'bg-[#D97706]',
  Inactive: 'bg-muted-foreground',
}

function titleForType(type: string) {
  if (type === 'Yoga') return 'Yoga Teachers'
  if (type === 'Tuition') return 'Tuition Teachers'
  return 'Teachers'
}

function descriptionForType(type: string) {
  if (type === 'Yoga') {
    return 'Yoga instructors assigned across blocks, batches and centres.'
  }
  if (type === 'Tuition') {
    return 'Tuition instructors assigned across blocks and class batches.'
  }
  return 'Yoga and tuition instructors assigned across blocks and batches.'
}

export function AdminTeachersPage() {
  const teachers = useTeachers()
  const [deletingTeacher, setDeletingTeacher] = useState<TeacherRecord | null>(
    null,
  )
  const [search, setSearch] = useState('')
  const [type, setType] = useQueryFilter('type', 'All types')
  const [block, setBlock] = useState('All blocks')
  const [status, setStatus] = useState('All status')
  const [page, setPage] = useState(1)
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherRecord | null>(
    null,
  )
  const [detailOpen, setDetailOpen] = useState(false)

  useEffect(() => {
    setPage(1)
  }, [type])

  function openTeacher(teacher: TeacherRecord) {
    setSelectedTeacher(teacher)
    setDetailOpen(true)
  }

  const filtered = useMemo(() => {
    return teachers.filter((row) => {
      if (type !== 'All types' && row.type !== type) return false
      if (block !== 'All blocks' && row.block !== block) return false
      if (status !== 'All status' && row.status !== status) return false
      return includesQuery(search, row.name, row.block, row.type)
    })
  }, [block, search, status, teachers, type])

  const kpiSource = useMemo(() => {
    if (type === 'All types') return teachers
    return teachers.filter((row) => row.type === type)
  }, [teachers, type])

  const kpis = useMemo(() => {
    const onLeave = kpiSource.filter((t) => t.status === 'On leave').length
    if (type !== 'All types') {
      const active = kpiSource.filter((t) => t.status === 'Active').length
      const inactive = kpiSource.filter((t) => t.status === 'Inactive').length
      return [
        {
          id: 'total',
          title: 'Total Teachers',
          value: String(kpiSource.length),
          hint:
            type === 'Yoga'
              ? 'Yoga instructors in roster'
              : 'Tuition instructors in roster',
          icon: Users,
          accentClass: 'border-t-forest',
          iconClass: 'bg-[#E4EFE9] text-forest',
        },
        {
          id: 'active',
          title: 'Active',
          value: String(active),
          hint: 'Currently assigned',
          icon: Activity,
          accentClass: 'border-t-[#1F6B43]',
          iconClass: 'bg-[#DDF3E4] text-[#1F6B43]',
        },
        {
          id: 'leave',
          title: 'On Leave',
          value: String(onLeave),
          hint: 'Currently absent',
          icon: UserMinus,
          accentClass: 'border-t-[#D97706]',
          iconClass: 'bg-[#FEF3C7] text-[#92400E]',
        },
        {
          id: 'inactive',
          title: 'Inactive',
          value: String(inactive),
          hint: 'Not currently teaching',
          icon: GraduationCap,
          accentClass: 'border-t-muted-foreground/40',
          iconClass: 'bg-muted text-muted-foreground',
        },
      ]
    }

    const yoga = teachers.filter((t) => t.type === 'Yoga').length
    const tuition = teachers.filter((t) => t.type === 'Tuition').length
    return [
      {
        id: 'total',
        title: 'Total Teachers',
        value: String(teachers.length),
        hint: 'All registered instructors',
        icon: Users,
        accentClass: 'border-t-forest',
        iconClass: 'bg-[#E4EFE9] text-forest',
      },
      {
        id: 'yoga',
        title: 'Yoga',
        value: String(yoga),
        hint: 'Yoga practitioners',
        icon: Activity,
        accentClass: 'border-t-[#1F6B43]',
        iconClass: 'bg-[#DDF3E4] text-[#1F6B43]',
      },
      {
        id: 'tuition',
        title: 'Tuition',
        value: String(tuition),
        hint: 'Tuition educators',
        icon: GraduationCap,
        accentClass: 'border-t-[#1F6B43]',
        iconClass: 'bg-[#DDF3E4] text-[#1F6B43]',
      },
      {
        id: 'leave',
        title: 'On Leave',
        value: String(onLeave),
        hint: 'Currently absent',
        icon: UserMinus,
        accentClass: 'border-t-[#D97706]',
        iconClass: 'bg-[#FEF3C7] text-[#92400E]',
      },
    ]
  }, [kpiSource, teachers, type])

  const { page: safePage, total, rows } = paginate(filtered, page, PAGE_SIZE)

  return (
    <AdminPageFrame
      hero={
        <SectionHero
          title={titleForType(type)}
          description={descriptionForType(type)}
          actions={
            <Button
              type="button"
              className="h-10 shrink-0 rounded-lg"
              onClick={() =>
                toast.success('Invite flow will connect in Phase 11.2')
              }
            >
              <Plus className="h-4 w-4" />
              Invite teacher
            </Button>
          }
        />
      }
    >
      <AdminKpiCards items={kpis} />

      <AdminPanelCard
        header={
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPage(1)
                }}
                placeholder="Search teacher or block"
                aria-label="Search teacher or block"
                className={FILTER_INPUT}
              />
            </div>

            <div className="grid flex-1 gap-3 sm:grid-cols-3">
              <Select
                value={type}
                onValueChange={(value) => {
                  setType(value)
                  setPage(1)
                }}
              >
                <SelectTrigger
                  aria-label="Filter by type"
                  className={FILTER_TRIGGER}
                >
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  {['All types', 'Yoga', 'Tuition'].map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={block}
                onValueChange={(value) => {
                  setBlock(value)
                  setPage(1)
                }}
              >
                <SelectTrigger
                  aria-label="Filter by block"
                  className={FILTER_TRIGGER}
                >
                  <SelectValue placeholder="All blocks" />
                </SelectTrigger>
                <SelectContent>
                  {BLOCKS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={status}
                onValueChange={(value) => {
                  setStatus(value)
                  setPage(1)
                }}
              >
                <SelectTrigger
                  aria-label="Filter by status"
                  className={FILTER_TRIGGER}
                >
                  <SelectValue placeholder="All status" />
                </SelectTrigger>
                <SelectContent>
                  {['All status', 'Active', 'On leave', 'Inactive'].map(
                    (option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
        }
      >

          {rows.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No teachers found"
                description="Try a different search or filter combination."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                      Teacher
                    </TableHead>
                    <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                      Type
                    </TableHead>
                    <TableHead className="hidden bg-muted/40 font-semibold text-muted-foreground md:table-cell">
                      Block
                    </TableHead>
                    <TableHead className="hidden bg-muted/40 font-semibold text-muted-foreground lg:table-cell">
                      Batches
                    </TableHead>
                    <TableHead className="hidden bg-muted/40 font-semibold text-muted-foreground lg:table-cell">
                      Students
                    </TableHead>
                    <TableHead className="min-w-[9rem] bg-muted/40 font-semibold text-muted-foreground">
                      Attendance
                    </TableHead>
                    <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="bg-muted/40 text-right font-semibold text-muted-foreground">
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => {
                    const rate = parsePercent(row.attendance)
                    return (
                      <TableRow key={row.id} className="hover:bg-muted/30">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback
                                className={cn(
                                  'text-xs font-semibold',
                                  PROGRAMME_AVATAR[row.type],
                                )}
                              >
                                {personInitials(row.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="font-semibold text-forest">{row.name}</p>
                              <p className="text-xs text-muted-foreground lg:hidden">
                                <span className="md:hidden">{row.block} · </span>
                                {row.batches} batches · {row.students} students
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
                              PROGRAMME_PILL[row.type],
                            )}
                          >
                            {row.type}
                          </span>
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground md:table-cell">
                          {row.block}
                        </TableCell>
                        <TableCell className="hidden tabular-nums text-muted-foreground lg:table-cell">
                          {row.batches}
                        </TableCell>
                        <TableCell className="hidden tabular-nums text-muted-foreground lg:table-cell">
                          {row.students}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="w-10 text-sm font-medium tabular-nums text-forest">
                              {row.attendance}
                            </span>
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                              <div
                                className={attendanceBarClass(rate)}
                                style={{ width: `${rate}%` }}
                              />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
                              STATUS_PILL[row.status],
                            )}
                          >
                            <span
                              className={cn(
                                'h-1.5 w-1.5 rounded-full',
                                STATUS_DOT[row.status],
                              )}
                            />
                            {row.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-8 rounded-lg border-border bg-card px-3 text-forest hover:bg-muted"
                              onClick={() => openTeacher(row)}
                            >
                              View
                            </Button>
                            <button
                              type="button"
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#B91C1C] transition-colors hover:bg-[#FEE2E2]"
                              aria-label={`Delete ${row.name}`}
                              title="Delete"
                              onClick={() => setDeletingTeacher(row)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          <ModulePagination
            page={safePage}
            pageSize={PAGE_SIZE}
            total={total}
            onPageChange={setPage}
          />
      </AdminPanelCard>

      <TeacherDetailDialog
        open={detailOpen}
        teacher={selectedTeacher}
        onOpenChange={setDetailOpen}
      />

      <ConfirmDeleteDialog
        open={deletingTeacher !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingTeacher(null)
        }}
        title="Delete teacher?"
        description={
          deletingTeacher
            ? `${deletingTeacher.name} (${deletingTeacher.type} · ${deletingTeacher.block}) will be removed. Their ${deletingTeacher.batches} batch(es) will need a new teacher. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete teacher"
        onConfirm={() => {
          if (!deletingTeacher) return
          deleteTeacher(deletingTeacher.id)
          toast.success(`${deletingTeacher.name} deleted`)
        }}
      />
    </AdminPageFrame>
  )
}

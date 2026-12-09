import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Plus,
  Search,
  UserX,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { AdminKpiCards } from '@/components/admin/AdminKpiCards'
import { AdminPageFrame } from '@/components/admin/AdminPageFrame'
import { AdminPanelCard } from '@/components/admin/AdminPanelCard'
import { SectionHero } from '@/components/common/SectionHero'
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
import { downloadCsv } from '@/lib/download-csv'
import { StudentDetailDialog } from '@/features/sections/StudentDetailDialog'
import { MOCK_STUDENTS, type StudentRecord } from '@/features/sections/mock-data'
import {
  BLOCKS,
  PROGRAMMES,
  includesQuery,
  paginate,
} from '@/features/sections/shared'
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

const STATUS_PILL: Record<StudentRecord['status'], string> = {
  Active: 'bg-[#DDF3E4] text-[#1F6B43]',
  Irregular: 'bg-[#FEF3C7] text-[#92400E]',
  Dropped: 'bg-[#FEE2E2] text-[#B91C1C]',
}

const STATUS_DOT: Record<StudentRecord['status'], string> = {
  Active: 'bg-[#1F6B43]',
  Irregular: 'bg-[#D97706]',
  Dropped: 'bg-[#DC2626]',
}

function titleForProgramme(programme: string) {
  if (programme === 'Yoga') return 'Yoga Students'
  if (programme === 'Tuition') return 'Tuition Students'
  if (programme === 'SRC') return 'SRC Students'
  return 'Students'
}

function descriptionForProgramme(programme: string) {
  if (programme === 'Yoga') {
    return 'Yoga enrolment roster across centres, batches and attendance health.'
  }
  if (programme === 'Tuition') {
    return 'Tuition enrolment roster across blocks, batches and attendance.'
  }
  if (programme === 'SRC') {
    return 'SRC participant roster across blocks and community programmes.'
  }
  return 'Enrolment roster across Yoga, Tuition and SRC programmes.'
}

export function AdminStudentsPage() {
  const [students] = useState(MOCK_STUDENTS)
  const [search, setSearch] = useState('')
  const [programme, setProgramme] = useQueryFilter(
    'programme',
    'All programmes',
  )
  const [block, setBlock] = useState('All blocks')
  const [status, setStatus] = useState('All status')
  const [page, setPage] = useState(1)
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(
    null,
  )
  const [detailOpen, setDetailOpen] = useState(false)

  useEffect(() => {
    setPage(1)
  }, [programme])

  function openStudent(student: StudentRecord) {
    setSelectedStudent(student)
    setDetailOpen(true)
  }

  const filtered = useMemo(() => {
    return students.filter((row) => {
      if (programme !== 'All programmes' && row.programme !== programme)
        return false
      if (block !== 'All blocks' && row.block !== block) return false
      if (status !== 'All status' && row.status !== status) return false
      return includesQuery(search, row.name, row.batch, row.block)
    })
  }, [block, programme, search, status, students])

  const kpiSource = useMemo(() => {
    if (programme === 'All programmes') return students
    return students.filter((row) => row.programme === programme)
  }, [programme, students])

  const kpis = useMemo(() => {
    const active = kpiSource.filter((s) => s.status === 'Active').length
    const irregular = kpiSource.filter((s) => s.status === 'Irregular').length
    const dropped = kpiSource.filter((s) => s.status === 'Dropped').length
    return [
      {
        id: 'total',
        title: 'Total Students',
        value: String(kpiSource.length),
        hint: 'All enrolled students',
        icon: Users,
        accentClass: 'border-t-forest',
        iconClass: 'bg-[#E4EFE9] text-forest',
      },
      {
        id: 'active',
        title: 'Active',
        value: String(active),
        hint: 'Attending regularly',
        icon: CheckCircle2,
        accentClass: 'border-t-[#1F6B43]',
        iconClass: 'bg-[#DDF3E4] text-[#1F6B43]',
      },
      {
        id: 'irregular',
        title: 'Irregular',
        value: String(irregular),
        hint: 'Missing 2+ sessions',
        icon: AlertTriangle,
        accentClass: 'border-t-[#D97706]',
        iconClass: 'bg-[#FEF3C7] text-[#92400E]',
      },
      {
        id: 'dropped',
        title: 'Dropped',
        value: String(dropped),
        hint: 'Withdrawn / inactive',
        icon: UserX,
        accentClass: 'border-t-[#DC2626]',
        iconClass: 'bg-[#FEE2E2] text-[#DC2626]',
      },
    ]
  }, [kpiSource])

  const { page: safePage, total, rows } = paginate(filtered, page, PAGE_SIZE)

  function handleExport() {
    downloadCsv(
      'students.csv',
      ['Name', 'Programme', 'Block', 'Batch', 'Age', 'Attendance', 'Status'],
      filtered.map((row) => [
        row.name,
        row.programme,
        row.block,
        row.batch,
        String(row.age),
        row.attendance,
        row.status,
      ]),
    )
    toast.success('Students CSV exported')
  }

  return (
    <AdminPageFrame
      hero={
        <SectionHero
          title={titleForProgramme(programme)}
          description={descriptionForProgramme(programme)}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-lg border-border bg-card text-forest shadow-sm hover:bg-muted"
                onClick={handleExport}
              >
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Button
                type="button"
                className="h-10 rounded-lg"
                onClick={() =>
                  toast.success('Enrol flow will connect in Phase 11.2')
                }
              >
                <Plus className="h-4 w-4" />
                Enrol student
              </Button>
            </div>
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
                placeholder="Search student or batch"
                aria-label="Search student or batch"
                className={FILTER_INPUT}
              />
            </div>

            <div className="grid flex-1 gap-3 sm:grid-cols-3">
              <Select
                value={programme}
                onValueChange={(value) => {
                  setProgramme(value)
                  setPage(1)
                }}
              >
                <SelectTrigger
                  aria-label="Filter by programme"
                  className={FILTER_TRIGGER}
                >
                  <SelectValue placeholder="All programmes" />
                </SelectTrigger>
                <SelectContent>
                  {PROGRAMMES.map((option) => (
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
                  {['All status', 'Active', 'Irregular', 'Dropped'].map(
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
                title="No students found"
                description="Adjust filters to see enrolments."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                      Student
                    </TableHead>
                    <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                      Programme
                    </TableHead>
                    <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                      Block · Batch
                    </TableHead>
                    <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                      Age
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
                                  PROGRAMME_AVATAR[row.programme],
                                )}
                              >
                                {personInitials(row.name)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-semibold text-forest">
                              {row.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
                              PROGRAMME_PILL[row.programme],
                            )}
                          >
                            {row.programme}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-foreground">{row.block}</span>
                          <span className="text-muted-foreground">
                            {' '}
                            · {row.batch}
                          </span>
                        </TableCell>
                        <TableCell className="tabular-nums text-muted-foreground">
                          {row.age} yrs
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
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-8 rounded-lg border-border bg-card px-3 text-forest hover:bg-muted"
                            onClick={() => openStudent(row)}
                          >
                            View
                          </Button>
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

      <StudentDetailDialog
        open={detailOpen}
        student={selectedStudent}
        onOpenChange={setDetailOpen}
      />
    </AdminPageFrame>
  )
}

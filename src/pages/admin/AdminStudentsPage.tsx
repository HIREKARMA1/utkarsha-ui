import { useEffect, useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import { toast } from 'sonner'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { KpiStrip } from '@/components/common/KpiStrip'
import { ModuleToolbar } from '@/components/common/ModuleToolbar'
import { ModulePagination } from '@/components/common/ModulePagination'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { downloadCsv } from '@/lib/download-csv'
import { MOCK_STUDENTS, type StudentRecord } from '@/features/sections/mock-data'
import {
  BLOCKS,
  PROGRAMMES,
  includesQuery,
  paginate,
} from '@/features/sections/shared'
import { useQueryFilter } from '@/hooks/use-query-filter'
import type { StatusVariant } from '@/types'

const PAGE_SIZE = 6

const STATUS_VARIANT: Record<StudentRecord['status'], StatusVariant> = {
  Active: 'success',
  Irregular: 'warning',
  Dropped: 'destructive',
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

  useEffect(() => {
    setPage(1)
  }, [programme])

  const filtered = useMemo(() => {
    return students.filter((row) => {
      if (programme !== 'All programmes' && row.programme !== programme)
        return false
      if (block !== 'All blocks' && row.block !== block) return false
      if (status !== 'All status' && row.status !== status) return false
      return includesQuery(search, row.name, row.batch, row.block)
    })
  }, [block, programme, search, status, students])

  const { page: safePage, total, rows } = paginate(filtered, page, PAGE_SIZE)

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Students"
          description="Enrolment roster across Yoga, Tuition and SRC programmes."
          actions={
            <Button
              type="button"
              variant="secondary"
              className="border-white/10 bg-white/10 text-white hover:bg-white/15 hover:text-white"
              onClick={() => {
                downloadCsv(
                  'students.csv',
                  ['Name', 'Programme', 'Block', 'Batch', 'Status'],
                  filtered.map((row) => [
                    row.name,
                    row.programme,
                    row.block,
                    row.batch,
                    row.status,
                  ]),
                )
                toast.success('Students CSV exported')
              }}
            >
              <Download className="h-4 w-4" />
              Export
            </Button>
          }
        />
      }
    >
      <SectionCard>
        <KpiStrip
          items={[
            { label: 'Total students', value: students.length },
            {
              label: 'Active',
              value: students.filter((s) => s.status === 'Active').length,
              tone: 'teal',
            },
            {
              label: 'Irregular',
              value: students.filter((s) => s.status === 'Irregular').length,
              tone: 'amber',
            },
            {
              label: 'Dropped',
              value: students.filter((s) => s.status === 'Dropped').length,
              tone: 'danger',
            },
          ]}
        />
        <ModuleToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value)
            setPage(1)
          }}
          searchPlaceholder="Search student or batch"
          filters={[
            {
              id: 'programme',
              label: 'Programme',
              value: programme,
              onChange: (value) => {
                setProgramme(value)
                setPage(1)
              },
              options: PROGRAMMES.map((value) => ({ label: value, value })),
            },
            {
              id: 'block',
              label: 'Block',
              value: block,
              onChange: (value) => {
                setBlock(value)
                setPage(1)
              },
              options: BLOCKS.map((value) => ({ label: value, value })),
            },
            {
              id: 'status',
              label: 'Status',
              value: status,
              onChange: (value) => {
                setStatus(value)
                setPage(1)
              },
              options: ['All status', 'Active', 'Irregular', 'Dropped'].map(
                (value) => ({ label: value, value }),
              ),
            },
          ]}
        />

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
                  <TableHead className="bg-muted/60">Student</TableHead>
                  <TableHead className="bg-muted/60">Programme</TableHead>
                  <TableHead className="bg-muted/60">Block · Batch</TableHead>
                  <TableHead className="bg-muted/60">Age</TableHead>
                  <TableHead className="bg-muted/60">Attendance</TableHead>
                  <TableHead className="bg-muted/60">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-semibold">{row.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.programme}
                    </TableCell>
                    <TableCell>
                      {row.block}
                      <span className="text-muted-foreground"> · {row.batch}</span>
                    </TableCell>
                    <TableCell className="tabular-nums">{row.age}</TableCell>
                    <TableCell className="tabular-nums text-teal">
                      {row.attendance}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={row.status}
                        variant={STATUS_VARIANT[row.status]}
                      />
                    </TableCell>
                  </TableRow>
                ))}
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
      </SectionCard>
    </SectionShell>
  )
}

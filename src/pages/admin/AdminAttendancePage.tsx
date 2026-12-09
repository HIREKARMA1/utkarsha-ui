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
import {
  MOCK_ATTENDANCE,
  type AttendanceRecord,
} from '@/features/sections/mock-data'
import { BLOCKS, includesQuery, paginate } from '@/features/sections/shared'
import { useQueryFilter } from '@/hooks/use-query-filter'
import type { StatusVariant } from '@/types'

const PAGE_SIZE = 6

const STATUS_VARIANT: Record<AttendanceRecord['status'], StatusVariant> = {
  Submitted: 'success',
  Pending: 'warning',
  Late: 'destructive',
}

export function AdminAttendancePage() {
  const [rowsData] = useState(MOCK_ATTENDANCE)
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
    return rowsData.filter((row) => {
      if (programme !== 'All programmes' && row.programme !== programme)
        return false
      if (block !== 'All blocks' && row.block !== block) return false
      if (status !== 'All status' && row.status !== status) return false
      return includesQuery(search, row.batch, row.block, row.date)
    })
  }, [block, programme, rowsData, search, status])

  const { page: safePage, total, rows } = paginate(filtered, page, PAGE_SIZE)

  const submitted = rowsData.filter((r) => r.status === 'Submitted').length
  const pending = rowsData.filter((r) => r.status === 'Pending').length

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Attendance"
          description="Daily attendance submissions by batch with completion status."
          actions={
            <Button
              type="button"
              variant="secondary"
              className="border-white/10 bg-white/10 text-white hover:bg-white/15 hover:text-white"
              onClick={() => {
                downloadCsv(
                  'attendance.csv',
                  ['Date', 'Batch', 'Programme', 'Present', 'Total', 'Status'],
                  filtered.map((row) => [
                    row.date,
                    row.batch,
                    row.programme,
                    row.present,
                    row.total,
                    row.status,
                  ]),
                )
                toast.success('Attendance CSV exported')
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
            { label: 'Records', value: rowsData.length },
            { label: 'Submitted', value: submitted, tone: 'teal' },
            { label: 'Pending', value: pending, tone: 'amber' },
            {
              label: 'Late',
              value: rowsData.filter((r) => r.status === 'Late').length,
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
          searchPlaceholder="Search batch or date"
          filters={[
            {
              id: 'programme',
              label: 'Programme',
              value: programme,
              onChange: (value) => {
                setProgramme(value)
                setPage(1)
              },
              options: ['All programmes', 'Yoga', 'Tuition'].map((value) => ({
                label: value,
                value,
              })),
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
              options: ['All status', 'Submitted', 'Pending', 'Late'].map(
                (value) => ({ label: value, value }),
              ),
            },
          ]}
        />

        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No attendance records"
              description="No rows match the current filters."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="bg-muted/60">Date</TableHead>
                  <TableHead className="bg-muted/60">Batch</TableHead>
                  <TableHead className="bg-muted/60">Programme</TableHead>
                  <TableHead className="bg-muted/60">Block</TableHead>
                  <TableHead className="bg-muted/60">Present</TableHead>
                  <TableHead className="bg-muted/60">Rate</TableHead>
                  <TableHead className="bg-muted/60">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.date}</TableCell>
                    <TableCell className="font-semibold">{row.batch}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.programme}
                    </TableCell>
                    <TableCell>{row.block}</TableCell>
                    <TableCell className="tabular-nums">
                      {row.present}/{row.total}
                    </TableCell>
                    <TableCell className="tabular-nums text-teal">
                      {row.rate}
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

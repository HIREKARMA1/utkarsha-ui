import { useEffect, useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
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
import { MOCK_BATCHES, type BatchRecord } from '@/features/sections/mock-data'
import { BLOCKS, includesQuery, paginate } from '@/features/sections/shared'
import { useQueryFilter } from '@/hooks/use-query-filter'
import type { StatusVariant } from '@/types'

const PAGE_SIZE = 6

const STATUS_VARIANT: Record<BatchRecord['status'], StatusVariant> = {
  Running: 'success',
  Scheduled: 'info',
  Paused: 'warning',
}

export function AdminBatchesPage() {
  const [batches] = useState(MOCK_BATCHES)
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
    return batches.filter((row) => {
      if (programme !== 'All programmes' && row.programme !== programme)
        return false
      if (block !== 'All blocks' && row.block !== block) return false
      if (status !== 'All status' && row.status !== status) return false
      return includesQuery(search, row.name, row.teacher, row.block)
    })
  }, [batches, block, programme, search, status])

  const { page: safePage, total, rows } = paginate(filtered, page, PAGE_SIZE)

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Batches"
          description="Running, scheduled and paused batches across the programme."
          actions={
            <Button
              type="button"
              onClick={() => toast.success('Batch creator will connect in Phase 11.2')}
            >
              <Plus className="h-4 w-4" />
              Create batch
            </Button>
          }
        />
      }
    >
      <SectionCard>
        <KpiStrip
          items={[
            { label: 'Total batches', value: batches.length },
            {
              label: 'Running',
              value: batches.filter((b) => b.status === 'Running').length,
              tone: 'teal',
            },
            {
              label: 'Scheduled',
              value: batches.filter((b) => b.status === 'Scheduled').length,
            },
            {
              label: 'Paused',
              value: batches.filter((b) => b.status === 'Paused').length,
              tone: 'amber',
            },
          ]}
        />
        <ModuleToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value)
            setPage(1)
          }}
          searchPlaceholder="Search batch or teacher"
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
              options: ['All status', 'Running', 'Scheduled', 'Paused'].map(
                (value) => ({ label: value, value }),
              ),
            },
          ]}
        />

        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No batches found"
              description="Try clearing filters to see all batches."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="bg-muted/60">Batch</TableHead>
                  <TableHead className="bg-muted/60">Programme</TableHead>
                  <TableHead className="bg-muted/60">Teacher</TableHead>
                  <TableHead className="bg-muted/60">Block</TableHead>
                  <TableHead className="bg-muted/60">Students</TableHead>
                  <TableHead className="bg-muted/60">Schedule</TableHead>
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
                    <TableCell>{row.teacher}</TableCell>
                    <TableCell>{row.block}</TableCell>
                    <TableCell className="tabular-nums">{row.students}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.schedule}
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

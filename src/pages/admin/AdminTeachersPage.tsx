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
import { MOCK_TEACHERS, type TeacherRecord } from '@/features/sections/mock-data'
import { BLOCKS, includesQuery, paginate } from '@/features/sections/shared'
import { useQueryFilter } from '@/hooks/use-query-filter'
import type { StatusVariant } from '@/types'

const PAGE_SIZE = 6

const STATUS_VARIANT: Record<TeacherRecord['status'], StatusVariant> = {
  Active: 'success',
  'On leave': 'warning',
  Inactive: 'muted',
}

export function AdminTeachersPage() {
  const [teachers] = useState(MOCK_TEACHERS)
  const [search, setSearch] = useState('')
  const [type, setType] = useQueryFilter('type', 'All types')
  const [block, setBlock] = useState('All blocks')
  const [status, setStatus] = useState('All status')
  const [page, setPage] = useState(1)

  useEffect(() => {
    setPage(1)
  }, [type])

  const filtered = useMemo(() => {
    return teachers.filter((row) => {
      if (type !== 'All types' && row.type !== type) return false
      if (block !== 'All blocks' && row.block !== block) return false
      if (status !== 'All status' && row.status !== status) return false
      return includesQuery(search, row.name, row.block, row.type)
    })
  }, [block, search, status, teachers, type])

  const { page: safePage, total, rows } = paginate(filtered, page, PAGE_SIZE)

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Teachers"
          description="Yoga and tuition instructors assigned across blocks and batches."
          actions={
            <Button
              type="button"
              onClick={() => toast.success('Invite flow will connect in Phase 11.2')}
            >
              <Plus className="h-4 w-4" />
              Invite teacher
            </Button>
          }
        />
      }
    >
      <SectionCard>
        <KpiStrip
          items={[
            { label: 'Total teachers', value: teachers.length },
            {
              label: 'Yoga',
              value: teachers.filter((t) => t.type === 'Yoga').length,
              tone: 'teal',
            },
            {
              label: 'Tuition',
              value: teachers.filter((t) => t.type === 'Tuition').length,
            },
            {
              label: 'On leave',
              value: teachers.filter((t) => t.status === 'On leave').length,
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
          searchPlaceholder="Search teacher or block"
          filters={[
            {
              id: 'type',
              label: 'Type',
              value: type,
              onChange: (value) => {
                setType(value)
                setPage(1)
              },
              options: ['All types', 'Yoga', 'Tuition'].map((value) => ({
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
              options: ['All status', 'Active', 'On leave', 'Inactive'].map(
                (value) => ({ label: value, value }),
              ),
            },
          ]}
        />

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
                  <TableHead className="bg-muted/60">Teacher</TableHead>
                  <TableHead className="bg-muted/60">Type</TableHead>
                  <TableHead className="bg-muted/60">Block</TableHead>
                  <TableHead className="bg-muted/60">Batches</TableHead>
                  <TableHead className="bg-muted/60">Students</TableHead>
                  <TableHead className="bg-muted/60">Attendance</TableHead>
                  <TableHead className="bg-muted/60">Status</TableHead>
                  <TableHead className="bg-muted/60 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-semibold">{row.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.type}
                    </TableCell>
                    <TableCell>{row.block}</TableCell>
                    <TableCell className="tabular-nums">{row.batches}</TableCell>
                    <TableCell className="tabular-nums">{row.students}</TableCell>
                    <TableCell className="tabular-nums text-teal">
                      {row.attendance}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={row.status}
                        variant={STATUS_VARIANT[row.status]}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <button
                        type="button"
                        className="text-sm font-medium text-primary hover:underline"
                        onClick={() => toast.message(`Opened ${row.name}`)}
                      >
                        View
                      </button>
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

import { useEffect, useMemo, useState } from 'react'
import {
  CalendarClock,
  Clock3,
  Layers,
  PauseCircle,
  PlayCircle,
  Plus,
  Search,
  UserRound,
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
import { BatchDetailDialog } from '@/features/sections/BatchDetailDialog'
import { MOCK_BATCHES, type BatchRecord } from '@/features/sections/mock-data'
import { BLOCKS, includesQuery, paginate } from '@/features/sections/shared'
import { useQueryFilter } from '@/hooks/use-query-filter'
import {
  FILTER_INPUT,
  FILTER_TRIGGER,
  personInitials,
  PROGRAMME_AVATAR,
  PROGRAMME_PILL,
} from '@/lib/admin-ui'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 6

const STATUS_PILL: Record<BatchRecord['status'], string> = {
  Running: 'bg-[#DDF3E4] text-[#1F6B43]',
  Scheduled: 'bg-[#E0E7FF] text-[#3730A3]',
  Paused: 'bg-[#FEF3C7] text-[#92400E]',
}

const STATUS_DOT: Record<BatchRecord['status'], string> = {
  Running: 'bg-[#1F6B43]',
  Scheduled: 'bg-[#4338CA]',
  Paused: 'bg-[#D97706]',
}

function titleForProgramme(programme: string) {
  if (programme === 'Yoga') return 'Yoga Classes'
  if (programme === 'Tuition') return 'Tuition Classes'
  return 'Batches'
}

function descriptionForProgramme(programme: string) {
  if (programme === 'Yoga') {
    return 'Manage yoga session batches, schedules and teacher assignments.'
  }
  if (programme === 'Tuition') {
    return 'Manage tuition class batches across blocks and teachers.'
  }
  return 'Running, scheduled and paused batches across the programme.'
}

export function AdminBatchesPage() {
  const [batches, setBatches] = useState(MOCK_BATCHES)
  const [search, setSearch] = useState('')
  const [programme, setProgramme] = useQueryFilter(
    'programme',
    'All programmes',
  )
  const [block, setBlock] = useState('All blocks')
  const [status, setStatus] = useState('All status')
  const [page, setPage] = useState(1)
  const [selectedBatch, setSelectedBatch] = useState<BatchRecord | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  useEffect(() => {
    setPage(1)
  }, [programme])

  function openBatch(batch: BatchRecord) {
    setSelectedBatch(batch)
    setDetailOpen(true)
  }

  function resumeBatch(batch: BatchRecord) {
    setBatches((current) =>
      current.map((item) =>
        item.id === batch.id ? { ...item, status: 'Running' } : item,
      ),
    )
    setSelectedBatch((current) =>
      current?.id === batch.id ? { ...current, status: 'Running' } : current,
    )
    toast.success(`${batch.name} resumed`)
  }

  const filtered = useMemo(() => {
    return batches.filter((row) => {
      if (programme !== 'All programmes' && row.programme !== programme)
        return false
      if (block !== 'All blocks' && row.block !== block) return false
      if (status !== 'All status' && row.status !== status) return false
      return includesQuery(search, row.name, row.teacher, row.block)
    })
  }, [batches, block, programme, search, status])

  const kpiSource = useMemo(() => {
    if (programme === 'All programmes') return batches
    return batches.filter((row) => row.programme === programme)
  }, [batches, programme])

  const kpis = useMemo(() => {
    const running = kpiSource.filter((b) => b.status === 'Running').length
    const scheduled = kpiSource.filter((b) => b.status === 'Scheduled').length
    const paused = kpiSource.filter((b) => b.status === 'Paused').length
    return [
      {
        id: 'total',
        title: 'Total Batches',
        value: String(kpiSource.length),
        icon: Layers,
        accentClass: 'border-t-teal',
        iconClass: 'bg-[#E4EFE9] text-teal',
      },
      {
        id: 'running',
        title: 'Running',
        value: String(running),
        icon: PlayCircle,
        accentClass: 'border-t-[#1F6B43]',
        iconClass: 'bg-[#DDF3E4] text-[#1F6B43]',
      },
      {
        id: 'scheduled',
        title: 'Scheduled',
        value: String(scheduled),
        icon: CalendarClock,
        accentClass: 'border-t-[#4338CA]',
        iconClass: 'bg-[#E0E7FF] text-[#3730A3]',
      },
      {
        id: 'paused',
        title: 'Paused',
        value: String(paused),
        icon: PauseCircle,
        accentClass: 'border-t-[#D97706]',
        iconClass: 'bg-[#FEF3C7] text-[#92400E]',
      },
    ]
  }, [kpiSource])

  const { page: safePage, total, rows } = paginate(filtered, page, PAGE_SIZE)

  return (
    <AdminPageFrame
      hero={
        <SectionHero
          title={titleForProgramme(programme)}
          description={descriptionForProgramme(programme)}
        />
      }
    >
      <AdminKpiCards items={kpis} />

      <AdminPanelCard
        header={
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl font-semibold text-forest">
                  Batches
                </h2>
                <p className="text-sm text-muted-foreground">
                  Running, scheduled and paused batches across the programme.
                </p>
              </div>
              <Button
                type="button"
                className="h-10 shrink-0 rounded-lg"
                onClick={() =>
                  toast.success('Batch creator will connect in Phase 11.2')
                }
              >
                <Plus className="h-4 w-4" />
                Create batch
              </Button>
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value)
                    setPage(1)
                  }}
                  placeholder="Search batch or teacher"
                  aria-label="Search batch or teacher"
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
                    {['All programmes', 'Yoga', 'Tuition'].map((option) => (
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
                    {['All status', 'Running', 'Scheduled', 'Paused'].map(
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
          </>
        }
      >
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
                  <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                    Batch
                  </TableHead>
                  <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                    Programme
                  </TableHead>
                  <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                    Teacher
                  </TableHead>
                  <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                    Block
                  </TableHead>
                  <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                    Students
                  </TableHead>
                  <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                    Schedule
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
                {rows.map((row) => (
                  <TableRow key={row.id} className="hover:bg-muted/30">
                    <TableCell className="font-semibold text-forest">
                      {row.name}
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
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarFallback
                            className={cn(
                              'text-xs font-semibold',
                              PROGRAMME_AVATAR[row.programme],
                            )}
                          >
                            {personInitials(row.teacher)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-foreground">
                          {row.teacher}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.block}
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5 tabular-nums text-muted-foreground">
                        <UserRound className="h-3.5 w-3.5 text-teal" />
                        {row.students}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <Clock3 className="h-3.5 w-3.5 text-teal" />
                        {row.schedule}
                      </span>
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
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-8 rounded-lg border-border bg-card px-3 text-forest hover:bg-muted"
                          onClick={() => openBatch(row)}
                        >
                          View
                        </Button>
                        {row.status === 'Paused' ? (
                          <Button
                            type="button"
                            size="sm"
                            className="h-8 rounded-lg bg-gold px-3 text-gold-foreground hover:bg-gold/90"
                            onClick={() => resumeBatch(row)}
                          >
                            Resume
                          </Button>
                        ) : null}
                      </div>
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
      </AdminPanelCard>

      <BatchDetailDialog
        open={detailOpen}
        batch={selectedBatch}
        onOpenChange={setDetailOpen}
        onResume={(batch) => {
          resumeBatch(batch)
          setDetailOpen(false)
        }}
      />
    </AdminPageFrame>
  )
}

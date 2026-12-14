import { useEffect, useMemo, useState } from 'react'
import {
  Bell,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Download,
  ExternalLink,
  Eye,
  ImageOff,
  MoreHorizontal,
  Search,
  XCircle,
  type LucideIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { AdminKpiCards } from '@/components/admin/AdminKpiCards'
import { AdminPageFrame } from '@/components/admin/AdminPageFrame'
import { AdminPanelCard } from '@/components/admin/AdminPanelCard'
import { SectionHero } from '@/components/common/SectionHero'
import { EmptyState } from '@/components/common/EmptyState'
import { ModulePagination } from '@/components/common/ModulePagination'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import type {
  AttendanceRecord,
  PhotoVerificationStatus,
} from '@/features/sections/mock-data'
import {
  setPhotoStatus,
  useAttendanceRecords,
} from '@/features/attendance/attendance-store'
import { AttendancePhotoDialog } from '@/features/attendance/AttendancePhotoDialog'
import { AttendancePhotoPanel } from '@/features/attendance/AttendancePhotoPanel'
import { BLOCKS, includesQuery, paginate } from '@/features/sections/shared'
import { useMediaQuery } from '@/hooks/use-media-query'
import { useQueryFilter } from '@/hooks/use-query-filter'
import {
  attendanceBarClass,
  FILTER_INPUT,
  FILTER_TRIGGER,
  parsePercent,
  PROGRAMME_PILL,
} from '@/lib/admin-ui'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 6

const DESKTOP_QUERY = '(min-width: 1536px)'

const HEAD_CLASS =
  'h-11 bg-muted/40 px-4 text-xs font-semibold tracking-wide whitespace-nowrap text-muted-foreground uppercase first:pl-6 last:pr-6'

const HIDE_SCROLLBAR = '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden'

const CELL_CLASS = 'px-4 py-3.5 first:pl-6 last:pr-6'

const STATUS_PILL: Record<AttendanceRecord['status'], string> = {
  Submitted: 'bg-[#DDF3E4] text-[#1F6B43]',
  Pending: 'bg-[#FEF3C7] text-[#92400E]',
  Late: 'bg-[#FEE2E2] text-[#B91C1C]',
}

const STATUS_DOT: Record<AttendanceRecord['status'], string> = {
  Submitted: 'bg-[#1F6B43]',
  Pending: 'bg-[#D97706]',
  Late: 'bg-[#DC2626]',
}

interface PhotoMeta {
  label: string
  tone: string
  icon: LucideIcon
}

const PHOTO_META: Record<PhotoVerificationStatus, PhotoMeta> = {
  Pending: {
    label: 'To review',
    tone: 'border-[#F5D58A] bg-[#FFF8E6] text-[#92400E]',
    icon: Camera,
  },
  Verified: {
    label: 'Verified',
    tone: 'border-[#BFE3CC] bg-[#F0FAF3] text-[#1F6B43]',
    icon: CheckCircle2,
  },
  Rejected: {
    label: 'Rejected',
    tone: 'border-[#F8C4C4] bg-[#FEF2F2] text-[#B91C1C]',
    icon: XCircle,
  },
}

const NO_PHOTO_META: PhotoMeta = {
  label: 'No photo',
  tone: 'border-border bg-muted/40 text-muted-foreground',
  icon: ImageOff,
}

const PILL =
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold'

const ACTION_BUTTON =
  'h-8 w-[8.5rem] justify-center rounded-lg px-3 text-xs font-semibold shadow-sm'

const ACTION_OUTLINE = cn(
  ACTION_BUTTON,
  'border-border bg-card text-forest hover:bg-muted',
)

const ACTION_PRIMARY = cn(
  ACTION_BUTTON,
  'bg-forest text-white hover:bg-forest/90',
)

function titleForProgramme(programme: string) {
  if (programme === 'Tuition') return 'Tuition Attendance'
  if (programme === 'Yoga') return 'Yoga Attendance'
  return 'Attendance'
}

export function AdminAttendancePage() {
  const rowsData = useAttendanceRecords()
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const [search, setSearch] = useState('')
  const [programme, setProgramme] = useQueryFilter(
    'programme',
    'All programmes',
  )
  const [block, setBlock] = useState('All blocks')
  const [status, setStatus] = useState('All status')
  const [page, setPage] = useState(1)
  const [reviewId, setReviewId] = useState<string | null>(null)
  const reviewRecord =
    rowsData.find((row) => row.id === reviewId && row.photoUrl) ?? null

  useEffect(() => {
    setPage(1)
  }, [programme])

  const handlePhotoStatus = (id: string, next: PhotoVerificationStatus) => {
    try {
      setPhotoStatus(id, next)
    } catch {
      toast.error('Could not update photo status')
      return
    }
    toast.success(
      next === 'Verified'
        ? 'Photo approved'
        : next === 'Rejected'
          ? 'Photo rejected'
          : 'Photo reset to pending',
    )
  }

  const sendReminder = (row: AttendanceRecord) => {
    toast.success(
      `Reminder sent${row.teacher ? ` to ${row.teacher}` : ''} for ${row.batch}`,
    )
  }

  const filtered = useMemo(() => {
    return rowsData.filter((row) => {
      if (programme !== 'All programmes' && row.programme !== programme)
        return false
      if (block !== 'All blocks' && row.block !== block) return false
      if (status !== 'All status' && row.status !== status) return false
      return includesQuery(search, row.batch, row.block, row.date, row.teacher)
    })
  }, [block, programme, rowsData, search, status])

  const kpis = useMemo(() => {
    const source =
      programme === 'All programmes'
        ? rowsData
        : rowsData.filter((row) => row.programme === programme)
    const submitted = source.filter((r) => r.status === 'Submitted').length
    const late = source.filter((r) => r.status === 'Late').length
    const pending = source.filter((r) => r.status === 'Pending').length
    const photosToReview = source.filter(
      (r) => r.photoUrl && (r.photoStatus ?? 'Pending') === 'Pending',
    ).length
    return [
      {
        id: 'records',
        title: 'Total Records',
        value: String(source.length),
        hint: `${late} submitted late`,
        icon: ClipboardList,
        accentClass: 'border-t-forest',
        iconClass: 'bg-[#E4EFE9] text-forest',
      },
      {
        id: 'submitted',
        title: 'Submitted',
        value: String(submitted),
        hint: 'On time submissions',
        icon: CheckCircle2,
        accentClass: 'border-t-[#1F6B43]',
        iconClass: 'bg-[#DDF3E4] text-[#1F6B43]',
      },
      {
        id: 'pending',
        title: 'Pending',
        value: String(pending),
        hint: 'Not yet submitted',
        icon: Clock3,
        accentClass: 'border-t-[#D97706]',
        iconClass: 'bg-[#FEF3C7] text-[#92400E]',
      },
      {
        id: 'photos',
        title: 'Photos to Verify',
        value: String(photosToReview),
        hint: 'Awaiting admin review',
        icon: Camera,
        accentClass: 'border-t-teal',
        iconClass: 'bg-[#E0F2F1] text-teal',
      },
    ]
  }, [programme, rowsData])

  const { page: safePage, total, rows } = paginate(filtered, page, PAGE_SIZE)
  const showProgramme = programme === 'All programmes'
  const showPanel = isDesktop && reviewRecord !== null
  const compact = showPanel

  return (
    <AdminPageFrame
      hero={
        <SectionHero
          title={titleForProgramme(programme)}
          description="Daily attendance submissions by batch, with class photos uploaded by teachers for verification."
          actions={
            <Button
              type="button"
              variant="outline"
              className="h-10 shrink-0 rounded-lg border-forest/30 bg-card font-semibold text-forest hover:bg-muted"
              onClick={() => {
                downloadCsv(
                  'attendance.csv',
                  [
                    'Date',
                    'Batch',
                    'Teacher',
                    'Programme',
                    'Block',
                    'Present',
                    'Total',
                    'Status',
                    'Photo',
                  ],
                  filtered.map((row) => [
                    row.date,
                    row.batch,
                    row.teacher ?? '',
                    row.programme,
                    row.block,
                    row.present,
                    row.total,
                    row.status,
                    row.photoUrl ? (row.photoStatus ?? 'Pending') : 'None',
                  ]),
                )
                toast.success('Attendance CSV exported')
              }}
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          }
        />
      }
    >
      <div
        className={cn(
          'grid gap-5',
          showPanel &&
            '2xl:sticky 2xl:top-[5.25rem] 2xl:h-[calc(100vh-6.5rem)] 2xl:grid-cols-[minmax(0,1fr)_22rem]',
        )}
      >
        <div
          className={cn(
            'min-w-0',
            showPanel && cn('2xl:h-full 2xl:overflow-y-auto', HIDE_SCROLLBAR),
          )}
        >
          <AdminKpiCards
            items={kpis.map((item) => ({
              ...item,
              titleClassName: 'font-medium tracking-wide uppercase',
            }))}
          />

          <AdminPanelCard
            header={
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="relative w-full lg:max-w-xs">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value)
                      setPage(1)
                    }}
                    placeholder="Search batch, teacher or date"
                    aria-label="Search batch, teacher or date"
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
                      {['All status', 'Submitted', 'Pending', 'Late'].map(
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
                  title="No attendance records"
                  description="No rows match the current filters."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className={HEAD_CLASS}>Date</TableHead>
                      <TableHead className={HEAD_CLASS}>Batch</TableHead>
                      {showProgramme ? (
                        <TableHead className={HEAD_CLASS}>Programme</TableHead>
                      ) : null}
                      {compact ? null : (
                        <TableHead className={HEAD_CLASS}>Block</TableHead>
                      )}
                      <TableHead className={cn('w-48', HEAD_CLASS)}>
                        Attendance
                      </TableHead>
                      <TableHead className={HEAD_CLASS}>Status</TableHead>
                      {compact ? null : (
                        <TableHead className={HEAD_CLASS}>Class photo</TableHead>
                      )}
                      <TableHead className={cn('w-px text-right', HEAD_CLASS)}>
                        Action
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((row) => {
                      const rate = parsePercent(row.rate)
                      const photoStatus = row.photoStatus ?? 'Pending'
                      const isSelected = row.id === reviewRecord?.id
                      const photoMeta = row.photoUrl
                        ? PHOTO_META[photoStatus]
                        : NO_PHOTO_META
                      return (
                        <TableRow
                          key={row.id}
                          aria-selected={isSelected}
                          className={cn(
                            'hover:bg-muted/30',
                            isSelected &&
                              'bg-[#FFF8E6] shadow-[inset_3px_0_0_#E0A526] hover:bg-[#FFF8E6]',
                          )}
                        >
                          <TableCell
                            className={cn(
                              CELL_CLASS,
                              'whitespace-nowrap text-muted-foreground',
                            )}
                          >
                            {row.date}
                          </TableCell>
                          <TableCell className={cn(CELL_CLASS, 'min-w-[10rem]')}>
                            <p className="font-semibold whitespace-nowrap text-forest">
                              {row.batch}
                            </p>
                            <p className="mt-0.5 text-xs whitespace-nowrap text-muted-foreground">
                              {row.teacher ?? 'Teacher not assigned'}
                            </p>
                          </TableCell>
                          {showProgramme ? (
                            <TableCell className={CELL_CLASS}>
                              <span
                                className={cn(
                                  'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
                                  PROGRAMME_PILL[row.programme],
                                )}
                              >
                                {row.programme}
                              </span>
                            </TableCell>
                          ) : null}
                          {compact ? null : (
                            <TableCell
                              className={cn(CELL_CLASS, 'text-muted-foreground')}
                            >
                              {row.block}
                            </TableCell>
                          )}
                          <TableCell className={CELL_CLASS}>
                            {row.status === 'Pending' ? (
                              <div>
                                <p className="text-sm font-semibold text-[#B45309]">
                                  Not marked
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  {row.total} students enrolled
                                </p>
                              </div>
                            ) : (
                              <div className="w-40 space-y-1.5">
                                <div className="flex items-baseline justify-between gap-2">
                                  <span className="text-sm font-semibold tabular-nums text-forest">
                                    {row.present}
                                    <span className="font-normal text-muted-foreground">
                                      {' '}
                                      / {row.total}
                                    </span>
                                  </span>
                                  <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                                    {row.rate}
                                  </span>
                                </div>
                                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                                  <div
                                    className={attendanceBarClass(rate)}
                                    style={{ width: `${rate}%` }}
                                  />
                                </div>
                              </div>
                            )}
                          </TableCell>
                          <TableCell className={CELL_CLASS}>
                            <span className={cn(PILL, STATUS_PILL[row.status])}>
                              <span
                                className={cn(
                                  'h-1.5 w-1.5 rounded-full',
                                  STATUS_DOT[row.status],
                                )}
                              />
                              {row.status}
                            </span>
                          </TableCell>
                          {compact ? null : (
                            <TableCell className={CELL_CLASS}>
                              <span
                                className={cn(PILL, 'border', photoMeta.tone)}
                              >
                                <photoMeta.icon className="h-3.5 w-3.5" />
                                {photoMeta.label}
                              </span>
                            </TableCell>
                          )}
                          <TableCell className={CELL_CLASS}>
                            <div className="flex items-center justify-end gap-2">
                              {row.photoUrl ? (
                                photoStatus === 'Pending' ? (
                                  <Button
                                    type="button"
                                    className={ACTION_PRIMARY}
                                    onClick={() => setReviewId(row.id)}
                                  >
                                    <Camera className="h-3.5 w-3.5" />
                                    Verify Photo
                                  </Button>
                                ) : (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    className={ACTION_OUTLINE}
                                    onClick={() => setReviewId(row.id)}
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                    View Photo
                                  </Button>
                                )
                              ) : row.status === 'Pending' ? (
                                <Button
                                  type="button"
                                  variant="outline"
                                  className={ACTION_OUTLINE}
                                  onClick={() => sendReminder(row)}
                                >
                                  <Bell className="h-3.5 w-3.5" />
                                  Send Reminder
                                </Button>
                              ) : (
                                <span
                                  aria-hidden
                                  className="w-[8.5rem] text-center text-xs text-muted-foreground"
                                >
                                  —
                                </span>
                              )}
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    aria-label={`More actions for ${row.batch}`}
                                    className="h-8 w-8 rounded-lg border-border bg-card shadow-sm"
                                  >
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {row.photoUrl ? (
                                    <>
                                      <DropdownMenuItem
                                        onSelect={() => setReviewId(row.id)}
                                      >
                                        <Camera className="h-4 w-4" />
                                        Review photo
                                      </DropdownMenuItem>
                                      <DropdownMenuItem asChild>
                                        <a
                                          href={row.photoUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                        >
                                          <ExternalLink className="h-4 w-4" />
                                          Open full photo
                                        </a>
                                      </DropdownMenuItem>
                                    </>
                                  ) : null}
                                  <DropdownMenuItem
                                    onSelect={() => sendReminder(row)}
                                  >
                                    <Bell className="h-4 w-4" />
                                    Send reminder
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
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
        </div>

        {showPanel && reviewRecord ? (
          <AttendancePhotoPanel
            record={reviewRecord}
            onClose={() => setReviewId(null)}
            onStatusChange={handlePhotoStatus}
            className={cn('2xl:h-full 2xl:overflow-y-auto', HIDE_SCROLLBAR)}
          />
        ) : null}
      </div>

      <AttendancePhotoDialog
        record={isDesktop ? null : reviewRecord}
        onOpenChange={(open) => {
          if (!open) setReviewId(null)
        }}
        onStatusChange={handlePhotoStatus}
      />
    </AdminPageFrame>
  )
}

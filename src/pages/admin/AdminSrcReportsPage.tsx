import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  RotateCcw,
  Search,
  UserPlus,
  UsersRound,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { AdminKpiCards } from '@/components/admin/AdminKpiCards'
import { AdminPageFrame } from '@/components/admin/AdminPageFrame'
import { AdminPanelCard } from '@/components/admin/AdminPanelCard'
import { EmptyState } from '@/components/common/EmptyState'
import { ModulePagination } from '@/components/common/ModulePagination'
import { SectionHero } from '@/components/common/SectionHero'
import { PopupPanel } from '@/components/common/PopupPanel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { daysAgoIso, formatIsoDate, todayIso } from '@/features/src-work/dates'
import {
  reviewSrcReport,
  useSrcMembers,
  useSrcReports,
} from '@/features/src-work/src-store'
import {
  PILL,
  REPORT_STATUS_LABEL,
  REPORT_STATUS_PILL,
  schemeBreakdown,
  TEXTAREA,
} from '@/features/src-work/src-ui'
import { SrcReportDetail } from '@/features/src-work/SrcReportDetail'
import type { SrcEodReport } from '@/features/src-work/types'
import { includesQuery, paginate } from '@/features/sections/shared'
import { useQueryFilter } from '@/hooks/use-query-filter'
import { downloadCsv } from '@/lib/download-csv'
import { FILTER_INPUT, FILTER_TRIGGER, personInitials } from '@/lib/admin-ui'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 8
const ALL_MEMBERS = 'All SRC members'
const DATE_OPTIONS = ['All dates', 'Today', 'Yesterday', 'Last 7 days'] as const

const HEAD =
  'h-11 bg-muted/40 px-4 text-xs font-semibold tracking-wide whitespace-nowrap text-muted-foreground uppercase first:pl-6 last:pr-6'
const CELL = 'px-4 py-3.5 first:pl-6 last:pr-6'

function inDateRange(date: string, range: string) {
  if (range === 'Today') return date === todayIso()
  if (range === 'Yesterday') return date === daysAgoIso(1)
  if (range === 'Last 7 days') return date >= daysAgoIso(6)
  return true
}

export function AdminSrcReportsPage() {
  const members = useSrcMembers()
  const reports = useSrcReports()
  const [memberId, setMemberId] = useQueryFilter('src', ALL_MEMBERS)
  const [search, setSearch] = useState('')
  const [block, setBlock] = useState('All blocks')
  const [status, setStatus] = useState('All status')
  const [dateRange, setDateRange] = useState<string>('All dates')
  const [page, setPage] = useState(1)
  const [reviewId, setReviewId] = useState<string | null>(null)
  const [note, setNote] = useState('')

  const memberById = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members],
  )
  const blocks = useMemo(
    () => ['All blocks', ...new Set(members.map((m) => m.block))],
    [members],
  )
  const reviewing = reports.find((r) => r.id === reviewId) ?? null
  const today = todayIso()

  const openReview = (report: SrcEodReport) => {
    setNote(report.adminNote ?? '')
    setReviewId(report.id)
  }

  const filtered = useMemo(() => {
    return reports.filter((report) => {
      const member = memberById.get(report.srcId)
      if (memberId !== ALL_MEMBERS && report.srcId !== memberId) return false
      if (block !== 'All blocks' && member?.block !== block) return false
      if (status !== 'All status' && report.status !== status) return false
      if (!inDateRange(report.date, dateRange)) return false
      return includesQuery(
        search,
        report.reportId,
        member?.name,
        member?.centre,
        ...report.entries.map((e) => e.applicantName),
        ...report.entries.map((e) => e.scheme),
      )
    })
  }, [block, dateRange, memberById, memberId, reports, search, status])

  const kpis = useMemo(() => {
    const todays = reports.filter((r) => r.date === today)
    const activeMembers = members.filter((m) => m.status === 'Active')
    const pending = reports.filter((r) => r.status === 'Submitted').length
    const applicantsToday = todays.reduce((sum, r) => sum + r.entries.length, 0)
    return [
      {
        id: 'submitted',
        title: 'Reports today',
        value: `${todays.length}/${activeMembers.length}`,
        hint: `${Math.max(activeMembers.length - todays.length, 0)} SRC members yet to report`,
        icon: ClipboardList,
        accentClass: 'border-t-forest',
        iconClass: 'bg-[#E4EFE9] text-forest',
      },
      {
        id: 'pending',
        title: 'Pending review',
        value: String(pending),
        hint: 'Awaiting admin decision',
        icon: Eye,
        accentClass: 'border-t-[#D97706]',
        iconClass: 'bg-[#FEF3C7] text-[#92400E]',
      },
      {
        id: 'applicants',
        title: 'Applicants today',
        value: String(applicantsToday),
        hint: 'Handled across all centres',
        icon: UsersRound,
        accentClass: 'border-t-teal',
        iconClass: 'bg-[#E0F2F1] text-teal',
      },
      {
        id: 'returned',
        title: 'Returned',
        value: String(reports.filter((r) => r.status === 'Returned').length),
        hint: 'Sent back for correction',
        icon: RotateCcw,
        accentClass: 'border-t-[#DC2626]',
        iconClass: 'bg-[#FEE2E2] text-[#B91C1C]',
      },
    ]
  }, [members, reports, today])

  const { page: safePage, total, rows } = paginate(filtered, page, PAGE_SIZE)
  const selectedMember =
    memberId !== ALL_MEMBERS ? memberById.get(memberId) : undefined

  const decide = (report: SrcEodReport, next: 'Approved' | 'Returned') => {
    if (next === 'Returned' && !note.trim()) {
      toast.error('Add a note so the SRC member knows what to correct')
      return
    }
    reviewSrcReport(report.id, next, note)
    toast.success(
      next === 'Approved'
        ? `${report.reportId} approved`
        : `${report.reportId} returned to ${memberById.get(report.srcId)?.name ?? 'SRC member'}`,
    )
    setReviewId(null)
  }

  return (
    <AdminPageFrame
      hero={
        <SectionHero
          title="SRC Daily Reports"
          description="End-of-day reports from each SRC member, with applicant-wise work done for every scheme."
          actions={
            <>
              <Button
                asChild
                variant="outline"
                className="h-10 rounded-lg border-forest/30 bg-card font-semibold text-forest hover:bg-muted"
              >
                <Link to="/admin/users?section=src">
                  <UserPlus className="h-4 w-4" />
                  Manage SRC members
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-lg border-forest/30 bg-card font-semibold text-forest hover:bg-muted"
                onClick={() => {
                  downloadCsv(
                    'src-daily-reports.csv',
                    [
                      'Report',
                      'Date',
                      'SRC member',
                      'Centre',
                      'Block',
                      'Applicant',
                      'Phone',
                      'Scheme',
                      'Work done',
                      'Application status',
                      'Remark',
                      'Report status',
                    ],
                    filtered.flatMap((report) => {
                      const member = memberById.get(report.srcId)
                      return report.entries.map((e) => [
                        report.reportId,
                        report.date,
                        member?.name ?? '',
                        member?.centre ?? '',
                        member?.block ?? '',
                        e.applicantName,
                        e.phone,
                        e.scheme,
                        e.action,
                        e.status,
                        e.remark,
                        report.status,
                      ])
                    }),
                  )
                  toast.success('SRC report CSV exported')
                }}
              >
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </>
          }
        />
      }
    >
      <AdminKpiCards
        items={kpis.map((item) => ({
          ...item,
          titleClassName: 'font-medium tracking-wide uppercase',
        }))}
      />

      <section className="mb-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
            SRC members · today
          </h2>
          {selectedMember ? (
            <button
              type="button"
              className="text-sm font-medium text-teal hover:underline"
              onClick={() => setMemberId(ALL_MEMBERS)}
            >
              Show all members
            </button>
          ) : null}
        </div>
        {members.length === 0 ? (
          <EmptyState
            title="No SRC members yet"
            description="Add SRC members from User Management to start receiving reports."
          />
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {members.map((member) => {
              const todays = reports.find(
                (r) => r.srcId === member.id && r.date === today,
              )
              const active = member.id === memberId
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => {
                    setMemberId(active ? ALL_MEMBERS : member.id)
                    setPage(1)
                  }}
                  className={cn(
                    'flex min-w-[15rem] items-center gap-3 rounded-2xl border bg-card px-4 py-3 text-left shadow-sm transition-colors hover:border-forest/40',
                    active ? 'border-forest ring-2 ring-forest/15' : 'border-border',
                  )}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1F6B43] text-xs font-semibold text-white">
                    {personInitials(member.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-forest">
                      {member.name}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {member.centre} · {member.block}
                    </span>
                  </span>
                  {todays ? (
                    <span className={cn(PILL, REPORT_STATUS_PILL[todays.status])}>
                      {todays.status === 'Submitted' ? 'Sent' : todays.status}
                    </span>
                  ) : (
                    <span className={cn(PILL, 'bg-muted text-muted-foreground')}>
                      Not sent
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </section>

      <AdminPanelCard
        header={
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative w-full lg:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Search report, applicant or scheme"
                aria-label="Search report, applicant or scheme"
                className={FILTER_INPUT}
              />
            </div>
            <div className="grid flex-1 gap-3 sm:grid-cols-4">
              <Select
                value={memberId}
                onValueChange={(v) => {
                  setMemberId(v)
                  setPage(1)
                }}
              >
                <SelectTrigger aria-label="Filter by SRC member" className={FILTER_TRIGGER}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_MEMBERS}>{ALL_MEMBERS}</SelectItem>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={block}
                onValueChange={(v) => {
                  setBlock(v)
                  setPage(1)
                }}
              >
                <SelectTrigger aria-label="Filter by block" className={FILTER_TRIGGER}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {blocks.map((b) => (
                    <SelectItem key={b} value={b}>
                      {b}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={dateRange}
                onValueChange={(v) => {
                  setDateRange(v)
                  setPage(1)
                }}
              >
                <SelectTrigger aria-label="Filter by date" className={FILTER_TRIGGER}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DATE_OPTIONS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={status}
                onValueChange={(v) => {
                  setStatus(v)
                  setPage(1)
                }}
              >
                <SelectTrigger aria-label="Filter by status" className={FILTER_TRIGGER}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['All status', 'Submitted', 'Approved', 'Returned'].map((s) => (
                    <SelectItem key={s} value={s}>
                      {s === 'Submitted' ? 'Pending review' : s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        }
      >
        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No SRC reports"
              description="No end-of-day reports match the current filters."
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className={HEAD}>Report</TableHead>
                <TableHead className={HEAD}>SRC member</TableHead>
                <TableHead className={HEAD}>Work date</TableHead>
                <TableHead className={HEAD}>Applicants</TableHead>
                <TableHead className={HEAD}>Schemes</TableHead>
                <TableHead className={HEAD}>Status</TableHead>
                <TableHead className={cn(HEAD, 'w-px text-right')}>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((report) => {
                const member = memberById.get(report.srcId)
                const schemes = schemeBreakdown(report.entries)
                const isOpen = report.id === reviewId
                return (
                  <TableRow
                    key={report.id}
                    className={cn(
                      'hover:bg-muted/30',
                      isOpen && 'bg-[#FFF8E6] shadow-[inset_3px_0_0_#E0A526]',
                    )}
                  >
                    <TableCell className={cn(CELL, 'font-semibold text-forest')}>
                      {report.reportId}
                    </TableCell>
                    <TableCell className={CELL}>
                      <p className="font-semibold whitespace-nowrap text-forest">
                        {member?.name ?? 'Removed member'}
                      </p>
                      <p className="text-xs whitespace-nowrap text-muted-foreground">
                        {member ? `${member.centre} · ${member.block}` : '—'}
                      </p>
                    </TableCell>
                    <TableCell className={cn(CELL, 'whitespace-nowrap')}>
                      {formatIsoDate(report.date)}
                      <p className="text-xs text-muted-foreground">
                        Sent {report.submittedAt}
                      </p>
                    </TableCell>
                    <TableCell className={cn(CELL, 'whitespace-nowrap')}>
                      <span className="font-semibold tabular-nums text-forest">
                        {report.entries.length}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {' '}
                        · {report.entries.filter((e) => e.action === 'New application').length} new
                      </span>
                    </TableCell>
                    <TableCell className={cn(CELL, 'max-w-[220px]')}>
                      <div className="flex flex-wrap gap-1">
                        {schemes.map((s) => (
                          <span
                            key={s.scheme}
                            className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-foreground"
                          >
                            {s.scheme} · {s.total}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className={CELL}>
                      <span className={cn(PILL, REPORT_STATUS_PILL[report.status])}>
                        {REPORT_STATUS_LABEL[report.status]}
                      </span>
                    </TableCell>
                    <TableCell className={cn(CELL, 'text-right')}>
                      <Button
                        type="button"
                        variant={report.status === 'Submitted' ? 'default' : 'outline'}
                        className={cn(
                          'h-8 w-[7.5rem] justify-center rounded-lg px-3 text-xs font-semibold',
                          report.status === 'Submitted'
                            ? 'bg-forest text-white hover:bg-forest/90'
                            : 'text-forest',
                        )}
                        onClick={() => openReview(report)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {report.status === 'Submitted' ? 'Review' : 'View'}
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
        <ModulePagination
          page={safePage}
          pageSize={PAGE_SIZE}
          total={total}
          onPageChange={setPage}
        />
      </AdminPanelCard>

      <PopupPanel
        open={Boolean(reviewing)}
        onOpenChange={(open) => {
          if (!open) setReviewId(null)
        }}
        title={reviewing ? `EOD report ${reviewing.reportId}` : ''}
        description={
          reviewing
            ? `${memberById.get(reviewing.srcId)?.name ?? 'SRC member'} · ${formatIsoDate(reviewing.date)}`
            : undefined
        }
        footer={
          reviewing ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="admin-note">Admin note</Label>
                <textarea
                  id="admin-note"
                  rows={2}
                  className={TEXTAREA}
                  placeholder="Required when returning the report"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-2 sm:shrink-0">
                <Button
                  type="button"
                  className="bg-[#1F6B43] text-white hover:bg-[#1F6B43]/90"
                  disabled={reviewing.status === 'Approved'}
                  onClick={() => decide(reviewing, 'Approved')}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Approve
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  disabled={reviewing.status === 'Returned'}
                  onClick={() => decide(reviewing, 'Returned')}
                >
                  <XCircle className="h-4 w-4" />
                  Return for correction
                </Button>
              </div>
            </div>
          ) : null
        }
      >
        {reviewing ? (
          <SrcReportDetail
            report={reviewing}
            member={memberById.get(reviewing.srcId)}
          />
        ) : null}
      </PopupPanel>
    </AdminPageFrame>
  )
}

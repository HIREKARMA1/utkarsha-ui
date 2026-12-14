import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  ClipboardList,
  FileWarning,
  Hourglass,
  Search,
} from 'lucide-react'
import { AdminKpiCards } from '@/components/admin/AdminKpiCards'
import { AdminPageFrame } from '@/components/admin/AdminPageFrame'
import { AdminPanelCard } from '@/components/admin/AdminPanelCard'
import { EmptyState } from '@/components/common/EmptyState'
import { ModulePagination } from '@/components/common/ModulePagination'
import { SectionHero } from '@/components/common/SectionHero'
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
import { relativeDayLabel } from '@/features/src-work/dates'
import {
  useSrcApplicants,
  useSrcMembers,
  useSrcSchemes,
} from '@/features/src-work/src-store'
import { APPLICANT_STATUS_PILL, PILL } from '@/features/src-work/src-ui'
import { APPLICANT_STATUSES } from '@/features/src-work/types'
import { includesQuery, paginate } from '@/features/sections/shared'
import { useQueryFilter } from '@/hooks/use-query-filter'
import { FILTER_INPUT, FILTER_TRIGGER } from '@/lib/admin-ui'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 10
const ALL_MEMBERS = 'All SRC members'

const HEAD =
  'h-11 bg-muted/40 px-4 text-xs font-semibold tracking-wide whitespace-nowrap text-muted-foreground uppercase first:pl-6 last:pr-6'
const CELL = 'px-4 py-3.5 first:pl-6 last:pr-6'

export function AdminSrcApplicationsPage() {
  const applicants = useSrcApplicants()
  const members = useSrcMembers()
  const schemes = useSrcSchemes()
  const [memberId, setMemberId] = useQueryFilter('src', ALL_MEMBERS)
  const [search, setSearch] = useState('')
  const [scheme, setScheme] = useState('All schemes')
  const [status, setStatus] = useState('All status')
  const [page, setPage] = useState(1)

  const memberById = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members],
  )

  const filtered = useMemo(() => {
    return applicants
      .filter((row) => {
        if (memberId !== ALL_MEMBERS && row.srcId !== memberId) return false
        if (scheme !== 'All schemes' && row.scheme !== scheme) return false
        if (status !== 'All status' && row.status !== status) return false
        return includesQuery(
          search,
          row.name,
          row.phone,
          row.village,
          row.scheme,
          memberById.get(row.srcId)?.name,
        )
      })
      .sort((a, b) => b.updatedOn.localeCompare(a.updatedOn))
  }, [applicants, memberById, memberId, scheme, search, status])

  const kpis = useMemo(() => {
    const scoped =
      memberId === ALL_MEMBERS
        ? applicants
        : applicants.filter((a) => a.srcId === memberId)
    return [
      {
        id: 'total',
        title: 'Total applicants',
        value: String(scoped.length),
        hint: `${new Set(scoped.map((a) => a.scheme)).size} schemes`,
        icon: ClipboardList,
        accentClass: 'border-t-forest',
        iconClass: 'bg-[#E4EFE9] text-forest',
      },
      {
        id: 'review',
        title: 'In progress',
        value: String(
          scoped.filter((a) => a.status === 'Applied' || a.status === 'Under review').length,
        ),
        hint: 'Applied or under review',
        icon: Hourglass,
        accentClass: 'border-t-teal',
        iconClass: 'bg-[#E0F2F1] text-teal',
      },
      {
        id: 'docs',
        title: 'Documents pending',
        value: String(scoped.filter((a) => a.status === 'Documents pending').length),
        hint: 'Waiting on the applicant',
        icon: FileWarning,
        accentClass: 'border-t-[#D97706]',
        iconClass: 'bg-[#FEF3C7] text-[#92400E]',
      },
      {
        id: 'approved',
        title: 'Approved',
        value: String(scoped.filter((a) => a.status === 'Approved').length),
        hint: `${scoped.filter((a) => a.status === 'Rejected').length} rejected`,
        icon: CheckCircle2,
        accentClass: 'border-t-[#1F6B43]',
        iconClass: 'bg-[#DDF3E4] text-[#1F6B43]',
      },
    ]
  }, [applicants, memberId])

  const { page: safePage, total, rows } = paginate(filtered, page, PAGE_SIZE)

  return (
    <AdminPageFrame
      hero={
        <SectionHero
          title="SRC Applications"
          description="Every scheme applicant registered by SRC members, with the latest status they recorded."
        />
      }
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
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Search applicant, phone or village"
                aria-label="Search applicant, phone or village"
                className={FILTER_INPUT}
              />
            </div>
            <div className="grid flex-1 gap-3 sm:grid-cols-3">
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
                value={scheme}
                onValueChange={(v) => {
                  setScheme(v)
                  setPage(1)
                }}
              >
                <SelectTrigger aria-label="Filter by scheme" className={FILTER_TRIGGER}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['All schemes', ...schemes.map((s) => s.name)].map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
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
                  {['All status', ...APPLICANT_STATUSES].map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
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
              title="No applicants"
              description="No applicants match the current filters."
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className={HEAD}>Applicant</TableHead>
                <TableHead className={HEAD}>Scheme</TableHead>
                <TableHead className={HEAD}>SRC member</TableHead>
                <TableHead className={HEAD}>Applied</TableHead>
                <TableHead className={HEAD}>Latest remark</TableHead>
                <TableHead className={HEAD}>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => {
                const member = memberById.get(row.srcId)
                return (
                  <TableRow key={row.id} className="hover:bg-muted/30">
                    <TableCell className={CELL}>
                      <p className="font-semibold whitespace-nowrap text-forest">
                        {row.name}
                      </p>
                      <p className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                        {[row.phone, row.village].filter(Boolean).join(' · ')}
                      </p>
                    </TableCell>
                    <TableCell className={cn(CELL, 'whitespace-nowrap')}>
                      {row.scheme}
                    </TableCell>
                    <TableCell className={CELL}>
                      {member ? (
                        <Link
                          to={`/admin/src-reports?src=${member.id}`}
                          className="font-medium whitespace-nowrap text-teal hover:underline"
                        >
                          {member.name}
                        </Link>
                      ) : (
                        '—'
                      )}
                      <p className="text-xs whitespace-nowrap text-muted-foreground">
                        {member?.centre}
                      </p>
                    </TableCell>
                    <TableCell className={cn(CELL, 'whitespace-nowrap text-muted-foreground')}>
                      {relativeDayLabel(row.appliedOn)}
                      <p className="text-xs">Updated {relativeDayLabel(row.updatedOn)}</p>
                    </TableCell>
                    <TableCell className={cn(CELL, 'max-w-[260px]')}>
                      <p className="text-sm">{row.remark}</p>
                      {row.documentsPending ? (
                        <p className="mt-0.5 text-xs text-[#B45309]">
                          Pending: {row.documentsPending}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className={CELL}>
                      <span className={cn(PILL, APPLICANT_STATUS_PILL[row.status])}>
                        {row.status}
                      </span>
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
    </AdminPageFrame>
  )
}

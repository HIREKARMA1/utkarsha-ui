import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import {
  CommandCentreHero,
  type CommandCentreFilters,
} from '@/features/dashboard/CommandCentreHero'
import { CommandCentreKpis } from '@/features/dashboard/CommandCentreKpis'
import { ReportsByProgrammeChart } from '@/features/dashboard/ReportsByProgrammeChart'
import { DailySubmissionsChart } from '@/features/dashboard/DailySubmissionsChart'
import { ApprovalsQueueCard } from '@/features/dashboard/ApprovalsQueueCard'
import { GpCoverageCard } from '@/features/dashboard/GpCoverageCard'
import { RecentSubmissionsCard } from '@/features/dashboard/RecentSubmissionsCard'
import { NotSubmittedCard } from '@/features/dashboard/NotSubmittedCard'
import {
  APPROVAL_QUEUE,
  COMMAND_CENTRE_KPIS,
  GP_COVERAGE,
  NOT_SUBMITTED,
  RECENT_SUBMISSIONS,
  type ApprovalItem,
  type CommandCentreKpi,
  type NotSubmittedItem,
} from '@/features/dashboard/admin-command-centre-data'
import { downloadCsv } from '@/lib/download-csv'

const DEFAULT_FILTERS: CommandCentreFilters = {
  block: 'all',
  gp: 'all',
  village: 'all',
  date: 'today',
}

function matchesLocation(
  text: string,
  filters: CommandCentreFilters,
): boolean {
  if (filters.gp !== 'all' && !text.toLowerCase().includes(filters.gp.toLowerCase())) {
    return false
  }
  if (
    filters.block !== 'all' &&
    !text.toLowerCase().includes(filters.block.toLowerCase())
  ) {
    // location strings often only have GP names; keep when block filter alone
    return true
  }
  return true
}

export function AdminDashboardPage() {
  const [draftFilters, setDraftFilters] =
    useState<CommandCentreFilters>(DEFAULT_FILTERS)
  const [appliedFilters, setAppliedFilters] =
    useState<CommandCentreFilters>(DEFAULT_FILTERS)
  const [approvals, setApprovals] = useState<ApprovalItem[]>(APPROVAL_QUEUE)
  const [notSubmitted] = useState<NotSubmittedItem[]>(NOT_SUBMITTED)
  const [remindedIds, setRemindedIds] = useState<string[]>([])

  const filteredApprovals = useMemo(
    () =>
      approvals.filter((item) =>
        matchesLocation(`${item.programme} ${item.location}`, appliedFilters),
      ),
    [approvals, appliedFilters],
  )

  const filteredCoverage = useMemo(
    () =>
      GP_COVERAGE.filter((cell) => {
        if (appliedFilters.gp !== 'all') {
          return cell.name.toLowerCase() === appliedFilters.gp.toLowerCase()
        }
        return true
      }),
    [appliedFilters.gp],
  )

  const filteredSubmissions = useMemo(
    () =>
      RECENT_SUBMISSIONS.filter((item) =>
        matchesLocation(`${item.name} ${item.meta}`, appliedFilters),
      ),
    [appliedFilters],
  )

  const filteredNotSubmitted = useMemo(
    () =>
      notSubmitted.filter(
        (item) =>
          !remindedIds.includes(item.id) &&
          matchesLocation(`${item.name} ${item.programme}`, appliedFilters),
      ),
    [appliedFilters, notSubmitted, remindedIds],
  )

  const kpis: CommandCentreKpi[] = useMemo(() => {
    const base = COMMAND_CENTRE_KPIS.map((kpi) => ({ ...kpi }))
    return base.map((kpi) => {
      if (kpi.id === 'approvals') {
        return {
          ...kpi,
          value: String(filteredApprovals.length),
          detail:
            filteredApprovals.length === 0
              ? 'Queue clear for current filters'
              : kpi.detail,
        }
      }
      if (kpi.id === 'missing') {
        return {
          ...kpi,
          value: String(filteredNotSubmitted.length),
          detail:
            filteredNotSubmitted.length === 0
              ? 'All workers submitted'
              : kpi.detail,
        }
      }
      if (appliedFilters.block !== 'all') {
        return {
          ...kpi,
          detail: `${kpi.detail} · ${appliedFilters.block}`,
        }
      }
      return kpi
    })
  }, [appliedFilters.block, filteredApprovals.length, filteredNotSubmitted.length])

  return (
    <div className="-mx-4 -mt-2 sm:-mx-6 lg:-mx-8">
      <CommandCentreHero
        filters={draftFilters}
        onFiltersChange={setDraftFilters}
        onApply={() => {
          setAppliedFilters(draftFilters)
          toast.success('Filters applied')
        }}
        onExport={() => {
          downloadCsv(
            'command-centre-export.csv',
            ['Type', 'Name', 'Detail', 'Status'],
            [
              ...filteredApprovals.map((item) => [
                'Approval',
                `${item.programme} — ${item.location}`,
                'Awaiting review',
                'Pending',
              ]),
              ...filteredSubmissions.map((item) => [
                'Submission',
                item.name,
                item.meta,
                item.status,
              ]),
              ...filteredNotSubmitted.map((item) => [
                'Not submitted',
                item.name,
                item.programme,
                'Missing',
              ]),
            ],
          )
          toast.success('Command centre export downloaded')
        }}
      />

      <div className="mx-auto w-full max-w-7xl space-y-6 px-4 pt-4 pb-6 sm:px-6 lg:px-8">
        <CommandCentreKpis items={kpis} />

        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12 [&>*]:min-w-0">
          <div className="lg:col-span-4">
            <ReportsByProgrammeChart />
          </div>
          <div className="lg:col-span-5">
            <DailySubmissionsChart />
          </div>
          <div className="lg:col-span-3">
            <ApprovalsQueueCard
              items={filteredApprovals}
              onApprove={(item) => {
                setApprovals((current) =>
                  current.filter((entry) => entry.id !== item.id),
                )
                toast.success(`Approved ${item.programme} — ${item.location}`)
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12 [&>*]:min-w-0">
          <div className="lg:col-span-4">
            <GpCoverageCard cells={filteredCoverage} />
          </div>
          <div className="lg:col-span-4">
            <RecentSubmissionsCard items={filteredSubmissions} />
          </div>
          <div className="lg:col-span-4">
            <NotSubmittedCard
              items={filteredNotSubmitted}
              onRemind={(item) => {
                setRemindedIds((current) => [...current, item.id])
                toast.success(`Reminder sent to ${item.name}`)
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

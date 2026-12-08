import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { DailyReportsHero } from '@/features/daily-reports/DailyReportsHero'
import {
  buildReportKpis,
  DailyReportsKpiCards,
} from '@/features/daily-reports/DailyReportsKpiCards'
import { DailyReportsToolbar } from '@/features/daily-reports/DailyReportsToolbar'
import { DailyReportsTable } from '@/features/daily-reports/DailyReportsTable'
import { DailyReportsPagination } from '@/features/daily-reports/DailyReportsPagination'
import { ReportReviewDialog } from '@/features/daily-reports/ReportReviewDialog'
import { MOCK_DAILY_REPORTS } from '@/features/daily-reports/mock-data'
import type { DailyReportRow } from '@/features/daily-reports/types'
import { useQueryFilter } from '@/hooks/use-query-filter'
import { downloadCsv } from '@/lib/download-csv'

const PAGE_SIZE = 8

function parseParticipants(keyFigure: string) {
  const match = keyFigure.match(/(\d+)/)
  return match ? Number.parseInt(match[1], 10) : 0
}

export function AdminDailyReportsPage() {
  const [reports, setReports] = useState<DailyReportRow[]>(MOCK_DAILY_REPORTS)
  const [search, setSearch] = useState('')
  const [programme, setProgramme] = useQueryFilter(
    'programme',
    'All programmes',
  )
  const [block, setBlock] = useState('All blocks')
  const [date, setDate] = useState('Today')
  const [status, setStatus] = useState('All status')
  const [page, setPage] = useState(1)
  const [selectedReport, setSelectedReport] = useState<DailyReportRow | null>(
    null,
  )
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    setPage(1)
  }, [programme])

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase()
    return reports.filter((report) => {
      if (programme !== 'All programmes' && report.programme !== programme) {
        return false
      }
      if (block !== 'All blocks' && report.block !== block) return false
      if (report.dateGroup !== date) return false
      if (status !== 'All status' && report.status !== status) return false
      if (!query) return true
      return (
        report.worker.toLowerCase().includes(query) ||
        report.reportId.toLowerCase().includes(query) ||
        report.location.toLowerCase().includes(query)
      )
    })
  }, [block, date, programme, reports, search, status])

  const kpis = useMemo(() => {
    const approved = filteredReports.filter((r) => r.status === 'Approved').length
    const returned = filteredReports.filter((r) => r.status === 'Returned').length
    const pending = filteredReports.filter((r) => r.status === 'Pending').length
    const participants = filteredReports.reduce(
      (sum, report) => sum + parseParticipants(report.keyFigure),
      0,
    )

    return buildReportKpis({
      total: filteredReports.length,
      approved,
      returned,
      pending,
      participants,
      programmeLabel:
        programme === 'All programmes' ? 'All' : programme,
    })
  }, [filteredReports, programme])

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)

  const pageReports = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filteredReports.slice(start, start + PAGE_SIZE)
  }, [filteredReports, safePage])

  function openReport(report: DailyReportRow) {
    setSelectedReport(report)
    setDialogOpen(true)
  }

  const programmeScoped =
    programme === 'Yoga' || programme === 'Teacher' || programme === 'SRC'

  return (
    <div className="-mx-4 -mt-2 sm:-mx-6 lg:-mx-8">
      <DailyReportsHero
        programme={programmeScoped ? programme : undefined}
      />

      <div className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <DailyReportsKpiCards items={kpis} />

        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <DailyReportsToolbar
            search={search}
            onSearchChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            programme={programme}
            onProgrammeChange={(value) => {
              setProgramme(value)
              setPage(1)
            }}
            block={block}
            onBlockChange={(value) => {
              setBlock(value)
              setPage(1)
            }}
            date={date}
            onDateChange={(value) => {
              setDate(value)
              setPage(1)
            }}
            status={status}
            onStatusChange={(value) => {
              setStatus(value)
              setPage(1)
            }}
            sectionTitle="Daily Reports"
            sectionDescription={
              programme === 'Yoga'
                ? 'Yoga session reports with photo proof for admin verification.'
                : 'Search, filter and review submitted field reports.'
            }
            onExport={() => {
              downloadCsv(
                `daily-reports-${date.toLowerCase().replaceAll(' ', '-')}.csv`,
                [
                  'Report',
                  'Worker',
                  'Programme',
                  'Location',
                  'Block',
                  'Submitted',
                  'Key figure',
                  'Status',
                ],
                filteredReports.map((report) => [
                  report.reportId,
                  report.worker,
                  report.programme,
                  report.location,
                  report.block,
                  `${report.dateGroup} ${report.submitted}`,
                  report.keyFigure,
                  report.status,
                ]),
              )
              toast.success(`Exported ${filteredReports.length} reports`)
            }}
            onSubmitReport={() =>
              toast.message('Submit report flow will connect with the API')
            }
          />

          <DailyReportsTable
            reports={pageReports}
            onView={openReport}
            onReview={openReport}
          />

          <DailyReportsPagination
            page={safePage}
            pageSize={PAGE_SIZE}
            total={filteredReports.length}
            onPageChange={setPage}
            summarySuffix={date === 'Today' ? 'reports today' : 'reports'}
          />
        </div>
      </div>

      <ReportReviewDialog
        open={dialogOpen}
        report={selectedReport}
        onOpenChange={setDialogOpen}
        onApprove={(report) => {
          setReports((current) =>
            current.map((item) =>
              item.id === report.id ? { ...item, status: 'Approved' } : item,
            ),
          )
          setDialogOpen(false)
          toast.success(`${report.reportId} approved`)
        }}
        onReturn={(report) => {
          setReports((current) =>
            current.map((item) =>
              item.id === report.id ? { ...item, status: 'Returned' } : item,
            ),
          )
          setDialogOpen(false)
          toast.success(`${report.reportId} returned for correction`)
        }}
      />
    </div>
  )
}

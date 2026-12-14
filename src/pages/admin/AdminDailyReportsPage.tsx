import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { toast } from 'sonner'
import { AdminPageFrame } from '@/components/admin/AdminPageFrame'
import { AdminPanelCard } from '@/components/admin/AdminPanelCard'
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
import type {
  DailyReportRow,
  ReportDateFilter,
  ReportStatus,
} from '@/features/daily-reports/types'
import { daysAgoIso, todayIso } from '@/features/src-work/dates'
import { CURRENT_TEACHER } from '@/features/teacher/dashboard-data'
import type { TeacherDailyReport } from '@/features/teacher/types'
import {
  reportTotals as teacherReportTotals,
  useTeacherReports,
} from '@/features/teacher/teacher-store'
import { TeacherReportReviewPanel } from '@/features/teacher/TeacherReportReviewPanel'
import { CURRENT_YOGA_TEACHER } from '@/features/yoga/seed-data'
import type { YogaDailyReport } from '@/features/yoga/types'
import { reportTotals, useYogaReports } from '@/features/yoga/yoga-store'
import { YogaReportReviewPanel } from '@/features/yoga/YogaReportReviewPanel'
import { useQueryFilter } from '@/hooks/use-query-filter'
import { downloadCsv } from '@/lib/download-csv'

const PAGE_SIZE = 8
const YOGA_ROW_PREFIX = 'yoga:'
const TEACHER_ROW_PREFIX = 'teacher:'

const REVIEW_STATUS: Record<'Submitted' | 'Approved' | 'Returned', ReportStatus> = {
  Submitted: 'Pending',
  Approved: 'Approved',
  Returned: 'Returned',
}

function dateGroupOf(iso: string): ReportDateFilter {
  if (iso === todayIso()) return 'Today'
  if (iso === daysAgoIso(1)) return 'Yesterday'
  if (iso >= daysAgoIso(6)) return 'This week'
  return 'This month'
}

function yogaRow(report: YogaDailyReport): DailyReportRow {
  return {
    id: `${YOGA_ROW_PREFIX}${report.id}`,
    reportId: report.reportId,
    worker: CURRENT_YOGA_TEACHER.name,
    programme: 'Yoga',
    location: CURRENT_YOGA_TEACHER.location,
    block: CURRENT_YOGA_TEACHER.block,
    submitted: report.submittedAt,
    dateGroup: dateGroupOf(report.date),
    keyFigure: `${reportTotals(report).present} participants`,
    status: REVIEW_STATUS[report.status],
  }
}

function teacherRow(report: TeacherDailyReport): DailyReportRow {
  return {
    id: `${TEACHER_ROW_PREFIX}${report.id}`,
    reportId: report.reportId,
    worker: CURRENT_TEACHER.name,
    programme: 'Teacher',
    location: CURRENT_TEACHER.location,
    block: CURRENT_TEACHER.block,
    submitted: report.submittedAt,
    dateGroup: dateGroupOf(report.date),
    keyFigure: `${teacherReportTotals(report).present} of ${teacherReportTotals(report).enrolled} present`,
    status: REVIEW_STATUS[report.status],
  }
}

function parseParticipants(keyFigure: string) {
  const match = keyFigure.match(/(\d+)/)
  return match ? Number.parseInt(match[1], 10) : 0
}

export function AdminDailyReportsPage() {
  const yogaReports = useYogaReports()
  const teacherReports = useTeacherReports()
  const [mockReports, setMockReports] = useState<DailyReportRow[]>(() =>
    MOCK_DAILY_REPORTS.filter(
      (report) =>
        report.programme !== 'SRC' &&
        report.worker !== CURRENT_YOGA_TEACHER.name &&
        report.worker !== CURRENT_TEACHER.name,
    ),
  )
  const reports = useMemo(
    () => [
      ...yogaReports.map(yogaRow),
      ...teacherReports.map(teacherRow),
      ...mockReports,
    ],
    [mockReports, teacherReports, yogaReports],
  )
  const [yogaReviewId, setYogaReviewId] = useState<string | null>(null)
  const yogaReviewing = yogaReports.find((r) => r.id === yogaReviewId) ?? null
  const [teacherReviewId, setTeacherReviewId] = useState<string | null>(null)
  const teacherReviewing =
    teacherReports.find((r) => r.id === teacherReviewId) ?? null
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
    if (report.id.startsWith(YOGA_ROW_PREFIX)) {
      setYogaReviewId(report.id.slice(YOGA_ROW_PREFIX.length))
      return
    }
    if (report.id.startsWith(TEACHER_ROW_PREFIX)) {
      setTeacherReviewId(report.id.slice(TEACHER_ROW_PREFIX.length))
      return
    }
    setSelectedReport(report)
    setDialogOpen(true)
  }

  const programmeScoped = programme === 'Yoga' || programme === 'Teacher'

  if (programme === 'SRC') return <Navigate to="/admin/src-reports" replace />

  return (
    <AdminPageFrame
      hero={
        <DailyReportsHero
          programme={programmeScoped ? programme : undefined}
        />
      }
    >
      <DailyReportsKpiCards items={kpis} />

      <AdminPanelCard>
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
      </AdminPanelCard>

      <ReportReviewDialog
        open={dialogOpen}
        report={selectedReport}
        onOpenChange={setDialogOpen}
        onApprove={(report) => {
          setMockReports((current) =>
            current.map((item) =>
              item.id === report.id ? { ...item, status: 'Approved' } : item,
            ),
          )
          setDialogOpen(false)
          toast.success(`${report.reportId} approved`)
        }}
        onReturn={(report) => {
          setMockReports((current) =>
            current.map((item) =>
              item.id === report.id ? { ...item, status: 'Returned' } : item,
            ),
          )
          setDialogOpen(false)
          toast.success(`${report.reportId} returned for correction`)
        }}
      />

      <YogaReportReviewPanel report={yogaReviewing} onClose={() => setYogaReviewId(null)} />
      <TeacherReportReviewPanel
        report={teacherReviewing}
        onClose={() => setTeacherReviewId(null)}
      />
    </AdminPageFrame>
  )
}

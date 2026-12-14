import { Camera, CircleCheck, ClipboardList, Clock3, Download } from 'lucide-react'
import { toast } from 'sonner'
import { AdminKpiCards, type AdminKpiItem } from '@/components/admin/AdminKpiCards'
import { AdminPageFrame } from '@/components/admin/AdminPageFrame'
import { AdminPanelCard } from '@/components/admin/AdminPanelCard'
import { SectionHero } from '@/components/common/SectionHero'
import { Button } from '@/components/ui/button'
import { AttendanceTrendChart } from '@/features/dashboard/AttendanceTrendChart'
import { ReportsByProgrammeChart } from '@/features/dashboard/ReportsByProgrammeChart'
import { DailySubmissionsChart } from '@/features/dashboard/DailySubmissionsChart'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ANALYTICS_BLOCKS, ANALYTICS_KPIS } from '@/features/sections/mock-data'
import { attendanceBarClass } from '@/lib/admin-ui'
import { downloadCsv } from '@/lib/download-csv'

const KPI_STYLE: Record<
  string,
  Pick<AdminKpiItem, 'icon' | 'accentClass' | 'iconClass' | 'valueClassName'>
> = {
  Coverage: {
    icon: ClipboardList,
    accentClass: 'border-t-forest',
    iconClass: 'bg-[#E4EFE9] text-forest',
    valueClassName: 'text-[#2F6F5E]',
  },
  'Avg attendance': {
    icon: CircleCheck,
    accentClass: 'border-t-[#7FC8A0]',
    iconClass: 'bg-[#DDF3E4] text-[#1F6B43]',
  },
  'Reports on time': {
    icon: Clock3,
    accentClass: 'border-t-[#E6C17A]',
    iconClass: 'bg-[#FDF1D2] text-[#92400E]',
    valueClassName: 'text-[#D97706]',
  },
  'Photo pass rate': {
    icon: Camera,
    accentClass: 'border-t-[#2F6F5E]',
    iconClass: 'bg-[#E4EFE9] text-[#2F6F5E]',
  },
}

const KPI_ITEMS: AdminKpiItem[] = ANALYTICS_KPIS.map((kpi) => ({
  id: kpi.label,
  title: kpi.label,
  value: kpi.value,
  hint: kpi.hint,
  titleClassName: 'font-medium tracking-wide uppercase',
  ...KPI_STYLE[kpi.label],
}))

const HEAD = 'bg-muted/40 font-semibold text-muted-foreground'

export function AdminAnalyticsPage() {
  function handleExport() {
    downloadCsv(
      'analytics-report.csv',
      ['Section', 'Metric', 'Value', 'Note'],
      [
        ...ANALYTICS_KPIS.map((kpi) => ['Summary', kpi.label, kpi.value, kpi.hint]),
        ...ANALYTICS_BLOCKS.map((row) => [
          'Block',
          row.block,
          `${row.attendance}%`,
          `${row.reports} reports · ${row.students} students`,
        ]),
      ],
    )
    toast.success('Analytics report exported')
  }

  return (
    <AdminPageFrame
      hero={
        <SectionHero
          title="Analytics"
          description="Programme coverage, attendance health and reporting discipline across blocks."
          actions={
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-lg border-border bg-card text-forest shadow-sm hover:bg-muted"
              onClick={handleExport}
            >
              <Download className="h-4 w-4" />
              Export report
            </Button>
          }
        />
      }
    >
      <AdminKpiCards items={KPI_ITEMS} />

      <div className="space-y-4">
        <div className="grid gap-4 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <AttendanceTrendChart
              title="Attendance trend (district)"
              description="Mock data for UI preview only"
            />
          </div>
          <ReportsByProgrammeChart />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <DailySubmissionsChart />
          <AdminPanelCard
            header={
              <div>
                <h2 className="text-base font-semibold text-forest">
                  Block performance
                </h2>
                <p className="text-sm text-muted-foreground">
                  Snapshot for the current week
                </p>
              </div>
            }
          >
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className={HEAD}>Block</TableHead>
                    <TableHead className={`${HEAD} min-w-[10rem]`}>
                      Attendance
                    </TableHead>
                    <TableHead className={`${HEAD} text-right`}>Reports</TableHead>
                    <TableHead className={`${HEAD} text-right`}>Students</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ANALYTICS_BLOCKS.map((row) => (
                    <TableRow key={row.block} className="hover:bg-muted/30">
                      <TableCell className="font-semibold text-forest">
                        {row.block}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="w-10 text-sm font-medium tabular-nums text-forest">
                            {row.attendance}%
                          </span>
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                            <div
                              className={attendanceBarClass(row.attendance)}
                              style={{ width: `${row.attendance}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {row.reports}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {row.students}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </AdminPanelCard>
        </div>
      </div>
    </AdminPageFrame>
  )
}

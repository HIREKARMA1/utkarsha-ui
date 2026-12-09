import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { KpiStrip } from '@/components/common/KpiStrip'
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

export function AdminAnalyticsPage() {
  return (
    <SectionShell
      hero={
        <SectionHero
          title="Analytics"
          description="Programme coverage, attendance health and reporting discipline across blocks."
        />
      }
    >
      <div className="space-y-4">
        <SectionCard>
          <KpiStrip items={ANALYTICS_KPIS} />
        </SectionCard>

        <div className="grid gap-4 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <AttendanceTrendChart title="Attendance trend (district)" />
          </div>
          <ReportsByProgrammeChart />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <DailySubmissionsChart />
          <SectionCard>
            <div className="border-b border-border px-4 py-4 sm:px-6">
              <h2 className="text-base font-semibold text-forest">
                Block performance
              </h2>
              <p className="text-sm text-muted-foreground">
                Mock snapshot for the current week
              </p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="bg-muted/60">Block</TableHead>
                    <TableHead className="bg-muted/60">Attendance</TableHead>
                    <TableHead className="bg-muted/60">Reports</TableHead>
                    <TableHead className="bg-muted/60">Students</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ANALYTICS_BLOCKS.map((row) => (
                    <TableRow key={row.block}>
                      <TableCell className="font-semibold">{row.block}</TableCell>
                      <TableCell className="tabular-nums text-teal">
                        {row.attendance}%
                      </TableCell>
                      <TableCell className="tabular-nums">{row.reports}</TableCell>
                      <TableCell className="tabular-nums">
                        {row.students}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </SectionCard>
        </div>
      </div>
    </SectionShell>
  )
}

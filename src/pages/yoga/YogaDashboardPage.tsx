import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { DataTable } from '@/components/common/DataTable'
import { AttendanceTrendChart } from '@/features/dashboard/AttendanceTrendChart'
import {
  TEACHER_BATCHES,
  YOGA_STATS,
  batchColumns,
} from '@/features/dashboard/mock-data'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function YogaDashboardPage() {
  return (
    <div>
      <PageHeader
        title="Yoga Teacher Dashboard"
        description="Preview of batch, student and attendance widgets for yoga instructors. Mock data only."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {YOGA_STATS.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AttendanceTrendChart title="My batch attendance (mock)" />
        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s checklist</CardTitle>
            <CardDescription>Placeholder workflow reminders</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>1. Mark morning batch attendance before 08:30 IST.</p>
            <p>2. Capture session photo for verification.</p>
            <p>3. Submit the daily report with session notes.</p>
            <p>4. Review student roster for new enrolments.</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <PageHeader
          title="My batches"
          description="Assigned yoga batches (mock)."
          className="mb-3"
        />
        <DataTable columns={batchColumns} data={TEACHER_BATCHES} />
      </div>
    </div>
  )
}

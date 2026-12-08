import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { DataTable } from '@/components/common/DataTable'
import { AttendanceTrendChart } from '@/features/dashboard/AttendanceTrendChart'
import {
  TEACHER_BATCHES,
  TEACHER_STATS,
  batchColumns,
} from '@/features/dashboard/mock-data'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function TeacherDashboardPage() {
  return (
    <div>
      <PageHeader
        title="Tuition Teacher Dashboard"
        description="Preview of teaching operations for tuition instructors. Mock data only."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {TEACHER_STATS.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AttendanceTrendChart title="My class attendance (mock)" />
        <Card>
          <CardHeader>
            <CardTitle>Class focus areas</CardTitle>
            <CardDescription>Placeholder academic highlights</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Numeracy revision scheduled for evening remedial batch.</p>
            <p>Two students need follow-up on homework completion.</p>
            <p>Weekend bridge batch material is ready for distribution.</p>
            <p>Daily report already submitted for today.</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <PageHeader
          title="My batches"
          description="Assigned tuition batches (mock)."
          className="mb-3"
        />
        <DataTable columns={batchColumns} data={TEACHER_BATCHES} />
      </div>
    </div>
  )
}

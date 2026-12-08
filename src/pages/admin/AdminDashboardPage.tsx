import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { DataTable } from '@/components/common/DataTable'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AttendanceTrendChart } from '@/features/dashboard/AttendanceTrendChart'
import {
  ADMIN_ACTIVITY,
  ADMIN_STATS,
  activityColumns,
  type ActivityRow,
} from '@/features/dashboard/mock-data'
import type { TableColumn } from '@/types'

const columns: TableColumn<ActivityRow>[] = activityColumns.map((column) =>
  column.key === 'status'
    ? {
        ...column,
        render: (row) => (
          <StatusBadge
            label={row.status}
            variant={
              row.status === 'Completed'
                ? 'success'
                : row.status === 'Pending review'
                  ? 'warning'
                  : 'info'
            }
          />
        ),
      }
    : column,
)

export function AdminDashboardPage() {
  return (
    <div>
      <PageHeader
        title="Administrator Dashboard"
        description="Program overview across locations, teachers, students and field operations. Figures below are mock placeholders for Phase 11.1."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ADMIN_STATS.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <AttendanceTrendChart title="System-wide attendance (mock)" />
        </div>
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Operational snapshot</CardTitle>
            <CardDescription>Mock highlights for review queues</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
              <span>Daily reports awaiting review</span>
              <StatusBadge label="14" variant="warning" />
            </div>
            <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
              <span>Photos pending verification</span>
              <StatusBadge label="27" variant="info" />
            </div>
            <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
              <span>Inactive teacher accounts</span>
              <StatusBadge label="5" variant="muted" />
            </div>
            <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
              <span>Locations without batches</span>
              <StatusBadge label="2" variant="destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <PageHeader
          title="Recent activity"
          description="Illustrative operational feed using mock records."
          className="mb-3"
        />
        <DataTable
          columns={columns}
          data={ADMIN_ACTIVITY}
          caption="Recent administrative activity"
        />
      </div>
    </div>
  )
}

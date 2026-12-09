import { StatusBadge } from '@/components/common/StatusBadge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { SubmissionItem } from '@/features/dashboard/admin-command-centre-data'
import type { StatusVariant } from '@/types'

const STATUS_VARIANT: Record<SubmissionItem['status'], StatusVariant> = {
  Approved: 'success',
  Pending: 'warning',
  Returned: 'destructive',
}

interface RecentSubmissionsCardProps {
  items: SubmissionItem[]
}

export function RecentSubmissionsCard({ items }: RecentSubmissionsCardProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base text-forest">Recent submissions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{item.name}</p>
              <p className="text-xs text-muted-foreground">{item.meta}</p>
            </div>
            <StatusBadge
              label={item.status}
              variant={STATUS_VARIANT[item.status]}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

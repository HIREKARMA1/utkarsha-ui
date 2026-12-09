import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/common/EmptyState'
import type { ApprovalItem } from '@/features/dashboard/admin-command-centre-data'

interface ApprovalsQueueCardProps {
  items: ApprovalItem[]
  onApprove: (item: ApprovalItem) => void
}

export function ApprovalsQueueCard({ items, onApprove }: ApprovalsQueueCardProps) {
  const visible = items.slice(0, 5)

  return (
    <Card className="h-full rounded-xl border-border/80 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-base font-semibold text-forest">
          Approvals
        </CardTitle>
        <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-semibold text-gold-foreground">
          {items.length}
        </span>
      </CardHeader>
      <CardContent className="space-y-3">
        {visible.length === 0 ? (
          <EmptyState
            title="No pending approvals"
            description="All caught up for the selected filters."
            className="border-0 py-8"
          />
        ) : (
          visible.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {item.programme} — {item.location}
                </p>
                <p className="text-xs text-muted-foreground">Awaiting review</p>
              </div>
              <Button
                type="button"
                size="sm"
                className="h-8 shrink-0 rounded-lg px-3"
                onClick={() => onApprove(item)}
              >
                Approve
              </Button>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/components/common/EmptyState'
import type { NotSubmittedItem } from '@/features/dashboard/admin-command-centre-data'

interface NotSubmittedCardProps {
  items: NotSubmittedItem[]
  onRemind: (item: NotSubmittedItem) => void
}

export function NotSubmittedCard({ items, onRemind }: NotSubmittedCardProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base text-forest">Not submitted</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length === 0 ? (
          <EmptyState
            title="Everyone submitted"
            description="No reminders needed for the selected filters."
            className="border-0 py-8"
          />
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.programme}</p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="shrink-0"
                onClick={() => onRemind(item)}
              >
                Remind
              </Button>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}

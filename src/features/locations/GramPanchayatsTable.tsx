import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/common/StatusBadge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EmptyState } from '@/components/common/EmptyState'
import type { GramPanchayatRow } from '@/features/locations/types'
import type { StatusVariant } from '@/types'
import { cn } from '@/lib/utils'

const STATUS_VARIANT: Record<'Active' | 'Watch', StatusVariant> = {
  Active: 'success',
  Watch: 'warning',
}

interface GramPanchayatsTableProps {
  blockLabel: string
  rows: GramPanchayatRow[]
  onAddGp?: () => void
}

export function GramPanchayatsTable({
  blockLabel,
  rows,
  onAddGp,
}: GramPanchayatsTableProps) {
  return (
    <Card className="rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-base font-semibold text-forest">
          Gram Panchayats · {blockLabel}
        </CardTitle>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 rounded-lg border-forest/25 text-forest hover:bg-[#E4EFE9]"
          onClick={onAddGp}
        >
          <Plus className="h-3.5 w-3.5" />
          Add GP
        </Button>
      </CardHeader>
      <CardContent className="px-0 pb-2">
        {rows.length === 0 ? (
          <div className="px-6 pb-4">
            <EmptyState
              title="No gram panchayats"
              description="Add a gram panchayat for this block using the form."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                    Gram Panchayat
                  </TableHead>
                  <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                    Villages
                  </TableHead>
                  <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                    Workers
                  </TableHead>
                  <TableHead className="min-w-[10rem] bg-muted/40 font-semibold text-muted-foreground">
                    Submission today
                  </TableHead>
                  <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id} className="hover:bg-muted/30">
                    <TableCell className="font-semibold text-forest">
                      {row.name}
                    </TableCell>
                    <TableCell className="tabular-nums text-muted-foreground">
                      {row.villages}
                    </TableCell>
                    <TableCell className="tabular-nums text-muted-foreground">
                      {row.workers}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className={cn(
                              'h-full rounded-full',
                              row.submissionToday >= 75
                                ? 'bg-[#1F6B43]'
                                : 'bg-warning',
                            )}
                            style={{ width: `${row.submissionToday}%` }}
                          />
                        </div>
                        <span className="w-9 text-xs font-medium tabular-nums text-muted-foreground">
                          {row.submissionToday}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={row.status}
                        variant={STATUS_VARIANT[row.status]}
                        className="rounded-full px-2.5 py-1"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

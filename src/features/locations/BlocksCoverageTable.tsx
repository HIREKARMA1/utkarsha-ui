import { ChevronRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import type { BlockCoverageRow } from '@/features/locations/types'

interface BlocksCoverageTableProps {
  rows: BlockCoverageRow[]
  selectedBlockId?: string
  onSelectBlock?: (block: BlockCoverageRow) => void
}

export function BlocksCoverageTable({
  rows,
  selectedBlockId,
  onSelectBlock,
}: BlocksCoverageTableProps) {
  return (
    <Card className="rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-forest">
          Blocks &amp; coverage
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0 pb-2">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                  Block
                </TableHead>
                <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                  Gram Panchayats
                </TableHead>
                <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                  Villages
                </TableHead>
                <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                  Yoga
                </TableHead>
                <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                  SRC
                </TableHead>
                <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
                  Teachers
                </TableHead>
                <TableHead className="min-w-[9rem] bg-muted/40 font-semibold text-muted-foreground">
                  Coverage
                </TableHead>
                <TableHead className="w-8 bg-muted/40" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => {
                const selected = selectedBlockId === row.id
                return (
                  <TableRow
                    key={row.id}
                    className={cn(
                      'cursor-pointer transition-colors hover:bg-muted/40',
                      selected && 'bg-gold/35 hover:bg-gold/40',
                    )}
                    onClick={() => onSelectBlock?.(row)}
                  >
                    <TableCell className="font-semibold text-forest">
                      {row.block}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.gramPanchayats}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.villages}
                    </TableCell>
                    <TableCell className="tabular-nums">{row.yoga}</TableCell>
                    <TableCell className="tabular-nums">{row.src}</TableCell>
                    <TableCell className="tabular-nums">{row.teachers}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-forest"
                            style={{ width: `${row.coverage}%` }}
                          />
                        </div>
                        <span className="w-9 text-xs font-medium tabular-nums text-muted-foreground">
                          {row.coverage}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="pr-4">
                      <ChevronRight
                        className={cn(
                          'h-4 w-4 text-muted-foreground',
                          selected && 'text-forest',
                        )}
                      />
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}

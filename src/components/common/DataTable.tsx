import type { ReactNode } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EmptyState } from '@/components/common/EmptyState'
import { cn } from '@/lib/utils'
import type { TableColumn } from '@/types'

interface DataTableProps<T extends { id: string | number }> {
  columns: TableColumn<T>[]
  data: T[]
  emptyTitle?: string
  emptyDescription?: string
  className?: string
  caption?: ReactNode
}

export function DataTable<T extends { id: string | number }>({
  columns,
  data,
  emptyTitle = 'No records found',
  emptyDescription = 'There is nothing to display yet.',
  className,
  caption,
}: DataTableProps<T>) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }

  return (
    <div className={cn('rounded-lg border border-border bg-card', className)}>
      <Table>
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => (
              <TableHead key={String(column.key)} className={column.className}>
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => (
            <TableRow key={row.id}>
              {columns.map((column) => (
                <TableCell key={String(column.key)} className={column.className}>
                  {column.render
                    ? column.render(row)
                    : String(row[column.key as keyof T] ?? '')}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

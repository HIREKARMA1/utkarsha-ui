import { useMemo, useState } from 'react'
import { YogaPageFrame } from '@/components/common/YogaPageFrame'
import { SectionCard } from '@/components/common/SectionCard'
import { ModuleToolbar } from '@/components/common/ModuleToolbar'
import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { YOGA_BATCHES } from '@/features/field-work/mock-data'
import { includesQuery } from '@/features/sections/shared'

export function YogaBatchesPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All status')

  const rows = useMemo(() => {
    return YOGA_BATCHES.filter((batch) => {
      if (status !== 'All status' && batch.status !== status) return false
      return includesQuery(search, batch.name, batch.venue, batch.sessionSlot)
    })
  }, [search, status])

  return (
    <YogaPageFrame description="Session-wise yoga classes at your centre. Use these when running today’s session and submitting reports.">
      <SectionCard>
        <ModuleToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search class or venue"
          filters={[
            {
              id: 'status',
              label: 'Status',
              value: status,
              onChange: setStatus,
              options: ['All status', 'Active', 'Paused'].map((value) => ({
                label: value,
                value,
              })),
            },
          ]}
        />

        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No classes" description="No session classes match." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="bg-muted/60">Class</TableHead>
                  <TableHead className="bg-muted/60">Session slot</TableHead>
                  <TableHead className="bg-muted/60">Venue</TableHead>
                  <TableHead className="bg-muted/60">Enrolled</TableHead>
                  <TableHead className="bg-muted/60">Avg attendance</TableHead>
                  <TableHead className="bg-muted/60">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-semibold">{row.name}</TableCell>
                    <TableCell className="text-teal">{row.sessionSlot}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.venue}
                    </TableCell>
                    <TableCell className="tabular-nums">{row.enrolled}</TableCell>
                    <TableCell className="tabular-nums">{row.avgAttendance}</TableCell>
                    <TableCell>
                      <StatusBadge
                        label={row.status}
                        variant={row.status === 'Active' ? 'success' : 'warning'}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </SectionCard>
    </YogaPageFrame>
  )
}

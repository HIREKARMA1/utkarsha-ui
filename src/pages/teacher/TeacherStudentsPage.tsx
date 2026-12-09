import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { ModuleToolbar } from '@/components/common/ModuleToolbar'
import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { TEACHER_STUDENTS } from '@/features/field-work/mock-data'
import { includesQuery } from '@/features/sections/shared'

export function TeacherStudentsPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All status')

  const rows = useMemo(() => {
    return TEACHER_STUDENTS.filter((row) => {
      if (status !== 'All status' && row.status !== status) return false
      return includesQuery(search, row.name, row.className, row.guardian, row.phone)
    })
  }, [search, status])

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Student Records"
          description="Maintain student and guardian details for the classes you conduct."
        />
      }
    >
      <SectionCard>
        <ModuleToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search student or guardian"
          filters={[
            {
              id: 'status',
              label: 'Status',
              value: status,
              onChange: setStatus,
              options: ['All status', 'Active', 'Irregular'].map((value) => ({
                label: value,
                value,
              })),
            },
          ]}
        />

        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No students" description="No records match." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="bg-muted/60">Student</TableHead>
                  <TableHead className="bg-muted/60">Class</TableHead>
                  <TableHead className="bg-muted/60">Guardian</TableHead>
                  <TableHead className="bg-muted/60">Phone</TableHead>
                  <TableHead className="bg-muted/60">Attendance</TableHead>
                  <TableHead className="bg-muted/60">Status</TableHead>
                  <TableHead className="bg-muted/60 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-semibold">{row.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.className}
                    </TableCell>
                    <TableCell>{row.guardian}</TableCell>
                    <TableCell className="tabular-nums">{row.phone}</TableCell>
                    <TableCell className="tabular-nums text-teal">
                      {row.attendance}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={row.status}
                        variant={
                          row.status === 'Active' ? 'success' : 'warning'
                        }
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          toast.message(`Opened record for ${row.name}`)
                        }
                      >
                        Update
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </SectionCard>
    </SectionShell>
  )
}

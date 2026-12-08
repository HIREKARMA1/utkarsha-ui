import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { KpiStrip } from '@/components/common/KpiStrip'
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
import {
  ADMIN_SRC_QUEUE,
  SRC_SCHEMES,
  SRC_UPDATES,
} from '@/features/field-work/mock-data'
import type { ApplicantStatus, SrcApplicant } from '@/features/field-work/types'
import { includesQuery } from '@/features/sections/shared'
import type { StatusVariant } from '@/types'

const STATUS_VARIANT: Record<ApplicantStatus, StatusVariant> = {
  Applied: 'info',
  'Documents pending': 'warning',
  'Under review': 'warning',
  Approved: 'success',
  Rejected: 'destructive',
}

export function AdminSrcApplicationsPage() {
  const [queue, setQueue] = useState(ADMIN_SRC_QUEUE)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All status')

  const rows = useMemo(() => {
    return queue.filter((row) => {
      if (status !== 'All status' && row.status !== status) return false
      return includesQuery(search, row.name, row.scheme, row.remark)
    })
  }, [queue, search, status])

  const setApplicantStatus = (id: string, next: ApplicantStatus) => {
    setQueue((prev) =>
      prev.map((row) => (row.id === id ? { ...row, status: next } : row)),
    )
    toast.success(`Marked applicant as ${next}`)
  }

  return (
    <SectionShell
      hero={
        <SectionHero
          title="SRC Applications"
          description="Review Jana Seba Kendra scheme activity and applicant cases logged by SRC workers."
        />
      }
    >
      <SectionCard>
        <KpiStrip
          items={[
            {
              label: 'Applications today',
              value: SRC_SCHEMES.reduce((sum, s) => sum + s.appliedToday, 0),
              tone: 'teal',
            },
            { label: 'Open cases', value: queue.length, tone: 'amber' },
            {
              label: 'SRC updates pending',
              value: SRC_UPDATES.filter((u) => u.status === 'Submitted').length,
              tone: 'amber',
            },
            { label: 'Schemes active', value: SRC_SCHEMES.length },
          ]}
        />
        <ModuleToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search applicant or scheme"
          filters={[
            {
              id: 'status',
              label: 'Status',
              value: status,
              onChange: setStatus,
              options: [
                'All status',
                'Applied',
                'Documents pending',
                'Under review',
                'Approved',
                'Rejected',
              ].map((value) => ({ label: value, value })),
            },
          ]}
        />

        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No SRC cases"
              description="Open applicant cases from SRC centres will appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="bg-muted/60">Applicant</TableHead>
                  <TableHead className="bg-muted/60">Scheme</TableHead>
                  <TableHead className="bg-muted/60">Remark</TableHead>
                  <TableHead className="bg-muted/60">Status</TableHead>
                  <TableHead className="bg-muted/60 text-right">Review</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row: SrcApplicant) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-semibold">{row.name}</TableCell>
                    <TableCell>{row.scheme}</TableCell>
                    <TableCell className="max-w-[240px] text-sm text-muted-foreground">
                      {row.remark}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={row.status}
                        variant={STATUS_VARIANT[row.status]}
                      />
                    </TableCell>
                    <TableCell className="space-x-2 text-right">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setApplicantStatus(row.id, 'Approved')}
                      >
                        Approve
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setApplicantStatus(row.id, 'Rejected')}
                      >
                        Reject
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

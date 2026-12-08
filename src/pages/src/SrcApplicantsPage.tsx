import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { ModuleToolbar } from '@/components/common/ModuleToolbar'
import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { SRC_APPLICANTS } from '@/features/field-work/mock-data'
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

const STATUSES: ApplicantStatus[] = [
  'Applied',
  'Documents pending',
  'Under review',
  'Approved',
  'Rejected',
]

export function SrcApplicantsPage() {
  const [applicants, setApplicants] = useState(SRC_APPLICANTS)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All status')

  const rows = useMemo(() => {
    return applicants.filter((row) => {
      if (status !== 'All status' && row.status !== status) return false
      return includesQuery(search, row.name, row.scheme, row.phone, row.remark)
    })
  }, [applicants, search, status])

  const updateStatus = (id: string, next: ApplicantStatus) => {
    setApplicants((prev) =>
      prev.map((row) => (row.id === id ? { ...row, status: next } : row)),
    )
    toast.success('Applicant status updated')
  }

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Applicants"
          description="Maintain status for each citizen who applied for a scheme at the centre today."
        />
      }
    >
      <SectionCard>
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
              options: ['All status', ...STATUSES].map((value) => ({
                label: value,
                value,
              })),
            },
          ]}
        />

        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No applicants"
              description="No applicant rows match the filters."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="bg-muted/60">Applicant</TableHead>
                  <TableHead className="bg-muted/60">Scheme</TableHead>
                  <TableHead className="bg-muted/60">Applied</TableHead>
                  <TableHead className="bg-muted/60">Remark</TableHead>
                  <TableHead className="bg-muted/60">Status</TableHead>
                  <TableHead className="bg-muted/60">Update</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row: SrcApplicant) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <p className="font-semibold">{row.name}</p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {row.phone}
                      </p>
                    </TableCell>
                    <TableCell>{row.scheme}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.appliedOn}
                    </TableCell>
                    <TableCell className="max-w-[220px] text-sm text-muted-foreground">
                      {row.remark}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={row.status}
                        variant={STATUS_VARIANT[row.status]}
                      />
                    </TableCell>
                    <TableCell>
                      <Select
                        value={row.status}
                        onValueChange={(value) =>
                          updateStatus(row.id, value as ApplicantStatus)
                        }
                      >
                        <SelectTrigger className="w-[170px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUSES.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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

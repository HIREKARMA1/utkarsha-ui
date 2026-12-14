import { useMemo, useState } from 'react'
import { Pencil, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { ModuleToolbar } from '@/components/common/ModuleToolbar'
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
import { ApplicantFormDialog } from '@/features/src-work/ApplicantFormDialog'
import { relativeDayLabel, todayIso } from '@/features/src-work/dates'
import { CURRENT_SRC_ID } from '@/features/src-work/seed-data'
import {
  addApplicant,
  updateApplicant,
  useSrcApplicants,
  useSrcSchemes,
} from '@/features/src-work/src-store'
import { APPLICANT_STATUS_PILL, PILL } from '@/features/src-work/src-ui'
import {
  APPLICANT_STATUSES,
  type SrcApplicantRecord,
} from '@/features/src-work/types'
import { includesQuery } from '@/features/sections/shared'
import { cn } from '@/lib/utils'

const HEAD =
  'bg-muted/40 text-xs font-semibold tracking-wide whitespace-nowrap text-muted-foreground uppercase first:pl-6 last:pr-6'
const CELL = 'px-4 py-3.5 first:pl-6 last:pr-6'

export function SrcApplicantsPage() {
  const applicants = useSrcApplicants(CURRENT_SRC_ID)
  const schemes = useSrcSchemes()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All status')
  const [scheme, setScheme] = useState('All schemes')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<SrcApplicantRecord | null>(null)
  const today = todayIso()

  const rows = useMemo(() => {
    return applicants
      .filter((row) => {
        if (status !== 'All status' && row.status !== status) return false
        if (scheme !== 'All schemes' && row.scheme !== scheme) return false
        return includesQuery(search, row.name, row.scheme, row.phone, row.village)
      })
      .sort((a, b) => b.updatedOn.localeCompare(a.updatedOn))
  }, [applicants, scheme, search, status])

  const workedToday = applicants.filter((a) => a.updatedOn === today).length

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Applicants"
          description="Register every citizen who applies for a scheme and keep their case updated. Today's updates flow into your end-of-day report."
          actions={
            <Button
              type="button"
              onClick={() => {
                setEditing(null)
                setDialogOpen(true)
              }}
            >
              <Plus className="h-4 w-4" />
              Register applicant
            </Button>
          }
        />
      }
    >
      <SectionCard>
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3 text-sm sm:px-6">
          <span className="font-semibold text-forest">{applicants.length}</span>
          <span className="text-muted-foreground">applicants in your register ·</span>
          <span className="font-semibold text-[#92400E]">{workedToday}</span>
          <span className="text-muted-foreground">worked on today</span>
        </div>
        <ModuleToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search applicant, phone, village or scheme"
          filters={[
            {
              id: 'scheme',
              label: 'Scheme',
              value: scheme,
              onChange: setScheme,
              options: ['All schemes', ...schemes.map((s) => s.name)].map(
                (value) => ({ label: value, value }),
              ),
            },
            {
              id: 'status',
              label: 'Status',
              value: status,
              onChange: setStatus,
              options: ['All status', ...APPLICANT_STATUSES].map((value) => ({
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
              description="Register an applicant or adjust the filters."
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className={HEAD}>Applicant</TableHead>
                <TableHead className={HEAD}>Scheme</TableHead>
                <TableHead className={HEAD}>Applied</TableHead>
                <TableHead className={HEAD}>Last update</TableHead>
                <TableHead className={HEAD}>Remark</TableHead>
                <TableHead className={HEAD}>Status</TableHead>
                <TableHead className={cn(HEAD, 'text-right')}>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-muted/30">
                  <TableCell className={CELL}>
                    <p className="font-semibold whitespace-nowrap text-forest">
                      {row.name}
                    </p>
                    <p className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                      {[row.phone, row.village].filter(Boolean).join(' · ')}
                    </p>
                  </TableCell>
                  <TableCell className={cn(CELL, 'whitespace-nowrap')}>
                    {row.scheme}
                  </TableCell>
                  <TableCell className={cn(CELL, 'whitespace-nowrap text-muted-foreground')}>
                    {relativeDayLabel(row.appliedOn)}
                  </TableCell>
                  <TableCell className={cn(CELL, 'whitespace-nowrap')}>
                    {row.updatedOn === today ? (
                      <span className="font-medium text-[#92400E]">Today</span>
                    ) : (
                      <span className="text-muted-foreground">
                        {relativeDayLabel(row.updatedOn)}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className={cn(CELL, 'max-w-[260px]')}>
                    <p className="text-sm text-foreground">{row.remark}</p>
                    {row.documentsPending ? (
                      <p className="mt-0.5 text-xs text-[#B45309]">
                        Pending: {row.documentsPending}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell className={CELL}>
                    <span className={cn(PILL, APPLICANT_STATUS_PILL[row.status])}>
                      {row.status}
                    </span>
                  </TableCell>
                  <TableCell className={cn(CELL, 'text-right')}>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-8 rounded-lg px-3 text-xs font-semibold text-forest"
                      onClick={() => {
                        setEditing(row)
                        setDialogOpen(true)
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Update
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </SectionCard>

      <ApplicantFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        applicant={editing}
        onSubmit={(values) => {
          if (editing) {
            updateApplicant(editing.id, values)
            toast.success(`${editing.name} updated`)
          } else {
            addApplicant({ ...values, srcId: CURRENT_SRC_ID })
            toast.success(`${values.name} registered`)
          }
        }}
      />
    </SectionShell>
  )
}

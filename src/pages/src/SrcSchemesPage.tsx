import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/common/ConfirmDeleteDialog'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { Button } from '@/components/ui/button'
import { ApplicantFormDialog } from '@/features/src-work/ApplicantFormDialog'
import { SchemeFormDialog } from '@/features/src-work/SchemeFormDialog'
import { todayIso } from '@/features/src-work/dates'
import { CURRENT_SRC_ID } from '@/features/src-work/seed-data'
import {
  addApplicant,
  addSrcScheme,
  deleteSrcScheme,
  isSchemeNameTaken,
  useSrcApplicants,
  useSrcSchemes,
} from '@/features/src-work/src-store'

export function SrcSchemesPage() {
  const applicants = useSrcApplicants(CURRENT_SRC_ID)
  const schemes = useSrcSchemes()
  const [scheme, setScheme] = useState<string | null>(null)
  const [addingScheme, setAddingScheme] = useState(false)
  const [deleting, setDeleting] = useState<{
    name: string
    applicants: number
  } | null>(null)
  const today = todayIso()
  const departments = [...new Set(schemes.map((s) => s.department))].sort()

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Schemes"
          description="Applications handled at your centre, by scheme. Counts come from your applicant register."
          actions={
            <Button type="button" onClick={() => setAddingScheme(true)}>
              <Plus className="h-4 w-4" />
              Add scheme
            </Button>
          }
        />
      }
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {schemes.map((option) => {
          const rows = applicants.filter((a) => a.scheme === option.name)
          const stats = [
            ['Today', rows.filter((a) => a.appliedOn === today).length],
            ['Approved', rows.filter((a) => a.status === 'Approved').length],
            [
              'Pending',
              rows.filter(
                (a) => a.status !== 'Approved' && a.status !== 'Rejected',
              ).length,
            ],
            ['Rejected', rows.filter((a) => a.status === 'Rejected').length],
          ] as const
          return (
            <SectionCard key={option.name} padded>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="flex flex-wrap items-center gap-2 font-semibold text-forest">
                    {option.name}
                    {option.addedBy ? (
                      <span className="rounded-full bg-[#FDF1D2] px-2 py-0.5 text-[11px] font-semibold text-[#92400E]">
                        New
                      </span>
                    ) : null}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {option.department} · {rows.length} total
                  </p>
                  {option.description ? (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {option.description}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setScheme(option.name)}
                  >
                    <Plus className="h-4 w-4" />
                    Application
                  </Button>
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#B91C1C] transition-colors hover:bg-[#FEE2E2]"
                    aria-label={`Delete ${option.name}`}
                    title="Delete scheme"
                    onClick={() =>
                      setDeleting({ name: option.name, applicants: rows.length })
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {stats.map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-border bg-background px-3 py-2"
                  >
                    <p className="text-[11px] text-muted-foreground">{label}</p>
                    <p className="text-lg font-semibold tabular-nums text-forest">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </SectionCard>
          )
        })}
      </div>

      <ApplicantFormDialog
        open={scheme !== null}
        onOpenChange={(open) => {
          if (!open) setScheme(null)
        }}
        defaultScheme={scheme ?? undefined}
        onSubmit={(values) => {
          addApplicant({ ...values, srcId: CURRENT_SRC_ID })
          toast.success(`${values.name} registered for ${values.scheme}`)
        }}
      />

      <SchemeFormDialog
        open={addingScheme}
        onOpenChange={setAddingScheme}
        departments={departments}
        isNameTaken={isSchemeNameTaken}
        onSubmit={(values) => {
          addSrcScheme({ ...values, addedBy: CURRENT_SRC_ID })
          toast.success(`${values.name} added to schemes`)
        }}
      />

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        title="Delete scheme?"
        description={
          deleting
            ? deleting.applicants > 0
              ? `${deleting.name} will be removed from your schemes. Its ${deleting.applicants} registered applicant(s) stay in your register, but no new applications can be added under it.`
              : `${deleting.name} will be removed from your schemes. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete scheme"
        onConfirm={() => {
          if (!deleting) return
          deleteSrcScheme(deleting.name)
          toast.success(`${deleting.name} deleted`)
        }}
      />
    </SectionShell>
  )
}

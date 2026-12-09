import { useState } from 'react'
import { toast } from 'sonner'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SRC_SCHEMES } from '@/features/field-work/mock-data'
import type { SrcScheme } from '@/features/field-work/types'

export function SrcSchemesPage() {
  const [schemes, setSchemes] = useState(SRC_SCHEMES)

  const bump = (id: string, field: keyof Pick<SrcScheme, 'appliedToday' | 'approved' | 'pending' | 'rejected'>, delta: number) => {
    setSchemes((prev) =>
      prev.map((scheme) =>
        scheme.id === id
          ? {
              ...scheme,
              [field]: Math.max(0, scheme[field] + delta),
            }
          : scheme,
      ),
    )
  }

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Today's Schemes"
          description="Track how many scheme applications were handled at the Jana Seba Kendra today."
        />
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        {schemes.map((scheme) => (
          <SectionCard key={scheme.id} padded>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold text-forest">{scheme.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {scheme.department}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  bump(scheme.id, 'appliedToday', 1)
                  bump(scheme.id, 'pending', 1)
                  toast.success(`Logged application for ${scheme.name}`)
                }}
              >
                + Application
              </Button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(
                [
                  ['appliedToday', 'Applied'],
                  ['approved', 'Approved'],
                  ['pending', 'Pending'],
                  ['rejected', 'Rejected'],
                ] as const
              ).map(([field, label]) => (
                <div
                  key={field}
                  className="rounded-xl border border-border bg-background px-3 py-2"
                >
                  <p className="text-[11px] text-muted-foreground">{label}</p>
                  <Input
                    type="number"
                    min={0}
                    value={scheme[field]}
                    onChange={(event) =>
                      setSchemes((prev) =>
                        prev.map((row) =>
                          row.id === scheme.id
                            ? {
                                ...row,
                                [field]: Number(event.target.value) || 0,
                              }
                            : row,
                        ),
                      )
                    }
                    className="mt-1 h-8"
                  />
                </div>
              ))}
            </div>
          </SectionCard>
        ))}
      </div>
    </SectionShell>
  )
}

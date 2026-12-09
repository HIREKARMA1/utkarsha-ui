import { useState } from 'react'
import { toast } from 'sonner'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { ReportSubmitForm } from '@/features/field-work/ReportSubmitForm'
import { MyReportsList } from '@/features/field-work/MyReportsList'
import { SRC_SCHEMES, SRC_UPDATES } from '@/features/field-work/mock-data'
import type { FieldReport } from '@/features/field-work/types'

export function SrcDailyUpdatePage() {
  const [updates, setUpdates] = useState(SRC_UPDATES)
  const appliedToday = SRC_SCHEMES.reduce((sum, s) => sum + s.appliedToday, 0)

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Daily Update"
          description="Summarise today’s Jana Seba Kendra work so Admin can review what was done."
        />
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard padded>
          <div className="mb-4 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm">
            <p className="font-medium text-forest">Today at a glance</p>
            <p className="text-muted-foreground">
              {appliedToday} applications across {SRC_SCHEMES.length} schemes
              (from Today&apos;s Schemes screen).
            </p>
          </div>
          <ReportSubmitForm
            programmeLabel="SRC"
            defaultMetric={`${appliedToday} applications`}
            requirePhoto={false}
            onSubmit={(payload) => {
              const next: FieldReport = {
                id: `su-${Date.now()}`,
                ...payload,
                status: 'Submitted',
              }
              setUpdates((prev) => [next, ...prev])
              toast.success('SRC daily update sent for admin review')
            }}
          />
        </SectionCard>
        <SectionCard>
          <div className="border-b border-border px-4 py-4 sm:px-6">
            <h2 className="font-semibold text-forest">Latest updates</h2>
          </div>
          <MyReportsList
            reports={updates.slice(0, 3)}
            emptyTitle="No updates yet"
          />
        </SectionCard>
      </div>
    </SectionShell>
  )
}

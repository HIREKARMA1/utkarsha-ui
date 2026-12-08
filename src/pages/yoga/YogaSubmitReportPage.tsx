import { useState } from 'react'
import { toast } from 'sonner'
import { YogaPageFrame } from '@/components/common/YogaPageFrame'
import { SectionCard } from '@/components/common/SectionCard'
import { ReportSubmitForm } from '@/features/field-work/ReportSubmitForm'
import { MyReportsList } from '@/features/field-work/MyReportsList'
import { YOGA_REPORTS } from '@/features/field-work/mock-data'
import type { FieldReport } from '@/features/field-work/types'

export function YogaSubmitReportPage() {
  const [reports, setReports] = useState(YOGA_REPORTS)

  return (
    <YogaPageFrame description="Submit today’s yoga report with photo proof. Admin will review and verify.">
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard padded>
          <h2 className="mb-4 text-base font-semibold text-forest">
            New report for today
          </h2>
          <ReportSubmitForm
            programmeLabel="Yoga"
            defaultMetric="42 participants"
            requirePhoto
            onSubmit={(payload) => {
              const next: FieldReport = {
                id: `yr-${Date.now()}`,
                ...payload,
                status: 'Submitted',
              }
              setReports((prev) => [next, ...prev])
              toast.success('Yoga report submitted for admin review')
            }}
          />
        </SectionCard>
        <SectionCard>
          <div className="border-b border-border px-4 py-4 sm:px-6">
            <h2 className="font-semibold text-forest">Latest submissions</h2>
          </div>
          <MyReportsList reports={reports.slice(0, 3)} />
        </SectionCard>
      </div>
    </YogaPageFrame>
  )
}

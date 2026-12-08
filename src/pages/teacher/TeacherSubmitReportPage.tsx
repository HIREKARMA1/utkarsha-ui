import { useState } from 'react'
import { toast } from 'sonner'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { ReportSubmitForm } from '@/features/field-work/ReportSubmitForm'
import { MyReportsList } from '@/features/field-work/MyReportsList'
import { TEACHER_REPORTS } from '@/features/field-work/mock-data'
import type { FieldReport } from '@/features/field-work/types'

export function TeacherSubmitReportPage() {
  const [reports, setReports] = useState(TEACHER_REPORTS)

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Submit Daily Report"
          description="After classes, submit today’s report with a class photo so Admin can review and verify."
        />
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard padded>
          <h2 className="mb-4 text-base font-semibold text-forest">
            End-of-day report
          </h2>
          <ReportSubmitForm
            programmeLabel="Teacher"
            defaultMetric="31 of 34 present"
            requirePhoto
            onSubmit={(payload) => {
              const next: FieldReport = {
                id: `tr-${Date.now()}`,
                ...payload,
                status: 'Submitted',
              }
              setReports((prev) => [next, ...prev])
              toast.success('Teacher report submitted for admin review')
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
    </SectionShell>
  )
}

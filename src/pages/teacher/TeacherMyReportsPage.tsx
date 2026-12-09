import { useState } from 'react'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { MyReportsList } from '@/features/field-work/MyReportsList'
import { TEACHER_REPORTS } from '@/features/field-work/mock-data'

export function TeacherMyReportsPage() {
  const [reports] = useState(TEACHER_REPORTS)

  return (
    <SectionShell
      hero={
        <SectionHero
          title="My Reports"
          description="See which class reports Admin has approved, returned, or is still reviewing."
        />
      }
    >
      <SectionCard>
        <MyReportsList reports={reports} />
      </SectionCard>
    </SectionShell>
  )
}

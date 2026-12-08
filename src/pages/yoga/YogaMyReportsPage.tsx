import { useState } from 'react'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { MyReportsList } from '@/features/field-work/MyReportsList'
import { YOGA_REPORTS } from '@/features/field-work/mock-data'

export function YogaMyReportsPage() {
  const [reports] = useState(YOGA_REPORTS)

  return (
    <SectionShell
      hero={
        <SectionHero
          title="My Reports"
          description="Track admin review status for your yoga session reports and photo verification."
        />
      }
    >
      <SectionCard>
        <MyReportsList reports={reports} />
      </SectionCard>
    </SectionShell>
  )
}

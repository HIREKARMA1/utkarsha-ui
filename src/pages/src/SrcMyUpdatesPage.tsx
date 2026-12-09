import { useState } from 'react'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { MyReportsList } from '@/features/field-work/MyReportsList'
import { SRC_UPDATES } from '@/features/field-work/mock-data'

export function SrcMyUpdatesPage() {
  const [updates] = useState(SRC_UPDATES)

  return (
    <SectionShell
      hero={
        <SectionHero
          title="My Updates"
          description="Track Admin review of your SRC daily updates."
        />
      }
    >
      <SectionCard>
        <MyReportsList reports={updates} emptyTitle="No updates yet" />
      </SectionCard>
    </SectionShell>
  )
}

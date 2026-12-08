import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { TEACHER_CLASSES } from '@/features/field-work/mock-data'

export function TeacherClassesPage() {
  return (
    <SectionShell
      hero={
        <SectionHero
          title="My Classes"
          description="Classes you conduct. Use these when marking attendance and writing the daily report."
        />
      }
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {TEACHER_CLASSES.map((item) => (
          <SectionCard key={item.id} padded>
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-semibold text-forest">{item.name}</h2>
              <StatusBadge
                label={item.status}
                variant={item.status === 'Today' ? 'info' : 'warning'}
              />
            </div>
            <p className="mt-1 text-sm text-teal">{item.subject}</p>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Schedule</dt>
                <dd>{item.schedule}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Students</dt>
                <dd className="tabular-nums">{item.students}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Venue</dt>
                <dd className="text-right">{item.venue}</dd>
              </div>
            </dl>
          </SectionCard>
        ))}
      </div>
    </SectionShell>
  )
}

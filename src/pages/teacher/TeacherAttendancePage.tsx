import { useState } from 'react'
import { toast } from 'sonner'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { TEACHER_CLASSES } from '@/features/field-work/mock-data'

export function TeacherAttendancePage() {
  const [presentMap, setPresentMap] = useState<Record<string, number>>(
    Object.fromEntries(TEACHER_CLASSES.map((c) => [c.id, 0])),
  )
  const [done, setDone] = useState<Record<string, boolean>>({})

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Class Attendance"
          description="Mark present count for each class you conducted today. This feeds your end-of-day report."
        />
      }
    >
      <div className="grid gap-4">
        {TEACHER_CLASSES.filter((c) => c.status === 'Today').map((item) => {
          const marked = Boolean(done[item.id])
          return (
            <SectionCard key={item.id} padded>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-forest">
                    {item.name}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {item.subject} · {item.schedule}
                  </p>
                </div>
                <StatusBadge
                  label={marked ? 'Marked' : 'Pending'}
                  variant={marked ? 'success' : 'warning'}
                />
              </div>

              <div className="mt-4 flex flex-wrap items-end gap-3">
                <div>
                  <p className="mb-1 text-xs text-muted-foreground">
                    Present / {item.students}
                  </p>
                  <Input
                    type="number"
                    min={0}
                    max={item.students}
                    value={presentMap[item.id] ?? 0}
                    onChange={(event) =>
                      setPresentMap((prev) => ({
                        ...prev,
                        [item.id]: Number(event.target.value) || 0,
                      }))
                    }
                    className="w-28"
                  />
                </div>
                <Button
                  type="button"
                  onClick={() => {
                    setDone((prev) => ({ ...prev, [item.id]: true }))
                    toast.success(
                      `Attendance saved for ${item.name}: ${presentMap[item.id]}/${item.students}`,
                    )
                  }}
                >
                  Save attendance
                </Button>
              </div>
            </SectionCard>
          )
        })}
      </div>
    </SectionShell>
  )
}

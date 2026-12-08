import { useState } from 'react'
import { toast } from 'sonner'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { YOGA_SESSIONS } from '@/features/field-work/mock-data'
import type { YogaSession } from '@/features/field-work/types'

export function YogaSessionsPage() {
  const [sessions, setSessions] = useState(YOGA_SESSIONS)

  const updateSession = (id: string, patch: Partial<YogaSession>) => {
    setSessions((prev) =>
      prev.map((session) => (session.id === id ? { ...session, ...patch } : session)),
    )
  }

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Today's Sessions"
          description="Conduct each yoga session for your batches. Capture present count before submitting the daily report."
        />
      }
    >
      <div className="grid gap-4">
        {sessions.map((session) => (
          <SectionCard key={session.id} padded>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-forest">
                  {session.batchName}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Session slot · {session.slot}
                </p>
              </div>
              <StatusBadge
                label={session.status}
                variant={
                  session.status === 'Completed'
                    ? 'success'
                    : session.status === 'In progress'
                      ? 'info'
                      : 'warning'
                }
              />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-background px-3 py-2">
                <p className="text-xs text-muted-foreground">Planned</p>
                <p className="text-xl font-semibold tabular-nums text-forest">
                  {session.planned}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background px-3 py-2">
                <p className="text-xs text-muted-foreground">Present</p>
                <Input
                  type="number"
                  min={0}
                  max={session.planned}
                  value={session.present}
                  onChange={(event) =>
                    updateSession(session.id, {
                      present: Number(event.target.value) || 0,
                    })
                  }
                  className="mt-1 h-9"
                />
              </div>
              <div className="rounded-xl border border-border bg-background px-3 py-2">
                <p className="text-xs text-muted-foreground">Notes</p>
                <Input
                  value={session.notes}
                  onChange={(event) =>
                    updateSession(session.id, { notes: event.target.value })
                  }
                  placeholder="Optional"
                  className="mt-1 h-9"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  updateSession(session.id, { status: 'In progress' })
                  toast.message(`Started ${session.batchName}`)
                }}
              >
                Start session
              </Button>
              <Button
                type="button"
                onClick={() => {
                  updateSession(session.id, { status: 'Completed' })
                  toast.success(
                    `Completed ${session.batchName} · ${session.present} present`,
                  )
                }}
              >
                Mark completed
              </Button>
            </div>
          </SectionCard>
        ))}
      </div>
    </SectionShell>
  )
}

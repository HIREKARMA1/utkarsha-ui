import { Link } from 'react-router-dom'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { KpiStrip } from '@/components/common/KpiStrip'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/common/StatusBadge'
import {
  SRC_APPLICANTS,
  SRC_SCHEMES,
  SRC_UPDATES,
} from '@/features/field-work/mock-data'

export function SrcDashboardPage() {
  const appliedToday = SRC_SCHEMES.reduce((sum, s) => sum + s.appliedToday, 0)
  const pendingApplicants = SRC_APPLICANTS.filter(
    (a) =>
      a.status === 'Under review' ||
      a.status === 'Documents pending' ||
      a.status === 'Applied',
  ).length

  return (
    <SectionShell
      hero={
        <SectionHero
          title="SRC · Jana Seba Kendra"
          description="Record schemes applied today, track each applicant’s status, and send a daily update for Admin review."
          actions={
            <>
              <Button asChild variant="secondary" className="border-white/10 bg-white/10 text-white hover:bg-white/15 hover:text-white">
                <Link to="/src/applicants">Applicants</Link>
              </Button>
              <Button asChild>
                <Link to="/src/daily-update">Daily update</Link>
              </Button>
            </>
          }
        />
      }
    >
      <div className="space-y-4">
        <SectionCard>
          <KpiStrip
            items={[
              { label: 'Applications today', value: appliedToday, tone: 'teal' },
              { label: 'Schemes touched', value: SRC_SCHEMES.length },
              {
                label: 'Open applicant cases',
                value: pendingApplicants,
                tone: 'amber',
              },
              {
                label: 'Updates with Admin',
                value: SRC_UPDATES.filter((u) => u.status === 'Submitted').length,
                tone: 'amber',
              },
            ]}
          />
        </SectionCard>

        <div className="grid gap-4 lg:grid-cols-2">
          <SectionCard>
            <div className="border-b border-border px-4 py-4 sm:px-6">
              <h2 className="font-semibold text-forest">Your workflow</h2>
            </div>
            <ol className="space-y-3 px-4 py-4 text-sm sm:px-6">
              <li>
                <span className="font-medium text-forest">1. Schemes today</span>
                <p className="text-muted-foreground">
                  Log how many applications were taken for each scheme.
                </p>
              </li>
              <li>
                <span className="font-medium text-forest">2. Applicant status</span>
                <p className="text-muted-foreground">
                  Keep each citizen case updated (documents, review, approved).
                </p>
              </li>
              <li>
                <span className="font-medium text-forest">3. Daily update</span>
                <p className="text-muted-foreground">
                  Send today’s summary so Admin can review centre activity.
                </p>
              </li>
            </ol>
          </SectionCard>

          <SectionCard>
            <div className="border-b border-border px-4 py-4 sm:px-6">
              <h2 className="font-semibold text-forest">Recent updates</h2>
            </div>
            <div className="divide-y divide-border">
              {SRC_UPDATES.map((update) => (
                <div
                  key={update.id}
                  className="flex items-start justify-between gap-3 px-4 py-3 sm:px-6"
                >
                  <div>
                    <p className="text-sm font-medium">{update.date}</p>
                    <p className="text-xs text-muted-foreground">
                      {update.keyMetric}
                    </p>
                  </div>
                  <StatusBadge
                    label={update.status}
                    variant={
                      update.status === 'Approved'
                        ? 'success'
                        : update.status === 'Returned'
                          ? 'destructive'
                          : 'warning'
                    }
                  />
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </SectionShell>
  )
}

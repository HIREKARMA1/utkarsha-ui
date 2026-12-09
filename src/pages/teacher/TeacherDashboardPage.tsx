import { Link } from 'react-router-dom'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { KpiStrip } from '@/components/common/KpiStrip'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/common/StatusBadge'
import {
  TEACHER_CLASSES,
  TEACHER_REPORTS,
  TEACHER_STUDENTS,
} from '@/features/field-work/mock-data'

export function TeacherDashboardPage() {
  return (
    <SectionShell
      hero={
        <SectionHero
          title="Tuition Teacher"
          description="Conduct classes, maintain student records, then submit an end-of-day report with photo proof for admin review."
          actions={
            <>
              <Button asChild variant="secondary" className="border-white/10 bg-white/10 text-white hover:bg-white/15 hover:text-white">
                <Link to="/teacher/students">Student records</Link>
              </Button>
              <Button asChild>
                <Link to="/teacher/submit-report">Submit report</Link>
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
              {
                label: 'Classes today',
                value: TEACHER_CLASSES.filter((c) => c.status === 'Today').length,
                tone: 'teal',
              },
              { label: 'Students', value: TEACHER_STUDENTS.length },
              {
                label: 'Irregular',
                value: TEACHER_STUDENTS.filter((s) => s.status === 'Irregular')
                  .length,
                tone: 'amber',
              },
              {
                label: 'Pending admin review',
                value: TEACHER_REPORTS.filter((r) => r.status === 'Submitted')
                  .length,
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
                <span className="font-medium text-forest">1. Conduct class</span>
                <p className="text-muted-foreground">
                  Open today’s classes and mark attendance.
                </p>
              </li>
              <li>
                <span className="font-medium text-forest">2. Student records</span>
                <p className="text-muted-foreground">
                  Keep guardian and attendance notes updated.
                </p>
              </li>
              <li>
                <span className="font-medium text-forest">3. End-of-day report</span>
                <p className="text-muted-foreground">
                  Submit report with class photo so Admin can verify.
                </p>
              </li>
            </ol>
          </SectionCard>

          <SectionCard>
            <div className="border-b border-border px-4 py-4 sm:px-6">
              <h2 className="font-semibold text-forest">Report queue</h2>
            </div>
            <div className="divide-y divide-border">
              {TEACHER_REPORTS.map((report) => (
                <div
                  key={report.id}
                  className="flex items-start justify-between gap-3 px-4 py-3 sm:px-6"
                >
                  <div>
                    <p className="text-sm font-medium">{report.date}</p>
                    <p className="text-xs text-muted-foreground">
                      {report.keyMetric}
                    </p>
                  </div>
                  <StatusBadge
                    label={report.status}
                    variant={
                      report.status === 'Approved'
                        ? 'success'
                        : report.status === 'Returned'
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

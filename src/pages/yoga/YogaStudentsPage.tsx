import { Link } from 'react-router-dom'
import { YogaPageFrame } from '@/components/common/YogaPageFrame'
import { SectionCard } from '@/components/common/SectionCard'
import { YOGA_PARTICIPANTS } from '@/features/yoga/dashboard-data'
import { cn } from '@/lib/utils'

export function YogaStudentsPage() {
  return (
    <YogaPageFrame description="Participants registered at your yoga centre with attendance health.">
      <SectionCard padded>
        <div className="space-y-3">
          {YOGA_PARTICIPANTS.map((person) => (
            <div
              key={person.id}
              className="flex items-center gap-3 rounded-xl border border-border bg-background px-3 py-3"
            >
              <div
                className={cn(
                  'flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold',
                  person.tone,
                )}
              >
                {person.initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">{person.name}</p>
                <p className="text-sm text-muted-foreground">{person.meta}</p>
              </div>
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-xs font-medium',
                  person.status === 'Regular'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-rose-100 text-rose-700',
                )}
              >
                {person.status}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Need today’s overview?{' '}
          <Link
            to="/yoga/dashboard"
            className="font-medium text-primary hover:underline"
          >
            Back to dashboard
          </Link>
        </p>
      </SectionCard>
    </YogaPageFrame>
  )
}

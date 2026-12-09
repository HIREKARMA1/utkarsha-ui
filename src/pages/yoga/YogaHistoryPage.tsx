import { YogaPageFrame } from '@/components/common/YogaPageFrame'
import { SectionCard } from '@/components/common/SectionCard'
import { YOGA_REPORT_HISTORY } from '@/features/yoga/dashboard-data'
import { cn } from '@/lib/utils'

export function YogaHistoryPage() {
  return (
    <YogaPageFrame description="Past yoga reports and admin verification outcomes.">
      <SectionCard>
        <div className="divide-y divide-border">
          {YOGA_REPORT_HISTORY.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 px-4 py-4 sm:px-6"
            >
              <div>
                <p className="font-medium text-foreground">{item.date}</p>
                <p className="text-sm text-muted-foreground">{item.summary}</p>
              </div>
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-xs font-medium',
                  item.status === 'Approved'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-rose-100 text-rose-700',
                )}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </SectionCard>
    </YogaPageFrame>
  )
}

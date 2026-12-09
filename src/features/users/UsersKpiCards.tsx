import { Card, CardContent } from '@/components/ui/card'
import type { UserCategoryCount } from '@/features/users/types'
import { cn } from '@/lib/utils'

interface UsersKpiCardsProps {
  counts: UserCategoryCount[]
}

const CARD_META: Record<
  UserCategoryCount['key'],
  { title: string; hint: string; tagClass: string; valueClass: string }
> = {
  all: {
    title: 'Total Users',
    hint: 'All roles',
    tagClass: 'bg-[#E8EFE9] text-forest',
    valueClass: 'text-forest',
  },
  yoga: {
    title: 'Yoga Teachers',
    hint: 'Active programs',
    tagClass: 'bg-[#DDF3E4] text-[#1F6B43]',
    valueClass: 'text-[#1F6B43]',
  },
  teacher: {
    title: 'Teachers',
    hint: 'Tuition centers',
    tagClass: 'bg-[#E8E4F7] text-[#5B4B8A]',
    valueClass: 'text-[#5B4B8A]',
  },
  src: {
    title: 'SRC Workers',
    hint: 'Social Resource',
    tagClass: 'bg-[#F6EBD2] text-[#8A6A2F]',
    valueClass: 'text-[#8A6A2F]',
  },
}

const ORDER: UserCategoryCount['key'][] = ['all', 'yoga', 'teacher', 'src']

export function UsersKpiCards({ counts }: UsersKpiCardsProps) {
  const byKey = Object.fromEntries(counts.map((item) => [item.key, item.count])) as Record<
    UserCategoryCount['key'],
    number
  >

  return (
    <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {ORDER.map((key) => {
        const meta = CARD_META[key]
        return (
          <Card key={key} className="rounded-2xl border-border/80 shadow-sm">
            <CardContent className="flex items-start justify-between gap-3 pt-5">
              <div className="min-w-0 space-y-2">
                <p className="text-sm text-muted-foreground">{meta.title}</p>
                <p
                  className={cn(
                    'font-display text-3xl font-semibold tracking-tight tabular-nums',
                    meta.valueClass,
                  )}
                >
                  {byKey[key] ?? 0}
                </p>
              </div>
              <span
                className={cn(
                  'rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap',
                  meta.tagClass,
                )}
              >
                {meta.hint}
              </span>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

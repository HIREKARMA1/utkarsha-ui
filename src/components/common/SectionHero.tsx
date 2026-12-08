import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface SectionHeroProps {
  title: string
  description?: string
  actions?: ReactNode
  className?: string
  children?: ReactNode
}

export function SectionHero({
  title,
  description,
  actions,
  className,
  children,
}: SectionHeroProps) {
  return (
    <section className={cn('bg-transparent text-foreground', className)}>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pt-2 pb-6 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-forest sm:text-4xl">
            {title}
          </h1>
          {description ? (
            <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
          ) : null}
          {children}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </section>
  )
}

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface YogaPageFrameProps {
  description?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
}

/** Clean yoga content wrapper — page title comes from the header only. */
export function YogaPageFrame({
  description,
  actions,
  children,
  className,
}: YogaPageFrameProps) {
  return (
    <div className={cn('space-y-4', className)}>
      {description || actions ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          {description ? (
            <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
          ) : (
            <span />
          )}
          {actions ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  )
}

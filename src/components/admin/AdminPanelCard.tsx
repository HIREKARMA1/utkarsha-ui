import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface AdminPanelCardProps {
  children: ReactNode
  className?: string
  header?: ReactNode
}

/** White rounded content panel used by Yoga / role admin tables. */
export function AdminPanelCard({
  children,
  className,
  header,
}: AdminPanelCardProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-border bg-card shadow-sm',
        className,
      )}
    >
      {header ? (
        <div className="space-y-4 border-b border-border px-4 py-4 sm:px-6">
          {header}
        </div>
      ) : null}
      {children}
    </div>
  )
}

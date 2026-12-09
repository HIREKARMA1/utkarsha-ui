import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface SectionCardProps {
  children: ReactNode
  className?: string
  padded?: boolean
}

export function SectionCard({
  children,
  className,
  padded = false,
}: SectionCardProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-border bg-card shadow-sm',
        padded && 'p-4 sm:p-6',
        className,
      )}
    >
      {children}
    </div>
  )
}

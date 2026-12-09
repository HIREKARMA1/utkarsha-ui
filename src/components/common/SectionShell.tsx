import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface SectionShellProps {
  hero: ReactNode
  children: ReactNode
  className?: string
  /** Kept for compatibility; light heroes no longer need card overlap */
  overlap?: boolean
}

export function SectionShell({
  hero,
  children,
  className,
}: SectionShellProps) {
  return (
    <div className={cn('-mx-4 -mt-2 sm:-mx-6 lg:-mx-8', className)}>
      {hero}
      <div className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        {children}
      </div>
    </div>
  )
}

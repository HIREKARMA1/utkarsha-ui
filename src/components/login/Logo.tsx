import { cn } from '@/lib/utils'
import logoUrl from '@/assets/utkarsha-logo.png'

type LogoProps = {
  className?: string
  /** Full lockup (lotus + wordmark) vs compact mark size */
  size?: 'sm' | 'md' | 'lg' | 'hero'
}

const SIZE_CLASS = {
  sm: 'h-10 w-auto',
  md: 'h-14 w-auto',
  lg: 'h-[4.5rem] w-auto',
  hero: 'h-[5.5rem] w-auto max-w-[220px]',
} as const

export function Logo({ className, size = 'md' }: LogoProps) {
  return (
    <img
      src={logoUrl}
      alt="Utkarsha logo"
      className={cn('object-contain object-left', SIZE_CLASS[size], className)}
      decoding="async"
    />
  )
}

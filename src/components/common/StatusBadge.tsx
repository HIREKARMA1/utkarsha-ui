import { Badge } from '@/components/ui/badge'
import type { StatusVariant } from '@/types'

const VARIANT_MAP: Record<
  StatusVariant,
  'default' | 'success' | 'warning' | 'destructive' | 'info' | 'muted' | 'secondary'
> = {
  default: 'default',
  success: 'success',
  warning: 'warning',
  destructive: 'destructive',
  info: 'info',
  muted: 'muted',
}

interface StatusBadgeProps {
  label: string
  variant?: StatusVariant
  className?: string
}

export function StatusBadge({
  label,
  variant = 'default',
  className,
}: StatusBadgeProps) {
  return (
    <Badge variant={VARIANT_MAP[variant]} className={className}>
      {label}
    </Badge>
  )
}

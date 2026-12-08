import { cn } from '@/lib/utils'
import { APP_NAME } from '@/constants/branding'
import logoUrl from '@/assets/logo.svg'

interface AppLogoProps {
  className?: string
  showText?: boolean
  compact?: boolean
  inverted?: boolean
}

export function AppLogo({
  className,
  showText = true,
  compact = false,
  inverted = false,
}: AppLogoProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <img
        src={logoUrl}
        alt={`${APP_NAME} logo placeholder`}
        className={cn(
          'rounded-md shadow-sm',
          compact ? 'h-8 w-8' : 'h-10 w-10',
        )}
      />
      {showText ? (
        <div className="min-w-0">
          <p
            className={cn(
              'truncate font-semibold tracking-[0.08em]',
              compact ? 'text-sm' : 'text-base',
              inverted ? 'text-sidebar-foreground' : 'text-forest',
            )}
          >
            {APP_NAME}
          </p>
          {!compact ? (
            <p
              className={cn(
                'truncate text-[11px] leading-tight',
                inverted
                  ? 'text-sidebar-foreground/70'
                  : 'text-muted-foreground',
              )}
            >
              Program Management
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

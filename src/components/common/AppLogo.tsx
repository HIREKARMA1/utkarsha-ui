import { cn } from '@/lib/utils'
import { APP_NAME } from '@/constants/branding'
import logoUrl from '@/assets/utkarsha-logo.png'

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
    <div className={cn('flex items-center gap-2.5', className)}>
      <img
        src={logoUrl}
        alt={`${APP_NAME} logo`}
        className={cn(
          'rounded-md object-contain object-left shadow-sm',
          compact ? 'h-9 w-auto max-w-[120px]' : 'h-12 w-auto max-w-[160px]',
          !showText && (compact ? 'h-8 max-w-[40px] object-left' : 'h-10 max-w-[48px] object-left'),
        )}
      />
      {/* Wordmark is included in the brand logo artwork when showText is true */}
      {showText && inverted ? (
        <span className="sr-only">{APP_NAME}</span>
      ) : null}
    </div>
  )
}

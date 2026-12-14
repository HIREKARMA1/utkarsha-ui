import { Link } from 'react-router-dom'
import { BrandHero } from '@/components/login/BrandHero'
import { LoginForm } from '@/components/login/LoginForm'
import { Logo } from '@/components/login/Logo'
import { AUTH_PLACEHOLDER_ROUTES } from '@/constants/theme'
import { usePageTitle } from '@/hooks/use-page-title'

export function LoginPage() {
  usePageTitle('Sign in')
  const year = new Date().getFullYear()

  return (
    <div className="h-dvh overflow-hidden bg-[var(--page-bg)] font-sans text-[var(--ink)]">
      <div className="mx-auto grid h-full w-full grid-cols-1 overflow-hidden max-[860px]:grid-rows-[auto_minmax(0,1fr)] min-[861px]:grid-cols-[1.05fr_1fr]">
        <BrandHero />

        <main
          aria-label="Sign in"
          className="flex min-h-0 flex-col items-center justify-center gap-3 overflow-hidden px-4 py-4 max-[860px]:px-3 max-[860px]:py-3 min-[861px]:gap-4 min-[861px]:px-8 min-[861px]:py-6"
        >
          <div className="flex w-full max-w-[420px] min-h-0 flex-col rounded-2xl border border-[var(--border)] bg-[var(--card)] px-5 py-5 shadow-[0_12px_32px_rgba(18,38,28,0.08)] max-[860px]:px-4 max-[860px]:py-4 min-[861px]:px-8 min-[861px]:py-6">
            <div className="mb-3 flex flex-col items-start gap-2 min-[861px]:mb-4">
              <Logo size="sm" className="min-[861px]:hidden" />
              <span className="inline-block rounded-full bg-[var(--gold-soft)] px-3 py-[4px] text-[11px] font-semibold tracking-[0.04em] text-[var(--forest)] min-[861px]:text-[12px]">
                Welcome back
              </span>
            </div>

            <h2 className="mb-1 font-serif text-[26px] leading-[1.15] font-semibold text-[var(--forest)] min-[861px]:text-[30px]">
              Sign in to Utkarsha
            </h2>
            <p className="mb-4 text-[13px] leading-[1.45] text-[var(--muted-text)] min-[861px]:mb-5 min-[861px]:text-[14px]">
              Enter your credentials to continue to your programs, batches and
              reports.
            </p>

            <LoginForm compact />

            <p className="mt-4 border-t border-[var(--border)] pt-3 text-[12px] leading-[1.45] text-[var(--muted-text)] min-[861px]:mt-5 min-[861px]:pt-4 min-[861px]:text-[13px]">
              New to Utkarsha? Accounts are set up by your{' '}
              <span className="font-semibold text-[var(--forest)]">
                Administrator
              </span>
              .{' '}
              <Link
                to={AUTH_PLACEHOLDER_ROUTES.requestAccess}
                className="font-medium text-[var(--teal)] no-underline transition-colors duration-150 ease-out hover:text-[var(--forest)] hover:underline focus-visible:rounded focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
              >
                Request access
              </Link>
            </p>
          </div>

          <p className="shrink-0 text-center text-[11px] text-[var(--muted-text)] min-[861px]:text-[12px]">
            © {year} Utkarsha · Community Development &amp; Program Management
            System
          </p>
        </main>
      </div>
    </div>
  )
}

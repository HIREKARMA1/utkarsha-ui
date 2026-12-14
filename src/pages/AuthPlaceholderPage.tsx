import { Link, useLocation } from 'react-router-dom'
import { usePageTitle } from '@/hooks/use-page-title'

const COPY: Record<string, { title: string; body: string }> = {
  '/forgot-password': {
    title: 'Forgot password',
    body: 'Password reset will connect to your auth API. This is a placeholder route.',
  },
  '/request-access': {
    title: 'Request access',
    body: 'Access requests will connect to your admin workflow. This is a placeholder route.',
  },
}

export function AuthPlaceholderPage() {
  const { pathname } = useLocation()
  const content = COPY[pathname] ?? {
    title: 'Coming soon',
    body: 'This page is a placeholder.',
  }
  usePageTitle(content.title)

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[var(--page-bg)] px-4">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-white p-8 shadow-[0_12px_32px_rgba(18,38,28,0.08)]">
        <h1 className="font-serif text-[28px] font-semibold text-[var(--forest)]">
          {content.title}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--muted-text)]">
          {content.body}
        </p>
        <Link
          to="/login"
          className="mt-6 inline-flex font-medium text-[var(--teal)] no-underline transition-colors duration-150 ease-out hover:text-[var(--forest)] hover:underline focus-visible:rounded focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        >
          Back to sign in
        </Link>
      </div>
    </div>
  )
}

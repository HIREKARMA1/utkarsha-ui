import { Link } from 'react-router-dom'
import { AppLogo } from '@/components/common/AppLogo'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  APP_NAME,
  APP_SHORT_DESCRIPTION,
  APP_SUBTITLE,
} from '@/constants/branding'
import { usePageTitle } from '@/hooks/use-page-title'
import { DASHBOARD_PATH_BY_ROLE } from '@/config/navigation'
import { useDevRole } from '@/hooks/use-dev-role'

export function LoginPage() {
  usePageTitle('Sign in')
  const { role, isDevRoleSelectorEnabled } = useDevRole()

  return (
    <div className="relative min-h-screen bg-background">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-saffron" />
      <div className="absolute inset-x-0 top-1.5 h-px bg-card" />
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-10 px-4 py-10 lg:flex-row lg:items-center lg:gap-16 lg:px-8">
        <section className="max-w-xl space-y-5">
          <AppLogo />
          <div className="space-y-3">
            <p className="text-sm font-semibold tracking-[0.18em] text-saffron">
              {APP_NAME}
            </p>
            <h1 className="text-3xl font-semibold text-navy sm:text-4xl">
              {APP_SUBTITLE}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {APP_SHORT_DESCRIPTION}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
            Secure access for administrators and field teachers. Authentication
            workflows will be connected in Phase 11.2.
          </div>
        </section>

        <Card className="w-full max-w-md shadow-md">
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>
              Login form placeholder — credentials are not validated yet.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="you@example.gov.in"
                disabled
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                disabled
              />
            </div>
            <Button type="button" className="w-full" disabled>
              Sign in (coming soon)
            </Button>
            {isDevRoleSelectorEnabled ? (
              <Button asChild variant="outline" className="w-full">
                <Link to={DASHBOARD_PATH_BY_ROLE[role]}>
                  Continue to {role.replace('_', ' ').toLowerCase()} preview
                </Link>
              </Button>
            ) : null}
            <p className="text-center text-xs text-muted-foreground">
              Official emblems are intentionally omitted. Branding uses the
              UTKARSHA application identity only.
            </p>
          </CardContent>
        </Card>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-success/80" />
    </div>
  )
}

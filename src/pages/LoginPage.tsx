import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  LayoutDashboard,
  LoaderCircle,
  Lock,
  Mail,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'
import logoUrl from '@/assets/logo.svg'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { APP_NAME, APP_SHORT_DESCRIPTION, APP_SUBTITLE } from '@/constants/branding'
import { ROLE_LABELS } from '@/constants/roles'
import { usePageTitle } from '@/hooks/use-page-title'
import {
  authenticateDemoLogin,
  DEMO_ACCOUNTS,
  loginSchema,
  type LoginFormValues,
} from '@/features/auth/login-schema'
import type { UserRole } from '@/types'

const ROLE_ICON: Record<UserRole, typeof LayoutDashboard> = {
  ADMIN: LayoutDashboard,
  YOGA_TEACHER: Sparkles,
  TEACHER: GraduationCap,
  SRC: Building2,
}

export function LoginPage() {
  usePageTitle('Sign in')
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      remember: true,
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 400))
    const result = authenticateDemoLogin(values.email, values.password)
    setSubmitting(false)

    if (!result.ok) {
      toast.error(result.message)
      return
    }

    toast.success(`Welcome back · ${ROLE_LABELS[result.role]}`)
    navigate(result.path, { replace: true })
  })

  const fillDemo = (email: string, password: string) => {
    setValue('email', email, { shouldValidate: true })
    setValue('password', password, { shouldValidate: true })
  }

  return (
    <div className="fixed inset-0 overflow-auto bg-background">
      <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col justify-center gap-10 px-4 py-10 lg:flex-row lg:items-center lg:gap-16 lg:px-8">
        {/* Brand */}
        <section className="max-w-md space-y-5">
          <div className="flex items-center gap-3">
            <img
              src={logoUrl}
              alt={`${APP_NAME} logo`}
              className="h-12 w-12 rounded-lg"
            />
            <div>
              <p className="text-sm font-semibold tracking-[0.16em] text-forest uppercase">
                {APP_NAME}
              </p>
              <p className="text-sm text-muted-foreground">Empowering Communities</p>
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-forest sm:text-4xl">
              {APP_SUBTITLE}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {APP_SHORT_DESCRIPTION}
            </p>
          </div>

          <p className="text-sm text-muted-foreground">
            Sign in to manage programs, attendance, reports, and field
            activities for Gopalpur Constituency.
          </p>
        </section>

        {/* Form */}
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold tracking-tight text-forest">
              Sign in
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Enter your credentials to access your workspace.
            </p>
          </div>

          <form className="space-y-4" onSubmit={onSubmit} noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-forest">
                Email
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  placeholder="you@example.gov.in"
                  className="h-11 rounded-lg bg-white pl-9"
                  aria-invalid={Boolean(errors.email)}
                  {...register('email')}
                />
              </div>
              {errors.email?.message ? (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="password" className="text-forest">
                  Password
                </Label>
                <button
                  type="button"
                  className="text-xs font-medium text-teal hover:underline"
                  onClick={() =>
                    toast.message('Password reset will connect with auth API')
                  }
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="h-11 rounded-lg bg-white pr-10 pl-9"
                  aria-invalid={Boolean(errors.password)}
                  {...register('password')}
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-forest"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password?.message ? (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                className="size-3.5 rounded border-border accent-forest"
                {...register('remember')}
              />
              Keep me signed in
            </label>

            <Button
              type="submit"
              className="h-11 w-full rounded-lg text-sm font-semibold"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                'Sign in'
              )}
            </Button>
          </form>

          <div className="mt-6 space-y-3">
            <p className="text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Demo accounts
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((account) => {
                const Icon = ROLE_ICON[account.role]
                return (
                  <button
                    key={account.email}
                    type="button"
                    onClick={() => {
                      fillDemo(account.email, account.password)
                      toast.message(`Filled ${account.label} credentials`)
                    }}
                    className="rounded-lg border border-border bg-muted/60 px-3 py-2.5 text-left transition-colors hover:border-gold/60 hover:bg-accent"
                  >
                    <div className="mb-1 flex items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5 text-teal" />
                      <span className="truncate text-xs font-semibold text-forest">
                        {account.label}
                      </span>
                    </div>
                    <p className="text-[10px] leading-snug text-muted-foreground">
                      {account.hint}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

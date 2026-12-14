import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { PasswordField } from '@/components/login/PasswordField'
import { AUTH_PLACEHOLDER_ROUTES } from '@/constants/theme'
import { handleLogin } from '@/features/auth/handle-login'

function UserIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="text-[var(--teal)]"
    >
      <circle
        cx="12"
        cy="8"
        r="3.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M5.5 19.5c1.6-3.2 4-4.8 6.5-4.8s4.9 1.6 6.5 4.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="text-[var(--gold)]"
    >
      <path
        d="M5 12h12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SpinnerIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="animate-spin motion-reduce:animate-none"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2.5"
      />
      <path
        d="M21 12a9 9 0 00-9-9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function LoginForm({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{
    username?: string
    password?: string
  }>({})
  const [authError, setAuthError] = useState<string | null>(null)

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: { username?: string; password?: string } = {}
    if (!username.trim()) nextErrors.username = 'Email or username is required'
    if (!password) nextErrors.password = 'Password is required'
    setFieldErrors(nextErrors)
    setAuthError(null)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const result = await handleLogin(username, password, remember)
      if (!result.ok) {
        setAuthError(result.message)
        return
      }
      navigate(result.path, { replace: true })
    } catch {
      setAuthError('Something went wrong while signing in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const inputHeight = compact ? 'h-11' : 'h-[50px]'
  const buttonHeight = compact ? 'h-11' : 'h-[52px]'

  return (
    <form
      className={compact ? 'flex flex-col gap-3.5' : 'flex flex-col gap-5'}
      onSubmit={onSubmit}
      noValidate
    >
      {authError ? (
        <div
          className="rounded-[10px] border border-[rgba(220,38,38,0.25)] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[var(--danger)]"
          role="alert"
          aria-live="polite"
        >
          {authError}
        </div>
      ) : null}

      <div>
        <label
          htmlFor="login-username"
          className="mb-1.5 block text-[13px] font-semibold text-[var(--ink)] min-[861px]:text-[14px]"
        >
          Email or username
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-[15px] -translate-y-1/2">
            <UserIcon />
          </span>
          <input
            id="login-username"
            type="text"
            autoComplete="username"
            placeholder="you@organization.org"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            aria-invalid={Boolean(fieldErrors.username)}
            aria-describedby={
              fieldErrors.username ? 'login-username-error' : undefined
            }
            className={`${inputHeight} w-full rounded-[10px] border bg-white pr-4 pl-[46px] text-[14px] text-[var(--forest)] placeholder:text-[var(--muted-text)] transition-[border-color,box-shadow] duration-150 ease-out focus:border-[var(--gold-deep)] focus:shadow-[0_0_0_4px_rgba(230,193,122,0.45)] focus:outline-none min-[861px]:text-[15px] ${
              fieldErrors.username
                ? 'border-[var(--danger)]'
                : 'border-[var(--input-border)]'
            }`}
          />
        </div>
        {fieldErrors.username ? (
          <p
            id="login-username-error"
            className="mt-1.5 text-[13px] text-[var(--danger)]"
            role="alert"
          >
            {fieldErrors.username}
          </p>
        ) : null}
      </div>

      <PasswordField
        id="login-password"
        label="Password"
        value={password}
        onChange={setPassword}
        error={fieldErrors.password}
        forgotHref={AUTH_PLACEHOLDER_ROUTES.forgotPassword}
        compact={compact}
      />

      <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[var(--ink)] min-[861px]:text-[14px]">
        <input
          type="checkbox"
          checked={remember}
          onChange={(event) => setRemember(event.target.checked)}
          className="size-[18px] rounded border-[var(--input-border)] accent-[var(--forest)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        />
        Keep me signed in on this device
      </label>

      <button
        type="submit"
        disabled={submitting}
        className={`box-border ${buttonHeight} flex w-full items-center justify-center gap-2.5 rounded-[10px] border-b-[3px] border-b-[var(--gold-deep)] bg-[var(--forest)] text-[15px] font-semibold text-white transition-[background-color,opacity] duration-150 ease-out hover:bg-[var(--forest-muted)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[var(--gold)] disabled:cursor-not-allowed disabled:opacity-70 min-[861px]:text-[16px]`}
      >
        {submitting ? (
          <>
            <SpinnerIcon />
            Signing in…
          </>
        ) : (
          <>
            Sign in
            <ArrowIcon />
          </>
        )}
      </button>
    </form>
  )
}

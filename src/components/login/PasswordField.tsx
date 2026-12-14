import { useId, useState } from 'react'
import { Link } from 'react-router-dom'

type PasswordFieldProps = {
  id?: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  forgotHref?: string
  autoComplete?: string
  compact?: boolean
}

function LockIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="text-[var(--teal)]"
    >
      <rect
        x="5"
        y="11"
        width="14"
        height="10"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 11V8a4 4 0 118 0v3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 12S6.5 5.5 12 5.5 21.5 12 21.5 12 17.5 18.5 12 18.5 2.5 12 2.5 12z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="12"
        cy="12"
        r="3"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 3l18 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M10.6 10.6A3 3 0 0012 15a3 3 0 002.4-1.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.1 6.3C3.9 7.8 2.5 12 2.5 12S6.5 18.5 12 18.5c1.7 0 3.2-.4 4.5-1"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.1 5.7C16.8 6.4 19.2 8.6 21.5 12c-.5.8-1.2 1.7-2 2.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  forgotHref = '/forgot-password',
  autoComplete = 'current-password',
  compact = false,
}: PasswordFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  const [visible, setVisible] = useState(false)
  const inputHeight = compact ? 'h-11' : 'h-[50px]'

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label
          htmlFor={inputId}
          className="text-[13px] font-semibold text-[var(--ink)] min-[861px]:text-[14px]"
        >
          {label}
        </label>
        <Link
          to={forgotHref}
          className="text-[12px] font-medium text-[var(--teal)] no-underline transition-colors duration-150 ease-out hover:text-[var(--forest)] hover:underline focus-visible:rounded focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] min-[861px]:text-[13px]"
        >
          Forgot password?
        </Link>
      </div>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-[15px] -translate-y-1/2">
          <LockIcon />
        </span>
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder="Enter your password"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`${inputHeight} w-full rounded-[10px] border bg-white pr-12 pl-[46px] text-[14px] text-[var(--forest)] placeholder:text-[var(--muted-text)] transition-[border-color,box-shadow] duration-150 ease-out focus:border-[var(--gold-deep)] focus:shadow-[0_0_0_4px_rgba(230,193,122,0.45)] focus:outline-none min-[861px]:text-[15px] ${
            error ? 'border-[var(--danger)]' : 'border-[var(--input-border)]'
          }`}
        />
        <button
          type="button"
          className="absolute top-1/2 right-[2px] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg bg-transparent text-[var(--muted-text)] transition-colors duration-150 ease-out hover:bg-[var(--page-bg)] hover:text-[var(--forest)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[var(--gold)]"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
      {error ? (
        <p id={errorId} className="mt-1.5 text-[13px] text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

import type { ReactNode } from 'react'

type RoleCardProps = {
  title: string
  description: string
  icon: ReactNode
}

export function RoleCard({ title, description, icon }: RoleCardProps) {
  return (
    <div className="flex gap-2.5 rounded-[10px] border border-white/14 bg-white/[0.06] px-3 py-2.5">
      <span className="mt-0.5 shrink-0 text-[var(--gold)]" aria-hidden="true">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-[#F5F6F4]">{title}</p>
        <p className="mt-0.5 text-[11px] leading-[1.4] text-[var(--hero-text-secondary)]">
          {description}
        </p>
      </div>
    </div>
  )
}

export function ShieldCheckIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 3l7 3v5c0 5-3.2 8.4-7 10-3.8-1.6-7-5-7-10V6l7-3z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 12.2l1.8 1.8 3.8-3.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function LotusPetalIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 4c0 0-2.4 4.2-2.4 7.2S10.8 15 12 15s2.4-1.2 2.4-3.8S12 4 12 4z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 8c-2.2 2.8-2.8 5.8-1.6 7.8 1 1.6 3 2 4.2 1"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17 8c2.2 2.8 2.8 5.8 1.6 7.8-1 1.6-3 2-4.2 1"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 18.5c2.2 1.4 3.8 1.8 4 1.8s1.8-.4 4-1.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function OpenBookIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 6c-2-1.4-4.5-2-7-2v13c2.5 0 5 .6 7 2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 6c2-1.4 4.5-2 7-2v13c-2.5 0-5 .6-7 2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 6v13"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function MapPinIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 21s7-5.2 7-11a7 7 0 10-14 0c0 5.8 7 11 7 11z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="12"
        cy="10"
        r="2.2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  )
}

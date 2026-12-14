import { Logo } from '@/components/login/Logo'
import {
  LotusPetalIcon,
  MapPinIcon,
  OpenBookIcon,
  RoleCard,
  ShieldCheckIcon,
} from '@/components/login/RoleCard'

const HERO_ROLES = [
  {
    title: 'Administrator',
    description: 'Users, programs and overall management',
    icon: <ShieldCheckIcon />,
  },
  {
    title: 'Yoga Teacher',
    description: 'Sessions and activities',
    icon: <LotusPetalIcon />,
  },
  {
    title: 'Tuition Teacher',
    description: 'Classes and students',
    icon: <OpenBookIcon />,
  },
  {
    title: 'SRC Worker',
    description: 'Field activities and updates',
    icon: <MapPinIcon />,
  },
] as const

export function BrandHero() {
  return (
    <aside
      aria-label="Utkarsha brand"
      className="relative flex h-full min-h-0 flex-col justify-between gap-5 overflow-hidden bg-[var(--forest)] px-5 py-5 text-[#F5F6F4] max-[860px]:max-h-[38dvh] max-[860px]:shrink-0 max-[860px]:gap-3 max-[860px]:px-5 max-[860px]:py-4 min-[861px]:gap-6 min-[861px]:px-12 min-[861px]:py-8 xl:px-14"
    >
      <div
        className="pointer-events-none absolute -right-[190px] -bottom-[210px] hidden h-[560px] w-[560px] rounded-full border border-[rgba(230,193,122,0.28)] min-[861px]:block"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-[90px] -bottom-[110px] hidden h-[360px] w-[360px] rounded-full border border-[rgba(230,193,122,0.28)] min-[861px]:block"
        aria-hidden="true"
      />

      <div className="relative z-10">
        <Logo size="hero" className="max-[860px]:h-14" />
      </div>

      <div className="relative z-10 min-h-0 max-w-[560px] flex-1">
        <p className="mb-2 text-[11px] font-semibold tracking-[0.14em] text-[var(--gold)] uppercase min-[861px]:mb-3 min-[861px]:text-[12px]">
          Wellness · Community · Impact
        </p>
        <h1 className="mb-2 font-serif text-[28px] leading-[1.1] font-medium text-[#F5F6F4] max-[860px]:text-[24px] min-[861px]:mb-3 min-[861px]:text-[42px] xl:text-[48px]">
          Empowering <span className="text-[var(--gold)]">Communities</span>
        </h1>
        <p className="line-clamp-3 text-[14px] leading-[1.5] text-[var(--teal-soft)] min-[861px]:line-clamp-none min-[861px]:text-[15px] min-[861px]:leading-[1.55] xl:text-[16px]">
          A digital workspace for planning, tracking and reporting community
          development programs, so teams can work together more clearly and
          effectively.
        </p>
        <p className="mt-2 hidden text-[13px] leading-[1.5] text-[var(--hero-text-secondary)] min-[861px]:mt-3 min-[861px]:block min-[861px]:text-[14px]">
          Batches, attendance and field reports across every participating
          community, in one place.
        </p>
      </div>

      <div className="relative z-10 hidden min-[861px]:block">
        <p className="mb-2.5 text-[11px] font-semibold tracking-[0.12em] text-[var(--hero-text-secondary)] uppercase">
          One workspace, four roles
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {HERO_ROLES.map((role) => (
            <RoleCard
              key={role.title}
              title={role.title}
              description={role.description}
              icon={role.icon}
            />
          ))}
        </div>
      </div>
    </aside>
  )
}

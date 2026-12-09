import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { COMMAND_CENTRE_META } from '@/features/dashboard/admin-command-centre-data'

const filterClassName =
  'h-10 min-w-[10rem] rounded-lg border border-border bg-card px-3 text-sm text-forest shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-gold'

export interface CommandCentreFilters {
  block: string
  gp: string
  village: string
  date: string
}

interface CommandCentreHeroProps {
  filters: CommandCentreFilters
  onFiltersChange: (filters: CommandCentreFilters) => void
  onApply: () => void
  onExport: () => void
}

export function CommandCentreHero({
  filters,
  onFiltersChange,
  onApply,
  onExport,
}: CommandCentreHeroProps) {
  return (
    <section className="bg-transparent text-foreground">
      <div className="mx-auto w-full max-w-7xl px-4 pt-2 pb-2 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.14em] text-gold uppercase">
              Dashboard · {COMMAND_CENTRE_META.adminLabel}
            </p>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-forest sm:text-4xl">
              {COMMAND_CENTRE_META.title}
            </h1>
            <p className="text-sm text-muted-foreground">
              {COMMAND_CENTRE_META.location} · {COMMAND_CENTRE_META.dateLabel}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="border-forest/20 bg-card text-forest hover:bg-muted"
            onClick={onExport}
          >
            <Download className="h-4 w-4" />
            Export report
          </Button>
        </div>

        <form
          className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center"
          onSubmit={(event) => {
            event.preventDefault()
            onApply()
          }}
        >
          <label className="sr-only" htmlFor="block">
            Block
          </label>
          <select
            id="block"
            className={filterClassName}
            value={filters.block}
            onChange={(event) =>
              onFiltersChange({ ...filters, block: event.target.value })
            }
          >
            <option value="all">All Blocks</option>
            <option value="Rangeilunda">Rangeilunda</option>
            <option value="Chhatrapur">Chhatrapur</option>
            <option value="Purusottampur">Purusottampur</option>
          </select>
          <label className="sr-only" htmlFor="gp">
            Gram Panchayat
          </label>
          <select
            id="gp"
            className={`${filterClassName} min-w-[12rem]`}
            value={filters.gp}
            onChange={(event) =>
              onFiltersChange({ ...filters, gp: event.target.value })
            }
          >
            <option value="all">All Gram Panchayats</option>
            <option value="Palur">Palur</option>
            <option value="Aryapalli">Aryapalli</option>
            <option value="Gopalpur">Gopalpur</option>
            <option value="Boxipalli">Boxipalli</option>
          </select>
          <label className="sr-only" htmlFor="village">
            Village
          </label>
          <select
            id="village"
            className={filterClassName}
            value={filters.village}
            onChange={(event) =>
              onFiltersChange({ ...filters, village: event.target.value })
            }
          >
            <option value="all">All Villages</option>
            <option value="gopalpur">Gopalpur</option>
            <option value="boxipalli">Boxipalli</option>
          </select>
          <label className="sr-only" htmlFor="date">
            Date range
          </label>
          <select
            id="date"
            className={`${filterClassName} min-w-[8rem]`}
            value={filters.date}
            onChange={(event) =>
              onFiltersChange({ ...filters, date: event.target.value })
            }
          >
            <option value="today">Today</option>
            <option value="week">This week</option>
            <option value="month">This month</option>
          </select>
          <Button type="submit" className="rounded-lg">
            Apply filters
          </Button>
        </form>
      </div>
    </section>
  )
}

import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import {
  USER_BLOCKS,
  USER_ROLE_FILTERS,
  USER_STATUS_FILTERS,
} from '@/features/users/mock-data'
import type { UserCategoryCount, UserCategoryFilter } from '@/features/users/types'

interface UsersToolbarProps {
  categoryCounts: UserCategoryCount[]
  category: UserCategoryFilter
  onCategoryChange: (category: UserCategoryFilter) => void
  search: string
  onSearchChange: (value: string) => void
  role: string
  onRoleChange: (value: string) => void
  block: string
  onBlockChange: (value: string) => void
  status: string
  onStatusChange: (value: string) => void
  /** Role-scoped pages (e.g. SRC Members) hide the category tabs and role filter. */
  scoped?: boolean
}

export function UsersToolbar({
  categoryCounts,
  category,
  onCategoryChange,
  search,
  onSearchChange,
  role,
  onRoleChange,
  block,
  onBlockChange,
  status,
  onStatusChange,
  scoped = false,
}: UsersToolbarProps) {
  return (
    <div className="space-y-4 border-b border-border px-4 py-4 sm:px-6">
      <div className={cn('flex flex-wrap gap-2', scoped && 'hidden')}>
        {categoryCounts.map((item) => {
          const active = category === item.key
          return (
            <Button
              key={item.key}
              type="button"
              size="sm"
              variant={active ? 'secondary' : 'outline'}
              onClick={() => onCategoryChange(item.key)}
              className={cn(
                'h-8 rounded-full border-border bg-card px-3 text-sm font-medium text-muted-foreground hover:bg-muted',
                active &&
                  'border-gold bg-gold text-gold-foreground hover:bg-gold/90 hover:text-gold-foreground',
              )}
            >
              {item.label} {item.count}
            </Button>
          )
        })}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search name, email or phone"
            aria-label="Search name, email or phone"
            className="h-10 rounded-lg border-border bg-card pl-9 shadow-sm"
          />
        </div>

        <div
          className={cn(
            'grid flex-1 gap-3',
            scoped ? 'sm:grid-cols-2' : 'sm:grid-cols-3',
          )}
        >
          {scoped ? null : (
            <Select value={role} onValueChange={onRoleChange}>
              <SelectTrigger
                aria-label="Filter by role"
                className="h-10 w-full rounded-lg border-border bg-card shadow-sm"
              >
                <SelectValue placeholder="All roles" />
              </SelectTrigger>
              <SelectContent>
                {USER_ROLE_FILTERS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Select value={block} onValueChange={onBlockChange}>
            <SelectTrigger
              aria-label="Filter by block"
              className="h-10 w-full rounded-lg border-border bg-card shadow-sm"
            >
              <SelectValue placeholder="All blocks" />
            </SelectTrigger>
            <SelectContent>
              {USER_BLOCKS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={status} onValueChange={onStatusChange}>
            <SelectTrigger
              aria-label="Filter by status"
              className="h-10 w-full rounded-lg border-border bg-card shadow-sm"
            >
              <SelectValue placeholder="All status" />
            </SelectTrigger>
            <SelectContent>
              {USER_STATUS_FILTERS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}

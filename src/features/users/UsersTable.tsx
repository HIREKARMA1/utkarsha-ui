import { Trash2 } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { StatusBadge } from '@/components/common/StatusBadge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EmptyState } from '@/components/common/EmptyState'
import type { ManagedUser, ManagedUserRole } from '@/features/users/types'
import type { StatusVariant } from '@/types'
import { cn } from '@/lib/utils'

const STATUS_VARIANT: Record<ManagedUser['status'], StatusVariant> = {
  Active: 'success',
  Invited: 'warning',
  Inactive: 'muted',
}

const ROLE_PILL: Record<ManagedUserRole, string> = {
  Admin: 'bg-[#E8EFE9] text-forest',
  'Yoga Teacher': 'bg-[#DDF3E4] text-[#1F6B43]',
  Teacher: 'bg-[#DDF3E4] text-[#1F6B43]',
  SRC: 'bg-[#DDF3E4] text-[#1F6B43]',
}

const AVATAR_TONE: Record<ManagedUserRole, string> = {
  Admin: 'bg-forest text-white',
  'Yoga Teacher': 'bg-[#1F6B43] text-white',
  Teacher: 'bg-[#1F6B43] text-white',
  SRC: 'bg-[#1F6B43] text-white',
}

function initials(name: string) {
  return name
    .replace(/^(Smt\.|Sri)\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

interface UsersTableProps {
  users: ManagedUser[]
  onEdit?: (user: ManagedUser) => void
  onResendInvite?: (user: ManagedUser) => void
  onDelete?: (user: ManagedUser) => void
}

export function UsersTable({
  users,
  onEdit,
  onResendInvite,
  onDelete,
}: UsersTableProps) {
  if (users.length === 0) {
    return (
      <div className="p-6">
        <EmptyState
          title="No users found"
          description="Try adjusting filters or search to find accounts."
        />
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
              User
            </TableHead>
            <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
              Role
            </TableHead>
            <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
              Block<span className="hidden sm:inline"> · Gram Panchayat</span>
            </TableHead>
            <TableHead className="hidden bg-muted/40 font-semibold text-muted-foreground md:table-cell">
              Phone
            </TableHead>
            <TableHead className="hidden bg-muted/40 font-semibold text-muted-foreground lg:table-cell">
              Last report
            </TableHead>
            <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
              Status
            </TableHead>
            <TableHead className="bg-muted/40 text-right font-semibold text-muted-foreground">
              Action
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id} className="hover:bg-muted/30">
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback
                      className={cn(
                        'text-xs font-semibold',
                        AVATAR_TONE[user.role],
                      )}
                    >
                      {initials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{user.name}</p>
                    {user.email ? (
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    ) : null}
                    <p className="text-xs tabular-nums text-muted-foreground md:hidden">
                      {user.phone}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <span
                  className={cn(
                    'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
                    ROLE_PILL[user.role],
                  )}
                >
                  {user.role}
                </span>
              </TableCell>
              <TableCell>
                <span className="text-foreground">{user.block}</span>
                <span className="hidden text-muted-foreground sm:inline">
                  {' '}
                  · {user.gramPanchayat}
                </span>
              </TableCell>
              <TableCell className="hidden tabular-nums text-muted-foreground md:table-cell">
                {user.phone}
              </TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">
                {user.lastReport}
              </TableCell>
              <TableCell>
                <StatusBadge
                  label={user.status}
                  variant={STATUS_VARIANT[user.status]}
                  className="rounded-full px-2.5 py-1"
                />
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-3">
                  {user.status === 'Invited' ? (
                    <button
                      type="button"
                      className="text-sm font-medium text-teal hover:underline"
                      onClick={() => onResendInvite?.(user)}
                    >
                      Resend invite
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="text-sm font-medium text-teal hover:underline"
                      onClick={() => onEdit?.(user)}
                    >
                      Edit
                    </button>
                  )}
                  {onDelete ? (
                    <button
                      type="button"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#B91C1C] transition-colors hover:bg-[#FEE2E2]"
                      aria-label={`Delete ${user.name}`}
                      title="Delete"
                      onClick={() => onDelete(user)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

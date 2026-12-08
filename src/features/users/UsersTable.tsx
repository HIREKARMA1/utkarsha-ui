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
  Teacher: 'bg-[#E8E4F7] text-[#5B4B8A]',
  SRC: 'bg-[#F6EBD2] text-[#8A6A2F]',
}

const AVATAR_TONE: Record<ManagedUserRole, string> = {
  Admin: 'bg-forest text-white',
  'Yoga Teacher': 'bg-[#1F6B43] text-white',
  Teacher: 'bg-[#5B4B8A] text-white',
  SRC: 'bg-[#C9A45A] text-white',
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
}

export function UsersTable({
  users,
  onEdit,
  onResendInvite,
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
              Block · Gram Panchayat
            </TableHead>
            <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
              Phone
            </TableHead>
            <TableHead className="bg-muted/40 font-semibold text-muted-foreground">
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
                  <span className="font-semibold text-foreground">{user.name}</span>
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
                <span className="text-muted-foreground">
                  {' '}
                  · {user.gramPanchayat}
                </span>
              </TableCell>
              <TableCell className="tabular-nums text-muted-foreground">
                {user.phone}
              </TableCell>
              <TableCell className="text-muted-foreground">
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
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

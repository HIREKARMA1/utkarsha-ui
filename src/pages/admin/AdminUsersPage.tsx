import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { UsersPageHero } from '@/features/users/UsersPageHero'
import { UsersKpiCards } from '@/features/users/UsersKpiCards'
import { UsersToolbar } from '@/features/users/UsersToolbar'
import { UsersTable } from '@/features/users/UsersTable'
import { UsersPagination } from '@/features/users/UsersPagination'
import { UserFormDialog } from '@/features/users/UserFormDialog'
import {
  getUserCategoryCounts,
  MOCK_USERS,
} from '@/features/users/mock-data'
import type { ManagedUser, UserCategoryFilter } from '@/features/users/types'

const PAGE_SIZE = 8

function matchesCategory(role: string, category: UserCategoryFilter): boolean {
  if (category === 'all') return true
  if (category === 'yoga') return role === 'Yoga Teacher'
  if (category === 'src') return role === 'SRC'
  if (category === 'teacher') return role === 'Teacher'
  return true
}

export function AdminUsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>(MOCK_USERS)
  const [category, setCategory] = useState<UserCategoryFilter>('all')
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('All roles')
  const [block, setBlock] = useState('All blocks')
  const [status, setStatus] = useState('All status')
  const [page, setPage] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create')
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null)

  const categoryCounts = useMemo(() => getUserCategoryCounts(users), [users])

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase()
    return users.filter((user) => {
      if (!matchesCategory(user.role, category)) return false
      if (role !== 'All roles' && user.role !== role) return false
      if (block !== 'All blocks' && user.block !== block) return false
      if (status !== 'All status' && user.status !== status) return false
      if (!query) return true
      return (
        user.name.toLowerCase().includes(query) ||
        user.phone.toLowerCase().includes(query) ||
        user.gramPanchayat.toLowerCase().includes(query)
      )
    })
  }, [block, category, role, search, status, users])

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)

  const pageUsers = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filteredUsers.slice(start, start + PAGE_SIZE)
  }, [filteredUsers, safePage])

  return (
    <div className="-mx-4 -mt-2 sm:-mx-6 lg:-mx-8">
      <UsersPageHero
        onAddUser={() => {
          setDialogMode('create')
          setEditingUser(null)
          setDialogOpen(true)
        }}
      />

      <div className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <UsersKpiCards counts={categoryCounts} />

        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <UsersToolbar
            categoryCounts={categoryCounts}
            category={category}
            onCategoryChange={(next) => {
              setCategory(next)
              setPage(1)
            }}
            search={search}
            onSearchChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            role={role}
            onRoleChange={(value) => {
              setRole(value)
              setPage(1)
            }}
            block={block}
            onBlockChange={(value) => {
              setBlock(value)
              setPage(1)
            }}
            status={status}
            onStatusChange={(value) => {
              setStatus(value)
              setPage(1)
            }}
          />

          <UsersTable
            users={pageUsers}
            onEdit={(user) => {
              setDialogMode('edit')
              setEditingUser(user)
              setDialogOpen(true)
            }}
            onResendInvite={(user) => {
              toast.success(`Invite resent to ${user.name}`)
            }}
          />

          <UsersPagination
            page={safePage}
            pageSize={PAGE_SIZE}
            total={filteredUsers.length}
            onPageChange={setPage}
          />
        </div>
      </div>

      <UserFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        mode={dialogMode}
        initialUser={editingUser}
        onSubmit={(payload) => {
          if (dialogMode === 'create') {
            const created: ManagedUser = {
              id: `u-${Date.now()}`,
              name: payload.name,
              role: payload.role,
              block: payload.block,
              gramPanchayat: payload.gramPanchayat,
              phone: payload.phone,
              lastReport: payload.lastReport,
              status: payload.status,
            }
            setUsers((current) => [created, ...current])
            setPage(1)
            toast.success(`${created.name} added`)
            return
          }

          if (!payload.id) return
          setUsers((current) =>
            current.map((user) =>
              user.id === payload.id
                ? {
                    ...user,
                    name: payload.name,
                    role: payload.role,
                    block: payload.block,
                    gramPanchayat: payload.gramPanchayat,
                    phone: payload.phone,
                    status: payload.status,
                  }
                : user,
            ),
          )
          toast.success(`${payload.name} updated`)
        }}
      />
    </div>
  )
}

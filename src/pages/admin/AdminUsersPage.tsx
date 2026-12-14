import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, MailPlus, UserX, UsersRound } from 'lucide-react'
import { toast } from 'sonner'
import { AdminKpiCards } from '@/components/admin/AdminKpiCards'
import { UsersPageHero } from '@/features/users/UsersPageHero'
import { UsersKpiCards } from '@/features/users/UsersKpiCards'
import { UsersToolbar } from '@/features/users/UsersToolbar'
import { UsersTable } from '@/features/users/UsersTable'
import { UsersPagination } from '@/features/users/UsersPagination'
import { UserFormDialog } from '@/features/users/UserFormDialog'
import { getUserCategoryCounts } from '@/features/users/mock-data'
import { ConfirmDeleteDialog } from '@/components/common/ConfirmDeleteDialog'
import {
  addUser,
  deleteUser,
  updateUser,
  useManagedUsers,
} from '@/features/users/users-store'
import type {
  ManagedUser,
  ManagedUserRole,
  UserCategoryFilter,
} from '@/features/users/types'

/** Programme sections that link to a role-only view of this page via ?section=. */
const SECTIONS: Partial<
  Record<
    UserCategoryFilter,
    { role: ManagedUserRole; title: string; description: string; noun: string }
  >
> = {
  src: {
    role: 'SRC',
    title: 'SRC Members',
    description:
      'Add and manage SRC workers. Each member submits an end-of-day report for their centre.',
    noun: 'SRC member',
  },
}

const PAGE_SIZE = 8

function matchesCategory(role: string, category: UserCategoryFilter): boolean {
  if (category === 'all') return true
  if (category === 'yoga') return role === 'Yoga Teacher'
  if (category === 'src') return role === 'SRC'
  if (category === 'teacher') return role === 'Teacher'
  return true
}

export function AdminUsersPage() {
  const users = useManagedUsers()
  const [searchParams] = useSearchParams()
  const sectionKey = searchParams.get('section') as UserCategoryFilter | null
  const section = sectionKey ? SECTIONS[sectionKey] : undefined
  const [selectedCategory, setCategory] = useState<UserCategoryFilter>('all')
  const category: UserCategoryFilter =
    section && sectionKey ? sectionKey : selectedCategory
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('All roles')
  const [block, setBlock] = useState('All blocks')
  const [status, setStatus] = useState('All status')
  const [page, setPage] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create')
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null)
  const [deletingUser, setDeletingUser] = useState<ManagedUser | null>(null)
  const noun = section?.noun ?? 'user'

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
        (user.email ?? '').toLowerCase().includes(query) ||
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

  const sectionKpis = useMemo(() => {
    if (!section) return []
    const members = users.filter((user) => user.role === section.role)
    const count = (status: ManagedUser['status']) =>
      String(members.filter((user) => user.status === status).length)
    return [
      {
        id: 'total',
        title: `Total ${section.title}`,
        value: String(members.length),
        hint: `${new Set(members.map((user) => user.block)).size} blocks covered`,
        icon: UsersRound,
        accentClass: 'border-t-forest',
        iconClass: 'bg-[#E4EFE9] text-forest',
      },
      {
        id: 'active',
        title: 'Active',
        value: count('Active'),
        hint: 'Reporting regularly',
        icon: CheckCircle2,
        accentClass: 'border-t-[#1F6B43]',
        iconClass: 'bg-[#DDF3E4] text-[#1F6B43]',
      },
      {
        id: 'invited',
        title: 'Invited',
        value: count('Invited'),
        hint: 'Yet to sign in',
        icon: MailPlus,
        accentClass: 'border-t-[#D97706]',
        iconClass: 'bg-[#FEF3C7] text-[#92400E]',
      },
      {
        id: 'inactive',
        title: 'Inactive',
        value: count('Inactive'),
        hint: 'Access paused',
        icon: UserX,
        accentClass: 'border-t-[#DC2626]',
        iconClass: 'bg-[#FEE2E2] text-[#B91C1C]',
      },
    ]
  }, [section, users])

  return (
    <div className="-mx-4 -mt-2 sm:-mx-6 lg:-mx-8">
      <UsersPageHero
        title={section?.title}
        description={section?.description}
        addLabel={section ? `Add ${section.noun}` : undefined}
        onAddUser={() => {
          setDialogMode('create')
          setEditingUser(null)
          setDialogOpen(true)
        }}
      />

      <div className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        {section ? (
          <AdminKpiCards
            items={sectionKpis.map((item) => ({
              ...item,
              titleClassName: 'font-medium tracking-wide uppercase',
            }))}
          />
        ) : (
          <UsersKpiCards counts={categoryCounts} />
        )}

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
            scoped={Boolean(section)}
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
            onDelete={setDeletingUser}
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
        fixedRole={section?.role}
        takenEmails={users.flatMap((user) => (user.email ? [user.email] : []))}
        onSubmit={(payload) => {
          if (dialogMode === 'create') {
            const created: ManagedUser = {
              id: `u-${Date.now()}`,
              name: payload.name,
              role: payload.role,
              block: payload.block,
              gramPanchayat: payload.gramPanchayat,
              phone: payload.phone,
              email: payload.email,
              dob: payload.dob,
              lastReport: payload.lastReport,
              status: payload.status,
            }
            addUser(created)
            setPage(1)
            toast.success(`${created.name} added`)
            return
          }

          if (!payload.id) return
          updateUser(payload.id, {
            name: payload.name,
            role: payload.role,
            block: payload.block,
            gramPanchayat: payload.gramPanchayat,
            phone: payload.phone,
            email: payload.email,
            dob: payload.dob,
            status: payload.status,
          })
          toast.success(`${payload.name} updated`)
        }}
      />

      <ConfirmDeleteDialog
        open={deletingUser !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingUser(null)
        }}
        title={`Delete ${noun}?`}
        description={
          deletingUser
            ? `${deletingUser.name} will be removed and will no longer be able to sign in. This cannot be undone.`
            : ''
        }
        confirmLabel={`Delete ${noun}`}
        onConfirm={() => {
          if (!deletingUser) return
          deleteUser(deletingUser.id)
          toast.success(`${deletingUser.name} deleted`)
        }}
      />
    </div>
  )
}

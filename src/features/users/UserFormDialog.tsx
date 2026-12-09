import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  USER_BLOCKS,
  USER_ROLE_FILTERS,
  USER_STATUS_FILTERS,
} from '@/features/users/mock-data'
import type {
  ManagedUser,
  ManagedUserRole,
  ManagedUserStatus,
} from '@/features/users/types'

interface UserFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: 'create' | 'edit'
  initialUser?: ManagedUser | null
  onSubmit: (user: Omit<ManagedUser, 'id'> & { id?: string }) => void
}

function buildFormState(initialUser?: ManagedUser | null) {
  if (initialUser) {
    return {
      name: initialUser.name,
      role: initialUser.role,
      block: initialUser.block,
      gramPanchayat: initialUser.gramPanchayat,
      phone: initialUser.phone,
      lastReport: initialUser.lastReport,
      status: initialUser.status,
    }
  }
  return {
    name: '',
    role: 'Teacher' as ManagedUserRole,
    block: 'Rangeilunda',
    gramPanchayat: '',
    phone: '',
    lastReport: '—',
    status: 'Invited' as ManagedUserStatus,
  }
}

export function UserFormDialog({
  open,
  onOpenChange,
  mode,
  initialUser,
  onSubmit,
}: UserFormDialogProps) {
  const [form, setForm] = useState(() => buildFormState(initialUser))
  const formKey = `${mode}-${initialUser?.id ?? 'new'}-${open ? 'open' : 'closed'}`

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent key={formKey} onOpenAutoFocus={() => setForm(buildFormState(mode === 'edit' ? initialUser : null))}>
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Add user' : 'Edit user'}</DialogTitle>
          <DialogDescription>
            {mode === 'create'
              ? 'Create a new account for admin or field staff.'
              : 'Update account details for this user.'}
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            if (!form.name.trim() || !form.phone.trim() || !form.gramPanchayat.trim()) {
              return
            }
            onSubmit({
              id: initialUser?.id,
              ...form,
              name: form.name.trim(),
              phone: form.phone.trim(),
              gramPanchayat: form.gramPanchayat.trim(),
            })
            onOpenChange(false)
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="user-name">Full name</Label>
            <Input
              id="user-name"
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={form.role}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    role: value as ManagedUserRole,
                  }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {USER_ROLE_FILTERS.filter((role) => role !== 'All roles').map(
                    (role) => (
                      <SelectItem key={role} value={role}>
                        {role}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(value) =>
                  setForm((current) => ({
                    ...current,
                    status: value as ManagedUserStatus,
                  }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {USER_STATUS_FILTERS.filter((status) => status !== 'All status').map(
                    (status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Block</Label>
              <Select
                value={form.block}
                onValueChange={(value) =>
                  setForm((current) => ({ ...current, block: value }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {USER_BLOCKS.filter((block) => block !== 'All blocks').map(
                    (block) => (
                      <SelectItem key={block} value={block}>
                        {block}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-gp">Gram Panchayat</Label>
              <Input
                id="user-gp"
                value={form.gramPanchayat}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    gramPanchayat: event.target.value,
                  }))
                }
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="user-phone">Phone</Label>
            <Input
              id="user-phone"
              value={form.phone}
              onChange={(event) =>
                setForm((current) => ({ ...current, phone: event.target.value }))
              }
              placeholder="+91 98•••• 0000"
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{mode === 'create' ? 'Create user' : 'Save changes'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

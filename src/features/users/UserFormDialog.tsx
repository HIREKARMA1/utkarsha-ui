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
  /** Pins new and edited users to this role, e.g. on the SRC Members page. */
  fixedRole?: ManagedUserRole
  /** Emails already used by other accounts; login IDs must be unique. */
  takenEmails?: string[]
  onSubmit: (user: Omit<ManagedUser, 'id'> & { id?: string }) => void
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function maxDobIso() {
  const date = new Date()
  date.setFullYear(date.getFullYear() - 18)
  return date.toISOString().slice(0, 10)
}

function buildFormState(
  initialUser?: ManagedUser | null,
  fixedRole?: ManagedUserRole,
) {
  if (initialUser) {
    return {
      name: initialUser.name,
      role: initialUser.role,
      block: initialUser.block,
      gramPanchayat: initialUser.gramPanchayat,
      phone: initialUser.phone,
      email: initialUser.email ?? '',
      dob: initialUser.dob ?? '',
      lastReport: initialUser.lastReport,
      status: initialUser.status,
    }
  }
  return {
    name: '',
    role: fixedRole ?? ('Teacher' as ManagedUserRole),
    block: 'Rangeilunda',
    gramPanchayat: '',
    phone: '',
    email: '',
    dob: '',
    lastReport: '—',
    status: 'Invited' as ManagedUserStatus,
  }
}

export function UserFormDialog({
  open,
  onOpenChange,
  mode,
  initialUser,
  fixedRole,
  takenEmails = [],
  onSubmit,
}: UserFormDialogProps) {
  const [form, setForm] = useState(() => buildFormState(initialUser, fixedRole))
  const [emailError, setEmailError] = useState<string | null>(null)
  const maxDob = maxDobIso()
  const noun = fixedRole === 'SRC' ? 'SRC member' : 'user'
  const formKey = `${mode}-${initialUser?.id ?? 'new'}-${open ? 'open' : 'closed'}`

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        key={formKey}        onOpenAutoFocus={() => {
          setForm(buildFormState(mode === 'edit' ? initialUser : null, fixedRole))
          setEmailError(null)
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? `Add ${noun}` : `Edit ${noun}`}
          </DialogTitle>
          <DialogDescription>
            {mode === 'create'
              ? `Create a new ${noun} account. They will sign in with this email.`
              : 'Update account details for this user.'}
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            if (
              !form.name.trim() ||
              !form.phone.trim() ||
              !form.gramPanchayat.trim() ||
              !form.dob
            ) {
              return
            }
            const email = form.email.trim().toLowerCase()
            if (!EMAIL_PATTERN.test(email)) {
              setEmailError('Enter a valid email address.')
              return
            }
            const ownEmail = initialUser?.email?.toLowerCase()
            if (
              email !== ownEmail &&
              takenEmails.some((taken) => taken.toLowerCase() === email)
            ) {
              setEmailError('This email is already used by another account.')
              return
            }
            onSubmit({
              id: initialUser?.id,
              ...form,
              name: form.name.trim(),
              email,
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
              <Label htmlFor="user-email">Email</Label>
              <Input
                id="user-email"
                type="email"
                autoComplete="off"
                value={form.email}
                onChange={(event) => {
                  setEmailError(null)
                  setForm((current) => ({ ...current, email: event.target.value }))
                }}
                placeholder="name@example.com"
                aria-invalid={emailError ? true : undefined}
                required
              />
              {emailError ? (
                <p className="text-xs text-destructive">{emailError}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-dob">Date of birth</Label>
              <Input
                id="user-dob"
                type="date"
                value={form.dob}
                max={maxDob}
                onChange={(event) =>
                  setForm((current) => ({ ...current, dob: event.target.value }))
                }
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={form.role}
                disabled={Boolean(fixedRole)}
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

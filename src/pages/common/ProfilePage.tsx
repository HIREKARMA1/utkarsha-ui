import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { LogOut } from 'lucide-react'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { YogaPageFrame } from '@/components/common/YogaPageFrame'
import { SectionCard } from '@/components/common/SectionCard'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ROLE_LABELS } from '@/constants/roles'
import { useDevRole } from '@/hooks/use-dev-role'
import { usePageTitle } from '@/hooks/use-page-title'

const ROLE_DEFAULTS = {
  ADMIN: {
    phone: '+91 98765 10001',
    location: 'District HQ · Command Centre',
    assignment: 'Full programme oversight',
  },
  YOGA_TEACHER: {
    phone: '+91 98765 20002',
    location: 'Banapur Block',
    assignment: 'Yoga sessions · Palur / Community Ground',
  },
  TEACHER: {
    phone: '+91 98765 30003',
    location: 'Chilika Block',
    assignment: 'Tuition classes · Aryapalli / Venkatraipur',
  },
  SRC: {
    phone: '+91 98765 40004',
    location: 'Gopalpur Jana Seba Kendra',
    assignment: 'Scheme facilitation & applicant updates',
  },
} as const

export function ProfilePage() {
  const navigate = useNavigate()
  const { user, role } = useDevRole()
  const defaults = ROLE_DEFAULTS[role]

  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [phone, setPhone] = useState<string>(defaults.phone)
  const [location, setLocation] = useState<string>(defaults.location)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  usePageTitle('My Profile')

  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const handleSaveProfile = () => {
    if (!name.trim() || !email.trim()) {
      toast.error('Name and email are required')
      return
    }
    toast.success('Profile details saved')
  }

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword) {
      toast.error('Enter current and new password')
      return
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match')
      return
    }
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    toast.success('Password updated (preview — API in Phase 11.2)')
  }

  const handleLogout = () => {
    toast.message('Signed out')
    navigate('/login', { replace: true })
  }

  const content = (
    <div className="space-y-4">
      <SectionCard padded>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Avatar className="h-16 w-16 border border-border">
            <AvatarFallback className="bg-mint text-lg text-mint-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h2 className="truncate text-xl font-semibold text-forest">
              {user.name}
            </h2>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <p className="mt-1 text-sm font-medium text-teal">
              {ROLE_LABELS[role]}
            </p>
          </div>
        </div>
      </SectionCard>

      <SectionCard padded>
        <h3 className="text-base font-semibold text-forest">Account details</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {defaults.assignment}
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-name">Full name</Label>
            <Input
              id="profile-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-role">Role</Label>
            <Input id="profile-role" value={ROLE_LABELS[role]} readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-email">Email</Label>
            <Input
              id="profile-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-phone">Phone</Label>
            <Input
              id="profile-phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="profile-location">Primary location</Label>
            <Input
              id="profile-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
          </div>
        </div>
        <div className="mt-5">
          <Button type="button" onClick={handleSaveProfile}>
            Save profile
          </Button>
        </div>
      </SectionCard>

      <SectionCard padded>
        <h3 className="text-base font-semibold text-forest">Change password</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Local preview only — real password change will use the auth API later.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="current-password">Current password</Label>
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm password</Label>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </div>
        </div>
        <div className="mt-5">
          <Button type="button" variant="outline" onClick={handleChangePassword}>
            Update password
          </Button>
        </div>

        <Separator className="my-6" />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-forest">Sign out</p>
            <p className="text-xs text-muted-foreground">
              End this session and return to the sign-in screen.
            </p>
          </div>
          <Button type="button" variant="destructive" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </SectionCard>
    </div>
  )

  if (role === 'YOGA_TEACHER') {
    return (
      <YogaPageFrame
        description="View and update your account details. Logout ends this preview session and returns to sign in."
        actions={
          <Button type="button" variant="outline" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        }
      >
        {content}
      </YogaPageFrame>
    )
  }

  return (
    <SectionShell
      hero={
        <SectionHero
          title="My Profile"
          description="View and update your account details. Logout ends this preview session and returns to sign in."
          actions={
            <Button
              type="button"
              variant="secondary"
              className="border-white/10 bg-white/10 text-white hover:bg-white/15 hover:text-white"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          }
        />
      }
    >
      {content}
    </SectionShell>
  )
}

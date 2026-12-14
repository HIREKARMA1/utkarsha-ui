import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SectionHero } from '@/components/common/SectionHero'

interface UsersPageHeroProps {
  onAddUser?: () => void
  title?: string
  description?: string
  addLabel?: string
}

export function UsersPageHero({
  onAddUser,
  title = 'User Management',
  description = 'Create, assign and manage every Admin, Yoga Teacher, SRC and Teacher account',
  addLabel = 'Add user',
}: UsersPageHeroProps) {
  return (
    <SectionHero
      title={title}
      description={description}
      actions={
        <Button
          type="button"
          className="h-10 shrink-0 rounded-lg"
          onClick={onAddUser}
        >
          <Plus className="h-4 w-4" />
          {addLabel}
        </Button>
      }
    />
  )
}

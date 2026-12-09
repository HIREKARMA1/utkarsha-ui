import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SectionHero } from '@/components/common/SectionHero'

interface UsersPageHeroProps {
  onAddUser?: () => void
}

export function UsersPageHero({ onAddUser }: UsersPageHeroProps) {
  return (
    <SectionHero
      title="User Management"
      description="Create, assign and manage every Admin, Yoga Teacher, SRC and Teacher account"
      actions={
        <Button
          type="button"
          className="h-10 shrink-0 rounded-lg"
          onClick={onAddUser}
        >
          <Plus className="h-4 w-4" />
          Add user
        </Button>
      }
    />
  )
}

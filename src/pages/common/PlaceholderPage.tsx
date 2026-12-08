import { Construction } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { usePageTitle } from '@/hooks/use-page-title'

interface PlaceholderPageProps {
  title: string
  description?: string
}

export function PlaceholderPage({
  title,
  description = 'This module will be implemented in a later phase. Navigation and layout are available for preview.',
}: PlaceholderPageProps) {
  usePageTitle(title)

  return (
    <div>
      <PageHeader title={title} description={description} />
      <EmptyState
        title={`${title} coming soon`}
        description="UI shell is ready. Workflow screens, forms and API integration are deferred to subsequent phases."
        icon={<Construction className="h-6 w-6" />}
      />
    </div>
  )
}

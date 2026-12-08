import { useEffect } from 'react'
import { APP_PAGE_TITLE_SUFFIX } from '@/constants/branding'

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title
      ? `${title} | ${APP_PAGE_TITLE_SUFFIX}`
      : APP_PAGE_TITLE_SUFFIX
  }, [title])
}

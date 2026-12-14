import type { PhotoVerificationStatus } from '@/features/sections/mock-data'
import type { StatusVariant } from '@/types'

export const PHOTO_STATUS_VARIANT: Record<
  PhotoVerificationStatus,
  StatusVariant
> = {
  Pending: 'warning',
  Verified: 'success',
  Rejected: 'destructive',
}

import * as DialogPrimitive from '@radix-ui/react-dialog'
import { DialogOverlay, DialogPortal } from '@/components/ui/dialog'
import { AttendancePhotoPanel } from '@/features/attendance/AttendancePhotoPanel'
import type {
  AttendanceRecord,
  PhotoVerificationStatus,
} from '@/features/sections/mock-data'

interface AttendancePhotoDialogProps {
  record: AttendanceRecord | null
  onOpenChange: (open: boolean) => void
  onStatusChange: (id: string, status: PhotoVerificationStatus) => void
}

/** Right-side drawer for the photo verification panel on narrower screens. */
export function AttendancePhotoDialog({
  record,
  onOpenChange,
  onStatusChange,
}: AttendancePhotoDialogProps) {
  return (
    <DialogPrimitive.Root open={Boolean(record)} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-forest/30" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto bg-card shadow-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <DialogPrimitive.Title className="sr-only">
            Photo verification
          </DialogPrimitive.Title>
          {record ? (
            <AttendancePhotoPanel
              record={record}
              onClose={() => onOpenChange(false)}
              onStatusChange={onStatusChange}
              className="min-h-full rounded-none border-0 shadow-none"
            />
          ) : null}
        </DialogPrimitive.Content>
      </DialogPortal>
    </DialogPrimitive.Root>
  )
}

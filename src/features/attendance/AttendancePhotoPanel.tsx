import { Check, Maximize2, RotateCcw, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type {
  AttendanceRecord,
  PhotoVerificationStatus,
} from '@/features/sections/mock-data'
import { cn } from '@/lib/utils'

const PHOTO_STATUS_LABEL: Record<PhotoVerificationStatus, string> = {
  Pending: 'Pending Review',
  Verified: 'Verified',
  Rejected: 'Rejected',
}

const PHOTO_STATUS_PILL: Record<PhotoVerificationStatus, string> = {
  Pending: 'bg-[#FEF3C7] text-[#92400E]',
  Verified: 'bg-[#DDF3E4] text-[#1F6B43]',
  Rejected: 'bg-[#FEE2E2] text-[#B91C1C]',
}

const STATUS_NOTE: Record<PhotoVerificationStatus, string> = {
  Pending:
    'Approval will mark this attendance record as Verified and update the batch progress.',
  Verified:
    'This photo has been verified. Reset it to send the record back for review.',
  Rejected:
    'This photo was rejected. The teacher should re-upload a clear class photo.',
}

interface AttendancePhotoPanelProps {
  record: AttendanceRecord
  onClose: () => void
  onStatusChange: (id: string, status: PhotoVerificationStatus) => void
  className?: string
}

export function AttendancePhotoPanel({
  record,
  onClose,
  onStatusChange,
  className,
}: AttendancePhotoPanelProps) {
  const status = record.photoStatus ?? 'Pending'
  const subtitle = [record.batch, record.teacher].filter(Boolean).join(' — ')

  return (
    <section
      aria-label="Photo verification"
      className={cn(
        'rounded-2xl border border-border bg-card p-5 shadow-sm',
        className,
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif text-xl font-semibold text-forest">
            Photo Verification
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {subtitle} ({record.block})
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo verification"
          className="-m-1 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>
      </header>

      <dl className="mt-4 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-2 rounded-xl border border-border bg-muted/40 p-4 text-sm">
        <dt className="text-muted-foreground">Batch:</dt>
        <dd className="font-medium text-foreground">{record.batch}</dd>
        <dt className="text-muted-foreground">Submitted:</dt>
        <dd className="font-medium text-foreground">
          {record.submittedAt ?? record.date}
        </dd>
        <dt className="text-muted-foreground">Attendance:</dt>
        <dd className="font-medium tabular-nums text-foreground">
          {record.present} / {record.total} present ({record.rate})
        </dd>
        <dt className="text-muted-foreground">Status:</dt>
        <dd>
          <span
            className={cn(
              'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold',
              PHOTO_STATUS_PILL[status],
            )}
          >
            {PHOTO_STATUS_LABEL[status]}
          </span>
        </dd>
      </dl>

      {record.photoUrl ? (
        <figure className="mt-4">
          <div className="relative overflow-hidden rounded-xl border border-border bg-muted">
            <img
              src={record.photoUrl}
              alt={`Class photo for ${record.batch}`}
              className="aspect-[4/3] w-full object-cover"
            />
            <a
              href={record.photoUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Open full-size photo"
              className="absolute right-2 bottom-2 rounded-md bg-black/55 p-1.5 text-white transition-colors hover:bg-black/75"
            >
              <Maximize2 className="h-4 w-4" />
            </a>
          </div>
          <figcaption className="mt-2 text-xs text-muted-foreground">
            Uploaded: Session classroom photo
          </figcaption>
        </figure>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          type="button"
          className="bg-[#1F6B43] text-white hover:bg-[#1F6B43]/90"
          disabled={status === 'Verified'}
          onClick={() => onStatusChange(record.id, 'Verified')}
        >
          <Check className="h-4 w-4" />
          Approve
        </Button>
        <Button
          type="button"
          variant="outline"
          className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
          disabled={status === 'Rejected'}
          onClick={() => onStatusChange(record.id, 'Rejected')}
        >
          <X className="h-4 w-4" />
          Reject
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={status === 'Pending'}
          onClick={() => onStatusChange(record.id, 'Pending')}
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </Button>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{STATUS_NOTE[status]}</p>
    </section>
  )
}

import type { ReactNode } from 'react'
import { Clock3, UserRound } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { BatchRecord } from '@/features/sections/mock-data'
import {
  personInitials,
  PROGRAMME_AVATAR,
  PROGRAMME_PILL,
} from '@/lib/admin-ui'
import { cn } from '@/lib/utils'

const STATUS_PILL: Record<BatchRecord['status'], string> = {
  Running: 'bg-[#DDF3E4] text-[#1F6B43]',
  Scheduled: 'bg-[#E0E7FF] text-[#3730A3]',
  Paused: 'bg-[#FEF3C7] text-[#92400E]',
}

const STATUS_DOT: Record<BatchRecord['status'], string> = {
  Running: 'bg-[#1F6B43]',
  Scheduled: 'bg-[#4338CA]',
  Paused: 'bg-[#D97706]',
}

interface BatchDetailDialogProps {
  open: boolean
  batch: BatchRecord | null
  onOpenChange: (open: boolean) => void
  onResume?: (batch: BatchRecord) => void
}

export function BatchDetailDialog({
  open,
  batch,
  onOpenChange,
  onResume,
}: BatchDetailDialogProps) {
  if (!batch) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-forest">
            {batch.name}
          </DialogTitle>
          <DialogDescription>
            Batch details for {batch.programme.toLowerCase()} programme
            management.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
                PROGRAMME_PILL[batch.programme],
              )}
            >
              {batch.programme}
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
                STATUS_PILL[batch.status],
              )}
            >
              <span
                className={cn('h-1.5 w-1.5 rounded-full', STATUS_DOT[batch.status])}
              />
              {batch.status}
            </span>
          </div>

          <div className="rounded-2xl border border-border bg-muted/30 p-4">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Assigned teacher
            </p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback
                  className={cn(
                    'text-xs font-semibold',
                    PROGRAMME_AVATAR[batch.programme],
                  )}
                >
                  {personInitials(batch.teacher)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-forest">{batch.teacher}</p>
                <p className="text-sm text-muted-foreground">{batch.block}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <DetailTile
              label="Students"
              value={
                <span className="inline-flex items-center gap-1.5">
                  <UserRound className="h-4 w-4 text-teal" />
                  {batch.students}
                </span>
              }
            />
            <DetailTile
              label="Schedule"
              value={
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-4 w-4 text-teal" />
                  {batch.schedule}
                </span>
              }
            />
            <DetailTile label="Block" value={batch.block} />
            <DetailTile label="Batch ID" value={batch.id.toUpperCase()} />
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {batch.status === 'Paused' && onResume ? (
            <Button
              type="button"
              className="bg-gold text-gold-foreground hover:bg-gold/90"
              onClick={() => onResume(batch)}
            >
              Resume batch
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DetailTile({
  label,
  value,
}: {
  label: string
  value: ReactNode
}) {
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-3">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <div className="mt-1 text-sm font-semibold text-forest">{value}</div>
    </div>
  )
}

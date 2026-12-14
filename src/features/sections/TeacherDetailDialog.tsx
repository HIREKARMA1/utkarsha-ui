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
import type { TeacherRecord } from '@/features/sections/mock-data'
import {
  attendanceBarClass,
  parsePercent,
  personInitials,
  PROGRAMME_AVATAR,
  PROGRAMME_PILL,
} from '@/lib/admin-ui'
import { cn } from '@/lib/utils'

const STATUS_PILL: Record<TeacherRecord['status'], string> = {
  Active: 'bg-[#DDF3E4] text-[#1F6B43]',
  'On leave': 'bg-[#FEF3C7] text-[#92400E]',
  Inactive: 'bg-muted text-muted-foreground',
}

const STATUS_DOT: Record<TeacherRecord['status'], string> = {
  Active: 'bg-[#1F6B43]',
  'On leave': 'bg-[#D97706]',
  Inactive: 'bg-muted-foreground',
}

interface TeacherDetailDialogProps {
  open: boolean
  teacher: TeacherRecord | null
  onOpenChange: (open: boolean) => void
}

export function TeacherDetailDialog({
  open,
  teacher,
  onOpenChange,
}: TeacherDetailDialogProps) {
  if (!teacher) return null

  const rate = parsePercent(teacher.attendance)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <Avatar className="h-12 w-12">
              <AvatarFallback
                className={cn(
                  'text-sm font-semibold',
                  PROGRAMME_AVATAR[teacher.type],
                )}
              >
                {personInitials(teacher.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <DialogTitle className="font-serif text-2xl text-forest">
                {teacher.name}
              </DialogTitle>
              <DialogDescription>
                Instructor profile and assignment summary.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
                PROGRAMME_PILL[teacher.type],
              )}
            >
              {teacher.type}
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
                STATUS_PILL[teacher.status],
              )}
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  STATUS_DOT[teacher.status],
                )}
              />
              {teacher.status}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <DetailTile label="Block" value={teacher.block} />
            <DetailTile label="Batches" value={String(teacher.batches)} />
            <DetailTile label="Students" value={String(teacher.students)} />
            <DetailTile label="Teacher ID" value={teacher.id.toUpperCase()} />
          </div>

          <div className="rounded-xl border border-border bg-card px-3 py-3">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Attendance
            </p>
            <div className="mt-2 flex items-center gap-3">
              <span className="w-12 text-sm font-semibold tabular-nums text-forest">
                {teacher.attendance}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className={attendanceBarClass(rate)}
                  style={{ width: `${rate}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DetailTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-3">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-forest">{value}</p>
    </div>
  )
}

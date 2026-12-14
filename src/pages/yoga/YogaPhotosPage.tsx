import { useMemo, useState } from 'react'
import { Camera, ImagePlus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/common/ConfirmDeleteDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { SectionCard } from '@/components/common/SectionCard'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { daysAgoIso, relativeDayLabel, todayIso } from '@/features/src-work/dates'
import { PhotoUploadButton } from '@/features/yoga/PhotoUploadButton'
import { MIN_REPORT_PHOTOS } from '@/features/yoga/seed-data'
import type { YogaPhoto } from '@/features/yoga/types'
import {
  deleteYogaPhoto,
  updateYogaPhoto,
  useYogaClasses,
  useYogaPhotos,
} from '@/features/yoga/yoga-store'
import { PHOTO_STATUS_PILL, PILL } from '@/features/yoga/yoga-ui'
import { cn } from '@/lib/utils'

const RANGES = ['Today', 'Last 7 days', 'All photos'] as const
type Range = (typeof RANGES)[number]

const UPLOAD_BUTTON =
  'inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90'

export function YogaPhotosPage() {
  const photos = useYogaPhotos()
  const classes = useYogaClasses()
  const activeClasses = classes.filter((c) => c.status === 'Active')
  const [range, setRange] = useState<Range>('Today')
  const [classId, setClassId] = useState(activeClasses[0]?.id ?? classes[0]?.id ?? '')
  const [deleting, setDeleting] = useState<YogaPhoto | null>(null)
  const today = todayIso()
  const todayCount = photos.filter((p) => p.date === today).length

  const groups = useMemo(() => {
    const cutoff = daysAgoIso(6)
    const visible = photos.filter((p) =>
      range === 'Today' ? p.date === today : range === 'Last 7 days' ? p.date >= cutoff : true,
    )
    const byDate = new Map<string, YogaPhoto[]>()
    for (const photo of visible) byDate.set(photo.date, [...(byDate.get(photo.date) ?? []), photo])
    return [...byDate.entries()].sort(([a], [b]) => b.localeCompare(a))
  }, [photos, range, today])

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Photos"
          description={`Upload session photos as proof for Admin. At least ${MIN_REPORT_PHOTOS} photos are needed with each daily report.`}
          actions={
            <PhotoUploadButton date={today} classId={classId} className={UPLOAD_BUTTON}>
              <ImagePlus className="h-4 w-4" />
              Upload photos
            </PhotoUploadButton>
          }
        />
      }
    >
      <SectionCard className="mb-4">
        <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap gap-1.5">
            {RANGES.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setRange(option)}
                className={cn(
                  'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                  range === option
                    ? 'bg-forest text-white'
                    : 'bg-muted/60 text-muted-foreground hover:bg-muted',
                )}
              >
                {option}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">New uploads for</span>
            <Select value={classId} onValueChange={setClassId}>
              <SelectTrigger className="h-9 w-48" aria-label="Class for new uploads">
                <SelectValue placeholder="Choose class" />
              </SelectTrigger>
              <SelectContent>
                {classes.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <p
          className={cn(
            'border-t border-border px-4 py-2.5 text-sm sm:px-6',
            todayCount >= MIN_REPORT_PHOTOS ? 'text-[#1F6B43]' : 'text-[#92400E]',
          )}
        >
          {todayCount} photo{todayCount === 1 ? '' : 's'} uploaded today.{' '}
          {todayCount >= MIN_REPORT_PHOTOS
            ? 'Minimum for today’s report is met.'
            : `Upload ${MIN_REPORT_PHOTOS - todayCount} more for today’s report.`}
        </p>
      </SectionCard>

      {groups.length === 0 ? (
        <SectionCard padded>
          <EmptyState
            title={range === 'Today' ? 'No photos today' : 'No photos'}
            description="Upload photos from your phone gallery or camera."
          />
          <div className="mt-3 flex justify-center">
            <PhotoUploadButton date={today} classId={classId} className={UPLOAD_BUTTON}>
              <Camera className="h-4 w-4" />
              Take or choose photos
            </PhotoUploadButton>
          </div>
        </SectionCard>
      ) : (
        <div className="space-y-6">
          {groups.map(([date, items]) => (
            <section key={date}>
              <h2 className="mb-3 text-sm font-semibold text-forest">
                {relativeDayLabel(date)}{' '}
                <span className="font-normal text-muted-foreground">· {items.length} photos</span>
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 [&>*]:min-w-0">
                {items.map((photo) => (
                  <article
                    key={photo.id}
                    className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
                  >
                    <div className="relative bg-muted">
                      <img
                        src={photo.src}
                        alt={photo.caption || 'Session photo'}
                        className="aspect-[4/3] w-full object-cover"
                        loading="lazy"
                      />
                      <span
                        className={cn(PILL, 'absolute top-2 left-2', PHOTO_STATUS_PILL[photo.status])}
                      >
                        {photo.status}
                      </span>
                      {photo.status !== 'Verified' ? (
                        <button
                          type="button"
                          aria-label="Delete photo"
                          className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#B91C1C] shadow transition-colors hover:bg-white"
                          onClick={() => setDeleting(photo)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                    <div className="space-y-2 p-3">
                      <Input
                        defaultValue={photo.caption}
                        placeholder="Add a caption"
                        aria-label="Photo caption"
                        className="h-9"
                        disabled={photo.status === 'Verified'}
                        onBlur={(e) => {
                          const caption = e.target.value.trim()
                          if (caption !== photo.caption) updateYogaPhoto(photo.id, { caption })
                        }}
                      />
                      <div className="flex items-center gap-2">
                        <Select
                          value={photo.classId}
                          disabled={photo.status === 'Verified'}
                          onValueChange={(value) => updateYogaPhoto(photo.id, { classId: value })}
                        >
                          <SelectTrigger className="h-8 flex-1 text-xs" aria-label="Photo class">
                            <SelectValue placeholder="Class" />
                          </SelectTrigger>
                          <SelectContent>
                            {classes.map((c) => (
                              <SelectItem key={c.id} value={c.id}>
                                {c.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                          {photo.uploadedAt}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        title="Delete photo?"
        description="The photo will be removed, including from any report it is attached to."
        confirmLabel="Delete photo"
        onConfirm={() => {
          if (!deleting) return
          deleteYogaPhoto(deleting.id)
          toast.success('Photo deleted')
        }}
      />
    </SectionShell>
  )
}

import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  Clock3,
  ListChecks,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { AdminKpiCards } from '@/components/admin/AdminKpiCards'
import { AdminPageFrame } from '@/components/admin/AdminPageFrame'
import { SectionHero } from '@/components/common/SectionHero'
import { EmptyState } from '@/components/common/EmptyState'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MOCK_PHOTOS, type PhotoRecord } from '@/features/sections/mock-data'
import { BLOCKS, includesQuery } from '@/features/sections/shared'
import { relativeDayLabel } from '@/features/src-work/dates'
import { CURRENT_YOGA_TEACHER } from '@/features/yoga/seed-data'
import {
  setYogaPhotoStatus,
  useYogaClasses,
  useYogaPhotos,
} from '@/features/yoga/yoga-store'
import {
  FILTER_INPUT,
  FILTER_TRIGGER,
  personInitials,
} from '@/lib/admin-ui'
import { cn } from '@/lib/utils'

const STATUS_PILL: Record<PhotoRecord['status'], string> = {
  Pending: 'bg-[#FEF3C7] text-[#92400E]',
  Verified: 'bg-[#DDF3E4] text-[#1F6B43]',
  Rejected: 'bg-[#FEE2E2] text-[#B91C1C]',
}

const YOGA_PHOTO_PREFIX = 'yoga:'

export function AdminPhotoVerificationPage() {
  const yogaPhotos = useYogaPhotos()
  const yogaClasses = useYogaClasses()
  const [mockPhotos, setMockPhotos] = useState(() =>
    MOCK_PHOTOS.filter((p) => p.teacher !== CURRENT_YOGA_TEACHER.name),
  )
  const photos = useMemo<PhotoRecord[]>(
    () => [
      ...yogaPhotos.map((p) => ({
        id: `${YOGA_PHOTO_PREFIX}${p.id}`,
        teacher: CURRENT_YOGA_TEACHER.name,
        batch: yogaClasses.find((c) => c.id === p.classId)?.name ?? 'Yoga session',
        block: CURRENT_YOGA_TEACHER.block,
        capturedAt: `${relativeDayLabel(p.date)}, ${p.uploadedAt}`,
        status: p.status,
        note: p.caption || 'Session photo',
        imageUrl: p.src,
      })),
      ...mockPhotos,
    ],
    [mockPhotos, yogaClasses, yogaPhotos],
  )
  const [search, setSearch] = useState('')
  const [block, setBlock] = useState('All blocks')
  const [status, setStatus] = useState('All status')

  const filtered = useMemo(() => {
    return photos.filter((row) => {
      if (block !== 'All blocks' && row.block !== block) return false
      if (status !== 'All status' && row.status !== status) return false
      return includesQuery(search, row.teacher, row.batch, row.note)
    })
  }, [block, photos, search, status])

  const kpis = useMemo(() => {
    const pending = photos.filter((p) => p.status === 'Pending').length
    const verified = photos.filter((p) => p.status === 'Verified').length
    const rejected = photos.filter((p) => p.status === 'Rejected').length
    return [
      {
        id: 'pending',
        title: 'Pending',
        value: String(pending),
        hint: 'Awaiting review',
        icon: Clock3,
        accentClass: 'border-t-[#D97706]',
        iconClass: 'bg-[#FEF3C7] text-[#92400E]',
      },
      {
        id: 'verified',
        title: 'Verified',
        value: String(verified),
        hint: 'Approved today',
        icon: CheckCircle2,
        accentClass: 'border-t-[#1F6B43]',
        iconClass: 'bg-[#DDF3E4] text-[#1F6B43]',
      },
      {
        id: 'rejected',
        title: 'Rejected',
        value: String(rejected),
        hint: 'Failed validation',
        icon: AlertTriangle,
        accentClass: 'border-t-[#DC2626]',
        iconClass: 'bg-[#FEE2E2] text-[#DC2626]',
      },
      {
        id: 'total',
        title: 'Total Queue',
        value: String(photos.length),
        hint: 'Total submissions',
        icon: ListChecks,
        accentClass: 'border-t-forest',
        iconClass: 'bg-[#E4EFE9] text-forest',
      },
    ]
  }, [photos])

  const updateStatus = (id: string, next: PhotoRecord['status']) => {
    if (id.startsWith(YOGA_PHOTO_PREFIX)) {
      setYogaPhotoStatus(id.slice(YOGA_PHOTO_PREFIX.length), next)
    } else {
      setMockPhotos((prev) =>
        prev.map((photo) => (photo.id === id ? { ...photo, status: next } : photo)),
      )
    }
    toast.success(
      next === 'Verified'
        ? 'Photo verified'
        : next === 'Rejected'
          ? 'Photo rejected'
          : 'Photo reset to pending',
    )
  }

  return (
    <AdminPageFrame
      hero={
        <SectionHero
          title="Photo Verification"
          description="Review session photos submitted with attendance and daily reports."
        />
      }
    >
      <AdminKpiCards
        items={kpis.map((item) => ({
          ...item,
          titleClassName: 'font-medium tracking-wide uppercase',
        }))}
      />

      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search teacher or batch"
            aria-label="Search teacher or batch"
            className={FILTER_INPUT}
          />
        </div>

        <div className="grid flex-1 gap-3 sm:grid-cols-2">
          <Select value={block} onValueChange={setBlock}>
            <SelectTrigger
              aria-label="Filter by block"
              className={FILTER_TRIGGER}
            >
              <SelectValue placeholder="All blocks" />
            </SelectTrigger>
            <SelectContent>
              {BLOCKS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger
              aria-label="Filter by status"
              className={FILTER_TRIGGER}
            >
              <SelectValue placeholder="All status" />
            </SelectTrigger>
            <SelectContent>
              {['All status', 'Pending', 'Verified', 'Rejected'].map(
                (option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ),
              )}
            </SelectContent>
          </Select>
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-10 w-10 shrink-0 rounded-lg border-border"
          aria-label="More filters"
          onClick={() => toast.message('Advanced filters coming soon')}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </Button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <EmptyState
            title="No photos in queue"
            description="Nothing matches the current filters."
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((photo) => (
            <article
              key={photo.id}
              className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
            >
              <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-4">
                <div className="flex min-w-0 items-start gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-[#E4EFE9] text-xs font-semibold text-forest">
                      {personInitials(photo.teacher)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-forest">
                      {photo.teacher}
                    </h3>
                    <p className="truncate text-sm text-muted-foreground">
                      {photo.batch}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {photo.block}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    'shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold',
                    STATUS_PILL[photo.status],
                  )}
                >
                  {photo.status}
                </span>
              </div>

              <div className="space-y-2 px-4 py-3">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5 text-teal" />
                  {photo.capturedAt}
                </p>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Camera className="h-3.5 w-3.5 text-teal" />
                  {photo.note}
                </p>
              </div>

              <div className="px-4">
                <div className="overflow-hidden rounded-xl border border-border bg-muted">
                  <img
                    src={photo.imageUrl}
                    alt={`${photo.note} from ${photo.teacher}`}
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 p-4">
                <Button
                  type="button"
                  size="sm"
                  className="h-9 flex-1 rounded-lg"
                  onClick={() => updateStatus(photo.id, 'Verified')}
                  disabled={photo.status === 'Verified'}
                >
                  <Check className="h-3.5 w-3.5" />
                  Verify
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-9 flex-1 rounded-lg border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => updateStatus(photo.id, 'Rejected')}
                  disabled={photo.status === 'Rejected'}
                >
                  <X className="h-3.5 w-3.5" />
                  Reject
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-9 flex-1 rounded-lg border-border text-forest hover:bg-muted"
                  onClick={() => updateStatus(photo.id, 'Pending')}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </AdminPageFrame>
  )
}

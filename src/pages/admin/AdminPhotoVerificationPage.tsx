import { useMemo, useState } from 'react'
import { Check, RotateCcw, X } from 'lucide-react'
import { toast } from 'sonner'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { SectionCard } from '@/components/common/SectionCard'
import { KpiStrip } from '@/components/common/KpiStrip'
import { ModuleToolbar } from '@/components/common/ModuleToolbar'
import { EmptyState } from '@/components/common/EmptyState'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { MOCK_PHOTOS, type PhotoRecord } from '@/features/sections/mock-data'
import { BLOCKS, includesQuery } from '@/features/sections/shared'
import type { StatusVariant } from '@/types'

const STATUS_VARIANT: Record<PhotoRecord['status'], StatusVariant> = {
  Pending: 'warning',
  Verified: 'success',
  Rejected: 'destructive',
}

export function AdminPhotoVerificationPage() {
  const [photos, setPhotos] = useState(MOCK_PHOTOS)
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

  const updateStatus = (id: string, next: PhotoRecord['status']) => {
    setPhotos((prev) =>
      prev.map((photo) => (photo.id === id ? { ...photo, status: next } : photo)),
    )
    toast.success(
      next === 'Verified'
        ? 'Photo verified'
        : next === 'Rejected'
          ? 'Photo rejected'
          : 'Photo reset to pending',
    )
  }

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Photo Verification"
          description="Review session photos submitted with attendance and daily reports."
        />
      }
    >
      <SectionCard>
        <KpiStrip
          items={[
            {
              label: 'Pending',
              value: photos.filter((p) => p.status === 'Pending').length,
              tone: 'amber',
            },
            {
              label: 'Verified',
              value: photos.filter((p) => p.status === 'Verified').length,
              tone: 'teal',
            },
            {
              label: 'Rejected',
              value: photos.filter((p) => p.status === 'Rejected').length,
              tone: 'danger',
            },
            { label: 'Total queue', value: photos.length },
          ]}
        />
        <ModuleToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search teacher or batch"
          filters={[
            {
              id: 'block',
              label: 'Block',
              value: block,
              onChange: setBlock,
              options: BLOCKS.map((value) => ({ label: value, value })),
            },
            {
              id: 'status',
              label: 'Status',
              value: status,
              onChange: setStatus,
              options: ['All status', 'Pending', 'Verified', 'Rejected'].map(
                (value) => ({ label: value, value }),
              ),
            },
          ]}
        />

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No photos in queue"
              description="Nothing matches the current filters."
            />
          </div>
        ) : (
          <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
            {filtered.map((photo) => (
              <article
                key={photo.id}
                className="overflow-hidden rounded-xl border border-border bg-background"
              >
                <div className="relative flex h-36 items-end bg-gradient-to-br from-forest via-[#1c2b4a] to-teal/40 p-4">
                  <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_20%_20%,#1b392b_0,transparent_35%),radial-gradient(circle_at_80%_60%,#e6c17a_0,transparent_30%)]" />
                  <StatusBadge
                    label={photo.status}
                    variant={STATUS_VARIANT[photo.status]}
                    className="relative"
                  />
                </div>
                <div className="space-y-3 p-4">
                  <div>
                    <h3 className="font-semibold text-forest">{photo.teacher}</h3>
                    <p className="text-sm text-muted-foreground">
                      {photo.batch} · {photo.block}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {photo.capturedAt}
                  </p>
                  <p className="text-sm text-foreground">{photo.note}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      type="button"
                      size="sm"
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
                      onClick={() => updateStatus(photo.id, 'Rejected')}
                      disabled={photo.status === 'Rejected'}
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => updateStatus(photo.id, 'Pending')}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </SectionCard>
    </SectionShell>
  )
}

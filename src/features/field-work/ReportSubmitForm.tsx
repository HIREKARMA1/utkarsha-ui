import { useState } from 'react'
import { Camera, ImagePlus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { FieldReport } from '@/features/field-work/types'

interface ReportSubmitFormProps {
  programmeLabel: string
  defaultSummary?: string
  defaultMetric?: string
  requirePhoto?: boolean
  onSubmit: (report: Omit<FieldReport, 'id' | 'status' | 'adminNote'>) => void
}

export function ReportSubmitForm({
  programmeLabel,
  defaultSummary = '',
  defaultMetric = '',
  requirePhoto = true,
  onSubmit,
}: ReportSubmitFormProps) {
  const [summary, setSummary] = useState(defaultSummary)
  const [keyMetric, setKeyMetric] = useState(defaultMetric)
  const [photoName, setPhotoName] = useState<string | null>(null)

  const handleAttach = () => {
    const name = `${programmeLabel.toLowerCase().replace(/\s+/g, '-')}-proof-${Date.now()}.jpg`
    setPhotoName(name)
    toast.message('Photo attached (mock upload)')
  }

  const handleSubmit = () => {
    if (!summary.trim()) {
      toast.error('Please write what was done today')
      return
    }
    if (requirePhoto && !photoName) {
      toast.error('Attach a photo for admin verification')
      return
    }

    onSubmit({
      date: 'Today',
      title: `${programmeLabel} daily report`,
      summary: summary.trim(),
      keyMetric: keyMetric.trim() || '—',
      photoAttached: Boolean(photoName),
      photoLabel: photoName ?? undefined,
    })

    setSummary('')
    setKeyMetric('')
    setPhotoName(null)
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="metric">Key figure for today</Label>
        <Input
          id="metric"
          value={keyMetric}
          onChange={(event) => setKeyMetric(event.target.value)}
          placeholder="e.g. 42 participants / 31 of 34 present / 18 applications"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="summary">What did you do today?</Label>
        <textarea
          id="summary"
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          rows={5}
          placeholder="Describe sessions/classes/schemes handled, issues, and follow-ups."
          className="flex w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <div className="space-y-3 rounded-xl border border-dashed border-border bg-muted/30 p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-md bg-primary/10 p-2 text-primary">
            <Camera className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-forest">
              {requirePhoto
                ? 'Photo proof for admin verification'
                : 'Optional supporting photo'}
            </p>
            <p className="text-xs text-muted-foreground">
              Admin reviews this report with the attached evidence.
            </p>
          </div>
        </div>

        {photoName ? (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2">
            <p className="truncate text-sm text-foreground">{photoName}</p>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label="Remove photo"
              onClick={() => setPhotoName(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button type="button" variant="outline" onClick={handleAttach}>
            <ImagePlus className="h-4 w-4" />
            Attach photo
          </Button>
        )}
      </div>

      <Button type="button" onClick={handleSubmit}>
        Submit for admin review
      </Button>
    </div>
  )
}

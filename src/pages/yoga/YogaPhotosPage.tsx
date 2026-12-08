import { toast } from 'sonner'
import { Camera } from 'lucide-react'
import { YogaPageFrame } from '@/components/common/YogaPageFrame'
import { SectionCard } from '@/components/common/SectionCard'
import { YOGA_PHOTO_SLOTS } from '@/features/yoga/dashboard-data'

export function YogaPhotosPage() {
  return (
    <YogaPageFrame description="Attach session photos for admin verification. Minimum 2 photos required with today’s report.">
      <SectionCard padded>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {YOGA_PHOTO_SLOTS.map((slot) =>
            slot.filled ? (
              <div
                key={slot.id}
                className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-forest via-[#1c2b4a] to-teal/40"
              >
                <p className="absolute right-2 bottom-2 rounded-md bg-black/35 px-2 py-0.5 text-xs text-white">
                  {slot.label}
                </p>
              </div>
            ) : (
              <button
                key={slot.id}
                type="button"
                onClick={() => toast.message('Photo upload will connect later')}
                className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-teal/40 bg-background text-teal hover:bg-mint/40"
              >
                <Camera className="h-6 w-6" />
                <span className="text-sm font-medium">Add photo</span>
              </button>
            ),
          )}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          2 of 4 uploaded · these photos are reviewed with your daily report.
        </p>
      </SectionCard>
    </YogaPageFrame>
  )
}

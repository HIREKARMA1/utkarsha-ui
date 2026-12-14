import { useRef, useState, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { addYogaPhotos, compressImage } from '@/features/yoga/yoga-store'
import { cn } from '@/lib/utils'

interface PhotoUploadButtonProps {
  date: string
  classId: string
  className?: string
  children: ReactNode
}

const MAX_FILES = 6

export function PhotoUploadButton({ date, classId, className, children }: PhotoUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const handleFiles = async (files: FileList | null) => {
    const images = [...(files ?? [])].filter((f) => f.type.startsWith('image/'))
    if (!images.length) return
    if (images.length > MAX_FILES) toast.message(`Uploading the first ${MAX_FILES} photos`)
    setBusy(true)
    try {
      const sources = await Promise.all(images.slice(0, MAX_FILES).map(compressImage))
      addYogaPhotos(
        sources.map((src, index) => ({
          src,
          date,
          classId,
          caption: images[index].name.replace(/\.[^.]+$/, '').slice(0, 40),
        })),
      )
      toast.success(`${sources.length} photo${sources.length > 1 ? 's' : ''} uploaded`)
    } catch (error) {
      toast.error(
        error instanceof DOMException
          ? 'Storage is full. Delete some older photos and try again.'
          : error instanceof Error
            ? error.message
            : 'Could not upload the photos',
      )
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => void handleFiles(e.target.files)}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className={cn('disabled:cursor-wait disabled:opacity-70', className)}
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {children}
      </button>
    </>
  )
}

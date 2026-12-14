import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Camera,
  Check,
  CheckCircle2,
  Clock3,
  ImagePlus,
  Layers,
  Loader2,
  Plus,
  Save,
  Users,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/common/EmptyState'
import { SectionHero } from '@/components/common/SectionHero'
import { SectionShell } from '@/components/common/SectionShell'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { todayIso } from '@/features/src-work/dates'
import { compressImage } from '@/lib/compress-image'
import {
  saveTeacherAttendance,
  useTeacherAttendance,
  useTeacherStudents,
  useTodayTeacherClasses,
} from '@/features/teacher/teacher-store'
import {
  PHOTO_STATUS_PILL,
  PILL,
  TEXTAREA,
  avatarTone,
  classSchedule,
  initials,
} from '@/features/teacher/teacher-ui'
import { cn } from '@/lib/utils'

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024
const CARD = 'rounded-2xl border border-border bg-card shadow-sm'

type Draft = { presentIds: string[]; notes: string; photoUrl?: string }

export function TeacherAttendancePage() {
  const today = todayIso()
  const classes = useTodayTeacherClasses(today)
  const students = useTeacherStudents()
  const attendance = useTeacherAttendance()
  const [selectedId, setSelectedId] = useState(classes[0]?.id ?? '')
  const [draft, setDraft] = useState<Record<string, Draft>>({})
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!classes.length) {
      setSelectedId('')
      return
    }
    if (!classes.some((c) => c.id === selectedId)) {
      setSelectedId(classes[0].id)
    }
  }, [classes, selectedId])

  const rows = useMemo(
    () =>
      classes.map((c) => {
        const saved = attendance.find((a) => a.classId === c.id && a.date === today)
        const enrolled = students.filter(
          (s) => s.classId === c.id && s.status === 'Active' && s.joinedOn <= today,
        )
        const local = draft[c.id]
        return {
          cls: c,
          saved,
          enrolled,
          presentIds: local?.presentIds ?? saved?.presentIds ?? [],
          notes: local?.notes ?? saved?.notes ?? '',
          photoUrl: local?.photoUrl ?? saved?.photoUrl,
          photoStatus: saved?.photoStatus,
        }
      }),
    [attendance, classes, draft, students, today],
  )

  const active = rows.find((r) => r.cls.id === selectedId) ?? rows[0]
  const savedCount = rows.filter((r) => r.saved).length
  const pendingCount = rows.length - savedCount
  const completion = rows.length ? Math.round((savedCount / rows.length) * 100) : 0
  const upcoming = rows.find((r) => r.cls.id !== active?.cls.id)

  const patchDraft = (classId: string, patch: Partial<Draft>, fallbackPresent?: string[]) => {
    setDraft((prev) => ({
      ...prev,
      [classId]: {
        presentIds: prev[classId]?.presentIds ?? fallbackPresent ?? [],
        notes: prev[classId]?.notes ?? '',
        photoUrl: prev[classId]?.photoUrl,
        ...patch,
      },
    }))
  }

  const handlePhoto = async (classId: string, file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return toast.error('Please choose an image file')
    if (file.size > MAX_UPLOAD_BYTES) return toast.error('Photo is too large (max 15 MB)')
    setBusy(true)
    try {
      const dataUrl = await compressImage(file)
      patchDraft(classId, { photoUrl: dataUrl }, active?.saved?.presentIds)
    } catch {
      toast.error('Could not read that photo')
    } finally {
      setBusy(false)
    }
  }

  if (!rows.length) {
    return (
      <SectionShell
        hero={
          <SectionHero
            title="Class Attendance"
            description="Mark who attended each class today and upload a class photo for Admin verification."
          />
        }
      >
        <div className={cn(CARD, 'p-6')}>
          <EmptyState
            title="No classes today"
            description="Add or activate a class that runs on this weekday."
          />
          <div className="mt-3 text-center">
            <Button asChild variant="outline">
              <Link to="/teacher/classes">My Classes</Link>
            </Button>
          </div>
        </div>
      </SectionShell>
    )
  }

  if (!active) return null

  const { cls, saved, enrolled, presentIds, notes, photoUrl, photoStatus } = active
  const enrolledIds = enrolled.map((s) => s.id)
  const presentCount = presentIds.length
  const absentCount = Math.max(0, enrolled.length - presentCount)
  const presentRate = enrolled.length
    ? Math.round((presentCount / enrolled.length) * 100)
    : 0
  const allPresent = enrolled.length > 0 && presentCount === enrolled.length
  const inputId = `att-photo-${cls.id}`

  return (
    <SectionShell
      hero={
        <SectionHero
          title="Class Attendance"
          description="Select a batch, mark each student Present or Absent, attach a class photo, then save."
          actions={
            <Button
              asChild
              className="border-transparent bg-[#C9A45A] text-forest hover:bg-[#B8923F] hover:text-forest"
            >
              <Link to="/teacher/submit-report">Daily Report</Link>
            </Button>
          }
        />
      }
    >
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: 'Classes today',
            value: rows.length,
            icon: Layers,
            tone: 'bg-[#E4EFE9] text-forest',
          },
          {
            label: 'Saved',
            value: savedCount,
            icon: CheckCircle2,
            tone: 'bg-[#DDF3E4] text-[#1F6B43]',
          },
          {
            label: 'Pending',
            value: pendingCount,
            icon: Clock3,
            tone: 'bg-[#FEF3C7] text-[#92400E]',
          },
          {
            label: 'Class completion',
            value: `${completion}%`,
            icon: Users,
            tone: 'bg-[#FDF1D2] text-[#8A6A2F]',
            bar: completion,
          },
        ].map((item) => (
          <div key={item.label} className={cn(CARD, 'flex items-center gap-3 p-3.5')}>
            <span
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                item.tone,
              )}
            >
              <item.icon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-serif text-xl font-semibold tabular-nums text-forest leading-none">
                {item.value}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">{item.label}</p>
              {'bar' in item && item.bar !== undefined ? (
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-[#C9A45A]"
                    style={{ width: `${item.bar}%` }}
                  />
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
        <div className="min-w-0 space-y-4">
          <div className={cn(CARD, 'p-4 sm:p-5')}>
            <Label className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Select batch
            </Label>
            <Select value={cls.id} onValueChange={setSelectedId}>
              <SelectTrigger className="mt-2 h-11" aria-label="Select batch">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {rows.map((row) => (
                  <SelectItem key={row.cls.id} value={row.cls.id}>
                    {row.cls.name} · {row.cls.subject} · {classSchedule(row.cls)}
                    {row.saved ? ' · Saved' : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {upcoming ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Also today:{' '}
                <button
                  type="button"
                  className="font-medium text-forest underline-offset-2 hover:underline"
                  onClick={() => setSelectedId(upcoming.cls.id)}
                >
                  {upcoming.cls.name}
                </button>{' '}
                · {upcoming.cls.subject} · {classSchedule(upcoming.cls)}
              </p>
            ) : null}
          </div>

          <div className={cn(CARD, 'p-4 sm:p-5')}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap gap-5">
                {[
                  ['Present', presentCount, 'text-[#1F6B43]'],
                  ['Absent', absentCount, 'text-[#B91C1C]'],
                  ['Total students', enrolled.length, 'text-forest'],
                ].map(([label, value, tone]) => (
                  <div key={String(label)}>
                    <p className={cn('font-serif text-2xl font-semibold tabular-nums', tone)}>
                      {value}
                    </p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9"
                disabled={!enrolled.length}
                onClick={() =>
                  patchDraft(
                    cls.id,
                    { presentIds: allPresent ? [] : [...enrolledIds] },
                    saved?.presentIds,
                  )
                }
              >
                <Plus className="h-3.5 w-3.5" />
                {allPresent ? 'Clear all' : 'Mark all present'}
              </Button>
            </div>
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-forest">{presentRate}% present</span>
                <span
                  className={cn(
                    PILL,
                    'px-2 py-0.5 text-[11px]',
                    saved ? 'bg-[#DDF3E4] text-[#1F6B43]' : 'bg-[#FEF3C7] text-[#92400E]',
                  )}
                >
                  {saved ? 'Saved' : 'Pending'}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-[#1F6B43] transition-[width]"
                  style={{ width: `${presentRate}%` }}
                />
              </div>
            </div>
          </div>

          <div className={CARD}>
            <div className="border-b border-border px-4 py-3 sm:px-5">
              <h2 className="font-semibold text-forest">Student roster</h2>
              <p className="text-xs text-muted-foreground">
                Tap Absent or Present for each student
              </p>
            </div>
            {enrolled.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                No students in this class.{' '}
                <Link to="/teacher/students" className="font-medium text-forest underline">
                  Register students
                </Link>
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {enrolled.map((person) => {
                  const isPresent = presentIds.includes(person.id)
                  return (
                    <li
                      key={person.id}
                      className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5"
                    >
                      <span
                        className={cn(
                          'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                          isPresent ? 'bg-[#1F6B43] text-white' : avatarTone(person.id),
                        )}
                      >
                        {isPresent ? <Check className="h-4 w-4" /> : initials(person.name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-forest">{person.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{person.guardian}</p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          aria-pressed={!isPresent}
                          onClick={() =>
                            patchDraft(
                              cls.id,
                              {
                                presentIds: presentIds.filter((id) => id !== person.id),
                              },
                              saved?.presentIds,
                            )
                          }
                          className={cn(
                            'inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors',
                            !isPresent
                              ? 'border-[#F8C4C4] bg-[#FEF2F2] text-[#B91C1C]'
                              : 'border-border bg-card text-muted-foreground hover:bg-muted',
                          )}
                        >
                          <X className="h-3.5 w-3.5" />
                          Absent
                        </button>
                        <button
                          type="button"
                          aria-pressed={isPresent}
                          onClick={() =>
                            patchDraft(
                              cls.id,
                              {
                                presentIds: isPresent
                                  ? presentIds
                                  : [...presentIds, person.id],
                              },
                              saved?.presentIds,
                            )
                          }
                          className={cn(
                            'inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors',
                            isPresent
                              ? 'border-forest bg-forest text-white'
                              : 'border-border bg-card text-muted-foreground hover:bg-muted',
                          )}
                        >
                          <Check className="h-3.5 w-3.5" />
                          Present
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
            {upcoming ? (
              <div className="border-t border-border bg-muted/30 px-4 py-2.5 text-xs text-muted-foreground sm:px-5">
                Next batch:{' '}
                <button
                  type="button"
                  className="font-medium text-forest hover:underline"
                  onClick={() => setSelectedId(upcoming.cls.id)}
                >
                  {upcoming.cls.name}
                </button>{' '}
                · {upcoming.cls.subject} · {classSchedule(upcoming.cls)} ·{' '}
                {upcoming.presentIds.length}/{upcoming.enrolled.length} present
              </div>
            ) : null}
          </div>
        </div>

        <aside className={cn(CARD, 'sticky top-[5.25rem] overflow-hidden')}>
          <div className="border-b border-border px-4 py-3">
            <h2 className="font-semibold text-forest">Class evidence</h2>
            <p className="text-xs text-muted-foreground">Photo proof and session notes</p>
          </div>
          <div className="space-y-4 p-4">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <Label>
                  Class photo <span className="text-destructive">*</span>
                </Label>
                {photoStatus ? (
                  <span className={cn(PILL, 'px-2 py-0.5 text-[10px]', PHOTO_STATUS_PILL[photoStatus])}>
                    {photoStatus}
                  </span>
                ) : null}
              </div>
              <input
                id={inputId}
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(event) => {
                  void handlePhoto(cls.id, event.target.files?.[0])
                  event.target.value = ''
                }}
              />
              {photoUrl ? (
                <div className="relative overflow-hidden rounded-xl border border-border bg-muted">
                  <img
                    src={photoUrl}
                    alt={`Class photo for ${cls.name}`}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex gap-2 bg-gradient-to-t from-black/55 to-transparent p-2.5">
                    <Button asChild size="sm" variant="secondary" className="h-8 bg-white/95">
                      <label htmlFor={inputId} className="cursor-pointer">
                        <Camera className="h-3.5 w-3.5" />
                        Change
                      </label>
                    </Button>
                    {draft[cls.id]?.photoUrl ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        className="h-8 bg-white/95 text-[#B91C1C]"
                        onClick={() =>
                          patchDraft(cls.id, { photoUrl: undefined }, saved?.presentIds)
                        }
                      >
                        <X className="h-3.5 w-3.5" />
                        Remove
                      </Button>
                    ) : null}
                  </div>
                </div>
              ) : (
                <label
                  htmlFor={inputId}
                  className="flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 text-sm text-muted-foreground transition-colors hover:border-teal hover:bg-[#E4EFE9]/40 hover:text-teal"
                >
                  {busy ? (
                    <Loader2 className="h-7 w-7 animate-spin" />
                  ) : (
                    <ImagePlus className="h-7 w-7" />
                  )}
                  <span className="font-medium">
                    {busy ? 'Processing…' : 'Take or upload photo'}
                  </span>
                  <span className="text-xs">Required for Admin verification</span>
                </label>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="session-notes">Session notes</Label>
              <textarea
                id="session-notes"
                rows={5}
                className={TEXTAREA}
                placeholder="Enter session notes or learning progress…"
                value={notes}
                onChange={(e) =>
                  patchDraft(cls.id, { notes: e.target.value }, saved?.presentIds)
                }
              />
            </div>

            <Button
              type="button"
              className="h-11 w-full"
              disabled={busy}
              onClick={() => {
                if (!photoUrl) {
                  toast.error('Upload a class photo before saving')
                  return
                }
                try {
                  saveTeacherAttendance({
                    classId: cls.id,
                    date: today,
                    presentIds,
                    notes,
                    photoUrl,
                  })
                  setDraft((prev) => {
                    const next = { ...prev }
                    delete next[cls.id]
                    return next
                  })
                  toast.success(
                    `${cls.name}: ${presentCount}/${enrolled.length} present saved`,
                  )
                } catch {
                  toast.error(
                    'Could not save — device storage may be full. Delete older photos and retry.',
                  )
                }
              }}
            >
              <Save className="h-4 w-4" />
              {saved ? 'Update attendance' : 'Save attendance'}
            </Button>
          </div>
        </aside>
      </div>
    </SectionShell>
  )
}

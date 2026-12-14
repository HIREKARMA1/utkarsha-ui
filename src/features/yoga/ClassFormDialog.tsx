import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { YogaClass, YogaClassStatus } from '@/features/yoga/types'

type ClassValues = Omit<YogaClass, 'id'>

interface ClassFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  yogaClass?: YogaClass | null
  venues: string[]
  onSubmit: (values: ClassValues) => void
}

const DAY_OPTIONS = ['Mon – Sat', 'Mon – Fri', 'Mon, Wed, Fri', 'Tue, Thu, Sat', 'Every day']

export function ClassFormDialog(props: ClassFormDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-md">
        {props.open ? <ClassForm {...props} /> : null}
      </DialogContent>
    </Dialog>
  )
}

/** Mounted fresh on every open so the fields reflect the class being edited. */
function ClassForm({ onOpenChange, yogaClass, venues, onSubmit }: ClassFormDialogProps) {
  const [values, setValues] = useState<ClassValues>(() => ({
    name: yogaClass?.name ?? '',
    startTime: yogaClass?.startTime ?? '05:30',
    endTime: yogaClass?.endTime ?? '06:30',
    days: yogaClass?.days ?? DAY_OPTIONS[0],
    venue: yogaClass?.venue ?? venues[0] ?? '',
    focus: yogaClass?.focus ?? '',
    status: yogaClass?.status ?? 'Active',
  }))
  const [error, setError] = useState('')

  const set = <K extends keyof ClassValues>(key: K, value: ClassValues[K]) => {
    setError('')
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = () => {
    if (!values.name.trim() || !values.venue.trim()) {
      setError('Class name and venue are required.')
      return
    }
    if (values.endTime <= values.startTime) {
      setError('End time must be after the start time.')
      return
    }
    onSubmit({
      ...values,
      name: values.name.trim(),
      venue: values.venue.trim(),
      focus: values.focus.trim(),
    })
    onOpenChange(false)
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        handleSubmit()
      }}
    >
      <DialogHeader>
        <DialogTitle>{yogaClass ? 'Edit class' : 'Add class'}</DialogTitle>
        <DialogDescription>
          Classes appear in your daily report so you can mark attendance for each one.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-1.5">
        <Label htmlFor="class-name">Class name</Label>
        <Input
          id="class-name"
          placeholder="e.g. Morning Wellness"
          value={values.name}
          onChange={(e) => set('name', e.target.value)}
          autoFocus
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="class-start">Starts</Label>
          <Input
            id="class-start"
            type="time"
            value={values.startTime}
            onChange={(e) => set('startTime', e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="class-end">Ends</Label>
          <Input
            id="class-end"
            type="time"
            value={values.endTime}
            onChange={(e) => set('endTime', e.target.value)}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Days</Label>
          <Select value={values.days} onValueChange={(v) => set('days', v)}>
            <SelectTrigger aria-label="Days">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DAY_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select
            value={values.status}
            onValueChange={(v) => set('status', v as YogaClassStatus)}
          >
            <SelectTrigger aria-label="Status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Paused">Paused</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="class-venue">Venue</Label>
        <Input
          id="class-venue"
          list="class-venues"
          placeholder="e.g. Palur GP Hall"
          value={values.venue}
          onChange={(e) => set('venue', e.target.value)}
        />
        <datalist id="class-venues">
          {venues.map((venue) => (
            <option key={venue} value={venue} />
          ))}
        </datalist>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="class-focus">
          Focus <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="class-focus"
          placeholder="Breathing, flexibility…"
          value={values.focus}
          onChange={(e) => set('focus', e.target.value)}
        />
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button type="submit">{yogaClass ? 'Save changes' : 'Add class'}</Button>
      </DialogFooter>
    </form>
  )
}

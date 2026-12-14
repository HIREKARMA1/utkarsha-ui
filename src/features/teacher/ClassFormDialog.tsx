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
import type { TeacherClass, TeacherClassStatus } from '@/features/teacher/types'

type ClassValues = Omit<TeacherClass, 'id'>

interface ClassFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  teacherClass?: TeacherClass | null
  venues: string[]
  blocks: string[]
  onSubmit: (values: ClassValues) => void
}

const DAY_OPTIONS = ['Mon – Sat', 'Mon – Fri', 'Mon, Wed, Fri', 'Tue, Thu, Sat', 'Sat']
const SUBJECTS = ['Mathematics', 'Language', 'Science', 'English', 'Social Studies']

export function ClassFormDialog(props: ClassFormDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-md">
        {props.open ? <ClassForm {...props} /> : null}
      </DialogContent>
    </Dialog>
  )
}

function ClassForm({
  onOpenChange,
  teacherClass,
  venues,
  blocks,
  onSubmit,
}: ClassFormDialogProps) {
  const [values, setValues] = useState<ClassValues>(() => ({
    name: teacherClass?.name ?? '',
    subject: teacherClass?.subject ?? SUBJECTS[0],
    startTime: teacherClass?.startTime ?? '17:00',
    days: teacherClass?.days ?? DAY_OPTIONS[0],
    venue: teacherClass?.venue ?? venues[0] ?? '',
    block: teacherClass?.block ?? blocks[0] ?? '',
    status: teacherClass?.status ?? 'Active',
  }))
  const [error, setError] = useState('')

  const set = <K extends keyof ClassValues>(key: K, value: ClassValues[K]) => {
    setError('')
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = () => {
    if (!values.name.trim() || !values.venue.trim() || !values.block.trim()) {
      setError('Class name, venue and block are required.')
      return
    }
    onSubmit({
      ...values,
      name: values.name.trim(),
      subject: values.subject.trim(),
      venue: values.venue.trim(),
      block: values.block.trim(),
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
        <DialogTitle>{teacherClass ? 'Edit class' : 'Add class'}</DialogTitle>
        <DialogDescription>
          Active classes appear in today’s attendance and daily report.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-1.5">
        <Label htmlFor="tc-name">Class name</Label>
        <Input
          id="tc-name"
          placeholder="e.g. Math Bridge 7"
          value={values.name}
          onChange={(e) => set('name', e.target.value)}
          autoFocus
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Subject</Label>
          <Select value={values.subject} onValueChange={(v) => set('subject', v)}>
            <SelectTrigger aria-label="Subject">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SUBJECTS.map((subject) => (
                <SelectItem key={subject} value={subject}>
                  {subject}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tc-start">Starts</Label>
          <Input
            id="tc-start"
            type="time"
            value={values.startTime}
            onChange={(e) => set('startTime', e.target.value)}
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
            onValueChange={(v) => set('status', v as TeacherClassStatus)}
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
        <Label htmlFor="tc-venue">Venue</Label>
        <Input
          id="tc-venue"
          list="tc-venues"
          value={values.venue}
          onChange={(e) => set('venue', e.target.value)}
        />
        <datalist id="tc-venues">
          {venues.map((venue) => (
            <option key={venue} value={venue} />
          ))}
        </datalist>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="tc-block">Block</Label>
        <Input
          id="tc-block"
          list="tc-blocks"
          value={values.block}
          onChange={(e) => set('block', e.target.value)}
        />
        <datalist id="tc-blocks">
          {blocks.map((block) => (
            <option key={block} value={block} />
          ))}
        </datalist>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button type="submit">{teacherClass ? 'Save changes' : 'Add class'}</Button>
      </DialogFooter>
    </form>
  )
}

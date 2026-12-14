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
import type { TeacherClass, TeacherStudent } from '@/features/teacher/types'
import { classSchedule } from '@/features/teacher/teacher-ui'

type StudentValues = Omit<TeacherStudent, 'id' | 'joinedOn'>

interface StudentFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  student?: TeacherStudent | null
  classes: TeacherClass[]
  defaultClassId?: string
  onSubmit: (values: StudentValues) => void
}

const PHONE_PATTERN = /^[6-9]\d{9}$/

export function StudentFormDialog(props: StudentFormDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-md">
        {props.open ? <StudentForm {...props} /> : null}
      </DialogContent>
    </Dialog>
  )
}

function StudentForm({
  onOpenChange,
  student,
  classes,
  defaultClassId,
  onSubmit,
}: StudentFormDialogProps) {
  const firstClass = classes.find((c) => c.status === 'Active') ?? classes[0]
  const [values, setValues] = useState(() => ({
    name: student?.name ?? '',
    classId: student?.classId || defaultClassId || firstClass?.id || '',
    guardian: student?.guardian ?? '',
    phone: student?.phone ?? '',
    note: student?.note ?? '',
    status: student?.status ?? ('Active' as TeacherStudent['status']),
  }))
  const [error, setError] = useState('')

  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) => {
    setError('')
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = () => {
    const phone = values.phone.replace(/\D/g, '')
    if (!values.name.trim()) return setError('Enter the student’s name.')
    if (!values.guardian.trim()) return setError('Enter the guardian’s name.')
    if (!PHONE_PATTERN.test(phone))
      return setError('Enter a valid 10-digit mobile number.')
    if (!values.classId) return setError('Choose a class.')
    onSubmit({
      ...values,
      name: values.name.trim(),
      guardian: values.guardian.trim(),
      phone,
      note: values.note.trim(),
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
        <DialogTitle>{student ? 'Edit student' : 'Register student'}</DialogTitle>
        <DialogDescription>
          Registered students appear in the attendance list of their class.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-1.5">
        <Label htmlFor="ts-name">Student name</Label>
        <Input
          id="ts-name"
          value={values.name}
          onChange={(e) => set('name', e.target.value)}
          autoFocus
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="ts-guardian">Guardian</Label>
        <Input
          id="ts-guardian"
          value={values.guardian}
          onChange={(e) => set('guardian', e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="ts-phone">Mobile</Label>
          <Input
            id="ts-phone"
            inputMode="tel"
            maxLength={10}
            value={values.phone}
            onChange={(e) => set('phone', e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select
            value={values.status}
            onValueChange={(v) => set('status', v as TeacherStudent['status'])}
          >
            <SelectTrigger aria-label="Status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Class</Label>
        <Select value={values.classId} onValueChange={(v) => set('classId', v)}>
          <SelectTrigger aria-label="Class">
            <SelectValue placeholder="Choose class" />
          </SelectTrigger>
          <SelectContent>
            {classes.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name} · {classSchedule(c)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="ts-note">
          Note <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="ts-note"
          placeholder="Learning support, guardian call…"
          value={values.note}
          onChange={(e) => set('note', e.target.value)}
        />
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button type="submit">{student ? 'Save changes' : 'Register'}</Button>
      </DialogFooter>
    </form>
  )
}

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
import type { YogaClass, YogaGender, YogaParticipant } from '@/features/yoga/types'
import { classTime } from '@/features/yoga/yoga-ui'

type ParticipantValues = Omit<YogaParticipant, 'id' | 'joinedOn'>

interface ParticipantFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  participant?: YogaParticipant | null
  classes: YogaClass[]
  defaultClassId?: string
  onSubmit: (values: ParticipantValues) => void
}

const PHONE_PATTERN = /^[6-9]\d{9}$/

export function ParticipantFormDialog(props: ParticipantFormDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-md">
        {props.open ? <ParticipantForm {...props} /> : null}
      </DialogContent>
    </Dialog>
  )
}

/** Mounted fresh on every open so the fields reflect the participant being edited. */
function ParticipantForm({
  onOpenChange,
  participant,
  classes,
  defaultClassId,
  onSubmit,
}: ParticipantFormDialogProps) {
  const firstClass = classes.find((c) => c.status === 'Active') ?? classes[0]
  const [values, setValues] = useState(() => ({
    name: participant?.name ?? '',
    age: participant ? String(participant.age) : '',
    gender: participant?.gender ?? ('F' as YogaGender),
    phone: participant?.phone ?? '',
    village: participant?.village ?? '',
    classId: participant?.classId || defaultClassId || firstClass?.id || '',
    healthNote: participant?.healthNote ?? '',
    status: participant?.status ?? ('Active' as YogaParticipant['status']),
  }))
  const [error, setError] = useState('')

  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) => {
    setError('')
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = () => {
    const age = Number.parseInt(values.age, 10)
    const phone = values.phone.replace(/\D/g, '')
    if (!values.name.trim()) return setError('Enter the participant’s name.')
    if (!Number.isFinite(age) || age < 5 || age > 110)
      return setError('Enter a valid age between 5 and 110.')
    if (phone && !PHONE_PATTERN.test(phone))
      return setError('Enter a valid 10-digit mobile number.')
    if (!values.classId) return setError('Choose a class. Add a class first if none exist.')
    onSubmit({
      ...values,
      name: values.name.trim(),
      age,
      phone,
      village: values.village.trim(),
      healthNote: values.healthNote.trim(),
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
        <DialogTitle>{participant ? 'Edit participant' : 'Register participant'}</DialogTitle>
        <DialogDescription>
          Registered participants appear in the attendance list of their class.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-1.5">
        <Label htmlFor="participant-name">Full name</Label>
        <Input
          id="participant-name"
          placeholder="e.g. Smt. Kamala Behera"
          value={values.name}
          onChange={(e) => set('name', e.target.value)}
          autoFocus
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="participant-age">Age</Label>
          <Input
            id="participant-age"
            type="number"
            inputMode="numeric"
            min={5}
            max={110}
            value={values.age}
            onChange={(e) => set('age', e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Gender</Label>
          <Select value={values.gender} onValueChange={(v) => set('gender', v as YogaGender)}>
            <SelectTrigger aria-label="Gender">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="F">Female</SelectItem>
              <SelectItem value="M">Male</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="participant-phone">
            Mobile <span className="text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="participant-phone"
            inputMode="tel"
            maxLength={10}
            placeholder="10-digit number"
            value={values.phone}
            onChange={(e) => set('phone', e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="participant-village">Village</Label>
          <Input
            id="participant-village"
            placeholder="e.g. Palur"
            value={values.village}
            onChange={(e) => set('village', e.target.value)}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Class</Label>
          <Select value={values.classId} onValueChange={(v) => set('classId', v)}>
            <SelectTrigger aria-label="Class">
              <SelectValue placeholder="Choose class" />
            </SelectTrigger>
            <SelectContent>
              {classes.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name} · {classTime(c)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select
            value={values.status}
            onValueChange={(v) => set('status', v as YogaParticipant['status'])}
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
        <Label htmlFor="participant-health">
          Health note <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="participant-health"
          placeholder="e.g. Back pain, avoid forward bends"
          value={values.healthNote}
          onChange={(e) => set('healthNote', e.target.value)}
        />
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button type="submit">{participant ? 'Save changes' : 'Register'}</Button>
      </DialogFooter>
    </form>
  )
}

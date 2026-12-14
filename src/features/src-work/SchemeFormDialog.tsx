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
import { TEXTAREA } from '@/features/src-work/src-ui'
import type { SrcScheme } from '@/features/src-work/types'

export interface SchemeFormValues {
  name: string
  department: string
  description: string
}

interface SchemeFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  departments: string[]
  isNameTaken: (name: string) => boolean
  onSubmit: (values: Pick<SrcScheme, 'name' | 'department' | 'description'>) => void
}

export function SchemeFormDialog(props: SchemeFormDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-md">
        {props.open ? <SchemeForm {...props} /> : null}
      </DialogContent>
    </Dialog>
  )
}

/** Mounted fresh on every open so the fields start empty. */
function SchemeForm({
  onOpenChange,
  departments,
  isNameTaken,
  onSubmit,
}: SchemeFormDialogProps) {
  const [values, setValues] = useState<SchemeFormValues>({
    name: '',
    department: '',
    description: '',
  })
  const [error, setError] = useState('')

  const set = (key: keyof SchemeFormValues, value: string) => {
    setError('')
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = () => {
    const name = values.name.trim()
    const department = values.department.trim()
    if (!name || !department) {
      setError('Scheme name and department are required.')
      return
    }
    if (isNameTaken(name)) {
      setError('A scheme with this name already exists.')
      return
    }
    onSubmit({
      name,
      department,
      description: values.description.trim() || undefined,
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
        <DialogTitle>Add scheme</DialogTitle>
        <DialogDescription>
          Add a government scheme your centre handles so applicants can be
          registered under it.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-1.5">
        <Label htmlFor="scheme-name">Scheme name</Label>
        <Input
          id="scheme-name"
          placeholder="e.g. PM Awas Yojana"
          value={values.name}
          onChange={(e) => set('name', e.target.value)}
          autoFocus
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="scheme-department">Department</Label>
        <Input
          id="scheme-department"
          list="scheme-departments"
          placeholder="e.g. Rural Development"
          value={values.department}
          onChange={(e) => set('department', e.target.value)}
        />
        <datalist id="scheme-departments">
          {departments.map((department) => (
            <option key={department} value={department} />
          ))}
        </datalist>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="scheme-description">
          Description <span className="text-muted-foreground">(optional)</span>
        </Label>
        <textarea
          id="scheme-description"
          rows={3}
          className={TEXTAREA}
          placeholder="Who is eligible, key documents needed…"
          value={values.description}
          onChange={(e) => set('description', e.target.value)}
        />
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button type="submit">Add scheme</Button>
      </DialogFooter>
    </form>
  )
}

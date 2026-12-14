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
import { useSrcSchemes } from '@/features/src-work/src-store'
import { TEXTAREA } from '@/features/src-work/src-ui'
import {
  APPLICANT_STATUSES,
  type ApplicantStatus,
  type SrcApplicantRecord,
} from '@/features/src-work/types'

export interface ApplicantFormValues {
  name: string
  phone: string
  village: string
  scheme: string
  status: ApplicantStatus
  documentsPending: string
  remark: string
}

interface ApplicantFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** When set the dialog updates this applicant; otherwise it registers a new one. */
  applicant?: SrcApplicantRecord | null
  defaultScheme?: string
  onSubmit: (values: ApplicantFormValues) => void
}

function initialValues(
  firstScheme: string,
  applicant?: SrcApplicantRecord | null,
  defaultScheme?: string,
): ApplicantFormValues {
  return {
    name: applicant?.name ?? '',
    phone: applicant?.phone ?? '',
    village: applicant?.village ?? '',
    scheme: applicant?.scheme ?? defaultScheme ?? firstScheme,
    status: applicant?.status ?? 'Applied',
    documentsPending: applicant?.documentsPending ?? '',
    remark: applicant?.remark ?? '',
  }
}

export function ApplicantFormDialog(props: ApplicantFormDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        {props.open ? <ApplicantForm {...props} /> : null}
      </DialogContent>
    </Dialog>
  )
}

/** Mounted fresh on every open so its fields start from the current applicant. */
function ApplicantForm({
  onOpenChange,
  applicant,
  defaultScheme,
  onSubmit,
}: ApplicantFormDialogProps) {
  const schemes = useSrcSchemes()
  const [values, setValues] = useState(() =>
    initialValues(schemes[0]?.name ?? '', applicant, defaultScheme),
  )
  const [error, setError] = useState('')
  const isEdit = Boolean(applicant)

  const set = <K extends keyof ApplicantFormValues>(
    key: K,
    value: ApplicantFormValues[K],
  ) => setValues((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = () => {
    if (!values.name.trim() || !values.phone.trim()) {
      setError('Applicant name and phone are required.')
      return
    }
    if (!values.remark.trim()) {
      setError('Add a remark describing what was done for this applicant.')
      return
    }
    onSubmit({
      ...values,
      name: values.name.trim(),
      phone: values.phone.trim(),
      village: values.village.trim(),
      documentsPending: values.documentsPending.trim(),
      remark: values.remark.trim(),
    })
    onOpenChange(false)
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {isEdit ? `Update ${applicant?.name}` : 'Register applicant'}
        </DialogTitle>
        <DialogDescription>
          {isEdit
            ? 'Record today’s progress on this case. It will appear in your end-of-day report.'
            : 'Add a citizen who applied for a scheme at the centre today.'}
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="applicant-name">Applicant name</Label>
          <Input
            id="applicant-name"
            value={values.name}
            disabled={isEdit}
            onChange={(e) => set('name', e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="applicant-phone">Phone</Label>
          <Input
            id="applicant-phone"
            inputMode="tel"
            value={values.phone}
            onChange={(e) => set('phone', e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="applicant-village">Village / ward</Label>
          <Input
            id="applicant-village"
            value={values.village}
            onChange={(e) => set('village', e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Scheme</Label>
          <Select
            value={values.scheme}
            onValueChange={(value) => set('scheme', value)}
            disabled={isEdit}
          >
            <SelectTrigger aria-label="Scheme">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {schemes.map((scheme) => (
                <SelectItem key={scheme.name} value={scheme.name}>
                  {scheme.name}
                </SelectItem>
              ))}
              {values.scheme && !schemes.some((s) => s.name === values.scheme) ? (
                <SelectItem value={values.scheme}>{values.scheme}</SelectItem>
              ) : null}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Application status</Label>
          <Select
            value={values.status}
            onValueChange={(value) => set('status', value as ApplicantStatus)}
          >
            <SelectTrigger aria-label="Application status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {APPLICANT_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="applicant-docs">Documents pending</Label>
          <Input
            id="applicant-docs"
            placeholder="e.g. Bank passbook, income certificate"
            value={values.documentsPending}
            onChange={(e) => set('documentsPending', e.target.value)}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="applicant-remark">Remark</Label>
          <textarea
            id="applicant-remark"
            rows={3}
            className={TEXTAREA}
            placeholder="What was done for this applicant today?"
            value={values.remark}
            onChange={(e) => set('remark', e.target.value)}
          />
        </div>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button type="button" onClick={handleSubmit}>
          {isEdit ? 'Save update' : 'Register applicant'}
        </Button>
      </DialogFooter>
    </>
  )
}

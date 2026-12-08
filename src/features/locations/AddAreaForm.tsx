import { type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AREA_TYPES } from '@/features/locations/mock-data'
import type { AddAreaFormValues, AreaType } from '@/features/locations/types'

interface AddAreaFormProps {
  values: AddAreaFormValues
  blockOptions: string[]
  gpOptions: string[]
  onChange: (values: AddAreaFormValues) => void
  onCancel: () => void
  onSubmit: (values: AddAreaFormValues) => void
}

export function AddAreaForm({
  values,
  blockOptions,
  gpOptions,
  onChange,
  onCancel,
  onSubmit,
}: AddAreaFormProps) {
  function updateField<K extends keyof AddAreaFormValues>(
    key: K,
    value: AddAreaFormValues[K],
  ) {
    onChange({ ...values, [key]: value })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit(values)
  }

  const showVillageFields = values.areaType === 'Village'
  const showGpField =
    values.areaType === 'Village' || values.areaType === 'Gram Panchayat'

  return (
    <Card className="rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-forest">
          Add area
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="area-type" className="text-forest">
              Area type
            </Label>
            <Select
              value={values.areaType}
              onValueChange={(value) =>
                updateField('areaType', value as AreaType)
              }
            >
              <SelectTrigger
                id="area-type"
                className="h-10 w-full rounded-lg border-border bg-card shadow-sm"
              >
                <SelectValue placeholder="Select area type" />
              </SelectTrigger>
              <SelectContent>
                {AREA_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {values.areaType === 'Block' ? (
            <div className="space-y-2">
              <Label htmlFor="block-name" className="text-forest">
                Block name
              </Label>
              <Input
                id="block-name"
                value={values.villageName}
                onChange={(event) =>
                  updateField('villageName', event.target.value)
                }
                placeholder="Enter block name"
                className="h-10 rounded-lg"
                required
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="area-block" className="text-forest">
                Block
              </Label>
              <Select
                value={values.block}
                onValueChange={(value) => updateField('block', value)}
              >
                <SelectTrigger
                  id="area-block"
                  className="h-10 w-full rounded-lg border-border bg-card shadow-sm"
                >
                  <SelectValue placeholder="Select block" />
                </SelectTrigger>
                <SelectContent>
                  {blockOptions.map((block) => (
                    <SelectItem key={block} value={block}>
                      {block}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {showGpField ? (
            <div className="space-y-2">
              <Label htmlFor="area-gp" className="text-forest">
                {values.areaType === 'Gram Panchayat'
                  ? 'New GP name'
                  : 'Gram Panchayat'}
              </Label>
              {values.areaType === 'Gram Panchayat' ? (
                <Input
                  id="area-gp"
                  value={values.gramPanchayat}
                  onChange={(event) =>
                    updateField('gramPanchayat', event.target.value)
                  }
                  placeholder="Enter gram panchayat name"
                  className="h-10 rounded-lg"
                  required
                />
              ) : (
                <Select
                  value={values.gramPanchayat}
                  onValueChange={(value) => updateField('gramPanchayat', value)}
                >
                  <SelectTrigger
                    id="area-gp"
                    className="h-10 w-full rounded-lg border-border bg-card shadow-sm"
                  >
                    <SelectValue placeholder="Select gram panchayat" />
                  </SelectTrigger>
                  <SelectContent>
                    {gpOptions.map((gp) => (
                      <SelectItem key={gp} value={gp}>
                        {gp}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          ) : null}

          {showVillageFields ? (
            <div className="space-y-2">
              <Label htmlFor="village-name" className="text-forest">
                Village name
              </Label>
              <Input
                id="village-name"
                value={values.villageName}
                onChange={(event) =>
                  updateField('villageName', event.target.value)
                }
                placeholder="Enter village name"
                className="h-10 rounded-lg"
                required
              />
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="area-code" className="text-forest">
              Area code
            </Label>
            <Input
              id="area-code"
              value={values.areaCode}
              onChange={(event) => updateField('areaCode', event.target.value)}
              placeholder="e.g. RNG-PAL-009"
              className="h-10 rounded-lg"
              required
            />
          </div>

          {showVillageFields ? (
            <div className="space-y-2">
              <Label htmlFor="households" className="text-forest">
                Households
              </Label>
              <Input
                id="households"
                inputMode="numeric"
                value={values.households}
                onChange={(event) =>
                  updateField('households', event.target.value)
                }
                placeholder="Optional"
                className="h-10 rounded-lg"
              />
            </div>
          ) : null}

          <div className="flex flex-col gap-2 pt-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              className="h-10 flex-1 rounded-lg border-border bg-card text-muted-foreground hover:bg-muted hover:text-forest"
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button type="submit" className="h-10 flex-1 rounded-lg">
              Save area
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

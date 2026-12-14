import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { AreasPageHero } from '@/features/locations/AreasPageHero'
import {
  AreasKpiCards,
  DEFAULT_AREA_KPIS,
} from '@/features/locations/AreasKpiCards'
import { BlocksCoverageTable } from '@/features/locations/BlocksCoverageTable'
import { GramPanchayatsTable } from '@/features/locations/GramPanchayatsTable'
import { AddAreaForm } from '@/features/locations/AddAreaForm'
import {
  BLOCK_COVERAGE,
  DEFAULT_ADD_AREA_VALUES,
  GRAM_PANCHAYATS,
} from '@/features/locations/mock-data'
import type {
  AddAreaFormValues,
  BlockCoverageRow,
  GramPanchayatRow,
} from '@/features/locations/types'

const GPS_BY_BLOCK: Record<string, GramPanchayatRow[]> = {
  Rangeilunda: GRAM_PANCHAYATS,
  'Berhampur (part)': [
    {
      id: 'gp-b1',
      name: 'Golanthara',
      villages: 6,
      workers: 7,
      submissionToday: 71,
      status: 'Active',
    },
    {
      id: 'gp-b2',
      name: 'Ankuli',
      villages: 4,
      workers: 5,
      submissionToday: 54,
      status: 'Watch',
    },
  ],
  'Gopalpur NAC': [
    {
      id: 'gp-g1',
      name: 'Ward 1-8',
      villages: 8,
      workers: 12,
      submissionToday: 80,
      status: 'Active',
    },
  ],
}

export function AdminLocationsPage() {
  const [blocks, setBlocks] = useState<BlockCoverageRow[]>(BLOCK_COVERAGE)
  const [gpsByBlock, setGpsByBlock] = useState(GPS_BY_BLOCK)
  const [selectedBlockId, setSelectedBlockId] = useState(BLOCK_COVERAGE[0].id)
  const [formValues, setFormValues] = useState<AddAreaFormValues>(
    DEFAULT_ADD_AREA_VALUES,
  )

  const selectedBlock =
    blocks.find((block) => block.id === selectedBlockId) ?? blocks[0]

  const gpRows = useMemo(
    () => gpsByBlock[selectedBlock.block] ?? [],
    [gpsByBlock, selectedBlock.block],
  )

  const blockOptions = useMemo(
    () => blocks.map((block) => block.block),
    [blocks],
  )

  const gpOptions = useMemo(() => gpRows.map((gp) => gp.name), [gpRows])

  function resetForm(areaType: AddAreaFormValues['areaType'] = 'Block') {
    setFormValues({
      ...DEFAULT_ADD_AREA_VALUES,
      areaType,
      block: selectedBlock.block,
      gramPanchayat:
        areaType === 'Gram Panchayat' ? '' : (gpOptions[0] ?? ''),
      villageName: '',
      areaCode: '',
      households: '',
    })
  }

  const areaKpis = useMemo(() => {
    const totalGps = blocks.reduce((sum, block) => {
      const parsed = Number.parseInt(block.gramPanchayats, 10)
      return sum + (Number.isFinite(parsed) ? parsed : 0)
    }, 0)
    const totalVillages = blocks.reduce((sum, block) => {
      if (block.villages === '—') return sum
      const parsed = Number.parseInt(block.villages, 10)
      return sum + (Number.isFinite(parsed) ? parsed : 0)
    }, 0)
    const overallCoverage =
      blocks.length === 0
        ? 0
        : Math.round(
            blocks.reduce((sum, block) => sum + block.coverage, 0) /
              blocks.length,
          )

    return DEFAULT_AREA_KPIS.map((item) => {
      if (item.id === 'blocks') {
        return { ...item, value: String(blocks.length) }
      }
      if (item.id === 'gps') {
        return { ...item, value: String(totalGps) }
      }
      if (item.id === 'villages') {
        return { ...item, value: String(totalVillages) }
      }
      if (item.id === 'coverage') {
        return { ...item, value: `${overallCoverage}%` }
      }
      return item
    })
  }, [blocks])

  return (
    <div className="-mx-4 -mt-2 sm:-mx-6 lg:-mx-8">
      <AreasPageHero />

      <div className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <AreasKpiCards items={areaKpis} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-8">
            <BlocksCoverageTable
              rows={blocks}
              selectedBlockId={selectedBlock.id}
              onSelectBlock={(block) => {
                setSelectedBlockId(block.id)
                const nextGps = gpsByBlock[block.block] ?? []
                setFormValues((current) => ({
                  ...current,
                  block: block.block,
                  gramPanchayat: nextGps[0]?.name ?? '',
                }))
              }}
            />
            <GramPanchayatsTable
              blockLabel={selectedBlock.block}
              rows={gpRows}
              onAddGp={() => resetForm('Gram Panchayat')}
            />
          </div>
          <div className="min-w-0 lg:col-span-4">
            <AddAreaForm
              values={formValues}
              blockOptions={blockOptions}
              gpOptions={gpOptions}
              onChange={setFormValues}
              onCancel={() => resetForm(formValues.areaType)}
              onSubmit={(values) => {
                if (values.areaType === 'Block') {
                  const blockName = values.villageName.trim()
                  if (!blockName || !values.areaCode.trim()) {
                    toast.error('Block name and area code are required')
                    return
                  }
                  if (
                    blocks.some(
                      (block) =>
                        block.block.toLowerCase() === blockName.toLowerCase(),
                    )
                  ) {
                    toast.error('Block already exists')
                    return
                  }
                  const created: BlockCoverageRow = {
                    id: `b-${Date.now()}`,
                    block: blockName,
                    gramPanchayats: '0',
                    villages: '0',
                    yoga: 0,
                    src: 0,
                    teachers: 0,
                    coverage: 0,
                  }
                  setBlocks((current) => [...current, created])
                  setGpsByBlock((current) => ({
                    ...current,
                    [created.block]: [],
                  }))
                  setSelectedBlockId(created.id)
                  toast.success(`Block ${created.block} added`)
                  resetForm('Block')
                  return
                }

                if (values.areaType === 'Gram Panchayat') {
                  const gpName = values.gramPanchayat.trim()
                  if (!gpName || !values.areaCode.trim()) {
                    toast.error('GP name and area code are required')
                    return
                  }
                  const existing = gpsByBlock[values.block] ?? []
                  if (
                    existing.some(
                      (gp) => gp.name.toLowerCase() === gpName.toLowerCase(),
                    )
                  ) {
                    toast.error('Gram Panchayat already exists in this block')
                    return
                  }
                  const created: GramPanchayatRow = {
                    id: `gp-${Date.now()}`,
                    name: gpName,
                    villages: 0,
                    workers: 0,
                    submissionToday: 0,
                    status: 'Active',
                  }
                  setGpsByBlock((current) => ({
                    ...current,
                    [values.block]: [...(current[values.block] ?? []), created],
                  }))
                  setBlocks((current) =>
                    current.map((block) =>
                      block.block === values.block
                        ? {
                            ...block,
                            gramPanchayats: String(existing.length + 1),
                          }
                        : block,
                    ),
                  )
                  toast.success(`Gram Panchayat ${created.name} added`)
                  resetForm('Block')
                  return
                }

                if (!values.villageName.trim() || !values.areaCode.trim()) {
                  toast.error('Village name and area code are required')
                  return
                }
                if (!values.gramPanchayat) {
                  toast.error('Select a gram panchayat')
                  return
                }

                setGpsByBlock((current) => ({
                  ...current,
                  [values.block]: (current[values.block] ?? []).map((gp) =>
                    gp.name === values.gramPanchayat
                      ? { ...gp, villages: gp.villages + 1 }
                      : gp,
                  ),
                }))
                setBlocks((current) =>
                  current.map((block) => {
                    if (block.block !== values.block) return block
                    if (block.villages === '—') return block
                    const next = (Number.parseInt(block.villages, 10) || 0) + 1
                    return { ...block, villages: String(next) }
                  }),
                )
                toast.success(`Village ${values.villageName.trim()} added`)
                resetForm('Block')
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

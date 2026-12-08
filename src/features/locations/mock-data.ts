import type {
  AddAreaFormValues,
  BlockCoverageRow,
  GramPanchayatRow,
} from '@/features/locations/types'

export const BLOCK_COVERAGE: BlockCoverageRow[] = [
  {
    id: 'b1',
    block: 'Rangeilunda',
    gramPanchayats: '14',
    villages: '96',
    yoga: 52,
    src: 31,
    teachers: 74,
    coverage: 88,
  },
  {
    id: 'b2',
    block: 'Berhampur (part)',
    gramPanchayats: '9',
    villages: '61',
    yoga: 38,
    src: 27,
    teachers: 66,
    coverage: 74,
  },
  {
    id: 'b3',
    block: 'Gopalpur NAC',
    gramPanchayats: '23 wards',
    villages: '—',
    yoga: 38,
    src: 38,
    teachers: 48,
    coverage: 61,
  },
]

export const GRAM_PANCHAYATS: GramPanchayatRow[] = [
  {
    id: 'gp1',
    name: 'Palur',
    villages: 8,
    workers: 11,
    submissionToday: 92,
    status: 'Active',
  },
  {
    id: 'gp2',
    name: 'Kantiagada',
    villages: 7,
    workers: 9,
    submissionToday: 85,
    status: 'Active',
  },
  {
    id: 'gp3',
    name: 'Haridakhandi',
    villages: 6,
    workers: 8,
    submissionToday: 79,
    status: 'Active',
  },
  {
    id: 'gp4',
    name: 'Manikpur',
    villages: 5,
    workers: 6,
    submissionToday: 58,
    status: 'Watch',
  },
]

export const AREA_BLOCKS = ['Rangeilunda', 'Berhampur (part)', 'Gopalpur NAC'] as const

export const AREA_GRAM_PANCHAYATS = [
  'Palur',
  'Kantiagada',
  'Haridakhandi',
  'Manikpur',
] as const

export const AREA_TYPES = ['Block', 'Gram Panchayat', 'Village'] as const

export const DEFAULT_ADD_AREA_VALUES: AddAreaFormValues = {
  areaType: 'Block',
  block: 'Rangeilunda',
  gramPanchayat: 'Palur',
  villageName: '',
  areaCode: '',
  households: '',
}

export const SELECTED_BLOCK_LABEL = 'Rangeilunda'

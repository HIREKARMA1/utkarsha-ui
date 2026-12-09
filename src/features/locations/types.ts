export type AreaType = 'Block' | 'Gram Panchayat' | 'Village'

export type GpStatus = 'Active' | 'Watch'

export interface BlockCoverageRow {
  id: string
  block: string
  gramPanchayats: string
  villages: string
  yoga: number
  src: number
  teachers: number
  coverage: number
}

export interface GramPanchayatRow {
  id: string
  name: string
  villages: number
  workers: number
  submissionToday: number
  status: GpStatus
}

export interface AddAreaFormValues {
  areaType: AreaType
  block: string
  gramPanchayat: string
  villageName: string
  areaCode: string
  households: string
}

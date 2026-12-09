export type ManagedUserRole =
  | 'Admin'
  | 'Yoga Teacher'
  | 'SRC'
  | 'Teacher'

export type ManagedUserStatus = 'Active' | 'Invited' | 'Inactive'

export type UserCategoryFilter = 'all' | 'yoga' | 'src' | 'teacher'

export interface ManagedUser {
  id: string
  name: string
  role: ManagedUserRole
  block: string
  gramPanchayat: string
  phone: string
  lastReport: string
  status: ManagedUserStatus
}

export interface UserCategoryCount {
  key: UserCategoryFilter
  label: string
  count: number
}

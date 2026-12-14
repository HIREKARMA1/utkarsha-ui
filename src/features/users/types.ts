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
  /** Login ID for the account. */
  email?: string
  /** ISO date, YYYY-MM-DD. */
  dob?: string
  lastReport: string
  status: ManagedUserStatus
}

export interface UserCategoryCount {
  key: UserCategoryFilter
  label: string
  count: number
}

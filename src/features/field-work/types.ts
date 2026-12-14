export type FieldReportStatus =
  | 'Draft'
  | 'Submitted'
  | 'Approved'
  | 'Returned'

export interface YogaBatch {
  id: string
  name: string
  sessionSlot: string
  venue: string
  enrolled: number
  avgAttendance: string
  status: 'Active' | 'Paused'
}

export interface YogaSession {
  id: string
  batchId: string
  batchName: string
  slot: string
  planned: number
  present: number
  status: 'Upcoming' | 'In progress' | 'Completed'
  notes: string
}

export interface TeacherClass {
  id: string
  name: string
  subject: string
  schedule: string
  students: number
  venue: string
  block: string
  status: 'Today' | 'Upcoming'
}

export interface TeacherStudent {
  id: string
  name: string
  classId: string
  className: string
  guardian: string
  phone: string
  attendance: string
  status: 'Active' | 'Irregular'
}

export interface SrcScheme {
  id: string
  name: string
  department: string
  appliedToday: number
  approved: number
  pending: number
  rejected: number
}

export type ApplicantStatus =
  | 'Applied'
  | 'Documents pending'
  | 'Under review'
  | 'Approved'
  | 'Rejected'

export interface SrcApplicant {
  id: string
  name: string
  scheme: string
  phone: string
  appliedOn: string
  status: ApplicantStatus
  remark: string
}

export interface FieldReport {
  id: string
  date: string
  title: string
  summary: string
  photoAttached: boolean
  photoLabel?: string
  status: FieldReportStatus
  adminNote?: string
  keyMetric: string
}

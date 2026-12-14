export type TeacherClassStatus = 'Active' | 'Paused'

export interface TeacherClass {
  id: string
  name: string
  subject: string
  /** 24h "HH:mm" */
  startTime: string
  days: string
  venue: string
  block: string
  status: TeacherClassStatus
}

export interface TeacherStudent {
  id: string
  name: string
  classId: string
  guardian: string
  phone: string
  /** ISO date (yyyy-mm-dd) */
  joinedOn: string
  note: string
  status: 'Active' | 'Inactive'
}

export type TeacherPhotoStatus = 'Pending' | 'Verified' | 'Rejected'

/** One class's attendance for a day, with optional class photo. */
export interface TeacherAttendanceMark {
  id: string
  classId: string
  className: string
  /** ISO date */
  date: string
  enrolledIds: string[]
  presentIds: string[]
  photoUrl?: string
  photoStatus: TeacherPhotoStatus
  notes: string
  submittedAt: string
}

export type TeacherReportStatus = 'Submitted' | 'Approved' | 'Returned'

export interface TeacherSessionEntry {
  classId: string
  className: string
  subject: string
  time: string
  enrolledIds: string[]
  presentIds: string[]
  notes: string
  photoUrl?: string
}

export interface TeacherDailyReport {
  id: string
  reportId: string
  teacherId: string
  /** ISO date */
  date: string
  submittedAt: string
  sessions: TeacherSessionEntry[]
  summary: string
  challenges: string
  nextPlan: string
  status: TeacherReportStatus
  adminNote?: string
}

export type AttendanceHealth = 'Regular' | 'At risk' | 'New' | 'Inactive'

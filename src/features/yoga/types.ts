export type YogaClassStatus = 'Active' | 'Paused'

export interface YogaClass {
  id: string
  name: string
  /** 24h "HH:mm" */
  startTime: string
  endTime: string
  days: string
  venue: string
  focus: string
  status: YogaClassStatus
}

export type YogaGender = 'F' | 'M' | 'Other'

export interface YogaParticipant {
  id: string
  name: string
  age: number
  gender: YogaGender
  phone: string
  village: string
  classId: string
  /** ISO date (yyyy-mm-dd) */
  joinedOn: string
  healthNote: string
  status: 'Active' | 'Inactive'
}

export type YogaPhotoStatus = 'Pending' | 'Verified' | 'Rejected'

export interface YogaPhoto {
  id: string
  /** ISO date of the session the photo belongs to */
  date: string
  classId: string
  caption: string
  /** Compressed data URL for uploads, or a URL for seeded photos */
  src: string
  uploadedAt: string
  status: YogaPhotoStatus
}

/** Attendance for one class, frozen into a daily report. */
export interface YogaSessionEntry {
  classId: string
  className: string
  time: string
  enrolledIds: string[]
  presentIds: string[]
  notes: string
}

export type YogaReportStatus = 'Submitted' | 'Approved' | 'Returned'

export interface YogaDailyReport {
  id: string
  reportId: string
  teacherId: string
  /** ISO date the report covers */
  date: string
  submittedAt: string
  sessions: YogaSessionEntry[]
  summary: string
  challenges: string
  nextPlan: string
  photoIds: string[]
  status: YogaReportStatus
  adminNote?: string
}

export type AttendanceHealth = 'Regular' | 'At risk' | 'New' | 'Inactive'

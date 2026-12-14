import type { ApplicantStatus } from '@/features/field-work/types'

export type { ApplicantStatus }

export const APPLICANT_STATUSES: ApplicantStatus[] = [
  'Applied',
  'Documents pending',
  'Under review',
  'Approved',
  'Rejected',
]

export type SrcWorkAction =
  | 'New application'
  | 'Documents collected'
  | 'Submitted to department'
  | 'Follow-up'
  | 'Status updated'

export const SRC_WORK_ACTIONS: SrcWorkAction[] = [
  'New application',
  'Documents collected',
  'Submitted to department',
  'Follow-up',
  'Status updated',
]

export interface SrcScheme {
  name: string
  department: string
  description?: string
  /** SRC member who added it; built-in schemes leave this empty. */
  addedBy?: string
  addedOn?: string
}

export interface SrcMember {
  id: string
  name: string
  block: string
  centre: string
  phone: string
  status: 'Active' | 'Invited' | 'Inactive'
}

/** One citizen case registered by an SRC member, kept up to date over time. */
export interface SrcApplicantRecord {
  id: string
  srcId: string
  name: string
  phone: string
  village: string
  scheme: string
  /** ISO date (yyyy-mm-dd) */
  appliedOn: string
  /** ISO date of the most recent change by the SRC member */
  updatedOn: string
  status: ApplicantStatus
  documentsPending: string
  remark: string
}

/** Snapshot of the work done for one applicant, frozen into an EOD report. */
export interface SrcReportEntry {
  applicantId: string
  applicantName: string
  phone: string
  village: string
  scheme: string
  action: SrcWorkAction
  status: ApplicantStatus
  remark: string
}

export type SrcReportStatus = 'Submitted' | 'Approved' | 'Returned'

export interface SrcEodReport {
  id: string
  reportId: string
  srcId: string
  /** ISO date the report covers */
  date: string
  submittedAt: string
  summary: string
  challenges: string
  nextPlan: string
  entries: SrcReportEntry[]
  status: SrcReportStatus
  adminNote?: string
}

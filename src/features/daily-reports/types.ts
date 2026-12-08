export type ReportProgramme = 'Yoga' | 'Teacher' | 'SRC'

export type ReportStatus = 'Approved' | 'Pending' | 'Returned'

export type ReportDateFilter = 'Today' | 'Yesterday' | 'This week' | 'This month'

export interface DailyReportRow {
  id: string
  reportId: string
  worker: string
  programme: ReportProgramme
  location: string
  block: string
  submitted: string
  dateGroup: ReportDateFilter
  keyFigure: string
  status: ReportStatus
}

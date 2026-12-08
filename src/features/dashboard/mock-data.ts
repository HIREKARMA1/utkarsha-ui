import type { StatCardData, TableColumn } from '@/types'

export interface ActivityRow {
  id: string
  activity: string
  location: string
  status: string
  updatedAt: string
}

export interface BatchSummaryRow {
  id: string
  name: string
  students: number
  attendance: string
  nextSession: string
}

export const ADMIN_STATS: StatCardData[] = [
  {
    title: 'Active Students',
    value: '1,284',
    description: 'Across all panchayats',
    trend: { value: '+4.2% this month', direction: 'up' },
    icon: 'UserRound',
  },
  {
    title: 'Active Teachers',
    value: '186',
    description: 'Yoga + tuition',
    trend: { value: '+8 newly onboarded', direction: 'up' },
    icon: 'GraduationCap',
  },
  {
    title: 'Running Batches',
    value: '97',
    description: 'Scheduled this week',
    trend: { value: '3 pending approval', direction: 'neutral' },
    icon: 'Layers',
  },
  {
    title: "Today's Attendance",
    value: '91.4%',
    description: 'Mock IST calendar day',
    trend: { value: '+1.1% vs yesterday', direction: 'up' },
    icon: 'ClipboardCheck',
  },
]

export const ADMIN_ACTIVITY: ActivityRow[] = [
  {
    id: '1',
    activity: 'Daily report submitted',
    location: 'Balugaon GP',
    status: 'Pending review',
    updatedAt: 'Today, 09:42 IST',
  },
  {
    id: '2',
    activity: 'Photo verification queued',
    location: 'Banapur Block',
    status: 'In progress',
    updatedAt: 'Today, 09:18 IST',
  },
  {
    id: '3',
    activity: 'New teacher invited',
    location: 'Khordha District',
    status: 'Completed',
    updatedAt: 'Yesterday, 17:05 IST',
  },
  {
    id: '4',
    activity: 'Batch schedule updated',
    location: 'Tangi GP',
    status: 'Completed',
    updatedAt: 'Yesterday, 14:22 IST',
  },
]

export const YOGA_STATS: StatCardData[] = [
  {
    title: 'My Batches',
    value: '4',
    description: 'Assigned yoga batches',
    icon: 'Layers',
  },
  {
    title: 'My Students',
    value: '112',
    description: 'Active enrolments',
    icon: 'UserRound',
  },
  {
    title: "Today's Present",
    value: '96',
    description: 'Mock attendance count',
    trend: { value: '85.7% present', direction: 'up' },
    icon: 'ClipboardCheck',
  },
  {
    title: 'Reports Due',
    value: '1',
    description: 'Daily report pending',
    trend: { value: 'Submit before 8 PM', direction: 'neutral' },
    icon: 'FileText',
  },
]

export const TEACHER_STATS: StatCardData[] = [
  {
    title: 'My Batches',
    value: '3',
    description: 'Assigned tuition batches',
    icon: 'Layers',
  },
  {
    title: 'My Students',
    value: '78',
    description: 'Active enrolments',
    icon: 'UserRound',
  },
  {
    title: "Today's Present",
    value: '69',
    description: 'Mock attendance count',
    trend: { value: '88.5% present', direction: 'up' },
    icon: 'ClipboardCheck',
  },
  {
    title: 'Reports Due',
    value: '0',
    description: 'All reports submitted',
    trend: { value: 'Up to date', direction: 'up' },
    icon: 'FileText',
  },
]

export const TEACHER_BATCHES: BatchSummaryRow[] = [
  {
    id: 'b1',
    name: 'Morning Foundation Batch',
    students: 28,
    attendance: '92%',
    nextSession: 'Today, 07:00 IST',
  },
  {
    id: 'b2',
    name: 'Evening Remedial Batch',
    students: 24,
    attendance: '86%',
    nextSession: 'Today, 17:30 IST',
  },
  {
    id: 'b3',
    name: 'Weekend Bridge Batch',
    students: 26,
    attendance: '89%',
    nextSession: 'Sat, 10:00 IST',
  },
]

export const activityColumns: TableColumn<ActivityRow>[] = [
  { key: 'activity', header: 'Activity' },
  { key: 'location', header: 'Location' },
  { key: 'status', header: 'Status' },
  { key: 'updatedAt', header: 'Updated' },
]

export const batchColumns: TableColumn<BatchSummaryRow>[] = [
  { key: 'name', header: 'Batch' },
  { key: 'students', header: 'Students' },
  { key: 'attendance', header: 'Attendance' },
  { key: 'nextSession', header: 'Next Session' },
]

/** Simple mock series for Recharts preview charts. */
export const ATTENDANCE_TREND = [
  { day: 'Mon', rate: 88 },
  { day: 'Tue', rate: 90 },
  { day: 'Wed', rate: 87 },
  { day: 'Thu', rate: 92 },
  { day: 'Fri', rate: 91 },
  { day: 'Sat', rate: 85 },
]

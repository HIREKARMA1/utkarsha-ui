import { THEME } from '@/constants/theme'

export interface CommandCentreKpi {
  id: string
  title: string
  value: string
  detail: string
  icon: 'users' | 'file' | 'check' | 'clock'
}

export interface ProgrammeSlice {
  name: string
  submitted: number
  total: number
  color: string
}

export interface ApprovalItem {
  id: string
  programme: string
  location: string
}

export interface CoverageCell {
  id: string
  name: string
  rate: number
}

export interface SubmissionItem {
  id: string
  name: string
  meta: string
  status: 'Approved' | 'Pending' | 'Returned'
}

export interface NotSubmittedItem {
  id: string
  name: string
  programme: string
}

export const COMMAND_CENTRE_META = {
  title: 'Constituency Command Centre',
  location: 'Gopalpur Constituency, Ganjam, Odisha',
  dateLabel: 'Thursday, 3 Dec 2026',
  adminLabel: 'Admin Panel — Gopalpur',
}

export const COMMAND_CENTRE_KPIS: CommandCentreKpi[] = [
  {
    id: 'workers',
    title: 'Total workers',
    value: '412',
    detail: '128 Yoga · 96 SRC · 188 Teachers',
    icon: 'users',
  },
  {
    id: 'reports',
    title: 'Reports today',
    value: '346',
    detail: '84% submitted · up 2% on yesterday',
    icon: 'file',
  },
  {
    id: 'approvals',
    title: 'Pending approvals',
    value: '5',
    detail: 'Oldest waiting 2 days',
    icon: 'check',
  },
  {
    id: 'missing',
    title: 'Not submitted',
    value: '5',
    detail: 'Cut-off today at 6:00 PM',
    icon: 'clock',
  },
]

export const PROGRAMME_REPORTS: ProgrammeSlice[] = [
  {
    name: 'Yoga',
    submitted: 104,
    total: 128,
    color: THEME.programmeYoga,
  },
  {
    name: 'SRC',
    submitted: 78,
    total: 96,
    color: THEME.programmeSrc,
  },
  {
    name: 'Teachers',
    submitted: 164,
    total: 188,
    color: THEME.programmeTeacher,
  },
]

export const DAILY_SUBMISSIONS = [
  { day: 'Fri', count: 298 },
  { day: 'Sat', count: 276 },
  { day: 'Sun', count: 214 },
  { day: 'Mon', count: 332 },
  { day: 'Tue', count: 341 },
  { day: 'Wed', count: 318 },
  { day: 'Thu', count: 346 },
]

export const APPROVAL_QUEUE: ApprovalItem[] = [
  { id: 'a1', programme: 'Yoga', location: 'Palur' },
  { id: 'a2', programme: 'Teacher', location: 'Aryapalli' },
  { id: 'a3', programme: 'SRC', location: 'Gopalpur' },
  { id: 'a4', programme: 'Yoga', location: 'Boxipalli' },
  { id: 'a5', programme: 'Teacher', location: 'Venkatraipur' },
]

export const GP_COVERAGE: CoverageCell[] = [
  { id: 'g1', name: 'Palur', rate: 96 },
  { id: 'g2', name: 'Aryapalli', rate: 91 },
  { id: 'g3', name: 'Gopalpur', rate: 88 },
  { id: 'g4', name: 'Boxipalli', rate: 84 },
  { id: 'g5', name: 'Venkatraipur', rate: 79 },
  { id: 'g6', name: 'Kanamana', rate: 77 },
  { id: 'g7', name: 'Mansurkota', rate: 72 },
  { id: 'g8', name: 'Badaputti', rate: 68 },
  { id: 'g9', name: 'Indrakhi', rate: 63 },
  { id: 'g10', name: 'Sanaustapalli', rate: 58 },
  { id: 'g11', name: 'Chandanbada', rate: 54 },
  { id: 'g12', name: 'Mendrajpur', rate: 49 },
]

export const RECENT_SUBMISSIONS: SubmissionItem[] = [
  {
    id: 's1',
    name: 'Smt. Sasmita Behera',
    meta: 'Yoga · Palur · 09:42',
    status: 'Approved',
  },
  {
    id: 's2',
    name: 'Sri Bikash Swain',
    meta: 'Teacher · Aryapalli · 09:28',
    status: 'Pending',
  },
  {
    id: 's3',
    name: 'Smt. Minati Sahu',
    meta: 'SRC · Gopalpur · 09:15',
    status: 'Approved',
  },
  {
    id: 's4',
    name: 'Sri Pradeep Nayak',
    meta: 'Yoga · Boxipalli · 08:57',
    status: 'Returned',
  },
  {
    id: 's5',
    name: 'Smt. Lipsa Das',
    meta: 'Teacher · Venkatraipur · 08:41',
    status: 'Pending',
  },
]

export const NOT_SUBMITTED: NotSubmittedItem[] = [
  { id: 'n1', name: 'Sri Ramesh Patra', programme: 'Yoga · Palur' },
  { id: 'n2', name: 'Smt. Anita Pradhan', programme: 'Teacher · Aryapalli' },
  { id: 'n3', name: 'Sri Surya Narayan', programme: 'SRC · Gopalpur' },
  { id: 'n4', name: 'Smt. Jayanti Sethi', programme: 'Yoga · Kanamana' },
  { id: 'n5', name: 'Sri Dilip Kumar', programme: 'Teacher · Indrakhi' },
]

export function coverageTone(rate: number): string {
  if (rate >= 90) return 'bg-forest text-white'
  if (rate >= 75) return 'bg-[#E4EFE9] text-forest'
  if (rate >= 60) return 'bg-[#F6EBD2] text-[#78350F]'
  return 'bg-[#FECACA] text-[#7F1D1D]'
}

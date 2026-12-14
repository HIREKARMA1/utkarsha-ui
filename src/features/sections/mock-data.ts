export interface TeacherRecord {
  id: string
  name: string
  type: 'Yoga' | 'Tuition'
  block: string
  batches: number
  students: number
  attendance: string
  status: 'Active' | 'On leave' | 'Inactive'
}

export interface StudentRecord {
  id: string
  name: string
  programme: 'Yoga' | 'Tuition' | 'SRC'
  block: string
  batch: string
  age: number
  attendance: string
  status: 'Active' | 'Irregular' | 'Dropped'
}

export interface BatchRecord {
  id: string
  name: string
  programme: 'Yoga' | 'Tuition'
  teacher: string
  block: string
  students: number
  schedule: string
  status: 'Running' | 'Scheduled' | 'Paused'
}

export interface AttendanceRecord {
  id: string
  date: string
  batch: string
  programme: 'Yoga' | 'Tuition'
  block: string
  present: number
  total: number
  rate: string
  status: 'Submitted' | 'Pending' | 'Late'
  teacher?: string
  submittedAt?: string
  /** Class photo uploaded by the teacher with the attendance */
  photoUrl?: string
  photoStatus?: PhotoVerificationStatus
}

export type PhotoVerificationStatus = 'Pending' | 'Verified' | 'Rejected'

export interface PhotoRecord {
  id: string
  teacher: string
  batch: string
  block: string
  capturedAt: string
  status: 'Pending' | 'Verified' | 'Rejected'
  note: string
  /** Demo preview image for the verification card */
  imageUrl: string
}

export interface FieldBatchRecord {
  id: string
  name: string
  students: number
  schedule: string
  attendance: string
  nextSession: string
  status: 'Today' | 'Upcoming' | 'Done'
}

export interface FieldStudentRecord {
  id: string
  name: string
  batch: string
  phone: string
  attendance: string
  status: 'Active' | 'Irregular'
}

export interface FieldReportRecord {
  id: string
  date: string
  batch: string
  present: number
  total: number
  status: 'Draft' | 'Submitted' | 'Returned'
}

export const MOCK_TEACHERS: TeacherRecord[] = [
  {
    id: 't1',
    name: 'Priya Mohanty',
    type: 'Yoga',
    block: 'Banapur',
    batches: 3,
    students: 62,
    attendance: '94%',
    status: 'Active',
  },
  {
    id: 't2',
    name: 'Rakesh Behera',
    type: 'Tuition',
    block: 'Chilika',
    batches: 2,
    students: 48,
    attendance: '91%',
    status: 'Active',
  },
  {
    id: 't3',
    name: 'Sneha Das',
    type: 'Yoga',
    block: 'Tangi',
    batches: 2,
    students: 41,
    attendance: '88%',
    status: 'On leave',
  },
  {
    id: 't4',
    name: 'Anil Pradhan',
    type: 'Tuition',
    block: 'Balugaon',
    batches: 4,
    students: 76,
    attendance: '93%',
    status: 'Active',
  },
  {
    id: 't5',
    name: 'Meera Rout',
    type: 'Yoga',
    block: 'Banapur',
    batches: 1,
    students: 22,
    attendance: '86%',
    status: 'Inactive',
  },
  {
    id: 't6',
    name: 'Deepak Nayak',
    type: 'Tuition',
    block: 'Chilika',
    batches: 3,
    students: 55,
    attendance: '90%',
    status: 'Active',
  },
  {
    id: 't7',
    name: 'Lata Sahoo',
    type: 'Yoga',
    block: 'Balugaon',
    batches: 2,
    students: 39,
    attendance: '95%',
    status: 'Active',
  },
  {
    id: 't8',
    name: 'Suresh Jena',
    type: 'Tuition',
    block: 'Tangi',
    batches: 2,
    students: 44,
    attendance: '87%',
    status: 'Active',
  },
]

export const MOCK_STUDENTS: StudentRecord[] = [
  {
    id: 's1',
    name: 'Asha Kumari',
    programme: 'Yoga',
    block: 'Banapur',
    batch: 'Morning Stretch A',
    age: 14,
    attendance: '96%',
    status: 'Active',
  },
  {
    id: 's2',
    name: 'Rohan Das',
    programme: 'Tuition',
    block: 'Chilika',
    batch: 'Math Bridge 7',
    age: 12,
    attendance: '89%',
    status: 'Active',
  },
  {
    id: 's3',
    name: 'Nikita Sahu',
    programme: 'SRC',
    block: 'Tangi',
    batch: 'Community Circle',
    age: 16,
    attendance: '78%',
    status: 'Irregular',
  },
  {
    id: 's4',
    name: 'Vikash Pradhan',
    programme: 'Tuition',
    block: 'Balugaon',
    batch: 'Evening Remedial',
    age: 13,
    attendance: '92%',
    status: 'Active',
  },
  {
    id: 's5',
    name: 'Pooja Behera',
    programme: 'Yoga',
    block: 'Banapur',
    batch: 'Evening Flow B',
    age: 15,
    attendance: '84%',
    status: 'Irregular',
  },
  {
    id: 's6',
    name: 'Manas Rout',
    programme: 'Tuition',
    block: 'Chilika',
    batch: 'Literacy Lab',
    age: 11,
    attendance: '97%',
    status: 'Active',
  },
  {
    id: 's7',
    name: 'Isha Nayak',
    programme: 'Yoga',
    block: 'Balugaon',
    batch: 'Sunrise Batch',
    age: 17,
    attendance: '91%',
    status: 'Active',
  },
  {
    id: 's8',
    name: 'Arjun Jena',
    programme: 'Tuition',
    block: 'Tangi',
    batch: 'Science Prep',
    age: 14,
    attendance: '64%',
    status: 'Dropped',
  },
  {
    id: 's9',
    name: 'Kavita Mohapatra',
    programme: 'SRC',
    block: 'Banapur',
    batch: 'Village Hub',
    age: 18,
    attendance: '88%',
    status: 'Active',
  },
  {
    id: 's10',
    name: 'Sambit Das',
    programme: 'Yoga',
    block: 'Chilika',
    batch: 'Weekend Reset',
    age: 16,
    attendance: '93%',
    status: 'Active',
  },
]

export const MOCK_BATCHES: BatchRecord[] = [
  {
    id: 'b1',
    name: 'Morning Stretch A',
    programme: 'Yoga',
    teacher: 'Priya Mohanty',
    block: 'Banapur',
    students: 24,
    schedule: 'Mon–Fri · 06:30',
    status: 'Running',
  },
  {
    id: 'b2',
    name: 'Math Bridge 7',
    programme: 'Tuition',
    teacher: 'Rakesh Behera',
    block: 'Chilika',
    students: 22,
    schedule: 'Mon–Sat · 17:00',
    status: 'Running',
  },
  {
    id: 'b3',
    name: 'Evening Flow B',
    programme: 'Yoga',
    teacher: 'Sneha Das',
    block: 'Tangi',
    students: 18,
    schedule: 'Tue–Sat · 18:00',
    status: 'Paused',
  },
  {
    id: 'b4',
    name: 'Evening Remedial',
    programme: 'Tuition',
    teacher: 'Anil Pradhan',
    block: 'Balugaon',
    students: 26,
    schedule: 'Mon–Fri · 16:30',
    status: 'Running',
  },
  {
    id: 'b5',
    name: 'Sunrise Batch',
    programme: 'Yoga',
    teacher: 'Lata Sahoo',
    block: 'Balugaon',
    students: 20,
    schedule: 'Mon–Fri · 06:00',
    status: 'Scheduled',
  },
  {
    id: 'b6',
    name: 'Science Prep',
    programme: 'Tuition',
    teacher: 'Suresh Jena',
    block: 'Tangi',
    students: 19,
    schedule: 'Wed–Sun · 17:30',
    status: 'Running',
  },
  {
    id: 'b7',
    name: 'Literacy Lab',
    programme: 'Tuition',
    teacher: 'Deepak Nayak',
    block: 'Chilika',
    students: 21,
    schedule: 'Mon–Fri · 15:30',
    status: 'Running',
  },
  {
    id: 'b8',
    name: 'Weekend Reset',
    programme: 'Yoga',
    teacher: 'Priya Mohanty',
    block: 'Chilika',
    students: 16,
    schedule: 'Sat–Sun · 07:00',
    status: 'Scheduled',
  },
]

export const MOCK_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'a1',
    date: '08 Mar 2026',
    batch: 'Morning Stretch A',
    programme: 'Yoga',
    block: 'Banapur',
    present: 22,
    total: 24,
    rate: '92%',
    status: 'Submitted',
  },
  {
    id: 'a2',
    date: '08 Mar 2026',
    batch: 'Math Bridge 7',
    programme: 'Tuition',
    block: 'Chilika',
    present: 20,
    total: 22,
    rate: '91%',
    status: 'Submitted',
    teacher: 'Rakesh Behera',
    submittedAt: '08 Mar, 17:12 IST',
    photoUrl:
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80',
    photoStatus: 'Pending',
  },
  {
    id: 'a3',
    date: '08 Mar 2026',
    batch: 'Evening Remedial',
    programme: 'Tuition',
    block: 'Balugaon',
    present: 0,
    total: 26,
    rate: '—',
    status: 'Pending',
  },
  {
    id: 'a4',
    date: '07 Mar 2026',
    batch: 'Science Prep',
    programme: 'Tuition',
    block: 'Tangi',
    present: 16,
    total: 19,
    rate: '84%',
    status: 'Late',
    teacher: 'Suresh Jena',
    submittedAt: '07 Mar, 19:05 IST',
    photoUrl:
      'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=80',
    photoStatus: 'Pending',
  },
  {
    id: 'a5',
    date: '07 Mar 2026',
    batch: 'Sunrise Batch',
    programme: 'Yoga',
    block: 'Balugaon',
    present: 19,
    total: 20,
    rate: '95%',
    status: 'Submitted',
  },
  {
    id: 'a6',
    date: '07 Mar 2026',
    batch: 'Literacy Lab',
    programme: 'Tuition',
    block: 'Chilika',
    present: 18,
    total: 21,
    rate: '86%',
    status: 'Submitted',
    teacher: 'Deepak Nayak',
    submittedAt: '07 Mar, 15:45 IST',
    photoUrl:
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=80',
    photoStatus: 'Verified',
  },
  {
    id: 'a7',
    date: '06 Mar 2026',
    batch: 'Evening Flow B',
    programme: 'Yoga',
    block: 'Tangi',
    present: 14,
    total: 18,
    rate: '78%',
    status: 'Late',
  },
  {
    id: 'a8',
    date: '06 Mar 2026',
    batch: 'Weekend Reset',
    programme: 'Yoga',
    block: 'Chilika',
    present: 0,
    total: 16,
    rate: '—',
    status: 'Pending',
  },
]

export const MOCK_PHOTOS: PhotoRecord[] = [
  {
    id: 'p1',
    teacher: 'Priya Mohanty',
    batch: 'Morning Stretch A',
    block: 'Banapur',
    capturedAt: 'Today, 06:48 IST',
    status: 'Pending',
    note: 'Session start selfie',
    imageUrl:
      'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'p2',
    teacher: 'Rakesh Behera',
    batch: 'Math Bridge 7',
    block: 'Chilika',
    capturedAt: 'Today, 17:12 IST',
    status: 'Pending',
    note: 'Classroom overview',
    imageUrl:
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'p3',
    teacher: 'Anil Pradhan',
    batch: 'Evening Remedial',
    block: 'Balugaon',
    capturedAt: 'Yesterday, 16:40 IST',
    status: 'Verified',
    note: 'Board work evidence',
    imageUrl:
      'https://images.unsplash.com/photo-1580582932707-520aed937bd7?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'p4',
    teacher: 'Lata Sahoo',
    batch: 'Sunrise Batch',
    block: 'Balugaon',
    capturedAt: 'Yesterday, 06:10 IST',
    status: 'Rejected',
    note: 'Blurred / retake needed',
    imageUrl:
      'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'p5',
    teacher: 'Deepak Nayak',
    batch: 'Literacy Lab',
    block: 'Chilika',
    capturedAt: '06 Mar, 15:45 IST',
    status: 'Verified',
    note: 'Group activity',
    imageUrl:
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'p6',
    teacher: 'Suresh Jena',
    batch: 'Science Prep',
    block: 'Tangi',
    capturedAt: '06 Mar, 17:50 IST',
    status: 'Pending',
    note: 'Experiment demo',
    imageUrl:
      'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=80',
  },
]

export const FIELD_BATCHES: FieldBatchRecord[] = [
  {
    id: 'fb1',
    name: 'Morning Stretch A',
    students: 24,
    schedule: 'Mon–Fri · 06:30',
    attendance: '92%',
    nextSession: 'Tomorrow 06:30',
    status: 'Today',
  },
  {
    id: 'fb2',
    name: 'Evening Flow B',
    students: 18,
    schedule: 'Tue–Sat · 18:00',
    attendance: '88%',
    nextSession: 'Today 18:00',
    status: 'Today',
  },
  {
    id: 'fb3',
    name: 'Weekend Reset',
    students: 16,
    schedule: 'Sat–Sun · 07:00',
    attendance: '90%',
    nextSession: 'Sat 07:00',
    status: 'Upcoming',
  },
]

export const FIELD_STUDENTS: FieldStudentRecord[] = [
  {
    id: 'fs1',
    name: 'Asha Kumari',
    batch: 'Morning Stretch A',
    phone: '98765 43210',
    attendance: '96%',
    status: 'Active',
  },
  {
    id: 'fs2',
    name: 'Pooja Behera',
    batch: 'Evening Flow B',
    phone: '98765 11122',
    attendance: '84%',
    status: 'Irregular',
  },
  {
    id: 'fs3',
    name: 'Isha Nayak',
    batch: 'Morning Stretch A',
    phone: '98765 33344',
    attendance: '91%',
    status: 'Active',
  },
  {
    id: 'fs4',
    name: 'Sambit Das',
    batch: 'Weekend Reset',
    phone: '98765 55566',
    attendance: '93%',
    status: 'Active',
  },
  {
    id: 'fs5',
    name: 'Nikita Sahu',
    batch: 'Evening Flow B',
    phone: '98765 77788',
    attendance: '78%',
    status: 'Irregular',
  },
]

export const FIELD_REPORTS: FieldReportRecord[] = [
  {
    id: 'fr1',
    date: '08 Mar 2026',
    batch: 'Morning Stretch A',
    present: 22,
    total: 24,
    status: 'Submitted',
  },
  {
    id: 'fr2',
    date: '08 Mar 2026',
    batch: 'Evening Flow B',
    present: 0,
    total: 18,
    status: 'Draft',
  },
  {
    id: 'fr3',
    date: '07 Mar 2026',
    batch: 'Morning Stretch A',
    present: 21,
    total: 24,
    status: 'Returned',
  },
  {
    id: 'fr4',
    date: '06 Mar 2026',
    batch: 'Weekend Reset',
    present: 15,
    total: 16,
    status: 'Submitted',
  },
]

export const ANALYTICS_KPIS = [
  { label: 'Coverage', value: '86%', hint: 'GPs with active batches', tone: 'teal' as const },
  { label: 'Avg attendance', value: '91.2%', hint: 'Last 7 days', tone: 'default' as const },
  { label: 'Reports on time', value: '78%', hint: 'Submitted before 20:00', tone: 'amber' as const },
  { label: 'Photo pass rate', value: '94%', hint: 'Verified this week', tone: 'default' as const },
]

export const ANALYTICS_BLOCKS = [
  { block: 'Banapur', attendance: 93, reports: 28, students: 312 },
  { block: 'Chilika', attendance: 90, reports: 24, students: 278 },
  { block: 'Tangi', attendance: 87, reports: 19, students: 241 },
  { block: 'Balugaon', attendance: 92, reports: 22, students: 265 },
]

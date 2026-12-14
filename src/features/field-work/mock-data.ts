import type {
  FieldReport,
  SrcApplicant,
  SrcScheme,
  TeacherClass,
  TeacherStudent,
  YogaBatch,
  YogaSession,
} from '@/features/field-work/types'

export const YOGA_BATCHES: YogaBatch[] = [
  {
    id: 'yb1',
    name: 'Sunrise Stretch',
    sessionSlot: '06:30 – 07:30',
    venue: 'Palur GP Hall',
    enrolled: 28,
    avgAttendance: '92%',
    status: 'Active',
  },
  {
    id: 'yb2',
    name: 'Evening Flow',
    sessionSlot: '17:30 – 18:30',
    venue: 'Community Ground',
    enrolled: 22,
    avgAttendance: '88%',
    status: 'Active',
  },
  {
    id: 'yb3',
    name: 'Weekend Reset',
    sessionSlot: 'Sat–Sun 07:00',
    venue: 'School courtyard',
    enrolled: 18,
    avgAttendance: '90%',
    status: 'Paused',
  },
]

export const YOGA_SESSIONS: YogaSession[] = [
  {
    id: 'ys1',
    batchId: 'yb1',
    batchName: 'Sunrise Stretch',
    slot: '06:30 – 07:30',
    planned: 28,
    present: 0,
    status: 'Upcoming',
    notes: '',
  },
  {
    id: 'ys2',
    batchId: 'yb2',
    batchName: 'Evening Flow',
    slot: '17:30 – 18:30',
    planned: 22,
    present: 0,
    status: 'Upcoming',
    notes: '',
  },
]

export const YOGA_REPORTS: FieldReport[] = [
  {
    id: 'yr1',
    date: '07 Mar 2026',
    title: 'Yoga daily report',
    summary: 'Two sessions completed. Focus on breathing and flexibility.',
    photoAttached: true,
    photoLabel: 'session-start.jpg',
    status: 'Approved',
    keyMetric: '42 participants',
    adminNote: 'Verified with photo.',
  },
  {
    id: 'yr2',
    date: '06 Mar 2026',
    title: 'Yoga daily report',
    summary: 'Evening session delayed due to rain.',
    photoAttached: true,
    photoLabel: 'evening-batch.jpg',
    status: 'Returned',
    keyMetric: '18 participants',
    adminNote: 'Photo unclear — please resubmit.',
  },
]

export const TEACHER_CLASSES: TeacherClass[] = [
  {
    id: 'tc1',
    name: 'Math Bridge 7',
    subject: 'Mathematics',
    schedule: 'Mon–Sat · 17:00',
    students: 24,
    venue: 'Aryapalli Tuition Room',
    block: 'Chilika',
    status: 'Today',
  },
  {
    id: 'tc2',
    name: 'Literacy Lab',
    subject: 'Language',
    schedule: 'Mon–Fri · 15:30',
    students: 20,
    venue: 'Venkatraipur Centre',
    block: 'Chilika',
    status: 'Today',
  },
  {
    id: 'tc3',
    name: 'Weekend Science',
    subject: 'Science',
    schedule: 'Sat · 10:00',
    students: 18,
    venue: 'School lab',
    block: 'Tangi',
    status: 'Upcoming',
  },
]

export const TEACHER_STUDENTS: TeacherStudent[] = [
  {
    id: 'ts1',
    name: 'Rohan Das',
    classId: 'tc1',
    className: 'Math Bridge 7',
    guardian: 'Suresh Das',
    phone: '98765 11101',
    attendance: '94%',
    status: 'Active',
  },
  {
    id: 'ts2',
    name: 'Asha Kumari',
    classId: 'tc1',
    className: 'Math Bridge 7',
    guardian: 'Meena Kumari',
    phone: '98765 11102',
    attendance: '88%',
    status: 'Active',
  },
  {
    id: 'ts3',
    name: 'Nikita Sahu',
    classId: 'tc2',
    className: 'Literacy Lab',
    guardian: 'Rabi Sahu',
    phone: '98765 11103',
    attendance: '76%',
    status: 'Irregular',
  },
  {
    id: 'ts4',
    name: 'Manas Rout',
    classId: 'tc2',
    className: 'Literacy Lab',
    guardian: 'Lata Rout',
    phone: '98765 11104',
    attendance: '91%',
    status: 'Active',
  },
  {
    id: 'ts5',
    name: 'Isha Nayak',
    classId: 'tc3',
    className: 'Weekend Science',
    guardian: 'Pradeep Nayak',
    phone: '98765 11105',
    attendance: '85%',
    status: 'Active',
  },
]

export const TEACHER_REPORTS: FieldReport[] = [
  {
    id: 'tr1',
    date: '07 Mar 2026',
    title: 'Tuition end-of-day report',
    summary: 'Math Bridge completed unit 4 revision. Two students need follow-up.',
    photoAttached: true,
    photoLabel: 'class-board.jpg',
    status: 'Submitted',
    keyMetric: '31 of 34 present',
  },
  {
    id: 'tr2',
    date: '06 Mar 2026',
    title: 'Tuition end-of-day report',
    summary: 'Literacy Lab practiced reading aloud.',
    photoAttached: true,
    photoLabel: 'literacy.jpg',
    status: 'Approved',
    keyMetric: '18 of 20 present',
    adminNote: 'Good evidence photo.',
  },
]

export const SRC_SCHEMES: SrcScheme[] = [
  {
    id: 'sc1',
    name: 'PM-KISAN',
    department: 'Agriculture',
    appliedToday: 6,
    approved: 2,
    pending: 3,
    rejected: 1,
  },
  {
    id: 'sc2',
    name: 'Ayushman Bharat',
    department: 'Health',
    appliedToday: 4,
    approved: 1,
    pending: 3,
    rejected: 0,
  },
  {
    id: 'sc3',
    name: 'Old Age Pension',
    department: 'Social Security',
    appliedToday: 5,
    approved: 3,
    pending: 2,
    rejected: 0,
  },
  {
    id: 'sc4',
    name: 'Ration Card Update',
    department: 'Food & Civil Supplies',
    appliedToday: 3,
    approved: 1,
    pending: 1,
    rejected: 1,
  },
]

export const SRC_APPLICANTS: SrcApplicant[] = [
  {
    id: 'sa1',
    name: 'Gopal Behera',
    scheme: 'PM-KISAN',
    phone: '98670 22001',
    appliedOn: 'Today',
    status: 'Under review',
    remark: 'Aadhaar linked, bank passbook pending',
  },
  {
    id: 'sa2',
    name: 'Saraswati Dei',
    scheme: 'Old Age Pension',
    phone: '98670 22002',
    appliedOn: 'Today',
    status: 'Approved',
    remark: 'Documents verified at centre',
  },
  {
    id: 'sa3',
    name: 'Ramesh Jena',
    scheme: 'Ayushman Bharat',
    phone: '98670 22003',
    appliedOn: 'Today',
    status: 'Documents pending',
    remark: 'Needs family photo',
  },
  {
    id: 'sa4',
    name: 'Kabita Sahu',
    scheme: 'Ration Card Update',
    phone: '98670 22004',
    appliedOn: 'Today',
    status: 'Applied',
    remark: 'New member addition',
  },
  {
    id: 'sa5',
    name: 'Bikash Swain',
    scheme: 'PM-KISAN',
    phone: '98670 22005',
    appliedOn: 'Yesterday',
    status: 'Rejected',
    remark: 'Land record mismatch',
  },
  {
    id: 'sa6',
    name: 'Laxmi Pradhan',
    scheme: 'Old Age Pension',
    phone: '98670 22006',
    appliedOn: 'Today',
    status: 'Under review',
    remark: 'Age certificate verification',
  },
]

export const SRC_UPDATES: FieldReport[] = [
  {
    id: 'su1',
    date: '07 Mar 2026',
    title: 'SRC daily update',
    summary: '18 applications handled across 4 schemes. 7 approved at centre.',
    photoAttached: false,
    status: 'Approved',
    keyMetric: '18 applications',
    adminNote: 'Clear summary.',
  },
  {
    id: 'su2',
    date: '06 Mar 2026',
    title: 'SRC daily update',
    summary: 'Focus on pension renewals and Ayushman registrations.',
    photoAttached: false,
    status: 'Submitted',
    keyMetric: '14 applications',
  },
]

export const ADMIN_SRC_QUEUE = SRC_APPLICANTS.filter(
  (row) =>
    row.status === 'Under review' ||
    row.status === 'Documents pending' ||
    row.status === 'Applied',
)
